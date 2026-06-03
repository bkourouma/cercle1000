import { db } from "@/lib/db";
import { queueNotification } from "@/lib/notifications/service";
import type { CourseAdminInput } from "@/lib/validation/admin";

export async function listAdminCourses() {
  return db.course.findMany({
    orderBy: [{ title: "asc" }]
  });
}

export async function upsertAdminCourse(input: CourseAdminInput, actorUserId: string) {
  const course = await db.course.upsert({
    where: { slug: input.slug },
    update: {
      accessPolicy: input.accessPolicy,
      audienceProfessionTags: input.audienceProfessionTags,
      level: input.level,
      status: input.status,
      summary: input.summary,
      title: input.title
    },
    create: {
      accessPolicy: input.accessPolicy,
      audienceProfessionTags: input.audienceProfessionTags,
      level: input.level,
      slug: input.slug,
      status: input.status,
      summary: input.summary,
      title: input.title
    }
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_course_saved",
    payloadSummary: `Formation enregistrée: ${course.title}`
  });

  return course;
}
