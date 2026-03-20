import Link from "next/link";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";

import { Badge } from "@/components/ui/badge";
import { buttonClasses, Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { getLessonById } from "@/lib/learning/lesson-repository";
import { completeLesson } from "@/lib/learning/progress-service";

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

  async function completeLessonAction() {
    "use server";

    const actor = await requireSession("member_free");
    await completeLesson(actor.user!.id, lessonId);
    revalidatePath(`/lessons/${lessonId}`);
    revalidatePath(`/courses/${currentLesson.courseSlug}`);
    revalidatePath("/dashboard");
    revalidatePath("/certificates");
  }

  return (
    <>
      <Card variant="glass">
        <Badge variant={currentLesson.isFreePreview ? "success" : "premium"}>
          {currentLesson.isFreePreview ? "Preview" : "Premium"}
        </Badge>
        <h1>{currentLesson.title}</h1>
        <p className="muted">Statut: {currentLesson.status}</p>
        <p className="muted">Progression: {currentLesson.progressPercent}%</p>
      </Card>
      <Card>
        <p>{currentLesson.contentBody ?? "Contenu pedagogique disponible pour cette lecon."}</p>
        <div className="button-row">
          <form action={completeLessonAction}>
            <Button type="submit" variant="accent">
              Marquer comme terminee
            </Button>
          </form>
          <Link className={buttonClasses({ variant: "outline" })} href="/library">
            Voir les ressources associees
          </Link>
        </div>
      </Card>
    </>
  );
}
