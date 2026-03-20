import { db } from "@/lib/db";
import { queueNotification } from "@/lib/notifications/service";
import type { ResourceAdminInput } from "@/lib/validation/admin";

export async function listAdminResources() {
  return db.resource.findMany({
    orderBy: [{ title: "asc" }]
  });
}

export async function upsertAdminResource(input: ResourceAdminInput, actorUserId: string) {
  const resource = await db.resource.upsert({
    where: { slug: input.slug },
    update: {
      accessPolicy: input.accessPolicy,
      assetUrl: input.assetUrl,
      format: input.format,
      professionTags: input.professionTags,
      resourceType: input.resourceType,
      status: input.status,
      themeTags: input.themeTags,
      title: input.title
    },
    create: {
      accessPolicy: input.accessPolicy,
      assetUrl: input.assetUrl,
      format: input.format,
      professionTags: input.professionTags,
      resourceType: input.resourceType,
      slug: input.slug,
      status: input.status,
      themeTags: input.themeTags,
      title: input.title
    }
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_resource_saved",
    payloadSummary: `Ressource enregistree: ${resource.title}`
  });

  return resource;
}
