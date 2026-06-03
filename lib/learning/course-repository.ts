import { hasActivePremiumEntitlement } from "@/lib/billing/entitlement-service";
import {
  isTrainingSupportResourceType,
  trainingSupportResourceTypes
} from "@/lib/content/training-support-types";
import { db } from "@/lib/db";
import { getUnlockState } from "@/lib/learning/unlock-service";

function computeProgressPercent(
  lessons: Array<{ id: string }>,
  progress: Array<{ lessonId: string; progressPercent: number }>
) {
  if (!lessons.length) {
    return 0;
  }

  const progressByLesson = new Map(progress.map((item) => [item.lessonId, item.progressPercent]));
  const total = lessons.reduce((sum, lesson) => sum + (progressByLesson.get(lesson.id) ?? 0), 0);

  return Math.round(total / lessons.length);
}

export async function listCourses(userId: string) {
  const [courses, hasPremium] = await Promise.all([
    db.course.findMany({
      where: { status: "published" },
      include: {
        modules: {
          where: { status: "published" },
          include: {
            lessons: {
              where: { status: "published" },
              include: {
                resources: {
                  where: { status: "published" },
                  orderBy: [{ title: "asc" }]
                }
              },
              orderBy: [{ orderIndex: "asc" }]
            }
          },
          orderBy: [{ orderIndex: "asc" }]
        }
      },
      orderBy: [{ title: "asc" }]
    }),
    hasActivePremiumEntitlement(userId)
  ]);

  const progress = await db.lessonProgress.findMany({
    where: { userId }
  });

  return courses
    .filter((course) => course.accessPolicy !== "premium" || hasPremium)
    .map((course) => {
      const lessons = course.modules.flatMap((module) => module.lessons);

      return {
        accessPolicy: course.accessPolicy,
        id: course.id,
        level: course.level,
        progressPercent: computeProgressPercent(lessons, progress),
        slug: course.slug,
        summary: course.summary,
        title: course.title
      };
    });
}

export async function getCourseBySlug(userId: string, courseSlug: string) {
  const course = await db.course.findUnique({
    where: { slug: courseSlug },
    include: {
      modules: {
        where: { status: "published" },
        include: {
          lessons: {
            where: { status: "published" },
            include: {
              resources: {
                where: { status: "published" },
                orderBy: [{ title: "asc" }]
              }
            },
            orderBy: [{ orderIndex: "asc" }]
          }
        },
        orderBy: [{ orderIndex: "asc" }]
      }
    }
  });

  if (!course) {
    return null;
  }

  const [progress, unlockState, hasPremium] = await Promise.all([
    db.lessonProgress.findMany({
      where: {
        userId,
        lesson: { module: { courseId: course.id } }
      }
    }),
    getUnlockState(userId, course.id),
    hasActivePremiumEntitlement(userId)
  ]);

  if (course.accessPolicy === "premium" && !hasPremium) {
    return null;
  }

  const progressByLesson = new Map(progress.map((item) => [item.lessonId, item]));

  return {
    ...course,
    modules: course.modules.map((module) => ({
      ...module,
      lessons: module.lessons.map((lesson) => ({
        ...lesson,
        isUnlocked: unlockState.unlocked.includes(lesson.id),
        progressPercent: progressByLesson.get(lesson.id)?.progressPercent ?? 0,
        status:
          progressByLesson.get(lesson.id)?.status ??
          (unlockState.unlocked.includes(lesson.id) ? "available" : "locked")
      }))
    })),
    progressPercent: computeProgressPercent(
      course.modules.flatMap((module) => module.lessons),
      progress
    )
  };
}

export async function listLibraryResources(userId: string) {
  const hasPremium = await hasActivePremiumEntitlement(userId);
  const resources = await db.resource.findMany({
    where: {
      resourceType: {
        notIn: [...trainingSupportResourceTypes]
      },
      status: "published"
    },
    orderBy: [{ title: "asc" }]
  });

  return resources
    .filter((resource) => resource.accessPolicy !== "premium" || hasPremium)
    .map((resource) => ({
      accessPolicy: resource.accessPolicy,
      assetUrl: resource.assetUrl,
      deliveryMode: resource.deliveryMode,
      description: resource.description,
      format: resource.format,
      id: resource.id,
      resourceType: resource.resourceType,
      slug: resource.slug,
      title: resource.title
    }));
}

export async function getLibraryResourceBySlug(userId: string, resourceSlug: string) {
  const [resource, hasPremium] = await Promise.all([
    db.resource.findUnique({
      where: { slug: resourceSlug }
    }),
    hasActivePremiumEntitlement(userId)
  ]);

  if (!resource || resource.status !== "published") {
    return null;
  }

  if (isTrainingSupportResourceType(resource.resourceType)) {
    return null;
  }

  if (resource.accessPolicy === "premium" && !hasPremium) {
    return null;
  }

  return resource;
}
