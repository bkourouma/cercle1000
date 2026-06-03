// Existing dependencies reused: Prisma client, Node crypto, current notification logging pattern, Kit newsletter API.
import { createHash, randomBytes } from "crypto";

import { db } from "@/lib/db";
import { AppError, BadRequestError, NotFoundError } from "@/lib/errors";
import { logInfo, logWarn } from "@/lib/logging";
import {
  addKitSubscriberToForm,
  createKitBroadcastDraft,
  createOrUpdateKitSubscriber,
  getKitNewsletterConfig,
  listKitFormSubscribers,
  type KitSubscriber,
  type KitSubscriberState
} from "@/lib/newsletter/kit";
import type { NewsletterSubscribeInput } from "@/lib/validation/cercle";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_BASE_URL || "http://localhost:3000";
}

function normalizeNewsletterText(value: string) {
  return value.replace(/\r\n/g, "\n").trim();
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function errorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "unknown";
}

function mapKitStateToOptInStatus(state: KitSubscriberState) {
  if (state === "active") {
    return "confirmed" as const;
  }

  if (state === "inactive") {
    return "pending" as const;
  }

  return "unsubscribed" as const;
}

async function syncKitSubscriberLocally(subscriber: KitSubscriber, fallbackName?: string | null) {
  const email = subscriber.email_address.toLowerCase().trim();
  const optInStatus = mapKitStateToOptInStatus(subscriber.state);
  const isActive = optInStatus !== "unsubscribed";
  const now = new Date();

  await db.newsletterSubscriber.upsert({
    where: { email },
    update: {
      confirmationTokenHash: null,
      confirmedAt: optInStatus === "confirmed" ? now : null,
      isActive,
      name: subscriber.first_name?.trim() || fallbackName?.trim() || null,
      optInStatus,
      unsubscribedAt: optInStatus === "unsubscribed" ? now : null
    },
    create: {
      confirmationTokenHash: null,
      confirmedAt: optInStatus === "confirmed" ? now : null,
      email,
      isActive,
      name: subscriber.first_name?.trim() || fallbackName?.trim() || null,
      optInStatus,
      unsubscribedAt: optInStatus === "unsubscribed" ? now : null
    }
  });
}

async function subscribeToLocalNewsletter(input: NewsletterSubscribeInput) {
  const email = input.email.toLowerCase().trim();
  const token = randomBytes(32).toString("hex");
  const confirmationTokenHash = hashToken(token);

  const subscriber = await db.newsletterSubscriber.upsert({
    where: { email },
    update: {
      confirmationTokenHash,
      isActive: true,
      name: input.name || null,
      optInStatus: "pending",
      unsubscribedAt: null
    },
    create: {
      confirmationTokenHash,
      email,
      name: input.name || null
    }
  });

  const confirmationUrl = `${siteUrl()}/api/newsletter/confirm?token=${token}`;

  logInfo("Newsletter double opt-in requested", {
    confirmationUrl,
    subscriberId: subscriber.id
  });

  return {
    confirmationUrl,
    email: subscriber.email,
    message:
      "Merci. Un lien de confirmation vient d'être préparé pour valider votre inscription.",
    provider: "local" as const,
    requiresConfirmation: true,
    status: subscriber.optInStatus
  };
}

async function subscribeToKitNewsletter(
  input: NewsletterSubscribeInput,
  options: { referrer?: string | null } = {}
) {
  const email = input.email.toLowerCase().trim();
  const firstName = input.name?.trim() || null;

  await createOrUpdateKitSubscriber({
    emailAddress: email,
    firstName
  });

  const subscriber = await addKitSubscriberToForm({
    emailAddress: email,
    referrer: options.referrer ?? null
  });

  await syncKitSubscriberLocally(subscriber, firstName);

  const status = mapKitStateToOptInStatus(subscriber.state);
  const requiresConfirmation = subscriber.state === "inactive";

  logInfo("Newsletter subscription synced with Kit", {
    email,
    kitSubscriberId: subscriber.id,
    state: subscriber.state
  });

  return {
    email,
    message: requiresConfirmation
      ? "Merci. Kit vient de vous envoyer un email de confirmation pour valider votre inscription."
      : "Votre inscription a bien été enregistrée dans Kit.",
    provider: "kit" as const,
    requiresConfirmation,
    status
  };
}

export async function subscribeToNewsletter(
  input: NewsletterSubscribeInput,
  options: { referrer?: string | null } = {}
) {
  const kitConfig = getKitNewsletterConfig();

  if (kitConfig.enabled) {
    if (kitConfig.invalidFormId || !kitConfig.hasFormId) {
      throw new AppError(
        "La newsletter Kit n'est pas complètement configurée. Ajoutez KIT_NEWSLETTER_FORM_ID côté serveur.",
        503,
        "KIT_FORM_NOT_CONFIGURED"
      );
    }

    return subscribeToKitNewsletter(input, options);
  }

  return subscribeToLocalNewsletter(input);
}

export async function confirmNewsletterSubscription(token: string) {
  const confirmationTokenHash = hashToken(token);
  const subscriber = await db.newsletterSubscriber.findUnique({
    where: { confirmationTokenHash }
  });

  if (!subscriber) {
    throw new NotFoundError("Lien de confirmation invalide ou déjà utilisé.");
  }

  const confirmed = await db.newsletterSubscriber.update({
    where: { id: subscriber.id },
    data: {
      confirmationTokenHash: null,
      confirmedAt: new Date(),
      isActive: true,
      optInStatus: "confirmed"
    }
  });

  logInfo("Newsletter subscription confirmed", {
    subscriberId: confirmed.id
  });

  return confirmed;
}

export async function listNewsletterSubscribers() {
  return db.newsletterSubscriber.findMany({
    orderBy: [{ createdAt: "desc" }],
    take: 100
  });
}

async function getLocalNewsletterMetrics() {
  const [total, confirmed, pending] = await Promise.all([
    db.newsletterSubscriber.count(),
    db.newsletterSubscriber.count({
      where: { optInStatus: "confirmed" }
    }),
    db.newsletterSubscriber.count({
      where: { optInStatus: "pending" }
    })
  ]);

  return {
    confirmed,
    pending,
    total
  };
}

export async function getNewsletterMetrics() {
  const kitConfig = getKitNewsletterConfig();

  if (!kitConfig.enabled || kitConfig.invalidFormId || !kitConfig.hasFormId) {
    const localMetrics = await getLocalNewsletterMetrics();

    return {
      ...localMetrics,
      provider: "local" as const,
      syncError: undefined,
      truncated: false
    };
  }

  try {
    const { subscribers, truncated } = await listKitFormSubscribers({
      maxItems: 10000,
      status: "all"
    });

    return {
      confirmed: subscribers.filter((subscriber) => subscriber.state === "active").length,
      pending: subscribers.filter((subscriber) => subscriber.state === "inactive").length,
      provider: "kit" as const,
      syncError: undefined,
      total: subscribers.length,
      truncated
    };
  } catch (error) {
    logWarn("Kit newsletter metrics fallback used", {
      error: errorMessage(error)
    });

    const localMetrics = await getLocalNewsletterMetrics();

    return {
      ...localMetrics,
      provider: "local" as const,
      syncError: errorMessage(error),
      truncated: false
    };
  }
}

export function newsletterPlainTextToHtml(value: string) {
  const normalized = normalizeNewsletterText(value);

  if (!normalized) {
    return "";
  }

  return normalized
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replaceAll("\n", "<br />")}</p>`)
    .join("\n");
}

export async function createNewsletterDraft(input: {
  adminUserId: string;
  body: string;
  previewText?: string;
  subject: string;
}) {
  const kitConfig = getKitNewsletterConfig();

  if (!kitConfig.enabled) {
    throw new AppError(
      "Kit n'est pas configuré. Ajoutez KIT_API_KEY pour créer un brouillon directement dans Kit.",
      503,
      "KIT_API_KEY_MISSING"
    );
  }

  const subject = normalizeNewsletterText(input.subject);
  const body = normalizeNewsletterText(input.body);
  const previewText =
    normalizeNewsletterText(input.previewText ?? "").slice(0, 180) ||
    body.replace(/\s+/g, " ").slice(0, 140) ||
    subject;

  if (!subject) {
    throw new BadRequestError("Le sujet de la newsletter est obligatoire.");
  }

  if (!body) {
    throw new BadRequestError("Le contenu de la newsletter est obligatoire.");
  }

  const broadcast = await createKitBroadcastDraft({
    description: `Brouillon admin - ${subject}`,
    htmlContent: newsletterPlainTextToHtml(body),
    previewText,
    subject
  });

  await db.notification.create({
    data: {
      actionUrl: "https://app.kit.com",
      channel: "in_app",
      payloadSummary: `Brouillon Kit créé: ${subject}`,
      status: "sent",
      type: "admin_newsletter_draft_created",
      userId: input.adminUserId
    }
  });

  logInfo("Kit newsletter draft created", {
    adminUserId: input.adminUserId,
    broadcastId: broadcast.id,
    subject
  });

  return {
    broadcastId: broadcast.id,
    subject: broadcast.subject ?? subject
  };
}
