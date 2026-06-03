// Existing dependencies reused: protected member layout, Prisma Video/Resource models, shared UI components.
import { revalidatePath } from "next/cache";
import { FileDown, PlayCircle } from "lucide-react";

import { YoutubeFacade } from "@/components/media/youtube-facade";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { requireSession } from "@/lib/auth/server-auth";
import { hasActivePremiumEntitlement } from "@/lib/billing/entitlement-service";
import { db } from "@/lib/db";
import { getYoutubeThumbnailUrl, resolveStoredVideoSource } from "@/lib/videos/source";

export const dynamic = "force-dynamic";

const fallbackVideos = [
  {
    category: "formations",
    description: "Comprendre les bases de l'IA générative et les usages utiles au quotidien.",
    durationSeconds: 1320,
    id: "fallback-1",
    isMembersOnly: true,
    publishedAt: new Date("2026-04-01T08:00:00.000Z"),
    resources: [],
    sourceType: "youtube" as const,
    sourceUrl: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
    thumbnailUrl: getYoutubeThumbnailUrl("ysz5S6PUM-U"),
    title: "Fondations IA pour débutants",
    youtubeId: "ysz5S6PUM-U"
  },
  {
    category: "formations",
    description: "Créer des prompts robustes pour apprendre, vendre, organiser et produire.",
    durationSeconds: 1680,
    id: "fallback-2",
    isMembersOnly: true,
    publishedAt: new Date("2026-04-07T08:00:00.000Z"),
    resources: [],
    sourceType: "youtube" as const,
    sourceUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    thumbnailUrl: getYoutubeThumbnailUrl("jNQXAC9IVRw"),
    title: "Prompts utiles pour entrepreneurs et étudiants",
    youtubeId: "jNQXAC9IVRw"
  }
];

async function getFormationVideos(userId: string) {
  try {
    const hasPremium = await hasActivePremiumEntitlement(userId);
    const [videos, managedFormationCount] = await Promise.all([
      db.video.findMany({
        include: {
          progress: {
            where: { userId }
          },
          resources: true
        },
        orderBy: [{ publishedAt: "asc" }],
        where: {
          isFormation: true,
          ...(hasPremium ? {} : { accessPolicy: { not: "premium" } })
        }
      }),
      db.video.count({
        where: { isFormation: true }
      })
    ]);

    return videos.length
      ? videos.map((video) => ({ ...video, isFallback: false }))
      : managedFormationCount
        ? []
        : fallbackVideos.map((video) => ({ ...video, isFallback: true, progress: [] }));
  } catch {
    return fallbackVideos.map((video) => ({ ...video, isFallback: true, progress: [] }));
  }
}

export default async function FormationsPage() {
  const session = await requireSession("member_free");
  const userId = session.user!.id;
  const videos = await getFormationVideos(userId);
  const completed = videos.filter((video) => video.progress[0]?.status === "completed").length;
  const progress = videos.length ? Math.round((completed / videos.length) * 100) : 0;

  async function markCompleteAction(formData: FormData) {
    "use server";

    const currentSession = await requireSession("member_free");
    const videoId = String(formData.get("videoId") ?? "");

    await db.videoProgress.upsert({
      where: {
        userId_videoId: {
          userId: currentSession.user!.id,
          videoId
        }
      },
      update: {
        completedAt: new Date(),
        lastViewedAt: new Date(),
        progressPercent: 100,
        status: "completed"
      },
      create: {
        completedAt: new Date(),
        progressPercent: 100,
        status: "completed",
        userId: currentSession.user!.id,
        videoId
      }
    });

    revalidatePath("/formations");
    revalidatePath("/dashboard");
  }

  return (
    <div className="content-stack member-formations-page">
      <Card variant="highlighted">
        <Badge dot variant="premium">
          Réservé aux membres du Cercle des 1000
        </Badge>
        <h1>Mes formations gratuites</h1>
        <p className="muted">
          Liste complète des vidéos de formation, ressources associées et progression personnelle.
        </p>
        <ProgressBar value={progress} />
        <p className="muted">{progress}% du parcours vidéo terminé</p>
      </Card>

      <div className="feature-grid">
        {videos.map((video) => {
          const videoProgress = video.progress[0];
          const isCompleted = videoProgress?.status === "completed";
          const cannotPersist = video.isFallback;
          const resolvedSource = resolveStoredVideoSource({
            sourceType: "sourceType" in video ? video.sourceType : undefined,
            sourceUrl: "sourceUrl" in video ? video.sourceUrl : undefined,
            thumbnailUrl: "thumbnailUrl" in video ? video.thumbnailUrl : undefined,
            youtubeId: video.youtubeId
          });

          return (
            <Card key={video.id} className="video-card" variant={isCompleted ? "highlighted" : "glass"}>
              <YoutubeFacade
                sourceType={resolvedSource.sourceType}
                sourceUrl={resolvedSource.sourceUrl}
                thumbnailUrl={resolvedSource.thumbnailUrl}
                title={video.title}
                videoId={resolvedSource.youtubeId}
              />
              <div className="card-row">
                <Badge variant="success">Formation</Badge>
                <Badge variant={isCompleted ? "success" : "default"}>
                  {isCompleted ? "Vu" : "À suivre"}
                </Badge>
              </div>
              <h2>{video.title}</h2>
              <p className="muted">{video.description}</p>
              <p className="video-meta">
                Niveau débutant · {video.durationSeconds ? Math.round(video.durationSeconds / 60) : 20} min
              </p>
              {video.resources.length ? (
                <div className="feed-list">
                  {video.resources.map((resource) => (
                    <a key={resource.id} className="ds-button ds-button--outline ds-button--sm" href={resource.assetUrl}>
                      <FileDown size={15} /> {resource.title}
                    </a>
                  ))}
                </div>
              ) : (
                <p className="muted">Ressources associées à venir.</p>
              )}
              <form action={markCompleteAction}>
                <input name="videoId" type="hidden" value={video.id} />
                <Button disabled={isCompleted || cannotPersist} type="submit" variant={isCompleted ? "secondary" : "accent"}>
                  <PlayCircle size={16} />{" "}
                  {isCompleted
                    ? "Formation marquée comme vue"
                    : cannotPersist
                      ? "Seed requis pour suivre la progression"
                      : "Marquer comme vu"}
                </Button>
              </form>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
