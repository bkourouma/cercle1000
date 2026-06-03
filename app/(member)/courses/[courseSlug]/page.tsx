import Link from "next/link";
import { FileText, Lock, PlayCircle } from "lucide-react";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button-styles";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { requireSession } from "@/lib/auth/server-auth";
import { getCourseBySlug } from "@/lib/learning/course-repository";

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

export default async function CourseDetailPage({
  params
}: {
  params: Promise<{ courseSlug: string }>;
}) {
  const session = await requireSession("member_free");
  const { courseSlug } = await params;
  const course = await getCourseBySlug(session.user!.id, courseSlug);

  if (!course) {
    notFound();
  }

  return (
    <div className="content-stack member-course-detail-page">
      <Card variant="highlighted">
        <Badge dot variant="new">
          {course.level}
        </Badge>
        <h1>{course.title}</h1>
        <p className="muted">{course.summary}</p>
        <ProgressBar label="Progression du cours" value={course.progressPercent} />
      </Card>

      <div className="two-column">
        <Card variant="glass">
          <h2>Navigation des modules</h2>
          <div className="feed-list">
            {course.modules.map((module, index) => (
              <div key={module.id} className="quote-card">
                <strong>
                  Module {index + 1} - {module.title}
                </strong>
                <p className="muted">{module.lessons.length} leçon(s) publiée(s)</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2>Vue d&apos;ensemble</h2>
          <p className="muted">
            Retrouvez toutes les leçons du parcours avec un statut clair, une progression visible
            et un accès immédiat à la prochaine action.
          </p>
        </Card>
      </div>

      <div className="feed-list">
        {course.modules.map((module) => (
          <Card key={module.id} variant="glass">
            <h2>{module.title}</h2>
            <div className="feed-list">
              {module.lessons.map((lesson) => {
                const isCompleted = lesson.status === "completed" || lesson.progressPercent >= 100;

                return (
                <div key={lesson.id} className="feed-row">
                  <div className="member-course-lesson">
                    <strong>{lesson.title}</strong>
                    <p className="muted">
                      Statut : {getLessonStatusLabel(lesson.status)}
                      {isCompleted && lesson.videoAssetUrl ? " · Vidéo terminée" : null}
                    </p>
                    <div className="card-row">
                      <Badge variant="info">{lesson.lessonType}</Badge>
                      {lesson.videoAssetUrl ? <Badge variant="warning">Vidéo liée</Badge> : null}
                      {isCompleted && lesson.videoAssetUrl ? (
                        <Badge variant="success">Vidéo terminée</Badge>
                      ) : null}
                      {lesson.resources.length ? (
                        <Badge variant="success">
                          <FileText size={14} /> {lesson.resources.length} ressource(s)
                        </Badge>
                      ) : null}
                    </div>
                    <ProgressBar label={`Progression ${lesson.title}`} value={lesson.progressPercent} />
                  </div>
                  {lesson.isUnlocked ? (
                    <Link className={buttonClasses({ variant: "secondary" })} href={`/lessons/${lesson.id}`}>
                      <PlayCircle size={16} />
                      Ouvrir la leçon
                    </Link>
                  ) : (
                    <span className="lesson-lock">
                      <Lock size={16} />
                      Débloquez la leçon précédente
                    </span>
                  )}
                </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
