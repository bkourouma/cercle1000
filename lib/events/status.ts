import type { EventRegistrationStatus } from "@prisma/client";

export function getEventAccessLabel(accessPolicy: string) {
  return accessPolicy === "premium"
    ? "Premium"
    : accessPolicy === "member"
      ? "Membre"
      : "Libre";
}

export function getEventRegistrationLabel(status: EventRegistrationStatus) {
  switch (status) {
    case "confirmed":
      return "Confirme";
    case "waitlisted":
      return "Liste d'attente";
    case "cancelled":
      return "Annule";
    case "attended":
      return "Present";
    case "missed":
      return "Absent";
    default:
      return "En attente";
  }
}

export function buildEventRosterSummary(actionType: string, eventTitle: string) {
  return `Operation evenement ${actionType}: ${eventTitle}`;
}
