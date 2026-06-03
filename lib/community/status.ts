import type { CommunityVisibilityStatus } from "@prisma/client";

export function getCommunityVisibilityLabel(status: CommunityVisibilityStatus) {
  return status === "published" ? "Visible" : "Masqué";
}

export function buildModerationSummary(actionType: "hide" | "restore", targetType: "post" | "reply") {
  return actionType === "hide"
    ? `${targetType === "post" ? "Publication" : "Réponse"} masquée par modération`
    : `${targetType === "post" ? "Publication" : "Réponse"} restaurée par modération`;
}
