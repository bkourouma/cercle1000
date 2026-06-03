import { revalidatePath } from "next/cache";
import type { VideoCategory } from "@prisma/client";

import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { db } from "@/lib/db";
import { BadRequestError } from "@/lib/errors";
import { resolveVideoSourceFromLink } from "@/lib/videos/source";
import { saveLocalVideoUpload } from "@/lib/videos/upload";

export const runtime = "nodejs";

function parsePublishedAt(value: FormDataEntryValue | null) {
  const publishedAtValue = String(value ?? "");
  const requestedPublishedAt = publishedAtValue
    ? new Date(`${publishedAtValue}T00:00:00.000Z`)
    : new Date();

  return Number.isNaN(requestedPublishedAt.getTime()) ? new Date() : requestedPublishedAt;
}

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    await requireSession("admin");

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      throw new BadRequestError("Le formulaire vidéo n'a pas pu être lu. Réessayez avec un fichier plus léger ou un lien.");
    }
    const category = String(formData.get("category") ?? "actualites_ia") as VideoCategory;
    const isFormation = category === "formations";
    const accessLevel = String(formData.get("accessLevel") ?? "free");
    const isMembersOnly = accessLevel !== "free";
    const publishedAt = parsePublishedAt(formData.get("publishedAt"));
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const sourceMode = String(formData.get("sourceMode") ?? "link");
    const videoLink = sourceMode === "link" ? String(formData.get("videoLink") ?? "").trim() : "";
    const uploadedValue = sourceMode === "upload" ? formData.get("videoFile") : null;
    const uploadedFile = uploadedValue instanceof File && uploadedValue.size ? uploadedValue : null;

    const uploadedSource = await saveLocalVideoUpload({
      file: uploadedFile,
      title
    });
    const linkedSource = uploadedSource ? null : resolveVideoSourceFromLink(videoLink);
    const source = uploadedSource ?? linkedSource;

    if (!source) {
      throw new BadRequestError("Veuillez fournir un lien vidéo ou téléverser un fichier local.");
    }

    const uniqueWhere = source.youtubeId
      ? { youtubeId: source.youtubeId }
      : source.sourceUrl
        ? { sourceUrl: source.sourceUrl }
        : null;

    if (!uniqueWhere) {
      throw new BadRequestError("La source vidéo est invalide.");
    }

    const lookupClauses = [];
    if (source.youtubeId) {
      lookupClauses.push({ youtubeId: source.youtubeId });
    }
    if (source.sourceUrl) {
      lookupClauses.push({ sourceUrl: source.sourceUrl });
    }
    const data = {
        accessPolicy: accessLevel,
        category,
        description,
        durationSeconds: null,
        isFormation,
        isMembersOnly,
        publishedAt,
        sourceType: source.sourceType,
        sourceUrl: source.sourceUrl,
        thumbnailUrl: source.thumbnailUrl,
        title,
        youtubeId: source.youtubeId
      };
    const existingVideo = lookupClauses.length
      ? await db.video.findFirst({
          where: { OR: lookupClauses },
          select: { id: true }
        })
      : null;
    const item = existingVideo
      ? await db.video.update({
          where: { id: existingVideo.id },
          data
        })
      : await db.video.create({ data });

    revalidatePath("/admin/videos");
    revalidatePath("/");
    revalidatePath("/videos");
    revalidatePath("/formations");

    return jsonResponse({ item }, { status: 201 });
  });
}
