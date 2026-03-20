import type { CommunityVisibilityStatus } from "@prisma/client";

export function getCommunityVisibilityLabel(status: CommunityVisibilityStatus) {
  return status === "published" ? "Visible" : "Masque";
}

export function buildModerationSummary(actionType: "hide" | "restore", targetType: "post" | "reply") {
  return actionType === "hide"
    ? `${targetType === "post" ? "Post" : "Reponse"} masque par moderation`
    : `${targetType === "post" ? "Post" : "Reponse"} restaure par moderation`;
}
