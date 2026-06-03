import { db } from "@/lib/db";
import { ConflictError, NotFoundError } from "@/lib/errors";
import { recordEventRosterAction } from "@/lib/events/audit-service";
import { sendEventRosterStatusNotification } from "@/lib/events/notification-service";
import { getNextWaitlistPosition, resequenceWaitlist } from "@/lib/events/waitlist-service";

export async function listEventRoster(eventId: string) {
  const event = await db.event.findUnique({
    where: { id: eventId },
    include: {
      registrations: {
        include: {
          user: {
            include: {
              profile: true
            }
          }
        },
        orderBy: [{ waitlistPosition: "asc" }, { createdAt: "asc" }]
      }
    }
  });

  if (!event) {
    throw new NotFoundError("Event not found.");
  }

  return {
    event: {
      id: event.id,
      title: event.title
    },
    items: event.registrations.map((registration) => ({
      createdAt: registration.createdAt.toISOString(),
      id: registration.id,
      name:
        `${registration.user.profile?.firstName ?? ""} ${registration.user.profile?.lastName ?? ""}`.trim() ||
        registration.user.email,
      status: registration.status,
      userId: registration.userId,
      waitlistPosition: registration.waitlistPosition
    }))
  };
}

export async function promoteNextWaitlisted(eventId: string, actorUserId: string, reason: string) {
  const event = await db.event.findUnique({
    where: { id: eventId },
    include: {
      registrations: {
        where: {
          status: "waitlisted"
        },
        orderBy: [{ waitlistPosition: "asc" }, { createdAt: "asc" }]
      }
    }
  });

  if (!event) {
    throw new NotFoundError("Event not found.");
  }

  const next = event.registrations[0];

  if (!next) {
    return null;
  }

  const updated = await db.eventRegistration.update({
    where: { id: next.id },
    data: {
      confirmedAt: new Date(),
      status: "confirmed",
      statusUpdatedAt: new Date(),
      waitlistPosition: null
    }
  });

  await Promise.all([
    resequenceWaitlist(eventId),
    recordEventRosterAction({
      actionType: "waitlist_promoted",
      actorUserId,
      eventId,
      eventTitle: event.title,
      reason,
      registrationId: updated.id
    }),
    sendEventRosterStatusNotification({
      eventId,
      eventTitle: event.title,
      status: "confirmed",
      userId: updated.userId
    })
  ]);

  return updated;
}

export async function updateRegistrationStatus(input: {
  actorUserId: string;
  eventId: string;
  reason: string;
  registrationId: string;
  status: "attended" | "cancelled" | "confirmed" | "missed" | "waitlisted";
}) {
  const registration = await db.eventRegistration.findUnique({
    where: { id: input.registrationId },
    include: {
      event: true
    }
  });

  if (!registration || registration.eventId !== input.eventId) {
    throw new NotFoundError("Event registration not found.");
  }

  let waitlistPosition: number | null = null;
  if (input.status === "waitlisted") {
    waitlistPosition = await getNextWaitlistPosition(input.eventId);
  }

  if (input.status === "confirmed") {
    const confirmedCount = await db.eventRegistration.count({
      where: {
        eventId: input.eventId,
        id: { not: registration.id },
        status: {
          in: ["confirmed", "attended", "missed"]
        }
      }
    });

    if (confirmedCount >= registration.event.capacity) {
      throw new ConflictError("No capacity remains for a confirmed registration.");
    }
  }

  const updated = await db.eventRegistration.update({
    where: { id: registration.id },
    data: {
      cancelledAt: input.status === "cancelled" ? new Date() : null,
      confirmedAt: input.status === "confirmed" ? new Date() : registration.confirmedAt,
      status: input.status,
      statusUpdatedAt: new Date(),
      waitlistPosition
    }
  });

  await Promise.all([
    recordEventRosterAction({
      actionType: `registration_${input.status}`,
      actorUserId: input.actorUserId,
      eventId: input.eventId,
      eventTitle: registration.event.title,
      reason: input.reason,
      registrationId: updated.id
    }),
    sendEventRosterStatusNotification({
      eventId: input.eventId,
      eventTitle: registration.event.title,
      status: input.status,
      userId: updated.userId
    })
  ]);

  if (input.status === "cancelled") {
    await promoteNextWaitlisted(
      input.eventId,
      input.actorUserId,
      `Promotion automatique après annulation. ${input.reason}`
    );
  } else if (input.status === "waitlisted") {
    await resequenceWaitlist(input.eventId);
  }

  return updated;
}
