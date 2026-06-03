import type { ReferralAttributionStatus, ReferralRewardStatus } from "@prisma/client";

const referralStatusLabels: Record<ReferralAttributionStatus, string> = {
  pending_qualification: "En attente de qualification",
  qualified: "Qualifié",
  cancelled: "Annulé",
  revoked: "Révoqué"
};

const rewardStatusLabels: Record<ReferralRewardStatus, string> = {
  pending: "En attente",
  granted: "Accordé",
  used: "Utilisé",
  cancelled: "Annulé",
  revoked: "Révoqué"
};

export function getReferralStatusLabel(status: ReferralAttributionStatus) {
  return referralStatusLabels[status];
}

export function getRewardStatusLabel(status: ReferralRewardStatus) {
  return rewardStatusLabels[status];
}

export function getReferralMilestoneMessage(input: {
  qualifyingPaymentStatus?: string | null;
  rewardStatuses?: ReferralRewardStatus[];
  status: ReferralAttributionStatus;
}) {
  if (input.status === "qualified") {
    return input.rewardStatuses?.includes("granted")
      ? "Le filleul a validé son premier achat et les récompenses sont disponibles."
      : "Le filleul a validé son premier achat. La récompense est en cours de finalisation.";
  }

  if (input.status === "cancelled") {
    return "Ce parrainage ne comptera plus pour le programme actuel.";
  }

  if (input.status === "revoked") {
    return "Ce parrainage a été révoqué après contrôle ou ajustement.";
  }

  if (input.qualifyingPaymentStatus === "pending_confirmation") {
    return "L'inscription est enregistrée. La qualification attend le premier paiement confirmé.";
  }

  return "Le membre parrainé est inscrit. La qualification se fera au premier achat éligible.";
}
