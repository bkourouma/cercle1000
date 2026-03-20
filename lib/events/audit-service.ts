import { db } from "@/lib/db";
import { queueNotification } from "@/lib/notifications/service";
import { logInfo } from "@/lib/logging";
import { buildEventRosterSummary } from "@/lib/events/status";

export async function recordEventRosterAction(input: {
  actorUserId: string;
  actionType: string;
  eventId: string;
  eventTitle: string;
  reason: string;
  registrationId?: string | null;
}) {
  const action = await db.eventRosterAction.create({
    data: {
      actionType: input.actionType,
      actorUserId: input.actorUserId,
      eventId: input.eventId,
      reason: input.reason,
      registrationId: input.registrationId ?? null
    }
  });

  const summary = buildEventRosterSummary(input.actionType, input.eventTitle);
  logInfo(summary, {
    actorUserId: input.actorUserId,
    eventId: input.eventId,
    reason: input.reason,
    registrationId: input.registrationId ?? null
  });

  await queueNotification({
    channel: "in_app",
    payloadSummary: `${summary}. ${input.reason}`,
    referenceId: input.registrationId ?? input.eventId,
    referenceType: input.registrationId ? "event_registration" : "event",
    type: "admin_event_operation",
    userId: input.actorUserId
  });

  return action;
}
