import { db } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import { ensureCertificateForCourse } from "@/lib/learning/certificate-service";
import { getUnlockState } from "@/lib/learning/unlock-service";

export async function getDashboardProgress(userId: string) {
  const aggregate = await db.lessonProgress.aggregate({
    where: { userId },
    _avg: { progressPercent: true }
  });

  return Math.round(aggregate._avg.progressPercent ?? 0);
}

export async function completeLesson(userId: string, lessonId: string) {
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: {
      module: true
    }
  });

  if (!lesson) {
    throw new NotFoundError("Lesson not found.");
  }

  const progress = await db.lessonProgress.upsert({
    where: {
      userId_lessonId: {
        lessonId,
        userId
      }
    },
    update: {
      completedAt: new Date(),
      lastViewedAt: new Date(),
      progressPercent: 100,
      status: "completed"
    },
    create: {
      completedAt: new Date(),
      lessonId,
      progressPercent: 100,
      status: "completed",
      userId
    }
  });

  const unlockState = await getUnlockState(userId, lesson.module.courseId);
  const certificate = await ensureCertificateForCourse(userId, lesson.module.courseId);

  return {
    certificateIssued: Boolean(certificate),
    lessonId,
    nextUnlocks: unlockState.unlocked.filter((id) => id !== lessonId),
    progressPercent: progress.progressPercent,
    status: progress.status
  };
}
