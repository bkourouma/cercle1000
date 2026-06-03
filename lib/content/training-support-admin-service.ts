import { db } from "@/lib/db";
import { queueNotification } from "@/lib/notifications/service";
import {
  getTrainingSupportResourceType,
  type TrainingSupportKind,
  trainingSupportResourceTypes
} from "@/lib/content/training-support-types";
import type { TrainingSupportAdminInput } from "@/lib/validation/admin";

function getTrainingSupportFormat(kind: TrainingSupportKind) {
  return kind === "pdf" ? "pdf" : "powerpoint";
}

export async function listTrainingSupports() {
  return db.resource.findMany({
    where: {
      resourceType: {
        in: [...trainingSupportResourceTypes]
      }
    },
    orderBy: [{ publishedAt: "desc" }, { title: "asc" }]
  });
}

export async function upsertTrainingSupport(
  input: TrainingSupportAdminInput,
  actorUserId: string
) {
  const accessPolicy = input.accessScope;
  const isMembersOnly = input.accessScope !== "free";

  const support = await db.resource.upsert({
    where: { slug: input.slug },
    update: {
      accessPolicy,
      assetUrl: input.assetUrl,
      description: input.description ?? null,
      durationSeconds: input.durationSeconds ?? null,
      format: getTrainingSupportFormat(input.supportKind),
      isFormation: true,
      isMembersOnly,
      professionTags: input.professionTags,
      publishedAt: input.publishedAt,
      resourceType: getTrainingSupportResourceType(input.supportKind),
      status: input.status,
      themeTags: input.themeTags,
      thumbnailUrl: input.thumbnailUrl ?? null,
      title: input.title
    },
    create: {
      accessPolicy,
      assetUrl: input.assetUrl,
      description: input.description ?? null,
      durationSeconds: input.durationSeconds ?? null,
      format: getTrainingSupportFormat(input.supportKind),
      isFormation: true,
      isMembersOnly,
      professionTags: input.professionTags,
      publishedAt: input.publishedAt,
      resourceType: getTrainingSupportResourceType(input.supportKind),
      slug: input.slug,
      status: input.status,
      themeTags: input.themeTags,
      thumbnailUrl: input.thumbnailUrl ?? null,
      title: input.title
    }
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_training_support_saved",
    payloadSummary: `Support de formation enregistré: ${support.title}`
  });

  return support;
}
