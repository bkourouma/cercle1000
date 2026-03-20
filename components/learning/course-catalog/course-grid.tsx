import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type CourseGridProps = {
  items: Array<{
    id: string;
    title: string;
    slug: string;
    level: string;
    accessPolicy: string;
    progressPercent?: number | null;
    summary?: string;
  }>;
};

export function CourseGrid({ items }: CourseGridProps) {
  return (
    <div className="offer-grid">
      {items.map((course) => (
        <Card key={course.id} variant="glass">
          <Badge variant="new">{course.level}</Badge>
          <h2>{course.title}</h2>
          <p className="muted">{course.summary ?? "Parcours structure pour progresser par etapes."}</p>
          <p className="muted">Acces: {course.accessPolicy}</p>
          <div className="progress-track">
            <span style={{ width: `${course.progressPercent ?? 0}%` }} />
          </div>
          <p className="muted">Progression: {course.progressPercent ?? 0}%</p>
          <Link className={buttonClasses({ variant: "outline" })} href={`/courses/${course.slug}`}>
            Voir la formation
          </Link>
        </Card>
      ))}
    </div>
  );
}
