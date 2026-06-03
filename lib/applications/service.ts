// Existing dependencies reused: Prisma client, current notification queue and Auth.js user roles.
import { db } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import { queueNotification } from "@/lib/notifications/service";
import type { ApplicationInput, ApplicationReviewInput } from "@/lib/validation/cercle";

function normalizeEmail(email: string) {
  return email.toLowerCase().trim();
}

async function nextMemberNumber() {
  const latestMember = await db.user.findFirst({
    where: { memberNumber: { not: null } },
    orderBy: [{ memberNumber: "desc" }],
    select: { memberNumber: true }
  });

  return (latestMember?.memberNumber ?? 0) + 1;
}

export async function submitApplication(input: ApplicationInput) {
  const email = normalizeEmail(input.email);
  const existingUser = await db.user.findUnique({
    where: { email },
    select: { id: true, primaryRole: true }
  });
  const existingApplication = existingUser
    ? await db.application.findUnique({ where: { userId: existingUser.id } })
    : await db.application.findFirst({
        where: { email },
        orderBy: [{ createdAt: "desc" }]
      });

  const data = {
    city: input.city.trim(),
    communityImpact: input.communityImpact.trim(),
    country: input.country.trim(),
    educationLevel: input.educationLevel.trim(),
    email,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    motivation: input.motivation.trim(),
    profession: input.profession.trim(),
    status: "pending" as const,
    usagePlan: input.usagePlan.trim(),
    userId: existingUser?.id ?? null
  };

  const application = existingApplication
    ? await db.application.update({
        where: { id: existingApplication.id },
        data: {
          ...data,
          reviewedAt: null,
          reviewNote: null
        }
      })
    : await db.application.create({ data });

  if (existingUser) {
    await db.user.update({
      where: { id: existingUser.id },
      data: {
        memberStatus: "pending",
        primaryRole: existingUser.primaryRole === "subscriber" ? "candidate" : existingUser.primaryRole
      }
    });

    await queueNotification({
      channel: "email",
      payloadSummary:
        "Votre candidature au Cercle des 1000 est bien reçue. Nous revenons vers vous dans les 7 jours.",
      type: "application_received",
      userId: existingUser.id
    });
  }

  return application;
}

export async function listApplications() {
  return db.application.findMany({
    include: {
      user: {
        include: { profile: true }
      }
    },
    orderBy: [{ createdAt: "desc" }],
    take: 100
  });
}

export async function reviewApplication(
  applicationId: string,
  input: ApplicationReviewInput,
  actorUserId: string
) {
  const application = await db.application.findUnique({
    where: { id: applicationId }
  });

  if (!application) {
    throw new NotFoundError("Candidature introuvable.");
  }

  const reviewed = await db.application.update({
    where: { id: applicationId },
    data: {
      reviewedAt: input.status === "pending" ? null : new Date(),
      reviewNote: input.reviewNote || null,
      status: input.status
    }
  });

  if (application.userId) {
    const userUpdate =
      input.status === "approved"
        ? {
            memberCohort: `Promotion ${new Date().getFullYear()}`,
            memberNumber: await nextMemberNumber(),
            memberStatus: "approved" as const,
            primaryRole: "member_free" as const
          }
        : input.status === "rejected"
          ? { memberStatus: "rejected" as const }
          : { memberStatus: "pending" as const };

    await db.user.update({
      where: { id: application.userId },
      data: userUpdate
    });

    await queueNotification({
      channel: "email",
      payloadSummary:
        input.status === "approved"
          ? "Votre candidature au Cercle des 1000 est approuvée. Bienvenue dans la communauté."
          : input.status === "rejected"
            ? "Votre candidature au Cercle des 1000 a été examinée. Merci pour votre engagement."
            : "Votre candidature au Cercle des 1000 reste en cours d'examen.",
      type: `application_${input.status}`,
      userId: application.userId
    });
  }

  await queueNotification({
    channel: "in_app",
    payloadSummary: `Candidature ${reviewed.email} mise à jour: ${reviewed.status}`,
    type: "admin_application_reviewed",
    userId: actorUserId
  });

  return reviewed;
}
