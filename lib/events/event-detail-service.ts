import type { Prisma } from "@prisma/client";

import { db } from "@/lib/db";
import { hasActivePremiumEntitlement } from "@/lib/billing/entitlement-service";
import { NotFoundError } from "@/lib/errors";

type EventDetailRecord = Prisma.EventGetPayload<{
  include: {
    agendaItems: true;
    registrations: true;
    speakers: true;
  };
}>;

function canSeeReplay(input: {
  hasPremium: boolean;
  registrationStatus: string | null;
  replayPublishedAt: Date | null;
  replayUrl: string | null;
  accessPolicy: string;
}) {
  if (!input.replayPublishedAt || !input.replayUrl) {
    return false;
  }

  if (input.accessPolicy === "premium" && !input.hasPremium) {
    return false;
  }

  return input.registrationStatus ? ["confirmed", "attended", "missed"].includes(input.registrationStatus) : false;
}

export async function getEventDetailForUser(slug: string, userId?: string) {
  const event = await db.event.findUnique({
    where: { slug },
    include: {
      agendaItems: {
        orderBy: [{ sortOrder: "asc" }]
      },
      registrations: true,
      speakers: {
        orderBy: [{ sortOrder: "asc" }]
      }
    }
  });

  if (!event) {
    throw new NotFoundError("Event not found.");
  }

  return mapEventDetail(event, userId);
}

export async function getEventDetailByIdForUser(eventId: string, userId?: string) {
  const event = await db.event.findUnique({
    where: { id: eventId },
    include: {
      agendaItems: {
        orderBy: [{ sortOrder: "asc" }]
      },
      registrations: true,
      speakers: {
        orderBy: [{ sortOrder: "asc" }]
      }
    }
  });

  if (!event) {
    throw new NotFoundError("Event not found.");
  }

  return mapEventDetail(event, userId);
}

async function mapEventDetail(
  event: EventDetailRecord,
  userId?: string
) {
  const userRegistration = userId
    ? event.registrations.find((registration) => registration.userId === userId)
    : null;
  const confirmedCount = event.registrations.filter((registration) =>
    ["confirmed", "attended", "missed"].includes(registration.status)
  ).length;
  const remainingSeats = Math.max(0, event.capacity - confirmedCount);
  const hasPremium = userId ? await hasActivePremiumEntitlement(userId) : false;
  const eligible = event.accessPolicy !== "premium" || hasPremium;

  return {
    accessPolicy: event.accessPolicy,
    agendaItems: event.agendaItems.map((item) => ({
      description: item.description,
      endsAt: item.endsAt?.toISOString() ?? null,
      id: item.id,
      startsAt: item.startsAt?.toISOString() ?? null,
      title: item.title
    })),
    canRegister:
      eligible &&
      event.status === "published" &&
      !userRegistration &&
      (!event.registrationOpensAt || event.registrationOpensAt <= new Date()) &&
      (!event.registrationClosesAt || event.registrationClosesAt >= new Date()),
    capacity: event.capacity,
    description: event.description,
    eligible,
    endsAt: event.endsAt?.toISOString() ?? null,
    eventType: event.eventType,
    id: event.id,
    locationType: event.locationType,
    locationValue: event.locationValue,
    registrationClosesAt: event.registrationClosesAt?.toISOString() ?? null,
    registrationOpensAt: event.registrationOpensAt?.toISOString() ?? null,
    registrationStatus: userRegistration?.status ?? null,
    replayAvailable: canSeeReplay({
      accessPolicy: event.accessPolicy,
      hasPremium,
      registrationStatus: userRegistration?.status ?? null,
      replayPublishedAt: event.replayPublishedAt,
      replayUrl: event.replayUrl
    }),
    replayPublishedAt: event.replayPublishedAt?.toISOString() ?? null,
    replayUrl: canSeeReplay({
      accessPolicy: event.accessPolicy,
      hasPremium,
      registrationStatus: userRegistration?.status ?? null,
      replayPublishedAt: event.replayPublishedAt,
      replayUrl: event.replayUrl
    })
      ? event.replayUrl
      : null,
    remainingSeats,
    slug: event.slug,
    speakers: event.speakers.map((speaker) => ({
      bioSummary: speaker.bioSummary,
      displayName: speaker.displayName,
      id: speaker.id,
      roleLabel: speaker.roleLabel
    })),
    startsAt: event.startsAt.toISOString(),
    summary: event.summary,
    title: event.title,
    waitlistPosition: userRegistration?.waitlistPosition ?? null
  };
}
