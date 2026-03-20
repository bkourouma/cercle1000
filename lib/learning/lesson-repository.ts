import { db } from "@/lib/db";
import { getUnlockState } from "@/lib/learning/unlock-service";

export async function getLessonById(userId: string, lessonId: string) {
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: {
      module: {
        include: {
          course: true
        }
      },
      resources: {
        where: { status: "published" }
      }
    }
  });

  if (!lesson) {
    return null;
  }

  const [progress, unlockState] = await Promise.all([
    db.lessonProgress.findUnique({
      where: {
        userId_lessonId: {
          lessonId,
          userId
        }
      }
    }),
    getUnlockState(userId, lesson.module.courseId)
  ]);

  return {
    ...lesson,
    courseSlug: lesson.module.course.slug,
    isUnlocked: unlockState.unlocked.includes(lesson.id),
    progressPercent: progress?.progressPercent ?? 0,
    status:
      progress?.status ?? (unlockState.unlocked.includes(lesson.id) ? "available" : "locked")
  };
}
