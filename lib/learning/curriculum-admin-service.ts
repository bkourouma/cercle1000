import { db, withDbTransaction } from "@/lib/db";
import { queueNotification } from "@/lib/notifications/service";
import { trainingSupportResourceTypes } from "@/lib/content/training-support-types";
import type {
  CourseAdminInput,
  CurriculumItemAdminInput,
  CurriculumItemOrderInput,
  LessonAdminInput,
  ModuleAdminInput
} from "@/lib/validation/admin";

function parseSlugList(value?: string) {
  if (!value) {
    return [];
  }

  return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];
}

async function resolveResourceIds(slugs: string[]) {
  if (!slugs.length) {
    return [];
  }

  const resources = await db.resource.findMany({
    where: {
      slug: {
        in: slugs
      }
    },
    select: {
      id: true,
      slug: true
    }
  });

  if (resources.length !== slugs.length) {
    const foundSlugs = new Set(resources.map((resource) => resource.slug));
    const missing = slugs.filter((slug) => !foundSlugs.has(slug));

    throw new Error(`Ressources introuvables: ${missing.join(", ")}`);
  }

  return resources.map((resource) => resource.id);
}

function createSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getVideoAssetUrl(video: {
  sourceUrl?: string | null;
  youtubeId?: string | null;
}) {
  if (video.sourceUrl) {
    return video.sourceUrl;
  }

  return video.youtubeId ? `https://www.youtube.com/watch?v=${video.youtubeId}` : null;
}

export async function listCurriculumAdminOverview() {
  return db.course.findMany({
    orderBy: [{ title: "asc" }],
    include: {
      modules: {
        orderBy: [{ orderIndex: "asc" }],
        include: {
          lessons: {
            orderBy: [{ orderIndex: "asc" }],
            include: {
              module: {
                select: {
                  course: {
                    select: {
                      slug: true
                    }
                  }
                }
              },
              resources: {
                orderBy: [{ title: "asc" }],
                select: {
                  id: true,
                  format: true,
                  resourceType: true,
                  slug: true,
                  title: true
                }
              }
            }
          }
        }
      }
    }
  });
}

export async function listCurriculumAttachmentCatalog() {
  const [contents, resources, supports, videos] = await Promise.all([
    db.siteContent.findMany({
      orderBy: [{ title: "asc" }],
      select: {
        slug: true,
        status: true,
        title: true
      }
    }),
    db.resource.findMany({
      where: {
        resourceType: {
          notIn: [...trainingSupportResourceTypes]
        }
      },
      orderBy: [{ title: "asc" }],
      select: {
        slug: true,
        title: true,
        status: true
      }
    }),
    db.resource.findMany({
      where: {
        resourceType: {
          in: [...trainingSupportResourceTypes]
        }
      },
      orderBy: [{ title: "asc" }],
      select: {
        slug: true,
        title: true,
        status: true
      }
    }),
    db.video.findMany({
      orderBy: [{ title: "asc" }],
      select: {
        id: true,
        publishedAt: true,
        title: true,
        accessPolicy: true
      }
    })
  ]);

  return {
    contents,
    resources,
    supports,
    videos
  };
}

export async function upsertCurriculumCourse(input: CourseAdminInput, actorUserId: string) {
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
    type: "admin_curriculum_course_saved",
    payloadSummary: `Cursus enregistré: ${course.title}`
  });

  return course;
}

export async function upsertCurriculumModule(input: ModuleAdminInput, actorUserId: string) {
  const course = await db.course.findUnique({
    where: {
      slug: input.courseSlug
    },
    select: {
      id: true,
      title: true
    }
  });

  if (!course) {
    throw new Error(`Cursus introuvable pour le slug ${input.courseSlug}.`);
  }

  const module = await db.module.upsert({
    where: {
      courseId_orderIndex: {
        courseId: course.id,
        orderIndex: input.orderIndex
      }
    },
    update: {
      status: input.status,
      title: input.title,
      unlockPolicy: input.unlockPolicy
    },
    create: {
      courseId: course.id,
      orderIndex: input.orderIndex,
      status: input.status,
      title: input.title,
      unlockPolicy: input.unlockPolicy
    }
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_curriculum_module_saved",
    payloadSummary: `Module enregistré: ${course.title} / ${module.title}`
  });

  return module;
}

export async function upsertCurriculumLesson(input: LessonAdminInput, actorUserId: string) {
  const supportSlugs = parseSlugList(input.supportSlugs);
  const resourceSlugs = parseSlugList(input.resourceSlugs);
  const linkedResourceIds = await resolveResourceIds([...supportSlugs, ...resourceSlugs]);

  const lesson = await withDbTransaction(async (client) => {
    const course = await client.course.findUnique({
      where: {
        slug: input.courseSlug
      },
      select: {
        id: true,
        title: true
      }
    });

    if (!course) {
      throw new Error(`Cursus introuvable pour le slug ${input.courseSlug}.`);
    }

    const module = await client.module.findUnique({
      where: {
        courseId_orderIndex: {
          courseId: course.id,
          orderIndex: input.moduleOrderIndex
        }
      },
      select: {
        id: true,
        title: true
      }
    });

    if (!module) {
      throw new Error(
        `Module introuvable pour le cursus ${input.courseSlug} et l'ordre ${input.moduleOrderIndex}.`
      );
    }

    return client.lesson.upsert({
      where: {
        moduleId_orderIndex: {
          moduleId: module.id,
          orderIndex: input.orderIndex
        }
      },
      update: {
        contentBody: input.contentBody ?? null,
        estimatedMinutes: input.estimatedMinutes,
        isFreePreview: input.isFreePreview,
        lessonType: input.lessonType,
        resources: {
          set: linkedResourceIds.map((id) => ({ id }))
        },
        slug: input.slug,
        status: input.status,
        title: input.title,
        videoAssetUrl: input.videoAssetUrl ?? null
      },
      create: {
        contentBody: input.contentBody ?? null,
        estimatedMinutes: input.estimatedMinutes,
        isFreePreview: input.isFreePreview,
        lessonType: input.lessonType,
        moduleId: module.id,
        orderIndex: input.orderIndex,
        resources: {
          connect: linkedResourceIds.map((id) => ({ id }))
        },
        slug: input.slug,
        status: input.status,
        title: input.title,
        videoAssetUrl: input.videoAssetUrl ?? null
      }
    });
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_curriculum_lesson_saved",
    payloadSummary: `Leçon enregistrée: ${lesson.title}`
  });

  return lesson;
}

export async function addCurriculumItem(input: CurriculumItemAdminInput, actorUserId: string) {
  const lesson = await withDbTransaction(async (client) => {
    const course = await client.course.findUnique({
      where: { slug: input.courseSlug },
      select: { id: true, slug: true, title: true }
    });

    if (!course) {
      throw new Error(`Cursus introuvable pour le slug ${input.courseSlug}.`);
    }

    const module = await client.module.upsert({
      where: {
        courseId_orderIndex: {
          courseId: course.id,
          orderIndex: 0
        }
      },
      update: {
        status: "published",
        title: "Parcours pédagogique",
        unlockPolicy: "open"
      },
      create: {
        courseId: course.id,
        orderIndex: 0,
        status: "published",
        title: "Parcours pédagogique",
        unlockPolicy: "open"
      }
    });

    let contentBody = input.contentBody ?? null;
    let title = input.title;
    let videoAssetUrl: string | null = null;
    let resourceIds: string[] = [];

    if (input.itemType === "video") {
      if (!input.videoId) {
        throw new Error("Veuillez choisir une vidéo.");
      }

      const video = await client.video.findUnique({
        where: { id: input.videoId },
        select: {
          sourceUrl: true,
          title: true,
          youtubeId: true
        }
      });

      if (!video) {
        throw new Error("Vidéo introuvable.");
      }

      title = title ?? video.title;
      videoAssetUrl = getVideoAssetUrl(video);
    }

    if (input.itemType === "resource" || input.itemType === "support") {
      const slug = input.itemType === "support" ? input.supportSlug : input.resourceSlug;

      if (!slug) {
        throw new Error(
          input.itemType === "support" ? "Veuillez choisir un support." : "Veuillez choisir une ressource."
        );
      }

      const resource = await client.resource.findUnique({
        where: { slug },
        select: {
          description: true,
          id: true,
          title: true
        }
      });

      if (!resource) {
        throw new Error(`${input.itemType === "support" ? "Support" : "Ressource"} introuvable.`);
      }

      title = title ?? resource.title;
      contentBody = contentBody ?? resource.description;
      resourceIds = [resource.id];
    }

    if (input.itemType === "content" && input.siteContentSlug) {
      const siteContent = await client.siteContent.findUnique({
        where: { slug: input.siteContentSlug },
        select: {
          body: true,
          title: true
        }
      });

      if (!siteContent) {
        throw new Error("Contenu éditorial introuvable.");
      }

      title = title ?? siteContent.title;
      contentBody = contentBody ?? siteContent.body;
    }

    if (!title) {
      throw new Error("Veuillez renseigner un titre ou sélectionner un élément existant.");
    }

    return client.lesson.upsert({
      where: {
        moduleId_orderIndex: {
          moduleId: module.id,
          orderIndex: input.orderIndex
        }
      },
      update: {
        contentBody,
        estimatedMinutes: input.estimatedMinutes ?? 0,
        isFreePreview: false,
        lessonType: input.itemType,
        resources: {
          set: resourceIds.map((id) => ({ id }))
        },
        slug: createSlug(`${course.slug}-${input.orderIndex + 1}-${title}`),
        status: input.status,
        title,
        videoAssetUrl
      },
      create: {
        contentBody,
        estimatedMinutes: input.estimatedMinutes ?? 0,
        isFreePreview: false,
        lessonType: input.itemType,
        moduleId: module.id,
        orderIndex: input.orderIndex,
        resources: {
          connect: resourceIds.map((id) => ({ id }))
        },
        slug: createSlug(`${course.slug}-${input.orderIndex + 1}-${title}`),
        status: input.status,
        title,
        videoAssetUrl
      }
    });
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_curriculum_item_saved",
    payloadSummary: `Élément de cursus enregistré: ${lesson.title}`
  });

  return lesson;
}

export async function updateCurriculumItemOrder(input: CurriculumItemOrderInput, actorUserId: string) {
  const lesson = await withDbTransaction(async (client) => {
    const current = await client.lesson.findUnique({
      where: { id: input.lessonId },
      select: {
        id: true,
        moduleId: true,
        orderIndex: true,
        title: true
      }
    });

    if (!current) {
      throw new Error("Élément de cursus introuvable.");
    }

    if (current.orderIndex === input.orderIndex) {
      return current;
    }

    const conflicting = await client.lesson.findUnique({
      where: {
        moduleId_orderIndex: {
          moduleId: current.moduleId,
          orderIndex: input.orderIndex
        }
      },
      select: {
        id: true
      }
    });

    await client.lesson.update({
      where: { id: current.id },
      data: { orderIndex: -1 }
    });

    if (conflicting) {
      await client.lesson.update({
        where: { id: conflicting.id },
        data: { orderIndex: current.orderIndex }
      });
    }

    return client.lesson.update({
      where: { id: current.id },
      data: { orderIndex: input.orderIndex }
    });
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_curriculum_item_reordered",
    payloadSummary: `Ordre mis à jour: ${lesson.title}`
  });

  return lesson;
}
