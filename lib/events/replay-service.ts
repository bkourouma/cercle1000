import { db } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import { recordEventRosterAction } from "@/lib/events/audit-service";
import { sendEventReplayNotification } from "@/lib/events/notification-service";

export async function publishEventReplay(input: {
  actorUserId: string;
  eventId: string;
  reason: string;
  replayUrl: string;
}) {
  const event = await db.event.findUnique({
    where: { id: input.eventId },
    include: {
      registrations: true
    }
  });

  if (!event) {
    throw new NotFoundError("Event not found.");
  }

  const updated = await db.event.update({
    where: { id: input.eventId },
    data: {
      replayPublishedAt: new Date(),
      replayUrl: input.replayUrl
    }
  });

  const recipients = event.registrations.filter((item) =>
    ["confirmed", "attended", "missed"].includes(item.status)
  );

  await Promise.all([
    recordEventRosterAction({
      actionType: "replay_published",
      actorUserId: input.actorUserId,
      eventId: updated.id,
      eventTitle: updated.title,
      reason: input.reason
    }),
    ...recipients.map((registration) =>
      sendEventReplayNotification({
        eventId: updated.id,
        eventTitle: updated.title,
        userId: registration.userId
      })
    )
  ]);

  return updated;
}
