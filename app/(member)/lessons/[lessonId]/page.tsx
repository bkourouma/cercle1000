import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { YoutubeFacade } from "@/components/media/youtube-facade";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonClasses } from "@/components/ui/button-styles";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProgressBar } from "@/components/ui/progress";
import { requireSession } from "@/lib/auth/server-auth";
import { getLessonById } from "@/lib/learning/lesson-repository";
import { completeLesson } from "@/lib/learning/progress-service";
import { resolveVideoSourceFromLink } from "@/lib/videos/source";

function getLessonStatusLabel(status: string) {
  switch (status) {
    case "completed":
      return "Terminée";
    case "available":
      return "Disponible";
    case "locked":
      return "Verrouillée";
    default:
      return status;
  }
}

export default async function LessonPage({
  params
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const session = await requireSession("member_free");
  const { lessonId } = await params;
  const lesson = await getLessonById(session.user!.id, lessonId);

  if (!lesson) {
    notFound();
  }

  const currentLesson = lesson;
  const lessonVideoSource = currentLesson.videoAssetUrl
    ? resolveVideoSourceFromLink(currentLesson.videoAssetUrl)
    : null;
  const isCompleted = currentLesson.status === "completed" || currentLesson.progressPercent >= 100;

  async function completeLessonAction() {
    "use server";

    const actor = await requireSession("member_free");
    await completeLesson(actor.user!.id, lessonId);
    revalidatePath(`/lessons/${lessonId}`);
    revalidatePath(`/courses/${currentLesson.courseSlug}`);
    revalidatePath("/dashboard");
    revalidatePath("/certificates");
    redirect(`/lessons/${lessonId}?completed=${Date.now()}`);
  }

  return (
    <div className="content-stack member-lesson-page">
      <Card className="lesson-progress-banner" variant="glass">
        <div className="panel-header">
          <Badge dot variant={currentLesson.isFreePreview ? "success" : "premium"}>
            {currentLesson.isFreePreview ? "Preview" : "Premium"}
          </Badge>
          <h1>{currentLesson.title}</h1>
        </div>
        <p className="muted">Statut : {getLessonStatusLabel(currentLesson.status)}</p>
        <ProgressBar label="Progression de la leçon" value={currentLesson.progressPercent} />
      </Card>

      <div className="two-column">
        <Card variant="glass">
          <h2>Leçon</h2>
          <p>{currentLesson.contentBody ?? "Contenu pédagogique disponible pour cette leçon."}</p>
          {lessonVideoSource ? (
            <div className="feed-list">
              <YoutubeFacade
                sourceType={lessonVideoSource.sourceType}
                sourceUrl={lessonVideoSource.sourceUrl}
                thumbnailUrl={lessonVideoSource.thumbnailUrl}
                title={currentLesson.title}
                videoId={lessonVideoSource.youtubeId}
              />
              {currentLesson.videoAssetUrl ? (
                <a
                  className={buttonClasses({ variant: "ghost" })}
                  href={currentLesson.videoAssetUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  Ouvrir la vidéo dans un nouvel onglet
                </a>
              ) : null}
            </div>
          ) : null}
          <div className="button-row">
            <form action={completeLessonAction}>
              <Button disabled={isCompleted} type="submit" variant={isCompleted ? "secondary" : "primary"}>
                {isCompleted ? "Leçon terminée" : "Marquer comme terminée"}
              </Button>
            </form>
            <Link className={buttonClasses({ variant: "secondary" })} href={`/courses/${currentLesson.courseSlug}`}>
              Continuer le parcours <ArrowRight size={16} />
            </Link>
          </div>
        </Card>

        <Card>
          <h2>Supports et notes rapides</h2>
          {currentLesson.resources.length ? (
            <div className="feed-list">
              {currentLesson.resources.map((resource) => (
                <a
                  key={resource.id}
                  className={buttonClasses({ variant: "outline" })}
                  href={resource.assetUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  <FileText size={16} />
                  {resource.title}
                </a>
              ))}
            </div>
          ) : (
            <p className="muted">Aucun support ou document complémentaire n'est rattaché à cette leçon.</p>
          )}
          <form className="form-stack">
            <Input
              hint="Zone de prise de notes personnelle pour structurer vos prochaines actions."
              label="Points clés"
              name="notes"
              placeholder="Résumez les idées utiles, vos actions et les prompts à tester."
              type="textarea"
            />
          </form>

          <div className="button-row">
            <Link className={buttonClasses({ variant: "ghost" })} href="/library">
              <FileText size={16} />
              Voir les ressources
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
