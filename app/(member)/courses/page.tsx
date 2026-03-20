import { CourseGrid } from "@/components/learning/course-catalog/course-grid";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { listCourses } from "@/lib/learning/course-repository";

export default async function CoursesPage() {
  const session = await requireSession("member_free");
  const items = await listCourses(session.user!.id);

  return (
    <>
      <Card variant="highlighted">
        <Badge variant="new">Catalogue</Badge>
        <h1>Vos formations disponibles</h1>
        <p className="muted">
          Chaque parcours reflète votre progression reelle et vos unlocks persistés.
        </p>
      </Card>
      <CourseGrid items={items} />
    </>
  );
}
