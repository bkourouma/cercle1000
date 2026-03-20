import { revalidatePath } from "next/cache";

import { requireSession } from "@/lib/auth/server-auth";
import { listAdminCourses, upsertAdminCourse } from "@/lib/learning/course-admin-service";
import { courseAdminSchema } from "@/lib/validation/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default async function AdminCoursesPage() {
  await requireSession("admin");
  const courses = await listAdminCourses();

  async function saveCourseAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = courseAdminSchema.parse(Object.fromEntries(formData.entries()));
    await upsertAdminCourse(payload, session.user!.id);
    revalidatePath("/admin/courses");
    revalidatePath("/admin");
  }

  return (
    <div className="content-stack">
      <Card variant="glass">
        <Badge variant="premium">Formations</Badge>
        <h1>Gestion pedagogique</h1>
        <form action={saveCourseAction} className="form-stack">
          <Input label="Titre" name="title" />
          <Input label="Slug" name="slug" />
          <Input label="Niveau" name="level" />
          <Input label="Audience tags" name="audienceProfessionTags" />
          <Input label="Politique d'acces" name="accessPolicy" />
          <Input
            label="Statut"
            name="status"
            options={[
              { label: "Draft", value: "draft" },
              { label: "Published", value: "published" },
              { label: "Archived", value: "archived" }
            ]}
            type="select"
            defaultValue="draft"
          />
          <Input label="Resume" name="summary" type="textarea" />
          <Button type="submit">Enregistrer la formation</Button>
        </form>
      </Card>

      {courses.map((course) => (
        <Card key={course.id}>
          <strong>{course.title}</strong>
          <p className="muted">
            {course.level} · {course.status} · {course.slug}
          </p>
        </Card>
      ))}
    </div>
  );
}
