import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { getCourseBySlug } from "@/lib/learning/course-repository";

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
    <>
      <Card variant="highlighted">
        <Badge variant="new">{course.level}</Badge>
        <h1>{course.title}</h1>
        <p className="muted">{course.summary}</p>
        <p className="muted">Progression: {course.progressPercent}%</p>
      </Card>
      <div className="feed-list">
        {course.modules.map((module) => (
          <Card key={module.id} variant="glass">
            <h2>{module.title}</h2>
            <div className="feed-list">
              {module.lessons.map((lesson) => (
                <div key={lesson.id}>
                  <strong>{lesson.title}</strong>
                  <p className="muted">Statut: {lesson.status}</p>
                  {lesson.isUnlocked ? (
                    <Link className={buttonClasses({ variant: "outline" })} href={`/lessons/${lesson.id}`}>
                      Ouvrir la lecon
                    </Link>
                  ) : (
                    <p className="muted">Terminez la lecon precedente pour debloquer celle-ci.</p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
