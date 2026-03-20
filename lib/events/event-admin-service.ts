import { db } from "@/lib/db";
import { queueNotification } from "@/lib/notifications/service";
import type { EventAdminInput } from "@/lib/validation/admin";

export async function listAdminEvents() {
  return db.event.findMany({
    orderBy: [{ startsAt: "asc" }]
  });
}

export async function upsertAdminEvent(input: EventAdminInput, actorUserId: string) {
  const event = await db.event.upsert({
    where: { slug: input.slug },
    update: {
      accessPolicy: input.accessPolicy,
      capacity: input.capacity,
      endsAt: input.endsAt ? new Date(input.endsAt) : null,
      eventType: input.eventType,
      locationType: input.locationType,
      locationValue: input.locationValue,
      startsAt: new Date(input.startsAt),
      status: input.status,
      title: input.title
    },
    create: {
      accessPolicy: input.accessPolicy,
      capacity: input.capacity,
      endsAt: input.endsAt ? new Date(input.endsAt) : null,
      eventType: input.eventType,
      locationType: input.locationType,
      locationValue: input.locationValue,
      slug: input.slug,
      startsAt: new Date(input.startsAt),
      status: input.status,
      title: input.title
    }
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_event_saved",
    payloadSummary: `Evenement enregistre: ${event.title}`
  });

  return event;
}
