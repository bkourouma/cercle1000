import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SEED_NOW = new Date("2026-03-20T09:00:00.000Z");
const YEAR_END = new Date("2026-12-31T23:59:59.000Z");
const YEAR_START = new Date("2026-01-01T00:00:00.000Z");
const APP_BASE_URL = "http://localhost:3000";
const SEED_DEMO_MEMBER_ACCOUNTS = process.env.SEED_DEMO_MEMBER_ACCOUNTS === "true";
const LEGACY_DEMO_MEMBER_EMAILS = [
  "member@cercle1000.local",
  "premium@cercle1000.local",
  "invitee@cercle1000.local",
  "pending@cercle1000.local"
];

async function upsertUser(input: {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  profession: string;
  role: "admin" | "member_free" | "member_premium";
  memberCohort?: string;
  memberNumber?: number;
  status?: "active" | "pending_verification";
}) {
  const passwordHash = await bcrypt.hash(input.password, 12);
  const isVerified = (input.status ?? "active") === "active";
  const profileData = {
    aiLevel: input.role === "admin" ? "avance" : "debutant",
    country: "Cote d'Ivoire",
    firstName: input.firstName,
    lastName: input.lastName,
    preferredLanguage: "fr",
    primaryGoal: "Structurer la croissance",
    profession: input.profession
  };

  const user = await prisma.user.upsert({
    where: { email: input.email },
    update: {
      emailVerifiedAt: isVerified ? SEED_NOW : null,
      memberCohort: input.memberCohort,
      memberNumber: input.memberNumber,
      memberStatus: isVerified ? "approved" : "pending",
      passwordHash,
      primaryRole: input.role,
      status: input.status ?? "active"
    },
    create: {
      email: input.email,
      emailVerifiedAt: isVerified ? SEED_NOW : null,
      memberCohort: input.memberCohort,
      memberNumber: input.memberNumber,
      memberStatus: isVerified ? "approved" : "pending",
      passwordHash,
      primaryRole: input.role,
      status: input.status ?? "active"
    }
  });

  await prisma.profile.upsert({
    where: { userId: user.id },
    update: profileData,
    create: {
      ...profileData,
      userId: user.id
    }
  });

  return user;
}

async function upsertNotification(input: {
  actionUrl?: string | null;
  channel: "email" | "in_app";
  payloadSummary: string;
  referenceId?: string | null;
  referenceType?: string | null;
  status: "queued" | "sent";
  type: string;
  userId: string;
}) {
  const existing = await prisma.notification.findFirst({
    where: {
      channel: input.channel,
      type: input.type,
      userId: input.userId
    }
  });

  if (existing) {
    return prisma.notification.update({
      where: { id: existing.id },
      data: {
        actionUrl: input.actionUrl ?? null,
        payloadSummary: input.payloadSummary,
        referenceId: input.referenceId ?? null,
        referenceType: input.referenceType ?? null,
        sentAt: input.status === "sent" ? SEED_NOW : null,
        status: input.status
      }
    });
  }

  return prisma.notification.create({
    data: {
      actionUrl: input.actionUrl ?? null,
      channel: input.channel,
      payloadSummary: input.payloadSummary,
      referenceId: input.referenceId ?? null,
      referenceType: input.referenceType ?? null,
      sentAt: input.status === "sent" ? SEED_NOW : null,
      status: input.status,
      type: input.type,
      userId: input.userId
    }
  });
}

async function upsertCommunityTopic(input: {
  description: string;
  name: string;
  slug: string;
  sortOrder: number;
}) {
  return prisma.communityTopic.upsert({
    where: { slug: input.slug },
    update: {
      description: input.description,
      name: input.name,
      sortOrder: input.sortOrder,
      status: "published"
    },
    create: {
      description: input.description,
      name: input.name,
      slug: input.slug,
      sortOrder: input.sortOrder,
      status: "published"
    }
  });
}

async function upsertCommunityPost(input: {
  authorUserId: string;
  body: string;
  title: string;
  topicIds: string[];
  visibilityStatus?: "hidden" | "published";
}) {
  const existing = await prisma.communityPost.findFirst({
    where: {
      authorUserId: input.authorUserId,
      title: input.title
    }
  });

  if (existing) {
    return prisma.communityPost.update({
      where: { id: existing.id },
      data: {
        body: input.body,
        lastActivityAt: SEED_NOW,
        topicLinks: {
          deleteMany: {},
          create: input.topicIds.map((topicId) => ({ topicId }))
        },
        visibilityStatus: input.visibilityStatus ?? "published"
      }
    });
  }

  return prisma.communityPost.create({
    data: {
      authorUserId: input.authorUserId,
      body: input.body,
      lastActivityAt: SEED_NOW,
      title: input.title,
      topicLinks: {
        create: input.topicIds.map((topicId) => ({ topicId }))
      },
      visibilityStatus: input.visibilityStatus ?? "published"
    }
  });
}

async function upsertCommunityReply(input: {
  authorUserId: string;
  body: string;
  postId: string;
  visibilityStatus?: "hidden" | "published";
}) {
  const existing = await prisma.communityReply.findFirst({
    where: {
      authorUserId: input.authorUserId,
      body: input.body,
      postId: input.postId
    }
  });

  if (existing) {
    return prisma.communityReply.update({
      where: { id: existing.id },
      data: {
        visibilityStatus: input.visibilityStatus ?? "published"
      }
    });
  }

  return prisma.communityReply.create({
    data: {
      authorUserId: input.authorUserId,
      body: input.body,
      postId: input.postId,
      visibilityStatus: input.visibilityStatus ?? "published"
    }
  });
}

async function upsertCommunityModerationAction(input: {
  actedByUserId: string;
  actionType: "hide" | "restore";
  postId?: string;
  reason: string;
  replyId?: string;
  targetType: "post" | "reply";
}) {
  const existing = await prisma.communityModerationAction.findFirst({
    where: {
      actionType: input.actionType,
      postId: input.postId,
      reason: input.reason,
      replyId: input.replyId,
      targetType: input.targetType
    }
  });

  if (existing) {
    return prisma.communityModerationAction.update({
      where: { id: existing.id },
      data: {
        actedByUserId: input.actedByUserId,
        reason: input.reason
      }
    });
  }

  return prisma.communityModerationAction.create({
    data: {
      actedByUserId: input.actedByUserId,
      actionType: input.actionType,
      postId: input.postId,
      reason: input.reason,
      replyId: input.replyId,
      targetType: input.targetType
    }
  });
}

async function upsertReferralProfile(input: { referralCode: string; userId: string }) {
  return prisma.referralProfile.upsert({
    where: { userId: input.userId },
    update: {
      disabledAt: null,
      eligibilityStatus: "active",
      referralCode: input.referralCode,
      shareLink: `${APP_BASE_URL}/signup?ref=${input.referralCode}`
    },
    create: {
      referralCode: input.referralCode,
      shareLink: `${APP_BASE_URL}/signup?ref=${input.referralCode}`,
      userId: input.userId
    }
  });
}

async function syncEventAgendaItems(
  eventId: string,
  items: Array<{
    description?: string | null;
    title: string;
  }>
) {
  await prisma.eventAgendaItem.deleteMany({
    where: { eventId }
  });

  return Promise.all(
    items.map((item, index) =>
      prisma.eventAgendaItem.create({
        data: {
          description: item.description ?? null,
          eventId,
          sortOrder: index + 1,
          title: item.title
        }
      })
    )
  );
}

async function syncEventSpeakers(
  eventId: string,
  speakers: Array<{
    bioSummary?: string | null;
    displayName: string;
    roleLabel: string;
  }>
) {
  await prisma.eventSpeaker.deleteMany({
    where: { eventId }
  });

  return Promise.all(
    speakers.map((speaker, index) =>
      prisma.eventSpeaker.create({
        data: {
          bioSummary: speaker.bioSummary ?? null,
          displayName: speaker.displayName,
          eventId,
          roleLabel: speaker.roleLabel,
          sortOrder: index + 1
        }
      })
    )
  );
}

async function upsertEventRosterAction(input: {
  actionType: string;
  actorUserId: string;
  eventId: string;
  reason: string;
  registrationId?: string;
}) {
  const existing = await prisma.eventRosterAction.findFirst({
    where: {
      actionType: input.actionType,
      actorUserId: input.actorUserId,
      eventId: input.eventId,
      reason: input.reason,
      registrationId: input.registrationId ?? null
    }
  });

  if (existing) {
    return prisma.eventRosterAction.update({
      where: { id: existing.id },
      data: {
        reason: input.reason
      }
    });
  }

  return prisma.eventRosterAction.create({
    data: {
      actionType: input.actionType,
      actorUserId: input.actorUserId,
      eventId: input.eventId,
      reason: input.reason,
      registrationId: input.registrationId
    }
  });
}

async function removeLegacyDemoMemberAccounts() {
  await prisma.user.deleteMany({
    where: {
      email: {
        in: LEGACY_DEMO_MEMBER_EMAILS
      }
    }
  });
}

async function createDemoMemberAccounts() {
  const member = await upsertUser({
    email: "member@cercle1000.local",
    firstName: "Awa",
    lastName: "Traore",
    memberCohort: "Promotion 2026",
    memberNumber: 247,
    password: "Member123!",
    profession: "Entrepreneure",
    role: "member_free"
  });

  const premiumMember = await upsertUser({
    email: "premium@cercle1000.local",
    firstName: "Mariam",
    lastName: "Doumbia",
    memberCohort: "Promotion 2026",
    memberNumber: 83,
    password: "Premium123!",
    profession: "Consultante",
    role: "member_premium"
  });

  const invitee = await upsertUser({
    email: "invitee@cercle1000.local",
    firstName: "Fatou",
    lastName: "Kone",
    memberCohort: "Promotion 2026",
    memberNumber: 421,
    password: "Invitee123!",
    profession: "Dirigeante",
    role: "member_free"
  });

  await upsertUser({
    email: "pending@cercle1000.local",
    firstName: "Kady",
    lastName: "Bamba",
    password: "Pending123!",
    profession: "Formatrice",
    role: "member_free",
    status: "pending_verification"
  });

  const memberReferralProfile = await upsertReferralProfile({
    referralCode: "AWA2026A",
    userId: member.id
  });

  const premiumReferralProfile = await upsertReferralProfile({
    referralCode: "MARIAM26",
    userId: premiumMember.id
  });

  return {
    invitee,
    member,
    memberReferralProfile,
    premiumMember,
    premiumReferralProfile
  };
}

async function main() {
  const admin = await upsertUser({
    email: "admin@cercle1000.local",
    firstName: "Aminata",
    lastName: "Konate",
    password: "Admin123!",
    profession: "Operations",
    role: "admin"
  });

  const demoUsers = SEED_DEMO_MEMBER_ACCOUNTS ? await createDemoMemberAccounts() : null;

  if (!SEED_DEMO_MEMBER_ACCOUNTS) {
    await removeLegacyDemoMemberAccounts();
  }

  await prisma.siteContent.upsert({
    where: { slug: "homepage-hero" },
    update: {
      audienceScope: "public",
      body: "Accedez aux formations, aux evenements premium et aux ressources actionnables.",
      contentType: "hero",
      sortOrder: 0,
      status: "published",
      title: "Passez a l'action avec l'IA"
    },
    create: {
      audienceScope: "public",
      body: "Accedez aux formations, aux evenements premium et aux ressources actionnables.",
      contentType: "hero",
      slug: "homepage-hero",
      sortOrder: 0,
      status: "published",
      title: "Passez a l'action avec l'IA"
    }
  });

  await prisma.blogPost.upsert({
    where: { slug: "strategie-ia-pour-pme" },
    update: {
      authorUserId: admin.id,
      body: "Un cadre simple pour prioriser les cas d'usage IA a fort impact.",
      excerpt: "Comment lancer une feuille de route IA sans complexite.",
      tags: ["Strategie", "PME", "IA pratique"],
      publishedAt: SEED_NOW,
      status: "published",
      title: "Strategie IA pour PME"
    },
    create: {
      authorUserId: admin.id,
      body: "Un cadre simple pour prioriser les cas d'usage IA a fort impact.",
      excerpt: "Comment lancer une feuille de route IA sans complexite.",
      tags: ["Strategie", "PME", "IA pratique"],
      publishedAt: SEED_NOW,
      slug: "strategie-ia-pour-pme",
      status: "published",
      title: "Strategie IA pour PME"
    }
  });

  await prisma.newsletterSubscriber.upsert({
    where: { email: "awa.newsletter@example.com" },
    update: {
      confirmedAt: SEED_NOW,
      isActive: true,
      name: "Awa Traore",
      optInStatus: "confirmed"
    },
    create: {
      confirmedAt: SEED_NOW,
      email: "awa.newsletter@example.com",
      isActive: true,
      name: "Awa Traore",
      optInStatus: "confirmed"
    }
  });

  await prisma.newsletterSubscriber.upsert({
    where: { email: "candidat@exemple.africa" },
    update: {
      isActive: true,
      name: "Idriss Mensah",
      optInStatus: "pending"
    },
    create: {
      email: "candidat@exemple.africa",
      isActive: true,
      name: "Idriss Mensah",
      optInStatus: "pending"
    }
  });

  await prisma.application.upsert({
    where: { id: "seed-application-pending" },
    update: {
      city: "Porto-Novo",
      communityImpact: "Je veux former d'autres jeunes de mon quartier a utiliser l'IA pour apprendre et chercher des opportunites.",
      country: "Benin",
      educationLevel: "Licence",
      email: "candidat@exemple.africa",
      firstName: "Idriss",
      lastName: "Mensah",
      motivation: "Je veux apprendre l'IA parce que je vois deja son impact dans le travail et je ne veux pas rester spectateur.",
      profession: "Etudiant",
      status: "pending",
      usagePlan: "Je veux automatiser mes recherches, creer des supports de cours et aider une association locale avec des outils simples."
    },
    create: {
      id: "seed-application-pending",
      city: "Porto-Novo",
      communityImpact: "Je veux former d'autres jeunes de mon quartier a utiliser l'IA pour apprendre et chercher des opportunites.",
      country: "Benin",
      educationLevel: "Licence",
      email: "candidat@exemple.africa",
      firstName: "Idriss",
      lastName: "Mensah",
      motivation: "Je veux apprendre l'IA parce que je vois deja son impact dans le travail et je ne veux pas rester spectateur.",
      profession: "Etudiant",
      status: "pending",
      usagePlan: "Je veux automatiser mes recherches, creer des supports de cours et aider une association locale avec des outils simples."
    }
  });

  if (demoUsers) {
    const { member } = demoUsers;

    await prisma.application.upsert({
      where: { id: "seed-application-approved" },
      update: {
        city: "Abidjan",
        communityImpact: "Je veux aider des entrepreneures a utiliser l'IA pour mieux organiser leurs ventes et leurs contenus.",
        country: "Cote d'Ivoire",
        educationLevel: "Autodidacte",
        email: member.email,
        firstName: "Awa",
        lastName: "Traore",
        motivation: "Je veux progresser serieusement pour appliquer l'IA a mon activite et transmettre ce que j'apprends autour de moi.",
        profession: "Entrepreneure",
        status: "approved",
        usagePlan: "Je vais utiliser les formations pour creer des routines, tester des prompts et ameliorer ma gestion quotidienne.",
        userId: member.id
      },
      create: {
        id: "seed-application-approved",
        city: "Abidjan",
        communityImpact: "Je veux aider des entrepreneures a utiliser l'IA pour mieux organiser leurs ventes et leurs contenus.",
        country: "Cote d'Ivoire",
        educationLevel: "Autodidacte",
        email: member.email,
        firstName: "Awa",
        lastName: "Traore",
        motivation: "Je veux progresser serieusement pour appliquer l'IA a mon activite et transmettre ce que j'apprends autour de moi.",
        profession: "Entrepreneure",
        status: "approved",
        usagePlan: "Je vais utiliser les formations pour creer des routines, tester des prompts et ameliorer ma gestion quotidienne.",
        userId: member.id
      }
    });
  }

  const introVideo = await prisma.video.upsert({
    where: { youtubeId: "ysz5S6PUM-U" },
    update: {
      category: "formations",
      description: "Comprendre l'IA generative, ses limites et les premiers usages utiles.",
      durationSeconds: 1320,
      isFormation: true,
      isMembersOnly: true,
      publishedAt: new Date("2026-04-01T08:00:00.000Z"),
      thumbnailUrl: "https://i.ytimg.com/vi/ysz5S6PUM-U/hqdefault.jpg",
      title: "Fondations IA pour debutants"
    },
    create: {
      category: "formations",
      description: "Comprendre l'IA generative, ses limites et les premiers usages utiles.",
      durationSeconds: 1320,
      isFormation: true,
      isMembersOnly: true,
      publishedAt: new Date("2026-04-01T08:00:00.000Z"),
      thumbnailUrl: "https://i.ytimg.com/vi/ysz5S6PUM-U/hqdefault.jpg",
      title: "Fondations IA pour debutants",
      youtubeId: "ysz5S6PUM-U"
    }
  });

  await prisma.video.upsert({
    where: { youtubeId: "jNQXAC9IVRw" },
    update: {
      category: "comment_ca_marche",
      description: "Pourquoi les agents IA changent deja le travail et comment s'y preparer.",
      durationSeconds: 1080,
      isFormation: false,
      isMembersOnly: false,
      publishedAt: new Date("2026-04-05T08:00:00.000Z"),
      thumbnailUrl: "https://i.ytimg.com/vi/jNQXAC9IVRw/hqdefault.jpg",
      title: "Pourquoi les agents IA changent deja le travail"
    },
    create: {
      category: "comment_ca_marche",
      description: "Pourquoi les agents IA changent deja le travail et comment s'y preparer.",
      durationSeconds: 1080,
      isFormation: false,
      isMembersOnly: false,
      publishedAt: new Date("2026-04-05T08:00:00.000Z"),
      thumbnailUrl: "https://i.ytimg.com/vi/jNQXAC9IVRw/hqdefault.jpg",
      title: "Pourquoi les agents IA changent deja le travail",
      youtubeId: "jNQXAC9IVRw"
    }
  });

  await prisma.masterclass.upsert({
    where: { slug: "productivite-ia-2026" },
    update: {
      currency: "XOF",
      description: "Construire une routine IA pour la veille, la synthese et la production de contenus.",
      instructorName: "Equipe En Vol IA",
      price: "25000",
      registrationUrl: "/checkout?masterclass=productivite-ia",
      scheduledAt: new Date("2026-05-16T18:30:00.000Z"),
      status: "upcoming",
      theme: "Productivite",
      title: "Productivite IA pour createurs et entrepreneurs"
    },
    create: {
      currency: "XOF",
      description: "Construire une routine IA pour la veille, la synthese et la production de contenus.",
      instructorName: "Equipe En Vol IA",
      price: "25000",
      registrationUrl: "/checkout?masterclass=productivite-ia",
      scheduledAt: new Date("2026-05-16T18:30:00.000Z"),
      slug: "productivite-ia-2026",
      status: "upcoming",
      theme: "Productivite",
      title: "Productivite IA pour createurs et entrepreneurs"
    }
  });

  const productivityTopic = await upsertCommunityTopic({
    description: "Bonnes pratiques pour gagner du temps avec l'IA au quotidien.",
    name: "Productivite",
    slug: "productivite-ia",
    sortOrder: 1
  });

  const pilotTopic = await upsertCommunityTopic({
    description: "Retours d'experience et cadrage des premiers pilotes IA.",
    name: "Pilotes IA",
    slug: "pilotes-ia",
    sortOrder: 2
  });

  const salesTopic = await upsertCommunityTopic({
    description: "Usages IA pour la prospection, la vente et la relation client.",
    name: "Vente",
    slug: "vente-ia",
    sortOrder: 3
  });

  const demoCommunity = demoUsers
    ? await (async () => {
        const { invitee, member, premiumMember } = demoUsers;

        const memberPost = await upsertCommunityPost({
          authorUserId: member.id,
          body: "Je cherche un rituel simple pour cadrer un premier pilote IA avec mon equipe. Quels indicateurs avez-vous gardes au debut ?",
          title: "Comment cadrer un premier pilote IA sans noyer l'equipe ?",
          topicIds: [pilotTopic.id, productivityTopic.id]
        });

        const premiumPost = await upsertCommunityPost({
          authorUserId: premiumMember.id,
          body: "Nous avons gagne du temps en standardisant les comptes rendus client. Je peux partager la structure qui a le mieux marche.",
          title: "Retour terrain sur l'automatisation des comptes rendus client",
          topicIds: [productivityTopic.id, salesTopic.id]
        });

        const visibleReply = await upsertCommunityReply({
          authorUserId: premiumMember.id,
          body: "Nous avons commence avec trois indicateurs: temps gagne, qualite percue et adoption equipe. Commencez petit et rendez la revue hebdomadaire tres concrete.",
          postId: memberPost.id
        });

        const mentionedReply = await upsertCommunityReply({
          authorUserId: admin.id,
          body: "@member je peux aussi partager un canevas de revue pour votre prochain atelier si besoin.",
          postId: premiumPost.id
        });

        const hiddenReply = await upsertCommunityReply({
          authorUserId: invitee.id,
          body: "Message hors sujet masque pour garder un fil utile.",
          postId: memberPost.id,
          visibilityStatus: "hidden"
        });

        await prisma.communityPost.update({
          where: { id: memberPost.id },
          data: {
            lastActivityAt: SEED_NOW
          }
        });

        await prisma.communityPost.update({
          where: { id: premiumPost.id },
          data: {
            lastActivityAt: SEED_NOW
          }
        });

        await upsertCommunityModerationAction({
          actedByUserId: admin.id,
          actionType: "hide",
          reason: "Seed moderation: contenu hors sujet pour la demonstration admin.",
          replyId: hiddenReply.id,
          targetType: "reply"
        });

        return { hiddenReply, memberPost, mentionedReply, premiumPost, visibleReply };
      })()
    : null;

  const course = await prisma.course.upsert({
    where: { slug: "foundations-ia" },
    update: {
      accessPolicy: "member",
      audienceProfessionTags: "entrepreneure,manager",
      level: "debutant",
      status: "published",
      summary: "Parcours introductif pour prendre en main les usages IA.",
      title: "Fondations IA pour entrepreneures"
    },
    create: {
      accessPolicy: "member",
      audienceProfessionTags: "entrepreneure,manager",
      level: "debutant",
      slug: "foundations-ia",
      status: "published",
      summary: "Parcours introductif pour prendre en main les usages IA.",
      title: "Fondations IA pour entrepreneures"
    }
  });

  const premiumCourse = await prisma.course.upsert({
    where: { slug: "pilotage-ia-avance" },
    update: {
      accessPolicy: "premium",
      audienceProfessionTags: "consultante,manager",
      level: "intermediaire",
      status: "published",
      summary: "Maitrisez le pilotage d'initiatives IA et la gouvernance operationnelle.",
      title: "Pilotage IA avance"
    },
    create: {
      accessPolicy: "premium",
      audienceProfessionTags: "consultante,manager",
      level: "intermediaire",
      slug: "pilotage-ia-avance",
      status: "published",
      summary: "Maitrisez le pilotage d'initiatives IA et la gouvernance operationnelle.",
      title: "Pilotage IA avance"
    }
  });

  const foundationsModule = await prisma.module.upsert({
    where: {
      courseId_orderIndex: {
        courseId: course.id,
        orderIndex: 1
      }
    },
    update: {
      status: "published",
      title: "Demarrer avec les bons cas d'usage",
      unlockPolicy: "sequential"
    },
    create: {
      courseId: course.id,
      orderIndex: 1,
      status: "published",
      title: "Demarrer avec les bons cas d'usage",
      unlockPolicy: "sequential"
    }
  });

  const premiumModule = await prisma.module.upsert({
    where: {
      courseId_orderIndex: {
        courseId: premiumCourse.id,
        orderIndex: 1
      }
    },
    update: {
      status: "published",
      title: "Gouvernance et pilotage",
      unlockPolicy: "sequential"
    },
    create: {
      courseId: premiumCourse.id,
      orderIndex: 1,
      status: "published",
      title: "Gouvernance et pilotage",
      unlockPolicy: "sequential"
    }
  });

  const lessonOne = await prisma.lesson.upsert({
    where: {
      moduleId_orderIndex: {
        moduleId: foundationsModule.id,
        orderIndex: 1
      }
    },
    update: {
      contentBody: "Commencez par inventorier les taches frequentes et repetitives.",
      estimatedMinutes: 12,
      lessonType: "video",
      slug: "identifier-les-taches-repetitives",
      status: "published",
      title: "Identifier les taches repetitives"
    },
    create: {
      contentBody: "Commencez par inventorier les taches frequentes et repetitives.",
      estimatedMinutes: 12,
      lessonType: "video",
      moduleId: foundationsModule.id,
      orderIndex: 1,
      slug: "identifier-les-taches-repetitives",
      status: "published",
      title: "Identifier les taches repetitives"
    }
  });

  const lessonTwo = await prisma.lesson.upsert({
    where: {
      moduleId_orderIndex: {
        moduleId: foundationsModule.id,
        orderIndex: 2
      }
    },
    update: {
      contentBody: "Priorisez les gains rapides et les usages repetables.",
      estimatedMinutes: 10,
      lessonType: "text",
      slug: "choisir-les-premiers-automatismes",
      status: "published",
      title: "Choisir les premiers automatismes"
    },
    create: {
      contentBody: "Priorisez les gains rapides et les usages repetables.",
      estimatedMinutes: 10,
      lessonType: "text",
      moduleId: foundationsModule.id,
      orderIndex: 2,
      slug: "choisir-les-premiers-automatismes",
      status: "published",
      title: "Choisir les premiers automatismes"
    }
  });

  const premiumLesson = await prisma.lesson.upsert({
    where: {
      moduleId_orderIndex: {
        moduleId: premiumModule.id,
        orderIndex: 1
      }
    },
    update: {
      contentBody: "Cadrez vos rituels de pilotage, KPI et revues de risque.",
      estimatedMinutes: 18,
      isFreePreview: false,
      lessonType: "video",
      slug: "piloter-un-programme-ia",
      status: "published",
      title: "Piloter un programme IA"
    },
    create: {
      contentBody: "Cadrez vos rituels de pilotage, KPI et revues de risque.",
      estimatedMinutes: 18,
      isFreePreview: false,
      lessonType: "video",
      moduleId: premiumModule.id,
      orderIndex: 1,
      slug: "piloter-un-programme-ia",
      status: "published",
      title: "Piloter un programme IA"
    }
  });

  const freeResource = await prisma.resource.upsert({
    where: { slug: "guide-prompts-fondations" },
    update: {
      accessPolicy: "free",
      assetUrl: "/downloads/guide-prompts-fondations.pdf",
      contentBody: null,
      deliveryMode: "file",
      description: "PDF de demarrage pour cadrer ses premiers prompts et obtenir des reponses plus exploitables.",
      format: "pdf",
      professionTags: "entrepreneure,manager",
      resourceType: "guide",
      status: "published",
      themeTags: "prompting,productivite",
      title: "Guide de prompts fondamentaux",
      videoId: introVideo.id
    },
    create: {
      accessPolicy: "free",
      assetUrl: "/downloads/guide-prompts-fondations.pdf",
      contentBody: null,
      deliveryMode: "file",
      description: "PDF de demarrage pour cadrer ses premiers prompts et obtenir des reponses plus exploitables.",
      format: "pdf",
      professionTags: "entrepreneure,manager",
      resourceType: "guide",
      slug: "guide-prompts-fondations",
      status: "published",
      themeTags: "prompting,productivite",
      title: "Guide de prompts fondamentaux",
      videoId: introVideo.id
    }
  });

  const premiumResource = await prisma.resource.upsert({
    where: { slug: "checklist-deploiement-ia" },
    update: {
      accessPolicy: "premium",
      assetUrl: "/downloads/checklist-deploiement-ia.pdf",
      contentBody: null,
      deliveryMode: "file",
      description: "Checklist premium pour preparer le deploiement d'un pilote IA avec roles, risques et indicateurs.",
      format: "pdf",
      professionTags: "entrepreneure,manager",
      resourceType: "checklist",
      status: "published",
      themeTags: "deploiement,operations",
      title: "Checklist de deploiement IA"
    },
    create: {
      accessPolicy: "premium",
      assetUrl: "/downloads/checklist-deploiement-ia.pdf",
      contentBody: null,
      deliveryMode: "file",
      description: "Checklist premium pour preparer le deploiement d'un pilote IA avec roles, risques et indicateurs.",
      format: "pdf",
      professionTags: "entrepreneure,manager",
      resourceType: "checklist",
      slug: "checklist-deploiement-ia",
      status: "published",
      themeTags: "deploiement,operations",
      title: "Checklist de deploiement IA"
    }
  });

  await prisma.resource.upsert({
    where: { slug: "checklist-ia-pour-debutants" },
    update: {
      accessPolicy: "free",
      assetUrl: "/library/checklist-ia-pour-debutants",
      contentBody:
        "Objectif : commencer avec l'IA sans se disperser.\n\n1. Choisir une seule tache repetitive a ameliorer.\n2. Decrire le resultat attendu en une phrase.\n3. Preparer un exemple concret a donner a l'outil IA.\n4. Tester trois prompts differents.\n5. Comparer les resultats obtenus.\n6. Garder le prompt le plus utile.\n7. Noter les limites observees.\n8. Refaire le test sur un vrai cas de travail.\n\nConseil : commencez par une tache simple, frequente et facile a verifier.",
      deliveryMode: "text",
      description: "Checklist simple pour preparer ses premiers usages IA et choisir un premier cas d'usage concret.",
      format: "text",
      professionTags: "debutant,etudiant,entrepreneur",
      resourceType: "checklist",
      status: "published",
      themeTags: "ia,guidage,premiers-pas",
      title: "Checklist IA pour debutants"
    },
    create: {
      accessPolicy: "free",
      assetUrl: "/library/checklist-ia-pour-debutants",
      contentBody:
        "Objectif : commencer avec l'IA sans se disperser.\n\n1. Choisir une seule tache repetitive a ameliorer.\n2. Decrire le resultat attendu en une phrase.\n3. Preparer un exemple concret a donner a l'outil IA.\n4. Tester trois prompts differents.\n5. Comparer les resultats obtenus.\n6. Garder le prompt le plus utile.\n7. Noter les limites observees.\n8. Refaire le test sur un vrai cas de travail.\n\nConseil : commencez par une tache simple, frequente et facile a verifier.",
      deliveryMode: "text",
      description: "Checklist simple pour preparer ses premiers usages IA et choisir un premier cas d'usage concret.",
      format: "text",
      professionTags: "debutant,etudiant,entrepreneur",
      resourceType: "checklist",
      slug: "checklist-ia-pour-debutants",
      status: "published",
      themeTags: "ia,guidage,premiers-pas",
      title: "Checklist IA pour debutants"
    }
  });

  await prisma.resource.upsert({
    where: { slug: "modele-plan-action-ia-7-jours" },
    update: {
      accessPolicy: "member",
      assetUrl: "/library/modele-plan-action-ia-7-jours",
      contentBody:
        "Jour 1 : identifier le probleme a resoudre.\nJour 2 : decrire le resultat attendu.\nJour 3 : choisir l'outil IA a tester.\nJour 4 : ecrire trois prompts.\nJour 5 : tester les prompts sur un vrai exemple.\nJour 6 : mesurer le gain de temps ou de clarte.\nJour 7 : decider si l'usage doit etre garde, ameliore ou abandonne.\n\nA completer :\n- Probleme choisi :\n- Public concerne :\n- Outil teste :\n- Resultat attendu :\n- Critere de reussite :\n- Prochaine action :",
      deliveryMode: "text",
      description: "Canevas court pour transformer une idee IA en plan d'action testable sur une semaine.",
      format: "text",
      professionTags: "entrepreneur,manager,consultant",
      resourceType: "template",
      status: "published",
      themeTags: "organisation,productivite,plan-action",
      title: "Modele de plan d'action IA sur 7 jours"
    },
    create: {
      accessPolicy: "member",
      assetUrl: "/library/modele-plan-action-ia-7-jours",
      contentBody:
        "Jour 1 : identifier le probleme a resoudre.\nJour 2 : decrire le resultat attendu.\nJour 3 : choisir l'outil IA a tester.\nJour 4 : ecrire trois prompts.\nJour 5 : tester les prompts sur un vrai exemple.\nJour 6 : mesurer le gain de temps ou de clarte.\nJour 7 : decider si l'usage doit etre garde, ameliore ou abandonne.\n\nA completer :\n- Probleme choisi :\n- Public concerne :\n- Outil teste :\n- Resultat attendu :\n- Critere de reussite :\n- Prochaine action :",
      deliveryMode: "text",
      description: "Canevas court pour transformer une idee IA en plan d'action testable sur une semaine.",
      format: "text",
      professionTags: "entrepreneur,manager,consultant",
      resourceType: "template",
      slug: "modele-plan-action-ia-7-jours",
      status: "published",
      themeTags: "organisation,productivite,plan-action",
      title: "Modele de plan d'action IA sur 7 jours"
    }
  });

  await prisma.resource.upsert({
    where: { slug: "bibliotheque-prompts-operations" },
    update: {
      accessPolicy: "member",
      assetUrl: "https://example.com/cercle1000/bibliotheque-prompts-operations",
      contentBody: null,
      deliveryMode: "link",
      description: "Lien de demonstration vers une bibliotheque de prompts operationnels a adapter par metier.",
      format: "link",
      professionTags: "manager,operations,consultant",
      resourceType: "link",
      status: "published",
      themeTags: "prompts,operations,productivite",
      title: "Bibliotheque de prompts operations"
    },
    create: {
      accessPolicy: "member",
      assetUrl: "https://example.com/cercle1000/bibliotheque-prompts-operations",
      contentBody: null,
      deliveryMode: "link",
      description: "Lien de demonstration vers une bibliotheque de prompts operationnels a adapter par metier.",
      format: "link",
      professionTags: "manager,operations,consultant",
      resourceType: "link",
      slug: "bibliotheque-prompts-operations",
      status: "published",
      themeTags: "prompts,operations,productivite",
      title: "Bibliotheque de prompts operations"
    }
  });

  await prisma.resource.upsert({
    where: { slug: "replay-pilotage-ia-premium" },
    update: {
      accessPolicy: "premium",
      assetUrl: "https://example.com/cercle1000/replay-pilotage-ia-premium",
      contentBody: null,
      deliveryMode: "link",
      description: "Lien premium de demonstration vers un replay consacre au pilotage de projets IA.",
      format: "link",
      professionTags: "dirigeant,manager,consultant",
      resourceType: "replay",
      status: "published",
      themeTags: "replay,pilotage,premium",
      title: "Replay premium pilotage IA"
    },
    create: {
      accessPolicy: "premium",
      assetUrl: "https://example.com/cercle1000/replay-pilotage-ia-premium",
      contentBody: null,
      deliveryMode: "link",
      description: "Lien premium de demonstration vers un replay consacre au pilotage de projets IA.",
      format: "link",
      professionTags: "dirigeant,manager,consultant",
      resourceType: "replay",
      slug: "replay-pilotage-ia-premium",
      status: "published",
      themeTags: "replay,pilotage,premium",
      title: "Replay premium pilotage IA"
    }
  });

  await prisma.lesson.update({
    where: { id: lessonOne.id },
    data: {
      resources: {
        set: [{ id: freeResource.id }, { id: premiumResource.id }]
      }
    }
  });

  await prisma.lesson.update({
    where: { id: lessonTwo.id },
    data: {
      resources: {
        set: [{ id: premiumResource.id }]
      }
    }
  });

  await prisma.lesson.update({
    where: { id: premiumLesson.id },
    data: {
      resources: {
        set: [{ id: premiumResource.id }]
      }
    }
  });

  if (demoUsers) {
    await prisma.favoriteResource.upsert({
      where: {
        userId_resourceId: {
          resourceId: premiumResource.id,
          userId: demoUsers.premiumMember.id
        }
      },
      update: {},
      create: {
        resourceId: premiumResource.id,
        userId: demoUsers.premiumMember.id
      }
    });
  }

  await prisma.certificatePolicy.upsert({
    where: { id: "foundations-ia-certificate-policy" },
    update: {
      courseId: course.id,
      requiresAllLessonsCompleted: true,
      status: "published"
    },
    create: {
      courseId: course.id,
      id: "foundations-ia-certificate-policy",
      requiresAllLessonsCompleted: true,
      status: "published"
    }
  });

  await prisma.certificatePolicy.upsert({
    where: { id: "pilotage-ia-certificate-policy" },
    update: {
      courseId: premiumCourse.id,
      requiresAllLessonsCompleted: true,
      status: "published"
    },
    create: {
      courseId: premiumCourse.id,
      id: "pilotage-ia-certificate-policy",
      requiresAllLessonsCompleted: true,
      status: "published"
    }
  });

  await prisma.offer.upsert({
    where: { slug: "premium-monthly" },
    update: {
      billingInterval: "monthly",
      description: "Acces premium au programme et aux ateliers.",
      launchCountryScope: "CI",
      name: "Cercle Premium Mensuel",
      offerType: "subscription_monthly",
      priceAmount: "25000",
      priceCurrency: "XOF",
      status: "published"
    },
    create: {
      billingInterval: "monthly",
      description: "Acces premium au programme et aux ateliers.",
      launchCountryScope: "CI",
      name: "Cercle Premium Mensuel",
      offerType: "subscription_monthly",
      priceAmount: "25000",
      priceCurrency: "XOF",
      slug: "premium-monthly",
      status: "published"
    }
  });

  const premiumOffer = await prisma.offer.findUniqueOrThrow({
    where: { slug: "premium-monthly" }
  });

  const referralRule = await prisma.referralRewardRule.upsert({
    where: { id: "default-referral-rule" },
    update: {
      createdByUserId: admin.id,
      description: "Regle de parrainage pilote pour la premiere conversion payante.",
      effectiveFrom: YEAR_START,
      effectiveTo: null,
      eligibleOfferScope: premiumOffer.slug,
      name: "Parrainage premier achat premium",
      referredBenefitType: "welcome_bonus",
      referredBenefitValue: "Bonus de bienvenue premium",
      referrerBenefitType: "growth_credit",
      referrerBenefitValue: "Credit de parrainage premium",
      reversalPolicy: "revoke_on_refund",
      status: "active",
      updatedByUserId: admin.id
    },
    create: {
      createdByUserId: admin.id,
      description: "Regle de parrainage pilote pour la premiere conversion payante.",
      effectiveFrom: YEAR_START,
      eligibleOfferScope: premiumOffer.slug,
      id: "default-referral-rule",
      name: "Parrainage premier achat premium",
      referredBenefitType: "welcome_bonus",
      referredBenefitValue: "Bonus de bienvenue premium",
      referrerBenefitType: "growth_credit",
      referrerBenefitValue: "Credit de parrainage premium",
      reversalPolicy: "revoke_on_refund",
      status: "active",
      updatedByUserId: admin.id
    }
  });

  await prisma.entitlementRule.upsert({
    where: { id: "premium-membership-rule" },
    update: {
      accessLevel: "premium",
      durationPolicy: "subscription_active",
      offerId: premiumOffer.id,
      resourceId: "premium",
      resourceScope: "membership"
    },
    create: {
      accessLevel: "premium",
      durationPolicy: "subscription_active",
      id: "premium-membership-rule",
      offerId: premiumOffer.id,
      resourceId: "premium",
      resourceScope: "membership"
    }
  });

  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {
      discountType: "percent",
      discountValue: "10",
      status: "published",
      validFrom: YEAR_START,
      validUntil: YEAR_END
    },
    create: {
      code: "WELCOME10",
      discountType: "percent",
      discountValue: "10",
      status: "published",
      validFrom: YEAR_START,
      validUntil: YEAR_END
    }
  });

  const premiumEvent = await prisma.event.upsert({
    where: { slug: "masterclass-productivite-ia" },
    update: {
      accessPolicy: "premium",
      capacity: 100,
      description: "Session premium avec demonstration, questions et replay reserve aux membres eligibles.",
      eventType: "masterclass",
      registrationClosesAt: new Date("2026-04-15T16:00:00.000Z"),
      registrationOpensAt: new Date("2026-04-01T08:00:00.000Z"),
      locationType: "online",
      locationValue: "Zoom",
      replayPublishedAt: new Date("2026-04-16T09:00:00.000Z"),
      replayUrl: "/replays/masterclass-productivite-ia",
      summary: "Masterclass premium pour structurer un systeme de productivite IA applicable des le lendemain.",
      startsAt: new Date("2026-04-15T18:00:00.000Z"),
      status: "published",
      title: "Masterclass Productivite IA"
    },
    create: {
      accessPolicy: "premium",
      capacity: 100,
      description: "Session premium avec demonstration, questions et replay reserve aux membres eligibles.",
      eventType: "masterclass",
      registrationClosesAt: new Date("2026-04-15T16:00:00.000Z"),
      registrationOpensAt: new Date("2026-04-01T08:00:00.000Z"),
      locationType: "online",
      locationValue: "Zoom",
      replayPublishedAt: new Date("2026-04-16T09:00:00.000Z"),
      replayUrl: "/replays/masterclass-productivite-ia",
      slug: "masterclass-productivite-ia",
      startsAt: new Date("2026-04-15T18:00:00.000Z"),
      status: "published",
      summary: "Masterclass premium pour structurer un systeme de productivite IA applicable des le lendemain.",
      title: "Masterclass Productivite IA"
    }
  });

  const memberEvent = await prisma.event.upsert({
    where: { slug: "atelier-cadrage-pilote-ia" },
    update: {
      accessPolicy: "member",
      capacity: 1,
      description: "Atelier pratique pour cadrer un premier pilote IA avec objectifs, risques et mesures d'adoption.",
      eventType: "atelier",
      registrationClosesAt: new Date("2026-05-10T15:00:00.000Z"),
      registrationOpensAt: new Date("2026-04-28T08:00:00.000Z"),
      locationType: "online",
      locationValue: "Zoom Atelier Cercle1000",
      summary: "Atelier membre a capacite limitee avec liste d'attente et support de replay.",
      startsAt: new Date("2026-05-12T18:30:00.000Z"),
      status: "published",
      title: "Atelier Cadrage Pilote IA"
    },
    create: {
      accessPolicy: "member",
      capacity: 1,
      description: "Atelier pratique pour cadrer un premier pilote IA avec objectifs, risques et mesures d'adoption.",
      eventType: "atelier",
      registrationClosesAt: new Date("2026-05-10T15:00:00.000Z"),
      registrationOpensAt: new Date("2026-04-28T08:00:00.000Z"),
      locationType: "online",
      locationValue: "Zoom Atelier Cercle1000",
      slug: "atelier-cadrage-pilote-ia",
      startsAt: new Date("2026-05-12T18:30:00.000Z"),
      status: "published",
      summary: "Atelier membre a capacite limitee avec liste d'attente et support de replay.",
      title: "Atelier Cadrage Pilote IA"
    }
  });

  await syncEventAgendaItems(premiumEvent.id, [
    {
      description: "Vision cible, cas d'usage prioritaires et angle business de la session.",
      title: "Ouverture et cadrage"
    },
    {
      description: "Demonstration structuree avec canevas reutilisable et questions live.",
      title: "Demonstration et debrief"
    }
  ]);

  await syncEventSpeakers(premiumEvent.id, [
    {
      bioSummary: "Anime les masterclass premium sur les usages IA a impact business.",
      displayName: "Aminata Konate",
      roleLabel: "Host"
    },
    {
      bioSummary: "Partage des retours terrain sur la transformation des routines d'equipe.",
      displayName: "Mariam Doumbia",
      roleLabel: "Experte invitee"
    }
  ]);

  await syncEventAgendaItems(memberEvent.id, [
    {
      description: "Clarifier l'objectif business et les contraintes du pilote.",
      title: "Objectifs et hypotheses"
    },
    {
      description: "Prioriser les indicateurs et repartir les roles de mise en oeuvre.",
      title: "Plan d'action concret"
    }
  ]);

  await syncEventSpeakers(memberEvent.id, [
    {
      bioSummary: "Accompagne les membres sur le cadrage des premiers pilotes.",
      displayName: "Awa Traore",
      roleLabel: "Facilitatrice"
    }
  ]);

  await upsertEventRosterAction({
    actionType: "event_saved",
    actorUserId: admin.id,
    eventId: memberEvent.id,
    reason: "Seed admin setup for event operations."
  });

  await upsertNotification({
    channel: "in_app",
    payloadSummary: "Compte admin seed pret.",
    status: "sent",
    type: "seed_admin_ready",
    userId: admin.id
  });

  await upsertNotification({
    actionUrl: "/admin/events",
    channel: "in_app",
    payloadSummary: `Operation evenement event_saved: ${memberEvent.title}. Seed admin setup for event operations.`,
    referenceId: memberEvent.id,
    referenceType: "event",
    status: "sent",
    type: "admin_event_operation",
    userId: admin.id
  });

  if (demoUsers && demoCommunity) {
    const { invitee, member, memberReferralProfile, premiumMember, premiumReferralProfile } =
      demoUsers;
    const { hiddenReply, memberPost, mentionedReply, premiumPost, visibleReply } = demoCommunity;

  await prisma.entitlement.upsert({
    where: {
      id: `${premiumMember.id}-${premiumOffer.id}-membership-premium`
    },
    update: {
      endsAt: null,
      grantedAt: SEED_NOW,
      sourceReferenceId: "seed-confirmed-payment",
      startsAt: SEED_NOW,
      status: "active"
    },
    create: {
      endsAt: null,
      grantedAt: SEED_NOW,
      id: `${premiumMember.id}-${premiumOffer.id}-membership-premium`,
      resourceId: "premium",
      resourceScope: "membership",
      sourceReferenceId: "seed-confirmed-payment",
      sourceType: "payment",
      startsAt: SEED_NOW,
      status: "active",
      userId: premiumMember.id
    }
  });

  await prisma.paymentTransaction.upsert({
    where: {
      providerReference: "seed-pending-payment"
    },
    update: {
      amount: "25000",
      currency: "XOF",
      offerId: premiumOffer.id,
      paymentMethodType: "mobile_money",
      providerName: "mockpay",
      receiptUrl: null,
      status: "pending_confirmation",
      userId: member.id
    },
    create: {
      amount: "25000",
      currency: "XOF",
      offerId: premiumOffer.id,
      paymentMethodType: "mobile_money",
      providerName: "mockpay",
      providerReference: "seed-pending-payment",
      receiptUrl: null,
      status: "pending_confirmation",
      userId: member.id
    }
  });

  await prisma.paymentTransaction.upsert({
    where: {
      providerReference: "seed-confirmed-payment"
    },
    update: {
      amount: "25000",
      confirmedAt: SEED_NOW,
      currency: "XOF",
      offerId: premiumOffer.id,
      paymentMethodType: "card",
      providerName: "mockpay",
      receiptUrl: "/downloads/seed-confirmed-payment-receipt.pdf",
      status: "confirmed",
      userId: premiumMember.id
    },
    create: {
      amount: "25000",
      confirmedAt: SEED_NOW,
      currency: "XOF",
      offerId: premiumOffer.id,
      paymentMethodType: "card",
      providerName: "mockpay",
      providerReference: "seed-confirmed-payment",
      receiptUrl: "/downloads/seed-confirmed-payment-receipt.pdf",
      status: "confirmed",
      userId: premiumMember.id
    }
  });

  const qualifyingPayment = await prisma.paymentTransaction.findUniqueOrThrow({
    where: {
      providerReference: "seed-confirmed-payment"
    }
  });

  const qualifiedReferral = await prisma.referralAttribution.upsert({
    where: {
      referredUserId: premiumMember.id
    },
    update: {
      appliedRuleId: referralRule.id,
      captureContext: "seed-signup",
      capturedAt: SEED_NOW,
      capturedFrom: "signup",
      qualifiedAt: SEED_NOW,
      qualifyingPaymentId: qualifyingPayment.id,
      referrerProfileId: memberReferralProfile.id,
      referrerUserId: member.id,
      registeredAt: SEED_NOW,
      status: "qualified"
    },
    create: {
      appliedRuleId: referralRule.id,
      captureContext: "seed-signup",
      capturedAt: SEED_NOW,
      capturedFrom: "signup",
      qualifiedAt: SEED_NOW,
      qualifyingPaymentId: qualifyingPayment.id,
      referredUserId: premiumMember.id,
      referrerProfileId: memberReferralProfile.id,
      referrerUserId: member.id,
      registeredAt: SEED_NOW,
      status: "qualified"
    }
  });

  await prisma.referralRewardOutcome.upsert({
    where: {
      referralAttributionId_beneficiaryRole: {
        beneficiaryRole: "referrer",
        referralAttributionId: qualifiedReferral.id
      }
    },
    update: {
      appliedRuleSnapshot: JSON.stringify({
        ruleId: referralRule.id,
        ruleName: referralRule.name
      }),
      beneficiaryUserId: member.id,
      grantedAt: SEED_NOW,
      rewardType: "growth_credit",
      rewardValue: "Credit de parrainage premium",
      status: "granted",
      statusReason: "Accorde apres le premier achat premium du filleul."
    },
    create: {
      appliedRuleSnapshot: JSON.stringify({
        ruleId: referralRule.id,
        ruleName: referralRule.name
      }),
      beneficiaryRole: "referrer",
      beneficiaryUserId: member.id,
      grantedAt: SEED_NOW,
      referralAttributionId: qualifiedReferral.id,
      rewardType: "growth_credit",
      rewardValue: "Credit de parrainage premium",
      status: "granted",
      statusReason: "Accorde apres le premier achat premium du filleul."
    }
  });

  await prisma.referralRewardOutcome.upsert({
    where: {
      referralAttributionId_beneficiaryRole: {
        beneficiaryRole: "referred_member",
        referralAttributionId: qualifiedReferral.id
      }
    },
    update: {
      appliedRuleSnapshot: JSON.stringify({
        ruleId: referralRule.id,
        ruleName: referralRule.name
      }),
      beneficiaryUserId: premiumMember.id,
      grantedAt: SEED_NOW,
      rewardType: "welcome_bonus",
      rewardValue: "Bonus de bienvenue premium",
      status: "granted",
      statusReason: "Accorde au filleul apres son premier achat premium."
    },
    create: {
      appliedRuleSnapshot: JSON.stringify({
        ruleId: referralRule.id,
        ruleName: referralRule.name
      }),
      beneficiaryRole: "referred_member",
      beneficiaryUserId: premiumMember.id,
      grantedAt: SEED_NOW,
      referralAttributionId: qualifiedReferral.id,
      rewardType: "welcome_bonus",
      rewardValue: "Bonus de bienvenue premium",
      status: "granted",
      statusReason: "Accorde au filleul apres son premier achat premium."
    }
  });

  await prisma.referralAttribution.upsert({
    where: {
      referredUserId: invitee.id
    },
    update: {
      captureContext: "seed-signup",
      capturedAt: SEED_NOW,
      capturedFrom: "signup",
      referrerProfileId: premiumReferralProfile.id,
      referrerUserId: premiumMember.id,
      registeredAt: SEED_NOW,
      status: "pending_qualification"
    },
    create: {
      captureContext: "seed-signup",
      capturedAt: SEED_NOW,
      capturedFrom: "signup",
      referredUserId: invitee.id,
      referrerProfileId: premiumReferralProfile.id,
      referrerUserId: premiumMember.id,
      registeredAt: SEED_NOW,
      status: "pending_qualification"
    }
  });

  await prisma.eventRegistration.upsert({
    where: {
      eventId_userId: {
        eventId: premiumEvent.id,
        userId: premiumMember.id
      }
    },
    update: {
      confirmedAt: SEED_NOW,
      sourceType: "payment",
      status: "confirmed",
      statusUpdatedAt: SEED_NOW,
      waitlistPosition: null
    },
    create: {
      confirmedAt: SEED_NOW,
      eventId: premiumEvent.id,
      sourceType: "payment",
      status: "confirmed",
      statusUpdatedAt: SEED_NOW,
      userId: premiumMember.id
    }
  });

  const memberWorkshopRegistration = await prisma.eventRegistration.upsert({
    where: {
      eventId_userId: {
        eventId: memberEvent.id,
        userId: member.id
      }
    },
    update: {
      confirmedAt: SEED_NOW,
      sourceType: "member_registration",
      status: "confirmed",
      statusUpdatedAt: SEED_NOW,
      waitlistPosition: null
    },
    create: {
      confirmedAt: SEED_NOW,
      eventId: memberEvent.id,
      sourceType: "member_registration",
      status: "confirmed",
      statusUpdatedAt: SEED_NOW,
      userId: member.id
    }
  });

  const inviteeWorkshopRegistration = await prisma.eventRegistration.upsert({
    where: {
      eventId_userId: {
        eventId: memberEvent.id,
        userId: invitee.id
      }
    },
    update: {
      sourceType: "member_registration",
      status: "waitlisted",
      statusUpdatedAt: SEED_NOW,
      waitlistPosition: 1
    },
    create: {
      eventId: memberEvent.id,
      sourceType: "member_registration",
      status: "waitlisted",
      statusUpdatedAt: SEED_NOW,
      userId: invitee.id,
      waitlistPosition: 1
    }
  });

  await upsertEventRosterAction({
    actionType: "event_saved",
    actorUserId: admin.id,
    eventId: memberEvent.id,
    reason: "Seed admin setup for event operations."
  });

  await upsertEventRosterAction({
    actionType: "registration_confirmed",
    actorUserId: admin.id,
    eventId: memberEvent.id,
    reason: "Seed confirmed registration for member workshop.",
    registrationId: memberWorkshopRegistration.id
  });

  await upsertEventRosterAction({
    actionType: "registration_waitlisted",
    actorUserId: admin.id,
    eventId: memberEvent.id,
    reason: "Seed waitlist example for full workshop capacity.",
    registrationId: inviteeWorkshopRegistration.id
  });

  await prisma.lessonProgress.upsert({
    where: {
      userId_lessonId: {
        lessonId: lessonOne.id,
        userId: member.id
      }
    },
    update: {
      lastViewedAt: SEED_NOW,
      progressPercent: 35,
      status: "in_progress"
    },
    create: {
      lastViewedAt: SEED_NOW,
      lessonId: lessonOne.id,
      progressPercent: 35,
      status: "in_progress",
      userId: member.id
    }
  });

  await prisma.lessonProgress.upsert({
    where: {
      userId_lessonId: {
        lessonId: lessonOne.id,
        userId: premiumMember.id
      }
    },
    update: {
      completedAt: SEED_NOW,
      lastViewedAt: SEED_NOW,
      progressPercent: 100,
      status: "completed"
    },
    create: {
      completedAt: SEED_NOW,
      lastViewedAt: SEED_NOW,
      lessonId: lessonOne.id,
      progressPercent: 100,
      status: "completed",
      userId: premiumMember.id
    }
  });

  await prisma.lessonProgress.upsert({
    where: {
      userId_lessonId: {
        lessonId: lessonTwo.id,
        userId: premiumMember.id
      }
    },
    update: {
      completedAt: SEED_NOW,
      lastViewedAt: SEED_NOW,
      progressPercent: 100,
      status: "completed"
    },
    create: {
      completedAt: SEED_NOW,
      lastViewedAt: SEED_NOW,
      lessonId: lessonTwo.id,
      progressPercent: 100,
      status: "completed",
      userId: premiumMember.id
    }
  });

  await prisma.certificate.upsert({
    where: {
      certificateNumber: "CDC1000-SEED01"
    },
    update: {
      courseId: course.id,
      issuedAt: SEED_NOW,
      pdfAssetUrl: "/downloads/certificate-foundations-ia-premium.pdf",
      status: "issued",
      userId: premiumMember.id,
      verificationCode: "VERIFY-S1"
    },
    create: {
      certificateNumber: "CDC1000-SEED01",
      courseId: course.id,
      issuedAt: SEED_NOW,
      pdfAssetUrl: "/downloads/certificate-foundations-ia-premium.pdf",
      status: "issued",
      userId: premiumMember.id,
      verificationCode: "VERIFY-S1"
    }
  });

  await upsertNotification({
    channel: "in_app",
    payloadSummary: "Compte admin seed pret.",
    status: "sent",
    type: "seed_admin_ready",
    userId: admin.id
  });

  await upsertNotification({
    channel: "email",
    payloadSummary: "Bienvenue dans le Cercle des 1000. Votre compte membre seed est pret.",
    status: "sent",
    type: "welcome",
    userId: member.id
  });

  await upsertNotification({
    channel: "email",
    payloadSummary: "Paiement confirme pour Cercle Premium Mensuel. Recu: /downloads/seed-confirmed-payment-receipt.pdf",
    status: "sent",
    type: "payment_confirmed",
    userId: premiumMember.id
  });

  await upsertNotification({
    channel: "email",
    payloadSummary: "Parrainage qualifie pour premium@cercle1000.local. Credit de parrainage premium accorde.",
    status: "sent",
    type: "referral_qualified",
    userId: member.id
  });

  await upsertNotification({
    channel: "email",
    payloadSummary: "Votre bonus de bienvenue premium est disponible suite au parrainage.",
    status: "sent",
    type: "referral_qualified",
    userId: premiumMember.id
  });

  await upsertNotification({
    channel: "email",
    payloadSummary: "Certificat emis pour Fondations IA pour entrepreneures. Reference CDC1000-SEED01.",
    status: "sent",
    type: "certificate_issued",
    userId: premiumMember.id
  });

  await upsertNotification({
    actionUrl: `/communaute?post=${memberPost.id}`,
    channel: "in_app",
    payloadSummary: `Mariam Doumbia a repondu a votre discussion "${memberPost.title}".`,
    referenceId: visibleReply.id,
    referenceType: "community_reply",
    status: "sent",
    type: "community_reply",
    userId: member.id
  });

  await upsertNotification({
    actionUrl: `/communaute?post=${premiumPost.id}`,
    channel: "in_app",
    payloadSummary: `Aminata Konate vous a mentionne(e) dans "${premiumPost.title}".`,
    referenceId: mentionedReply.id,
    referenceType: "community_reply",
    status: "sent",
    type: "community_mention",
    userId: member.id
  });

  await upsertNotification({
    actionUrl: `/communaute?post=${memberPost.id}`,
    channel: "in_app",
    payloadSummary: "Reponse masquee par moderation. Raison: Seed moderation: contenu hors sujet pour la demonstration admin.",
    referenceId: hiddenReply.id,
    referenceType: "community_reply",
    status: "sent",
    type: "admin_community_moderation",
    userId: admin.id
  });

  await upsertNotification({
    actionUrl: "/evenements-membre",
    channel: "in_app",
    payloadSummary: `Votre inscription a "${memberEvent.title}" est Confirme.`,
    referenceId: memberEvent.id,
    referenceType: "event",
    status: "sent",
    type: "event_confirmed",
    userId: member.id
  });

  await upsertNotification({
    actionUrl: "/evenements-membre",
    channel: "in_app",
    payloadSummary: `Votre inscription a "${memberEvent.title}" est Liste d'attente.`,
    referenceId: memberEvent.id,
    referenceType: "event",
    status: "sent",
    type: "event_waitlisted",
    userId: invitee.id
  });

  await upsertNotification({
    actionUrl: "/evenements-membre",
    channel: "in_app",
    payloadSummary: `Le replay de "${premiumEvent.title}" est maintenant disponible.`,
    referenceId: premiumEvent.id,
    referenceType: "event",
    status: "sent",
    type: "event_replay_available",
    userId: premiumMember.id
  });

  await upsertNotification({
    actionUrl: "/admin/events",
    channel: "in_app",
    payloadSummary: `Operation evenement event_saved: ${memberEvent.title}. Seed admin setup for event operations.`,
    referenceId: memberEvent.id,
    referenceType: "event",
    status: "sent",
    type: "admin_event_operation",
    userId: admin.id
  });
  }

  console.log("Seed complete");
}

main()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
