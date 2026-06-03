import type { EventRegistrationStatus, Prisma } from "@prisma/client";

import { db } from "@/lib/db";
import { hasActivePremiumEntitlement } from "@/lib/billing/entitlement-service";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "@/lib/errors";
import { sendEventRegistrationNotification } from "@/lib/events/notification-service";
import { getNextWaitlistPosition } from "@/lib/events/waitlist-service";

const occupiedStatuses: EventRegistrationStatus[] = ["confirmed", "attended", "missed"];
type EventWithRegistrations = Prisma.EventGetPayload<{
  include: {
    registrations: true;
  };
}>;

async function isEligibleForEvent(userId: string | undefined, accessPolicy: string) {
  if (!userId) {
    return accessPolicy !== "premium";
  }

  if (accessPolicy !== "premium") {
    return true;
  }

  return hasActivePremiumEntitlement(userId);
}

function isRegistrationOpen(input: {
  registrationClosesAt: Date | null;
  registrationOpensAt: Date | null;
  status: string;
}) {
  const now = new Date();

  if (input.status !== "published") {
    return false;
  }

  if (input.registrationOpensAt && input.registrationOpensAt > now) {
    return false;
  }

  if (input.registrationClosesAt && input.registrationClosesAt < now) {
    return false;
  }

  return true;
}

function mapEventSummary(
  event: EventWithRegistrations,
  userId?: string
) {
  const userRegistration = userId
    ? event.registrations.find((registration) => registration.userId === userId)
    : null;
  const confirmedCount = event.registrations.filter((registration) =>
    occupiedStatuses.includes(registration.status)
  ).length;
  const remainingSeats = Math.max(0, event.capacity - confirmedCount);

  return {
    accessPolicy: event.accessPolicy,
    canRegister: !userRegistration && remainingSeats > 0,
    capacity: event.capacity,
    description: event.description,
    eligible: userRegistration ? true : undefined,
    eventType: event.eventType,
    id: event.id,
    locationType: event.locationType,
    locationValue: event.locationValue,
    registrationStatus: userRegistration?.status ?? null,
    remainingSeats,
    replayAvailable: Boolean(event.replayUrl && event.replayPublishedAt),
    slug: event.slug,
    startsAt: event.startsAt.toISOString(),
    summary: event.summary,
    title: event.title
  };
}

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

  return events.map((event) => {
    const item = mapEventSummary(event, userId);
    return {
      ...item,
      eligible: event.accessPolicy !== "premium" || hasPremium
    };
  });
}

export async function getMemberRegistrations(userId: string) {
  const registrations = await db.eventRegistration.findMany({
    where: { userId },
    include: {
      event: true
    },
    orderBy: [{ createdAt: "desc" }]
  });

  return registrations.map((registration) => ({
    eventId: registration.eventId,
    eventSlug: registration.event.slug,
    eventTitle: registration.event.title,
    replayAvailable: Boolean(registration.event.replayUrl && registration.event.replayPublishedAt),
    startsAt: registration.event.startsAt.toISOString(),
    status: registration.status,
    waitlistPosition: registration.waitlistPosition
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
    throw new NotFoundError("Événement introuvable.");
  }

  if (!(await isEligibleForEvent(userId, event.accessPolicy))) {
    throw new ForbiddenError("Un accès premium est requis pour cet événement.");
  }

  if (!isRegistrationOpen(event)) {
    throw new BadRequestError("Les inscriptions ne sont pas ouvertes pour cet événement.");
  }

  const existing = event.registrations.find((registration) => registration.userId === userId);

  if (existing && ["confirmed", "waitlisted", "attended"].includes(existing.status)) {
    throw new ConflictError("Vous avez déjà une inscription active pour cet événement.");
  }

  const confirmedCount = event.registrations.filter((registration) =>
    occupiedStatuses.includes(registration.status)
  ).length;
  const nextStatus = confirmedCount < event.capacity ? "confirmed" : "waitlisted";
  const waitlistPosition = nextStatus === "waitlisted" ? await getNextWaitlistPosition(event.id) : null;

  const registration = await db.eventRegistration.upsert({
    where: {
      eventId_userId: {
        eventId,
        userId
      }
    },
    update: {
      cancelledAt: null,
      confirmedAt: nextStatus === "confirmed" ? new Date() : null,
      sourceType: "member_registration",
      status: nextStatus,
      statusUpdatedAt: new Date(),
      waitlistPosition
    },
    create: {
      confirmedAt: nextStatus === "confirmed" ? new Date() : null,
      eventId,
      sourceType: "member_registration",
      status: nextStatus,
      statusUpdatedAt: new Date(),
      userId,
      waitlistPosition
    }
  });

  await sendEventRegistrationNotification({
    eventId: event.id,
    eventTitle: event.title,
    status: nextStatus,
    userId
  });

  return registration;
}
