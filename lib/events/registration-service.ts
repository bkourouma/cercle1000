import { db } from "@/lib/db";
import { hasActivePremiumEntitlement } from "@/lib/billing/entitlement-service";
import { ForbiddenError, NotFoundError } from "@/lib/errors";

export async function listEvents(userId?: string) {
  let events;

  try {
    events = await db.event.findMany({
      where: { status: "published" },
      include: {
        registrations: true
      },
      orderBy: [{ startsAt: "asc" }]
    });
  } catch {
    return [];
  }

  const hasPremium = userId ? await hasActivePremiumEntitlement(userId) : false;

  return events.map((event) => ({
    accessPolicy: event.accessPolicy,
    capacity: event.capacity,
    eligible: event.accessPolicy !== "premium" || hasPremium,
    eventType: event.eventType,
    id: event.id,
    remainingSeats: Math.max(0, event.capacity - event.registrations.length),
    slug: event.slug,
    startsAt: event.startsAt.toISOString(),
    title: event.title
  }));
}

export async function registerForEvent(userId: string, eventId: string) {
  const event = await db.event.findUnique({
    where: { id: eventId },
    include: {
      registrations: true
    }
  });

  if (!event) {
    throw new NotFoundError("Event not found.");
  }

  if (event.accessPolicy === "premium" && !(await hasActivePremiumEntitlement(userId))) {
    throw new ForbiddenError("Premium access is required for this event.");
  }

  return db.eventRegistration.upsert({
    where: {
      eventId_userId: {
        eventId,
        userId
      }
    },
    update: {
      status: event.registrations.length < event.capacity ? "confirmed" : "waitlisted"
    },
    create: {
      eventId,
      sourceType: "member_registration",
      status: event.registrations.length < event.capacity ? "confirmed" : "waitlisted",
      userId
    }
  });
}
