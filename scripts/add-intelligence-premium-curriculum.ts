import "dotenv/config";

import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const NOW = new Date("2026-05-08T10:00:00.000Z");
const COURSE_SLUG = "intelligence-artificielle-decision-strategique-premium";
const COURSE_TITLE = "Intelligence artificielle pour la decision strategique";

const lessonInputs = [
  {
    contentBody:
      "Objectif : identifier une decision a fort enjeu, formuler la question de decision, separer faits, hypotheses et inconnues, puis definir les criteres de qualite avant toute utilisation d'un outil IA. Livrable attendu : une fiche de cadrage decisionnelle en une page.",
    estimatedMinutes: 25,
    orderIndex: 0,
    slug: `${COURSE_SLUG}-1-diagnostic-decision-strategique`,
    title: "Diagnostiquer une decision strategique avec l'IA"
  },
  {
    contentBody:
      "Objectif : organiser les donnees disponibles, distinguer les signaux faibles des informations verifiees, ponderer les criteres de decision et preparer un brief exploitable par l'IA. Livrable attendu : une grille criteres-donnees-sources prete a l'emploi.",
    estimatedMinutes: 30,
    orderIndex: 1,
    slug: `${COURSE_SLUG}-2-structuration-informations-criteres`,
    title: "Structurer les informations et les criteres d'analyse"
  },
  {
    contentBody:
      "Objectif : utiliser l'IA pour generer des scenarios, cartographier les risques, comparer les options et expliciter les sources de doute. La sequence impose une verification humaine, une liste de contre-arguments et une trace des hypotheses retenues. Livrable attendu : une matrice options-risques-impact.",
    estimatedMinutes: 35,
    orderIndex: 2,
    slug: `${COURSE_SLUG}-3-analyse-ia-fiable-verifiable`,
    title: "Construire une analyse IA fiable et verifiable"
  },
  {
    contentBody:
      "Objectif : transformer l'analyse en recommandation claire pour comite de direction : contexte, options ecartees, choix recommande, risques residuels, prochaines actions et indicateurs de suivi. Livrable attendu : une note executive prete a presenter en reunion.",
    estimatedMinutes: 30,
    orderIndex: 3,
    slug: `${COURSE_SLUG}-4-note-decision-executive`,
    title: "Rediger une note de decision executive"
  }
];

async function main() {
  const admin = await db.user.findUnique({
    select: { id: true },
    where: { email: "admin@cercle1000.local" }
  });

  if (!admin) {
    throw new Error("Compte admin introuvable.");
  }

  const course = await db.course.upsert({
    where: { slug: COURSE_SLUG },
    update: {
      accessPolicy: "premium",
      audienceProfessionTags:
        "dirigeant,manager,consultant,chef-projet,strategie,intelligence-artificielle",
      level: "avance",
      status: "published",
      summary:
        "Cursus premium pour transformer un probleme strategique en analyse assistee par l'IA, construire une note de decision fiable et securiser la validation humaine.",
      title: COURSE_TITLE
    },
    create: {
      accessPolicy: "premium",
      audienceProfessionTags:
        "dirigeant,manager,consultant,chef-projet,strategie,intelligence-artificielle",
      level: "avance",
      slug: COURSE_SLUG,
      status: "published",
      summary:
        "Cursus premium pour transformer un probleme strategique en analyse assistee par l'IA, construire une note de decision fiable et securiser la validation humaine.",
      title: COURSE_TITLE
    }
  });

  const module = await db.module.upsert({
    where: {
      courseId_orderIndex: {
        courseId: course.id,
        orderIndex: 0
      }
    },
    update: {
      status: "published",
      title: "Parcours decisionnel premium",
      unlockPolicy: "premium_sequential"
    },
    create: {
      courseId: course.id,
      orderIndex: 0,
      status: "published",
      title: "Parcours decisionnel premium",
      unlockPolicy: "premium_sequential"
    }
  });

  for (const lesson of lessonInputs) {
    await db.lesson.upsert({
      where: {
        moduleId_orderIndex: {
          moduleId: module.id,
          orderIndex: lesson.orderIndex
        }
      },
      update: {
        contentBody: lesson.contentBody,
        estimatedMinutes: lesson.estimatedMinutes,
        isFreePreview: false,
        lessonType: "content",
        resources: {
          set: []
        },
        slug: lesson.slug,
        status: "published",
        title: lesson.title,
        videoAssetUrl: null
      },
      create: {
        contentBody: lesson.contentBody,
        estimatedMinutes: lesson.estimatedMinutes,
        isFreePreview: false,
        lessonType: "content",
        moduleId: module.id,
        orderIndex: lesson.orderIndex,
        slug: lesson.slug,
        status: "published",
        title: lesson.title,
        videoAssetUrl: null
      }
    });
  }

  await db.certificatePolicy.upsert({
    where: { id: "certificate-policy-intelligence-decision-strategique-premium" },
    update: {
      courseId: course.id,
      minimumQuizScore: 80,
      requiresAllLessonsCompleted: true,
      status: "published"
    },
    create: {
      courseId: course.id,
      id: "certificate-policy-intelligence-decision-strategique-premium",
      minimumQuizScore: 80,
      requiresAllLessonsCompleted: true,
      status: "published"
    }
  });

  await db.notification.create({
    data: {
      actionUrl: "/admin/curriculum",
      channel: "in_app",
      payloadSummary: `Cursus premium enregistre: ${COURSE_TITLE} avec ${lessonInputs.length} elements ordonnes.`,
      sentAt: NOW,
      status: "sent",
      type: "admin_curriculum_course_saved",
      userId: admin.id
    }
  });

  const result = await db.course.findUniqueOrThrow({
    include: {
      modules: {
        include: {
          lessons: {
            orderBy: { orderIndex: "asc" }
          }
        }
      }
    },
    where: { slug: COURSE_SLUG }
  });

  console.log(
    JSON.stringify(
      {
        accessPolicy: result.accessPolicy,
        lessons: result.modules.flatMap((item) =>
          item.lessons.map((lesson) => ({
            orderIndex: lesson.orderIndex,
            status: lesson.status,
            title: lesson.title,
            type: lesson.lessonType
          }))
        ),
        slug: result.slug,
        status: result.status,
        title: result.title
      },
      null,
      2
    )
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
