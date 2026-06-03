import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { unlink } from "fs/promises";
import path from "path";
import type { VideoCategory } from "@prisma/client";

import { DeleteVideoForm } from "@/components/admin/videos/delete-video-form";
import { VideoOperationsForm } from "@/components/admin/videos/video-operations-form";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { db } from "@/lib/db";
import { getManagedVideoSourceLabel, resolveStoredVideoSource } from "@/lib/videos/source";

export const dynamic = "force-dynamic";

const categoryOptions = [
  { label: "Actualités IA", value: "actualites_ia" },
  { label: "Comment ça marche", value: "comment_ca_marche" },
  { label: "Formations", value: "formations" },
  { label: "Interviews", value: "interviews" }
];

const accessLevelOptions = [
  { label: "Libre", value: "free" },
  { label: "Membre", value: "member" },
  { label: "Premium", value: "premium" }
];

function getCategoryLabel(category: VideoCategory) {
  switch (category) {
    case "actualites_ia":
      return "Actualités IA";
    case "comment_ca_marche":
      return "Comment ça marche";
    case "formations":
      return "Formations";
    case "interviews":
      return "Interviews";
    default:
      return category;
  }
}

function getResourceLabel(count: number) {
  if (count <= 1) {
    return `${count} ressource liée`;
  }

  return `${count} ressources liées`;
}

function getDurationLabel(durationSeconds: number | null) {
  if (!durationSeconds) {
    return null;
  }

  return `${Math.max(1, Math.round(durationSeconds / 60))} min`;
}

function normalizeAccessPolicy(accessPolicy?: string | null, isMembersOnly = false) {
  if (accessPolicy === "premium" || accessPolicy === "member" || accessPolicy === "free") {
    return accessPolicy;
  }

  return isMembersOnly ? "member" : "free";
}

function getVideoAccessLabel(accessPolicy?: string | null, isMembersOnly = false) {
  switch (normalizeAccessPolicy(accessPolicy, isMembersOnly)) {
    case "premium":
      return "Premium";
    case "member":
      return "Membre";
    default:
      return "Libre";
  }
}

function getVideoAccessBadgeVariant(accessPolicy?: string | null, isMembersOnly = false) {
  return normalizeAccessPolicy(accessPolicy, isMembersOnly) === "premium" ? "premium" : "default";
}

async function listVideos() {
  return db.video.findMany({
    include: { resources: true },
    orderBy: [{ publishedAt: "desc" }]
  });
}

async function deleteUploadedVideoFile(sourceUrl?: string | null) {
  if (!sourceUrl?.startsWith("/uploads/videos/")) {
    return;
  }

  const filename = path.basename(sourceUrl);
  const uploadPath = path.join(process.cwd(), "public", "uploads", "videos", filename);

  try {
    await unlink(uploadPath);
  } catch {
    // The database record should still be removed if the local file is already gone.
  }
}

export default async function AdminVideosPage() {
  await requireSession("admin");
  const videos = await listVideos();
  const formationsCount = videos.filter((video) => video.isFormation).length;
  const membersOnlyCount = videos.filter((video) => video.isMembersOnly).length;
  const linkedResourcesCount = videos.reduce((total, video) => total + video.resources.length, 0);

  async function deleteVideoAction(formData: FormData) {
    "use server";

    await requireSession("admin");

    const videoId = String(formData.get("videoId") ?? "");
    const video = await db.video.findUnique({
      where: { id: videoId },
      select: { sourceUrl: true }
    });

    if (!video) {
      return;
    }

    await db.video.delete({
      where: { id: videoId }
    });
    await deleteUploadedVideoFile(video.sourceUrl);

    revalidatePath("/admin/videos");
    revalidatePath("/admin/curriculum");
    revalidatePath("/videos");
    revalidatePath("/formations");
    redirect(`/admin/videos?deleted=${Date.now()}`);
  }

  return (
    <div className="content-stack admin-videos-page">
      <Card className="admin-dashboard-hero admin-video-hero" variant="highlighted">
        <div className="admin-dashboard-hero__layout">
          <div className="admin-dashboard-hero__copy">
            <Badge dot variant="warning">
              Catalogue vidéo
            </Badge>
            <div className="section-stack">
              <h1>Gestion des vidéos</h1>
              <p className="muted">
                Centralisez les vidéos YouTube, les liens directs et les fichiers locaux dans un
                catalogue propre pour le public comme pour les membres.
              </p>
            </div>
          </div>

          <div className="admin-dashboard-hero__facts">
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Vidéos suivies</span>
              <strong>{videos.length}</strong>
              <span className="muted">Catalogue actuellement synchronisé.</span>
            </div>
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Formations</span>
              <strong>{formationsCount}</strong>
              <span className="muted">{membersOnlyCount} vidéo(s) réservée(s) aux membres.</span>
            </div>
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Ressources liées</span>
              <strong>{linkedResourcesCount}</strong>
              <span className="muted">Documents et supports déjà rattachés aux vidéos.</span>
            </div>
          </div>
        </div>
      </Card>

      <Card className="admin-video-form-card" variant="glass">
        <span className="admin-card-kicker">Édition</span>
        <div className="card-row">
          <div className="section-stack" style={{ gap: "0.35rem" }}>
            <h2>Ajouter ou mettre à jour une vidéo</h2>
            <p className="muted">
              Choisissez une vidéo avec lien ou une vidéo locale, puis renseignez uniquement les
              champs nécessaires à ce mode d'ajout.
            </p>
          </div>
          <Badge variant="info">Lien ou fichier</Badge>
        </div>

        <VideoOperationsForm
          accessLevelOptions={accessLevelOptions}
          categoryOptions={categoryOptions}
        />
      </Card>

      {videos.length ? (
        <div className="admin-video-grid">
          {videos.map((video) => {
            const resolved = resolveStoredVideoSource({
              sourceType: video.sourceType,
              sourceUrl: video.sourceUrl,
              thumbnailUrl: video.thumbnailUrl,
              youtubeId: video.youtubeId
            });
            const metaItems = [
              getManagedVideoSourceLabel(resolved.sourceType),
              video.publishedAt.toLocaleDateString("fr-FR"),
              getResourceLabel(video.resources.length),
              getDurationLabel(video.durationSeconds)
            ].filter((item): item is string => Boolean(item));

            return (
              <Card className="admin-video-card" key={video.id} variant="glass">
                <div className="admin-video-card__layout">
                  <div
                    aria-hidden="true"
                    className="admin-video-card__thumb"
                    style={
                      resolved.thumbnailUrl
                        ? { backgroundImage: `url("${resolved.thumbnailUrl}")` }
                        : undefined
                    }
                  />

                  <div className="admin-video-card__content">
                    <div className="admin-video-card__tags">
                      <Badge variant={getVideoAccessBadgeVariant(video.accessPolicy, video.isMembersOnly)}>
                        {getVideoAccessLabel(video.accessPolicy, video.isMembersOnly)}
                      </Badge>
                      <Badge variant={video.isFormation ? "success" : "info"}>
                        {getCategoryLabel(video.category)}
                      </Badge>
                    </div>

                    <h2>{video.title}</h2>
                    <p className="admin-video-card__meta">{metaItems.join(" · ")}</p>
                    {video.description ? (
                      <p className="admin-video-card__description">{video.description}</p>
                    ) : null}
                    <div className="admin-video-card__actions">
                      <DeleteVideoForm
                        action={deleteVideoAction}
                        videoId={video.id}
                        videoTitle={video.title}
                      />
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="admin-activity-card" variant="glass">
          <span className="admin-card-kicker">Catalogue</span>
          <h2>Aucune vidéo enregistrée</h2>
          <p className="muted">
            Ajoutez une première vidéo par lien ou par fichier local pour démarrer le catalogue.
          </p>
        </Card>
      )}
    </div>
  );
}
