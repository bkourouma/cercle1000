import { db } from "@/lib/db";
import { queueNotification } from "@/lib/notifications/service";
import { trainingSupportResourceTypes } from "@/lib/content/training-support-types";
import type { ResourceAdminInput } from "@/lib/validation/admin";

function getResourceAssetUrl(input: ResourceAdminInput) {
  if (input.deliveryMode === "text") {
    return input.assetUrl ?? `/library/${input.slug}`;
  }

  if (!input.assetUrl) {
    throw new Error("Veuillez renseigner un lien ou téléverser un fichier pour cette ressource.");
  }

  return input.assetUrl;
}

function getResourceFormat(input: ResourceAdminInput) {
  if (input.deliveryMode === "text") {
    return "text";
  }

  if (input.deliveryMode === "link") {
    return "link";
  }

  return input.format;
}

export async function listAdminResources() {
  return db.resource.findMany({
    where: {
      resourceType: {
        notIn: [...trainingSupportResourceTypes]
      }
    },
    orderBy: [{ title: "asc" }]
  });
}

export async function deleteAdminResource(resourceId: string, actorUserId: string) {
  const resource = await db.resource.delete({
    where: { id: resourceId }
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_resource_deleted",
    payloadSummary: `Ressource supprimée: ${resource.title}`
  });

  return resource;
}

export async function upsertAdminResource(input: ResourceAdminInput, actorUserId: string) {
  if (input.deliveryMode === "text" && !input.contentBody) {
    throw new Error("Veuillez saisir le contenu texte de la ressource.");
  }

  const assetUrl = getResourceAssetUrl(input);
  const format = getResourceFormat(input);
  const contentBody = input.deliveryMode === "text" ? input.contentBody ?? null : null;

  if (input.resourceId) {
    const resource = await db.resource.update({
      where: { id: input.resourceId },
      data: {
        accessPolicy: input.accessPolicy,
        assetUrl,
        contentBody,
        deliveryMode: input.deliveryMode,
        description: input.description,
        format,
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
      payloadSummary: `Ressource mise à jour : ${resource.title}`
    });

    return resource;
  }

  const resource = await db.resource.upsert({
    where: { slug: input.slug },
    update: {
      accessPolicy: input.accessPolicy,
      assetUrl,
      contentBody,
      deliveryMode: input.deliveryMode,
      description: input.description,
      format,
      professionTags: input.professionTags,
      resourceType: input.resourceType,
      status: input.status,
      themeTags: input.themeTags,
      title: input.title
    },
    create: {
      accessPolicy: input.accessPolicy,
      assetUrl,
      contentBody,
      deliveryMode: input.deliveryMode,
      description: input.description,
      format,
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
    payloadSummary: `Ressource enregistrée: ${resource.title}`
  });

  return resource;
}
