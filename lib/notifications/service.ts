import { db } from "@/lib/db";
import { logError, logInfo, logWarn } from "@/lib/logging";

export type NotificationPayload = {
  actionUrl?: string;
  channel: "email" | "in_app";
  payloadSummary: string;
  referenceId?: string;
  referenceType?: string;
  status?: "queued" | "sent" | "failed";
  type: string;
  userId: string;
};

function normalizeSummary(payloadSummary: string) {
  return payloadSummary.replace(/\s+/g, " ").trim().slice(0, 280);
}

function shouldMarkAsSent(channel: NotificationPayload["channel"]) {
  return channel === "in_app" || process.env.EMAIL_PROVIDER_MODE === "log";
}

export async function queueNotification(payload: NotificationPayload) {
  const payloadSummary = normalizeSummary(payload.payloadSummary);
  const status = payload.status ?? (shouldMarkAsSent(payload.channel) ? "sent" : "queued");
  const sentAt = status === "sent" ? new Date() : null;

  try {
    const existing = await db.notification.findFirst({
      where: {
        actionUrl: payload.actionUrl,
        channel: payload.channel,
        payloadSummary,
        referenceId: payload.referenceId,
        referenceType: payload.referenceType,
        status: {
          in: ["queued", "sent"]
        },
        type: payload.type,
        userId: payload.userId
      },
      orderBy: [{ createdAt: "desc" }]
    });

    if (existing) {
      logWarn("Notification deduplicated", {
        channel: payload.channel,
        notificationId: existing.id,
        type: payload.type,
        userId: payload.userId
      });
      return existing;
    }

    const created = await db.notification.create({
      data: {
        channel: payload.channel,
        actionUrl: payload.actionUrl,
        payloadSummary,
        referenceId: payload.referenceId,
        referenceType: payload.referenceType,
        sentAt,
        status,
        type: payload.type,
        userId: payload.userId
      }
    });

    logInfo("Notification queued", {
      channel: payload.channel,
      notificationId: created.id,
      status,
      type: payload.type,
      userId: payload.userId
    });

    return created;
  } catch (error) {
    logError("Notification queue failed", {
      channel: payload.channel,
      error: error instanceof Error ? error.message : "unknown",
      type: payload.type,
      userId: payload.userId
    });
    return null;
  }
}

export async function listUserNotifications(userId: string) {
  return db.notification.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }],
    take: 20
  });
}

export async function sendEmailVerificationNotification(
  userId: string,
  email: string,
  verificationUrl: string
) {
  return queueNotification({
    channel: "email",
    payloadSummary: `Lien de vérification envoyé à ${email}: ${verificationUrl}`,
    type: "email_verification",
    userId
  });
}

export async function sendWelcomeNotification(userId: string, email: string) {
  return queueNotification({
    channel: "email",
    payloadSummary: `Bienvenue envoyé à ${email}`,
    type: "welcome",
    userId
  });
}

export async function sendPasswordResetNotification(userId: string, email: string, resetUrl: string) {
  return queueNotification({
    channel: "email",
    payloadSummary: `Lien de réinitialisation envoyé à ${email}: ${resetUrl}`,
    type: "password_reset",
    userId
  });
}

export async function sendPaymentStatusNotification(input: {
  amount: number;
  currency: string;
  offerName: string;
  receiptUrl?: string | null;
  status: "cancelled" | "confirmed" | "failed" | "refunded";
  userId: string;
}) {
  const receiptLabel = input.receiptUrl ? ` Reçu: ${input.receiptUrl}` : "";

  return queueNotification({
    channel: "email",
    payloadSummary: `Paiement ${input.status} pour ${input.offerName} (${input.amount} ${input.currency}).${receiptLabel}`,
    type: `payment_${input.status}`,
    userId: input.userId
  });
}

export async function sendReferralMilestoneNotification(input: {
  milestone: "adjusted" | "qualified" | "revoked";
  rewardLabel?: string;
  userId: string;
}) {
  const suffix = input.rewardLabel ? ` ${input.rewardLabel}` : "";

  return queueNotification({
    channel: "email",
    payloadSummary: `Mise à jour du parrainage: ${input.milestone}.${suffix}`,
    type: `referral_${input.milestone}`,
    userId: input.userId
  });
}

export async function sendCertificateIssuedNotification(input: {
  certificateNumber: string;
  courseTitle: string;
  pdfAssetUrl: string;
  userId: string;
}) {
  return queueNotification({
    channel: "email",
    payloadSummary: `Certificat émis pour ${input.courseTitle}. Référence ${input.certificateNumber}. Téléchargement: ${input.pdfAssetUrl}`,
    type: "certificate_issued",
    userId: input.userId
  });
}
