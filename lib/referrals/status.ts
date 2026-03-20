import type { ReferralAttributionStatus, ReferralRewardStatus } from "@prisma/client";

const referralStatusLabels: Record<ReferralAttributionStatus, string> = {
  pending_qualification: "En attente de qualification",
  qualified: "Qualifie",
  cancelled: "Annule",
  revoked: "Revoque"
};

const rewardStatusLabels: Record<ReferralRewardStatus, string> = {
  pending: "En attente",
  granted: "Accorde",
  used: "Utilise",
  cancelled: "Annule",
  revoked: "Revoque"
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
      ? "Le filleul a valide son premier achat et les recompenses sont disponibles."
      : "Le filleul a valide son premier achat. La recompense est en cours de finalisation.";
  }

  if (input.status === "cancelled") {
    return "Ce parrainage ne comptera plus pour le programme actuel.";
  }

  if (input.status === "revoked") {
    return "Ce parrainage a ete revoque apres controle ou ajustement.";
  }

  if (input.qualifyingPaymentStatus === "pending_confirmation") {
    return "L'inscription est enregistree. La qualification attend le premier paiement confirme.";
  }

  return "Le membre parraine est inscrit. La qualification se fera au premier achat eligible.";
}
