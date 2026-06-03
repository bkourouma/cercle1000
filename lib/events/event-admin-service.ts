import { db } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import { recordEventRosterAction } from "@/lib/events/audit-service";
import { publishEventReplay } from "@/lib/events/replay-service";
import type { EventAdminInput, EventOperationsInput } from "@/lib/validation/events";

function parseAgendaEntries(entries: string) {
  return entries
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [title, description] = line.split("|").map((item) => item.trim());
      return {
        description: description || null,
        sortOrder: index + 1,
        title
      };
    });
}

function parseSpeakerEntries(entries: string) {
  return entries
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [displayName, roleLabel, bioSummary] = line.split("|").map((item) => item.trim());
      return {
        bioSummary: bioSummary || null,
        displayName,
        roleLabel: roleLabel || "Intervenante",
        sortOrder: index + 1
      };
    });
}

export async function listAdminEvents() {
  const events = await db.event.findMany({
    include: {
      registrations: true
    },
    orderBy: [{ startsAt: "asc" }]
  });

  return events.map((event) => ({
    confirmedRegistrations: event.registrations.filter((item) =>
      ["confirmed", "attended", "missed"].includes(item.status)
    ).length,
    id: event.id,
    replayPublishedAt: event.replayPublishedAt,
    slug: event.slug,
    startsAt: event.startsAt,
    status: event.status,
    title: event.title,
    waitlistedRegistrations: event.registrations.filter((item) => item.status === "waitlisted").length
  }));
}

export async function getAdminEventBySlug(slug: string) {
  const event = await db.event.findUnique({
    where: { slug },
    include: {
      agendaItems: {
        orderBy: [{ sortOrder: "asc" }]
      },
      registrations: {
        include: {
          user: {
            include: {
              profile: true
            }
          }
        },
        orderBy: [{ waitlistPosition: "asc" }, { createdAt: "asc" }]
      },
      speakers: {
        orderBy: [{ sortOrder: "asc" }]
      }
    }
  });

  if (!event) {
    throw new NotFoundError("Événement introuvable.");
  }

  return event;
}

export async function deleteAdminEvent(eventId: string) {
  const event = await db.event.findUnique({
    where: { id: eventId },
    select: { id: true }
  });

  if (!event) {
    throw new NotFoundError("Evenement introuvable.");
  }

  await db.event.delete({
    where: { id: eventId }
  });
}

export async function upsertAdminEvent(input: EventAdminInput, actorUserId: string) {
  const agendaItems = parseAgendaEntries(input.agendaEntries);
  const speakers = parseSpeakerEntries(input.speakerEntries);

  const event = await db.event.upsert({
    where: { slug: input.slug },
    update: {
      accessPolicy: input.accessPolicy,
      capacity: input.capacity,
      description: input.description,
      endsAt: input.endsAt ? new Date(input.endsAt) : null,
      eventType: input.eventType,
      locationType: input.locationType,
      locationValue: input.locationValue,
      registrationClosesAt: input.registrationClosesAt ? new Date(input.registrationClosesAt) : null,
      registrationOpensAt: input.registrationOpensAt ? new Date(input.registrationOpensAt) : null,
      replayUrl: input.replayUrl ?? null,
      startsAt: new Date(input.startsAt),
      status: input.status,
      summary: input.summary,
      title: input.title,
      agendaItems: {
        deleteMany: {},
        create: agendaItems
      },
      speakers: {
        deleteMany: {},
        create: speakers
      }
    },
    create: {
      accessPolicy: input.accessPolicy,
      capacity: input.capacity,
      description: input.description,
      endsAt: input.endsAt ? new Date(input.endsAt) : null,
      eventType: input.eventType,
      locationType: input.locationType,
      locationValue: input.locationValue,
      registrationClosesAt: input.registrationClosesAt ? new Date(input.registrationClosesAt) : null,
      registrationOpensAt: input.registrationOpensAt ? new Date(input.registrationOpensAt) : null,
      replayUrl: input.replayUrl ?? null,
      slug: input.slug,
      startsAt: new Date(input.startsAt),
      status: input.status,
      summary: input.summary,
      title: input.title,
      agendaItems: {
        create: agendaItems
      },
      speakers: {
        create: speakers
      }
    }
  });

  await recordEventRosterAction({
    actionType: "event_saved",
    actorUserId,
    eventId: event.id,
    eventTitle: event.title,
    reason: "Événement créé ou mis à jour."
  });

  if (input.replayUrl) {
    await publishEventReplay({
      actorUserId,
      eventId: event.id,
      reason: "Replay publié depuis la fiche événement.",
      replayUrl: input.replayUrl
    });
  }

  return event;
}

export async function updateAdminEventOperations(
  eventId: string,
  input: EventOperationsInput & { reason: string },
  actorUserId: string
) {
  const event = await db.event.findUnique({
    where: { id: eventId }
  });

  if (!event) {
    throw new NotFoundError("Événement introuvable.");
  }

  const updated = await db.event.update({
    where: { id: eventId },
    data: {
      capacity: input.capacity ?? event.capacity,
      registrationClosesAt:
        input.registrationClosesAt !== undefined
          ? input.registrationClosesAt
            ? new Date(input.registrationClosesAt)
            : null
          : event.registrationClosesAt,
      registrationOpensAt:
        input.registrationOpensAt !== undefined
          ? input.registrationOpensAt
            ? new Date(input.registrationOpensAt)
            : null
          : event.registrationOpensAt,
      status: input.status ?? event.status
    }
  });

  await recordEventRosterAction({
    actionType: "event_updated",
    actorUserId,
    eventId: updated.id,
    eventTitle: updated.title,
    reason: input.reason
  });

  if (input.replayUrl) {
    await publishEventReplay({
      actorUserId,
      eventId: updated.id,
      reason: input.reason,
      replayUrl: input.replayUrl
    });
  }

  return updated;
}
