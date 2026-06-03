import { queueNotification } from "@/lib/notifications/service";
import { getEventRegistrationLabel } from "@/lib/events/status";

export async function sendEventRegistrationNotification(input: {
  eventId: string;
  eventTitle: string;
  status: "confirmed" | "waitlisted";
  userId: string;
}) {
  return queueNotification({
    actionUrl: `/evenements-membre`,
    channel: "in_app",
    payloadSummary: `Votre inscription à "${input.eventTitle}" est ${getEventRegistrationLabel(input.status)}.`,
    referenceId: input.eventId,
    referenceType: "event",
    type: `event_${input.status}`,
    userId: input.userId
  });
}

export async function sendEventRosterStatusNotification(input: {
  eventId: string;
  eventTitle: string;
  status: "attended" | "cancelled" | "confirmed" | "missed" | "waitlisted";
  userId: string;
}) {
  return queueNotification({
    actionUrl: `/evenements-membre`,
    channel: "in_app",
    payloadSummary: `Mise à jour de votre événement "${input.eventTitle}" : ${getEventRegistrationLabel(input.status)}.`,
    referenceId: input.eventId,
    referenceType: "event",
    type: `event_${input.status}`,
    userId: input.userId
  });
}

export async function sendEventReplayNotification(input: {
  eventId: string;
  eventTitle: string;
  userId: string;
}) {
  return queueNotification({
    actionUrl: `/evenements-membre`,
    channel: "in_app",
    payloadSummary: `Le replay de "${input.eventTitle}" est maintenant disponible.`,
    referenceId: input.eventId,
    referenceType: "event",
    type: "event_replay_available",
    userId: input.userId
  });
}
