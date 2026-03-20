import { db } from "@/lib/db";

export async function getUnlockState(userId: string, courseId: string) {
  const course = await db.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        where: { status: "published" },
        orderBy: [{ orderIndex: "asc" }],
        include: {
          lessons: {
            where: { status: "published" },
            orderBy: [{ orderIndex: "asc" }]
          }
        }
      }
    }
  });

  if (!course) {
    return {
      locked: [] as string[],
      unlocked: [] as string[]
    };
  }

  const progress = await db.lessonProgress.findMany({
    where: { userId, lesson: { module: { courseId } } }
  });
  const completedIds = new Set(
    progress.filter((item) => item.status === "completed").map((item) => item.lessonId)
  );

  const unlocked: string[] = [];
  const locked: string[] = [];
  const orderedLessons = course.modules.flatMap((module) => module.lessons);

  orderedLessons.forEach((lesson, index) => {
    if (index === 0 || completedIds.has(orderedLessons[index - 1].id)) {
      unlocked.push(lesson.id);
      return;
    }

    locked.push(lesson.id);
  });

  return { locked, unlocked };
}
