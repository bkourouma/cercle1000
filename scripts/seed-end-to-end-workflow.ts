import "dotenv/config";

import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const NOW = new Date("2026-05-07T09:00:00.000Z");
const YEAR_START = new Date("2026-01-01T00:00:00.000Z");
const YEAR_END = new Date("2026-12-31T23:59:59.000Z");
const BASE_URL = process.env.APP_BASE_URL ?? "http://localhost:3001";

type PrimaryRole = "admin" | "ambassador" | "candidate" | "member_free" | "member_premium" | "subscriber";
type MemberStatus = "approved" | "none" | "pending" | "rejected";
type UserStatus = "active" | "pending_verification" | "suspended";

function at(daysFromNow: number, hour = 9, minute = 0) {
  const value = new Date(NOW);
  value.setUTCDate(value.getUTCDate() + daysFromNow);
  value.setUTCHours(hour, minute, 0, 0);
  return value;
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function upsertUser(input: {
  aiLevel: string;
  country: string;
  email: string;
  firstName: string;
  lastName: string;
  memberCohort?: string | null;
  memberNumber?: number | null;
  memberStatus: MemberStatus;
  password: string;
  phone?: string | null;
  preferredLanguage?: string;
  primaryGoal: string;
  profession: string;
  role: PrimaryRole;
  status?: UserStatus;
}) {
  const passwordHash = await bcrypt.hash(input.password, 12);
  const email = input.email.toLowerCase();
  const status = input.status ?? "active";

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      emailVerifiedAt: status === "active" ? NOW : null,
      memberCohort: input.memberCohort ?? null,
      memberNumber: input.memberNumber ?? null,
      memberStatus: input.memberStatus,
      passwordHash,
      primaryRole: input.role,
      status
    },
    create: {
      email,
      emailVerifiedAt: status === "active" ? NOW : null,
      memberCohort: input.memberCohort ?? null,
      memberNumber: input.memberNumber ?? null,
      memberStatus: input.memberStatus,
      passwordHash,
      primaryRole: input.role,
      status
    }
  });

  await prisma.profile.upsert({
    where: { userId: user.id },
    update: {
      aiLevel: input.aiLevel,
      country: input.country,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone ?? null,
      preferredLanguage: input.preferredLanguage ?? "fr",
      primaryGoal: input.primaryGoal,
      profession: input.profession
    },
    create: {
      aiLevel: input.aiLevel,
      country: input.country,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone ?? null,
      preferredLanguage: input.preferredLanguage ?? "fr",
      primaryGoal: input.primaryGoal,
      profession: input.profession,
      userId: user.id
    }
  });

  return user;
}

async function upsertApplication(input: {
  city: string;
  communityImpact: string;
  country: string;
  educationLevel: string;
  email: string;
  firstName: string;
  id: string;
  lastName: string;
  motivation: string;
  profession: string;
  reviewNote?: string | null;
  status: "approved" | "pending" | "rejected";
  usagePlan: string;
  userId?: string | null;
}) {
  const data = {
    city: input.city,
    communityImpact: input.communityImpact,
    country: input.country,
    educationLevel: input.educationLevel,
    email: input.email.toLowerCase(),
    firstName: input.firstName,
    lastName: input.lastName,
    motivation: input.motivation,
    profession: input.profession,
    reviewedAt: input.status === "pending" ? null : NOW,
    reviewNote: input.reviewNote ?? null,
    status: input.status,
    usagePlan: input.usagePlan,
    userId: input.userId ?? null
  };

  const existing = input.userId
    ? await prisma.application.findFirst({
        where: {
          OR: [{ id: input.id }, { userId: input.userId }]
        },
        select: { id: true }
      })
    : await prisma.application.findUnique({
        where: { id: input.id },
        select: { id: true }
      });

  if (existing) {
    return prisma.application.update({
      where: { id: existing.id },
      data
    });
  }

  return prisma.application.create({
    data: {
      id: input.id,
      ...data
    }
  });
}

async function upsertNotification(input: {
  actionUrl?: string | null;
  channel: "email" | "in_app";
  id: string;
  payloadSummary: string;
  referenceId?: string | null;
  referenceType?: string | null;
  type: string;
  userId: string;
}) {
  return prisma.notification.upsert({
    where: { id: input.id },
    update: {
      actionUrl: input.actionUrl ?? null,
      channel: input.channel,
      payloadSummary: input.payloadSummary,
      referenceId: input.referenceId ?? null,
      referenceType: input.referenceType ?? null,
      sentAt: NOW,
      status: "sent",
      type: input.type,
      userId: input.userId
    },
    create: {
      actionUrl: input.actionUrl ?? null,
      channel: input.channel,
      id: input.id,
      payloadSummary: input.payloadSummary,
      referenceId: input.referenceId ?? null,
      referenceType: input.referenceType ?? null,
      sentAt: NOW,
      status: "sent",
      type: input.type,
      userId: input.userId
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
    },
    select: { id: true }
  });

  if (existing) {
    return prisma.communityPost.update({
      where: { id: existing.id },
      data: {
        body: input.body,
        lastActivityAt: NOW,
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
      lastActivityAt: NOW,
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
    },
    select: { id: true }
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

async function syncEventAgendaItems(
  eventId: string,
  items: Array<{ description: string; title: string }>
) {
  await prisma.eventAgendaItem.deleteMany({ where: { eventId } });
  return Promise.all(
    items.map((item, index) =>
      prisma.eventAgendaItem.create({
        data: {
          description: item.description,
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
  speakers: Array<{ bioSummary: string; displayName: string; roleLabel: string }>
) {
  await prisma.eventSpeaker.deleteMany({ where: { eventId } });
  return Promise.all(
    speakers.map((speaker, index) =>
      prisma.eventSpeaker.create({
        data: {
          bioSummary: speaker.bioSummary,
          displayName: speaker.displayName,
          eventId,
          roleLabel: speaker.roleLabel,
          sortOrder: index + 1
        }
      })
    )
  );
}

async function main() {
  const admin = await upsertUser({
    aiLevel: "avance",
    country: "Cote d'Ivoire",
    email: "admin@cercle1000.local",
    firstName: "Aminata",
    lastName: "Konate",
    memberCohort: "Equipe fondatrice",
    memberNumber: null,
    memberStatus: "approved",
    password: "Admin123!",
    phone: "+2250102030405",
    primaryGoal: "Piloter la croissance et la qualite du programme",
    profession: "Directrice des operations",
    role: "admin"
  });

  const userInputs = [
    {
      key: "awa",
      aiLevel: "intermediaire",
      country: "Cote d'Ivoire",
      email: "awa.traore@cercle1000.local",
      firstName: "Awa",
      lastName: "Traore",
      memberCohort: "Promotion Impact IA - Mai 2026",
      memberNumber: 1001,
      memberStatus: "approved" as const,
      password: "Membre2026!",
      phone: "+2250701020304",
      primaryGoal: "Structurer une routine IA pour son atelier de production",
      profession: "Entrepreneure textile",
      role: "member_free" as const
    },
    {
      key: "mariam",
      aiLevel: "avance",
      country: "Senegal",
      email: "mariam.doumbia@cercle1000.local",
      firstName: "Mariam",
      lastName: "Doumbia",
      memberCohort: "Promotion Impact IA - Mai 2026",
      memberNumber: 1002,
      memberStatus: "approved" as const,
      password: "Premium2026!",
      phone: "+221771234567",
      primaryGoal: "Industrialiser l'offre de conseil IA pour PME",
      profession: "Consultante en transformation digitale",
      role: "member_premium" as const
    },
    {
      key: "salimata",
      aiLevel: "debutant",
      country: "Mali",
      email: "salimata.kone@cercle1000.local",
      firstName: "Salimata",
      lastName: "Kone",
      memberCohort: "Promotion Impact IA - Mai 2026",
      memberNumber: 1003,
      memberStatus: "approved" as const,
      password: "Cercle2026!",
      phone: "+22370010203",
      primaryGoal: "Ameliorer la gestion commerciale d'une cooperative",
      profession: "Responsable cooperative agroalimentaire",
      role: "member_free" as const
    },
    {
      key: "yacouba",
      aiLevel: "avance",
      country: "Burkina Faso",
      email: "yacouba.ouedraogo@cercle1000.local",
      firstName: "Yacouba",
      lastName: "Ouedraogo",
      memberCohort: "Promotion Impact IA - Mai 2026",
      memberNumber: 1004,
      memberStatus: "approved" as const,
      password: "Cercle2026!",
      phone: "+22665010203",
      primaryGoal: "Mettre en place un systeme de veille marche",
      profession: "Fondateur d'agence marketing",
      role: "member_premium" as const
    },
    {
      key: "fatou",
      aiLevel: "intermediaire",
      country: "Guinee",
      email: "fatou.ndiaye@cercle1000.local",
      firstName: "Fatou",
      lastName: "Ndiaye",
      memberCohort: "Promotion Impact IA - Mai 2026",
      memberNumber: 1005,
      memberStatus: "approved" as const,
      password: "Cercle2026!",
      phone: "+224620102030",
      primaryGoal: "Former son equipe aux usages responsables de l'IA",
      profession: "Responsable formation",
      role: "member_free" as const
    },
    {
      key: "ibrahim",
      aiLevel: "intermediaire",
      country: "Benin",
      email: "ibrahim.sow@cercle1000.local",
      firstName: "Ibrahim",
      lastName: "Sow",
      memberCohort: "Promotion Impact IA - Mai 2026",
      memberNumber: 1006,
      memberStatus: "approved" as const,
      password: "Cercle2026!",
      phone: "+22961010203",
      primaryGoal: "Animer des ateliers IA pour dirigeants locaux",
      profession: "Coach PME",
      role: "ambassador" as const
    }
  ];

  const users = new Map<string, Awaited<ReturnType<typeof upsertUser>>>();

  for (const input of userInputs) {
    const user = await upsertUser(input);
    users.set(input.key, user);
    await prisma.roleAssignment.upsert({
      where: { id: `workflow-role-${input.key}` },
      update: {
        grantedByUserId: admin.id,
        role: input.role,
        userId: user.id
      },
      create: {
        grantedByUserId: admin.id,
        id: `workflow-role-${input.key}`,
        role: input.role,
        userId: user.id
      }
    });
  }

  const awa = users.get("awa")!;
  const mariam = users.get("mariam")!;
  const salimata = users.get("salimata")!;
  const yacouba = users.get("yacouba")!;
  const fatou = users.get("fatou")!;
  const ibrahim = users.get("ibrahim")!;

  await Promise.all([
    upsertApplication({
      city: "Abidjan",
      communityImpact: "Awa veut documenter ses routines IA et les partager avec les autres entrepreneures de sa commune.",
      country: "Cote d'Ivoire",
      educationLevel: "Licence professionnelle",
      email: awa.email,
      firstName: "Awa",
      id: "workflow-application-awa",
      lastName: "Traore",
      motivation: "Gagner du temps sur la planification commerciale et mieux piloter son atelier grace aux outils IA.",
      profession: "Entrepreneure textile",
      reviewNote: "Profil solide, besoin clair, contribution communautaire credible. Admission en membre.",
      status: "approved",
      usagePlan: "Suivre les cursus de base, publier un retour d'experience et participer a l'atelier pilote.",
      userId: awa.id
    }),
    upsertApplication({
      city: "Dakar",
      communityImpact: "Mariam souhaite animer un groupe de partage sur la gouvernance IA pour les consultantes africaines.",
      country: "Senegal",
      educationLevel: "Master",
      email: mariam.email,
      firstName: "Mariam",
      id: "workflow-application-mariam",
      lastName: "Doumbia",
      motivation: "Transformer son expertise conseil en offre premium structuree avec livrables, ateliers et mesure de ROI.",
      profession: "Consultante en transformation digitale",
      reviewNote: "Admission approuvee puis upgrade premium apres paiement confirme.",
      status: "approved",
      usagePlan: "Exploiter les masterclass premium, publier des cas pratiques et parrainer des membres qualifies.",
      userId: mariam.id
    }),
    upsertApplication({
      city: "Bamako",
      communityImpact: "Salimata veut former les responsables de sa cooperative a la veille prix et a la synthese de marche.",
      country: "Mali",
      educationLevel: "BTS commerce",
      email: salimata.email,
      firstName: "Salimata",
      id: "workflow-application-salimata",
      lastName: "Kone",
      motivation: "Professionnaliser la relation client et automatiser les relances sans perdre le ton humain.",
      profession: "Responsable cooperative agroalimentaire",
      reviewNote: "Admission accordee avec recommandation de suivre le parcours debutant.",
      status: "approved",
      usagePlan: "Utiliser les ressources de vente et participer a la communaute chaque semaine.",
      userId: salimata.id
    }),
    upsertApplication({
      city: "Cotonou",
      communityImpact: "Nadine veut creer un club IA dans son incubateur local si elle est retenue.",
      country: "Benin",
      educationLevel: "Licence",
      email: "nadine.houessou@cercle1000.local",
      firstName: "Nadine",
      id: "workflow-application-nadine",
      lastName: "Houessou",
      motivation: "Comprendre les usages IA pour accompagner des projets a impact social.",
      profession: "Chargee de programme incubateur",
      reviewNote: "Dossier prometteur, entretien de clarification planifie.",
      status: "pending",
      usagePlan: "Cartographier les besoins des entrepreneurs accompagnes et tester deux cas d'usage.",
      userId: null
    }),
    upsertApplication({
      city: "Lome",
      communityImpact: "Koffi propose de relayer les contenus mais n'a pas encore un plan d'apprentissage stable.",
      country: "Togo",
      educationLevel: "Autodidacte",
      email: "koffi.amouzou@cercle1000.local",
      firstName: "Koffi",
      id: "workflow-application-koffi",
      lastName: "Amouzou",
      motivation: "Explorer les outils IA pour produire plus vite des contenus sociaux.",
      profession: "Createur de contenu",
      reviewNote: "Refus temporaire: objectif trop large, invitation a recandidater avec un projet precise.",
      status: "rejected",
      usagePlan: "Tester plusieurs outils et publier des syntheses sur les reseaux.",
      userId: null
    })
  ]);

  const videos = await Promise.all(
    [
      {
        accessPolicy: "member",
        category: "formations",
        description: "Parcours d'introduction pour comprendre les usages IA utiles a une petite organisation.",
        durationSeconds: 1500,
        isFormation: true,
        isMembersOnly: true,
        publishedAt: at(-20),
        sourceUrl: `${BASE_URL}/videos/fondations-ia-entrepreneurs`,
        thumbnailUrl: `${BASE_URL}/images/videos/fondations-ia.jpg`,
        title: "Fondations IA pour entrepreneurs"
      },
      {
        accessPolicy: "premium",
        category: "formations",
        description: "Atelier avance pour construire des prompts de vente, objection et suivi client.",
        durationSeconds: 1980,
        isFormation: true,
        isMembersOnly: true,
        publishedAt: at(-17),
        sourceUrl: `${BASE_URL}/videos/prompts-vente-consultative`,
        thumbnailUrl: `${BASE_URL}/images/videos/prompts-vente.jpg`,
        title: "Prompts de vente consultative"
      },
      {
        accessPolicy: "member",
        category: "comment_ca_marche",
        description: "Methode concrete pour transformer des sources marche en note de veille hebdomadaire.",
        durationSeconds: 1620,
        isFormation: true,
        isMembersOnly: true,
        publishedAt: at(-14),
        sourceUrl: `${BASE_URL}/videos/automatiser-veille-marche`,
        thumbnailUrl: `${BASE_URL}/images/videos/veille-marche.jpg`,
        title: "Automatiser une veille marche"
      },
      {
        accessPolicy: "premium",
        category: "actualites_ia",
        description: "Cadre de gouvernance simple pour adopter l'IA sans exposer les donnees sensibles.",
        durationSeconds: 1740,
        isFormation: true,
        isMembersOnly: true,
        publishedAt: at(-10),
        sourceUrl: `${BASE_URL}/videos/gouvernance-ia-pme`,
        thumbnailUrl: `${BASE_URL}/images/videos/gouvernance.jpg`,
        title: "Gouvernance IA en PME"
      },
      {
        accessPolicy: "free",
        category: "interviews",
        description: "Conversation avec une fondatrice qui a structure sa prospection grace a l'IA.",
        durationSeconds: 1200,
        isFormation: false,
        isMembersOnly: false,
        publishedAt: at(-7),
        sourceUrl: `${BASE_URL}/videos/interview-vendre-avec-ia`,
        thumbnailUrl: `${BASE_URL}/images/videos/interview-vente.jpg`,
        title: "Interview fondatrice: vendre avec l'IA"
      }
    ].map((video) =>
      prisma.video.upsert({
        where: { sourceUrl: video.sourceUrl },
        update: {
          ...video,
          sourceType: "external",
          youtubeId: null
        },
        create: {
          ...video,
          sourceType: "external"
        }
      })
    )
  );

  const libraryResources = await Promise.all(
    [
      {
        accessPolicy: "member",
        assetUrl: "/library/checklist-audit-ia-pme",
        contentBody:
          "Checklist en 12 points pour reperer les processus repetitifs, qualifier les donnees disponibles et choisir un premier pilote IA realiste.",
        deliveryMode: "text",
        description: "Checklist de cadrage pour choisir un premier cas d'usage IA sans disperser l'equipe.",
        format: "text",
        professionTags: "dirigeant,manager,consultant",
        resourceType: "checklist",
        slug: "checklist-audit-ia-pme",
        status: "published",
        themeTags: "diagnostic,gouvernance,pilote",
        title: "Checklist audit IA pour PME"
      },
      {
        accessPolicy: "member",
        assetUrl: "/downloads/canevas-pilote-30-jours.pdf",
        contentBody: null,
        deliveryMode: "file",
        description: "Canevas operationnel pour cadrer objectif, indicateurs, risques et rituels d'un pilote IA.",
        format: "pdf",
        professionTags: "chef-projet,fondateur,operations",
        resourceType: "template",
        slug: "canevas-pilote-30-jours",
        status: "published",
        themeTags: "pilotage,mesure,adoption",
        title: "Canevas pilote IA en 30 jours"
      },
      {
        accessPolicy: "premium",
        assetUrl: "/library/bibliotheque-prompts-vente",
        contentBody:
          "Bibliotheque de prompts: qualification prospect, reformulation d'objection, plan de relance, synthese d'appel et proposition commerciale.",
        deliveryMode: "text",
        description: "Prompts prets a adapter pour les cycles de vente consultative.",
        format: "text",
        professionTags: "commercial,consultant,fondateur",
        resourceType: "prompt_library",
        slug: "bibliotheque-prompts-vente",
        status: "published",
        themeTags: "vente,prospection,relation-client",
        title: "Bibliotheque de prompts vente"
      },
      {
        accessPolicy: "premium",
        assetUrl: "/downloads/modele-politique-usage-ia.docx",
        contentBody: null,
        deliveryMode: "file",
        description: "Modele de politique interne pour encadrer donnees, outils autorises et validation humaine.",
        format: "word",
        professionTags: "rh,juridique,dirigeant",
        resourceType: "policy_template",
        slug: "modele-politique-usage-ia",
        status: "published",
        themeTags: "gouvernance,risque,conformite",
        title: "Modele de politique d'usage IA"
      },
      {
        accessPolicy: "free",
        assetUrl: "https://cercle1000.local/ressources/tableau-veille-concurrentielle",
        contentBody: null,
        deliveryMode: "link",
        description: "Tableau de veille pour comparer signaux marche, prix, concurrents et opportunites.",
        format: "link",
        professionTags: "marketing,strategie,vente",
        resourceType: "worksheet",
        slug: "tableau-veille-concurrentielle",
        status: "published",
        themeTags: "veille,strategie,marche",
        title: "Tableau de veille concurrentielle"
      }
    ].map((resource) =>
      prisma.resource.upsert({
        where: { slug: resource.slug },
        update: {
          ...resource,
          durationSeconds: null,
          isFormation: false,
          isMembersOnly: resource.accessPolicy !== "free",
          publishedAt: NOW,
          thumbnailUrl: null,
          videoId: null
        },
        create: {
          ...resource,
          durationSeconds: null,
          isFormation: false,
          isMembersOnly: resource.accessPolicy !== "free",
          publishedAt: NOW,
          thumbnailUrl: null
        }
      })
    )
  );

  const supports = await Promise.all(
    [
      {
        accessPolicy: "member",
        assetUrl: "/downloads/support-fondations-ia.pdf",
        description: "Support PDF de synthese pour revoir les notions de base et les limites des outils IA.",
        durationSeconds: 900,
        format: "pdf",
        professionTags: "entrepreneur,manager",
        resourceType: "training_support_pdf",
        slug: "support-fondations-ia",
        status: "published",
        themeTags: "fondations,usages,limites",
        title: "Support Fondations IA"
      },
      {
        accessPolicy: "premium",
        assetUrl: "/downloads/slides-atelier-prompt-vente.pptx",
        description: "Deck d'atelier pour construire une sequence de prompts de vente consultative.",
        durationSeconds: 1200,
        format: "powerpoint",
        professionTags: "commercial,consultant",
        resourceType: "training_support_powerpoint",
        slug: "slides-atelier-prompt-vente",
        status: "published",
        themeTags: "vente,prompt,atelier",
        title: "Slides atelier prompt vente"
      },
      {
        accessPolicy: "premium",
        assetUrl: "/downloads/guide-gouvernance-ia.pdf",
        description: "Guide pour definir les usages autorises, les roles et la validation humaine.",
        durationSeconds: 1500,
        format: "pdf",
        professionTags: "dirigeant,rh,juridique",
        resourceType: "training_support_pdf",
        slug: "guide-gouvernance-ia",
        status: "published",
        themeTags: "gouvernance,risque,conformite",
        title: "Guide Gouvernance IA"
      },
      {
        accessPolicy: "member",
        assetUrl: "/downloads/deck-automatisation-veille.pptx",
        description: "Presentation pas a pas pour transformer une veille manuelle en routine assistee.",
        durationSeconds: 1100,
        format: "powerpoint",
        professionTags: "marketing,strategie,operations",
        resourceType: "training_support_powerpoint",
        slug: "deck-automatisation-veille",
        status: "published",
        themeTags: "veille,automatisation,synthese",
        title: "Deck automatisation de veille"
      },
      {
        accessPolicy: "member",
        assetUrl: "/downloads/fiche-evaluation-pilote.pdf",
        description: "Fiche d'evaluation pour mesurer adoption, gains de temps et qualite du pilote.",
        durationSeconds: 780,
        format: "pdf",
        professionTags: "chef-projet,operations,dirigeant",
        resourceType: "training_support_pdf",
        slug: "fiche-evaluation-pilote",
        status: "published",
        themeTags: "pilotage,mesure,retour-experience",
        title: "Fiche evaluation pilote IA"
      }
    ].map((support) =>
      prisma.resource.upsert({
        where: { slug: support.slug },
        update: {
          ...support,
          contentBody: null,
          deliveryMode: "file",
          isFormation: true,
          isMembersOnly: support.accessPolicy !== "free",
          publishedAt: NOW,
          thumbnailUrl: null,
          videoId: null
        },
        create: {
          ...support,
          contentBody: null,
          deliveryMode: "file",
          isFormation: true,
          isMembersOnly: support.accessPolicy !== "free",
          publishedAt: NOW,
          thumbnailUrl: null
        }
      })
    )
  );

  const siteContents = await Promise.all(
    [
      {
        audienceScope: "free",
        body: "Rejoignez une cohorte orientee action pour apprendre l'IA par les cas d'usage, les ateliers et la communaute.",
        contentType: "hero",
        slug: "homepage-hero",
        sortOrder: 1,
        status: "published",
        title: "Cercle des 1000"
      },
      {
        audienceScope: "free",
        body: "La candidature verifie la motivation, le projet d'usage et la contribution possible au collectif.",
        contentType: "faq",
        slug: "admission-processus",
        sortOrder: 2,
        status: "published",
        title: "Comment fonctionne l'admission"
      },
      {
        audienceScope: "premium",
        body: "Le premium donne acces aux masterclass avancees, aux supports experts, aux replays et aux ateliers de revue.",
        contentType: "faq",
        slug: "faq-cotisation-premium",
        sortOrder: 3,
        status: "published",
        title: "Ce que couvre la cotisation premium"
      },
      {
        audienceScope: "member",
        body: "Awa Traore partage ce mois-ci son tableau de pilotage IA pour suivre production, ventes et relances.",
        contentType: "spotlight",
        slug: "spotlight-membre-awa-traore",
        sortOrder: 4,
        status: "published",
        title: "Membre du mois: Awa Traore"
      },
      {
        audienceScope: "member",
        body: "La cohorte de mai ouvre un cycle pratique: cadrage de pilote, automatisation de veille et gouvernance responsable.",
        contentType: "announcement",
        slug: "annonce-cohorte-mai-2026",
        sortOrder: 5,
        status: "published",
        title: "Ouverture de la cohorte de mai 2026"
      }
    ].map((content) =>
      prisma.siteContent.upsert({
        where: { slug: content.slug },
        update: content,
        create: content
      })
    )
  );

  await Promise.all(
    [
      {
        body: "Une feuille de route IA utile commence par un probleme mesurable, un proprietaire clair et une boucle d'apprentissage courte.\n\nLe Cercle recommande de cadrer un pilote de 30 jours avant de generaliser.",
        excerpt: "Un cadre simple pour choisir un premier pilote IA a fort impact.",
        isSentAsNewsletter: true,
        publishedAt: at(-15),
        slug: "strategie-ia-pour-pme-africaines",
        status: "published",
        tags: ["Strategie", "PME", "IA pratique"],
        title: "Strategie IA pour PME africaines"
      },
      {
        body: "Les routines gagnantes combinent veille, synthese, redaction, verification et suivi d'action.\n\nChaque routine doit garder une validation humaine explicite.",
        excerpt: "Cinq routines IA simples pour gagner du temps sans perdre le controle.",
        isSentAsNewsletter: true,
        publishedAt: at(-12),
        slug: "cinq-routines-prompt-equipe",
        status: "published",
        tags: ["Productivite", "Prompt", "Equipe"],
        title: "Cinq routines prompt pour une equipe"
      },
      {
        body: "La gouvernance IA n'est pas un frein: c'est le cadre qui permet d'avancer vite sans exposer les donnees sensibles.\n\nCommencez par les usages autorises, les roles et les cas interdits.",
        excerpt: "Les trois decisions a prendre avant de diffuser l'IA dans une organisation.",
        isSentAsNewsletter: false,
        publishedAt: at(-9),
        slug: "gouvernance-ia-premiere-politique",
        status: "published",
        tags: ["Gouvernance", "Risque", "Donnees"],
        title: "Gouvernance IA: premiere politique interne"
      },
      {
        body: "Une equipe adopte mieux l'IA quand la formation part de ses taches reelles.\n\nLes meilleurs ateliers se terminent par un livrable reutilisable des le lendemain.",
        excerpt: "Former une equipe avec des cas concrets plutot que des demonstrations abstraites.",
        isSentAsNewsletter: false,
        publishedAt: at(-6),
        slug: "former-equipe-ia-cas-pratiques",
        status: "published",
        tags: ["Formation", "Adoption", "Management"],
        title: "Former une equipe IA par les cas pratiques"
      },
      {
        body: "Le ROI d'un pilote IA se mesure avec des indicateurs simples: temps gagne, qualite, delai et satisfaction utilisateur.\n\nIl faut comparer avant et apres sur le meme processus.",
        excerpt: "Mesurer un pilote IA avec des indicateurs operationnels lisibles.",
        isSentAsNewsletter: false,
        publishedAt: at(-3),
        slug: "mesurer-roi-pilote-ia",
        status: "draft",
        tags: ["ROI", "Pilotage", "Mesure"],
        title: "Mesurer le ROI d'un pilote IA"
      }
    ].map((post) =>
      prisma.blogPost.upsert({
        where: { slug: post.slug },
        update: {
          ...post,
          authorUserId: admin.id,
          coverImageUrl: `/images/blog/${post.slug}.jpg`
        },
        create: {
          ...post,
          authorUserId: admin.id,
          coverImageUrl: `/images/blog/${post.slug}.jpg`
        }
      })
    )
  );

  const courses = [];
  const courseDefinitions = [
    {
      accessPolicy: "member",
      audienceProfessionTags: "entrepreneur,manager,consultant",
      level: "debutant",
      slug: "parcours-fondations-ia",
      summary: "Comprendre l'IA generative, choisir un cas d'usage et adopter une routine responsable.",
      support: supports[0],
      title: "Parcours Fondations IA",
      video: videos[0]
    },
    {
      accessPolicy: "premium",
      audienceProfessionTags: "commercial,consultant,fondateur",
      level: "intermediaire",
      slug: "parcours-prompts-commerciaux",
      summary: "Construire des prompts et scripts de relance pour un cycle de vente consultative.",
      support: supports[1],
      title: "Parcours Prompts commerciaux",
      video: videos[1]
    },
    {
      accessPolicy: "member",
      audienceProfessionTags: "marketing,strategie,operations",
      level: "intermediaire",
      slug: "parcours-automatisation-veille",
      summary: "Transformer une veille dispersive en synthese hebdomadaire exploitable.",
      support: supports[3],
      title: "Parcours Automatisation de veille",
      video: videos[2]
    },
    {
      accessPolicy: "premium",
      audienceProfessionTags: "dirigeant,rh,juridique",
      level: "avance",
      slug: "parcours-gouvernance-ia",
      summary: "Mettre en place une politique d'usage IA claire, pragmatique et applicable.",
      support: supports[2],
      title: "Parcours Gouvernance IA",
      video: videos[3]
    },
    {
      accessPolicy: "member",
      audienceProfessionTags: "chef-projet,operations,dirigeant",
      level: "intermediaire",
      slug: "parcours-lancement-pilote",
      summary: "Cadrer, suivre et evaluer un pilote IA en 30 jours.",
      support: supports[4],
      title: "Parcours Lancement de pilote IA",
      video: videos[4]
    }
  ];

  for (const definition of courseDefinitions) {
    const course = await prisma.course.upsert({
      where: { slug: definition.slug },
      update: {
        accessPolicy: definition.accessPolicy,
        audienceProfessionTags: definition.audienceProfessionTags,
        coverImageUrl: `/images/courses/${definition.slug}.jpg`,
        level: definition.level,
        status: "published",
        summary: definition.summary,
        title: definition.title
      },
      create: {
        accessPolicy: definition.accessPolicy,
        audienceProfessionTags: definition.audienceProfessionTags,
        coverImageUrl: `/images/courses/${definition.slug}.jpg`,
        level: definition.level,
        slug: definition.slug,
        status: "published",
        summary: definition.summary,
        title: definition.title
      }
    });

    const module = await prisma.module.upsert({
      where: {
        courseId_orderIndex: {
          courseId: course.id,
          orderIndex: 0
        }
      },
      update: {
        status: "published",
        title: "Parcours pedagogique",
        unlockPolicy: "open"
      },
      create: {
        courseId: course.id,
        orderIndex: 0,
        status: "published",
        title: "Parcours pedagogique",
        unlockPolicy: "open"
      }
    });

    const lessonOne = await prisma.lesson.upsert({
      where: {
        moduleId_orderIndex: {
          moduleId: module.id,
          orderIndex: 0
        }
      },
      update: {
        contentBody: definition.summary,
        estimatedMinutes: 20,
        isFreePreview: definition.accessPolicy === "member",
        lessonType: "video",
        slug: `${definition.slug}-video`,
        status: "published",
        title: definition.video.title,
        videoAssetUrl: definition.video.sourceUrl
      },
      create: {
        contentBody: definition.summary,
        estimatedMinutes: 20,
        isFreePreview: definition.accessPolicy === "member",
        lessonType: "video",
        moduleId: module.id,
        orderIndex: 0,
        slug: `${definition.slug}-video`,
        status: "published",
        title: definition.video.title,
        videoAssetUrl: definition.video.sourceUrl
      }
    });

    await prisma.lesson.upsert({
      where: {
        moduleId_orderIndex: {
          moduleId: module.id,
          orderIndex: 1
        }
      },
      update: {
        contentBody: definition.support.description,
        estimatedMinutes: 15,
        isFreePreview: false,
        lessonType: "support",
        resources: {
          set: [{ id: definition.support.id }]
        },
        slug: `${definition.slug}-support`,
        status: "published",
        title: definition.support.title,
        videoAssetUrl: null
      },
      create: {
        contentBody: definition.support.description,
        estimatedMinutes: 15,
        isFreePreview: false,
        lessonType: "support",
        moduleId: module.id,
        orderIndex: 1,
        resources: {
          connect: [{ id: definition.support.id }]
        },
        slug: `${definition.slug}-support`,
        status: "published",
        title: definition.support.title,
        videoAssetUrl: null
      }
    });

    await prisma.certificatePolicy.upsert({
      where: { id: `workflow-certificate-policy-${definition.slug}` },
      update: {
        courseId: course.id,
        minimumQuizScore: definition.accessPolicy === "premium" ? 80 : 70,
        requiresAllLessonsCompleted: true,
        status: "published"
      },
      create: {
        courseId: course.id,
        id: `workflow-certificate-policy-${definition.slug}`,
        minimumQuizScore: definition.accessPolicy === "premium" ? 80 : 70,
        requiresAllLessonsCompleted: true,
        status: "published"
      }
    });

    courses.push({ ...course, firstLessonId: lessonOne.id });
  }

  const events = await Promise.all(
    [
      {
        accessPolicy: "member",
        capacity: 25,
        description: "Atelier pour transformer une intention IA en pilote de 30 jours avec indicateurs.",
        endsAt: at(7, 20, 30),
        eventType: "atelier",
        locationType: "online",
        locationValue: "Zoom Cercle1000",
        registrationClosesAt: at(6, 18),
        registrationOpensAt: at(-10, 8),
        replayPublishedAt: null,
        replayUrl: null,
        slug: "atelier-cadrage-pilote-ia",
        startsAt: at(7, 18, 30),
        summary: "Atelier membre pour cadrer un pilote IA mesurable.",
        title: "Atelier Cadrage Pilote IA"
      },
      {
        accessPolicy: "premium",
        capacity: 80,
        description: "Masterclass premium avec demonstration de systeme de productivite IA.",
        endsAt: at(14, 20, 30),
        eventType: "masterclass",
        locationType: "online",
        locationValue: "Zoom Premium",
        registrationClosesAt: at(13, 18),
        registrationOpensAt: at(-8, 8),
        replayPublishedAt: null,
        replayUrl: null,
        slug: "masterclass-productivite-ia-premium",
        startsAt: at(14, 18, 30),
        summary: "Masterclass premium pour batir une routine de productivite IA.",
        title: "Masterclass Productivite IA Premium"
      },
      {
        accessPolicy: "member",
        capacity: 35,
        description: "Clinique live pour ameliorer les prompts de prospection et de relance.",
        endsAt: at(21, 19, 45),
        eventType: "clinique",
        locationType: "online",
        locationValue: "Zoom Ateliers",
        registrationClosesAt: at(20, 18),
        registrationOpensAt: at(-5, 8),
        replayPublishedAt: null,
        replayUrl: null,
        slug: "clinique-prompts-commerciaux",
        startsAt: at(21, 18),
        summary: "Session de revue collective des prompts commerciaux.",
        title: "Clinique Prompts Commerciaux"
      },
      {
        accessPolicy: "premium",
        capacity: 100,
        description: "Retour d'experience sur trois pilotes IA en PME, avec replay disponible.",
        endsAt: at(-7, 20),
        eventType: "replay",
        locationType: "online",
        locationValue: "Replay Cercle1000",
        registrationClosesAt: at(-8, 18),
        registrationOpensAt: at(-30, 8),
        replayPublishedAt: at(-6, 9),
        replayUrl: "/replays/retour-experience-pilotes-ia",
        slug: "retour-experience-pilotes-ia",
        startsAt: at(-7, 18),
        summary: "Replay premium autour de pilotes IA reels et mesurables.",
        title: "Retour d'experience Pilotes IA"
      },
      {
        accessPolicy: "member",
        capacity: 20,
        description: "Permanence de mentorat pour lever les blocages apres les premieres experimentations.",
        endsAt: at(28, 19, 30),
        eventType: "mentorat",
        locationType: "online",
        locationValue: "Salle mentorat Cercle1000",
        registrationClosesAt: at(27, 18),
        registrationOpensAt: at(0, 8),
        replayPublishedAt: null,
        replayUrl: null,
        slug: "permanence-mentorat-ia-juin",
        startsAt: at(28, 18),
        summary: "Permanence membre pour debloquer les pilotes IA en cours.",
        title: "Permanence Mentorat IA"
      }
    ].map((event) =>
      prisma.event.upsert({
        where: { slug: event.slug },
        update: {
          ...event,
          status: "published"
        },
        create: {
          ...event,
          status: "published"
        }
      })
    )
  );

  for (const event of events) {
    await syncEventAgendaItems(event.id, [
      {
        description: "Clarification du resultat attendu et des decisions a prendre pendant la session.",
        title: "Cadrage et objectifs"
      },
      {
        description: "Travail guide sur le cas d'usage puis synthese des prochaines actions.",
        title: "Atelier applique et plan d'action"
      }
    ]);
    await syncEventSpeakers(event.id, [
      {
        bioSummary: "Pilote les operations et l'experience membre du Cercle des 1000.",
        displayName: "Aminata Konate",
        roleLabel: "Animatrice"
      },
      {
        bioSummary: "Partage un retour terrain sur les usages IA en organisation.",
        displayName: event.accessPolicy === "premium" ? "Mariam Doumbia" : "Awa Traore",
        roleLabel: event.accessPolicy === "premium" ? "Experte invitee" : "Facilitatrice membre"
      }
    ]);
  }

  const offers = await Promise.all(
    [
      {
        billingInterval: null,
        description: "Acces membre aux cursus essentiels, a la communaute et aux ateliers ouverts.",
        includesCourseId: courses[0].id,
        includesEventId: null,
        launchCountryScope: "Afrique francophone",
        name: "Adhesion Cercle Essentiel",
        offerType: "membership",
        priceAmount: "0",
        priceCurrency: "XOF",
        slug: "adhesion-cercle-essentiel",
        status: "published"
      },
      {
        billingInterval: "monthly",
        description: "Acces premium mensuel aux masterclass, replays, supports experts et revues de cas.",
        includesCourseId: courses[1].id,
        includesEventId: events[1].id,
        launchCountryScope: "Afrique francophone",
        name: "Cercle Premium Mensuel",
        offerType: "membership_premium",
        priceAmount: "25000",
        priceCurrency: "XOF",
        slug: "cercle-premium-mensuel",
        status: "published"
      },
      {
        billingInterval: "yearly",
        description: "Engagement annuel premium avec accompagnement prioritaire et acces aux replays avances.",
        includesCourseId: courses[3].id,
        includesEventId: events[3].id,
        launchCountryScope: "Afrique francophone",
        name: "Cercle Premium Annuel",
        offerType: "membership_premium",
        priceAmount: "250000",
        priceCurrency: "XOF",
        slug: "cercle-premium-annuel",
        status: "published"
      },
      {
        billingInterval: null,
        description: "Billet individuel pour une masterclass operationnelle avec replay inclus.",
        includesCourseId: null,
        includesEventId: events[1].id,
        launchCountryScope: "Afrique francophone",
        name: "Billet Masterclass Productivite IA",
        offerType: "event_ticket",
        priceAmount: "15000",
        priceCurrency: "XOF",
        slug: "billet-masterclass-productivite-ia",
        status: "published"
      },
      {
        billingInterval: null,
        description: "Pack PME pour cadrer un pilote IA, former une equipe et mesurer les premiers resultats.",
        includesCourseId: courses[4].id,
        includesEventId: events[4].id,
        launchCountryScope: "CI,SN,BJ,TG",
        name: "Pack PME Pilote IA",
        offerType: "enterprise_pack",
        priceAmount: "450000",
        priceCurrency: "XOF",
        slug: "pack-pme-pilote-ia",
        status: "published"
      }
    ].map((offer) =>
      prisma.offer.upsert({
        where: { slug: offer.slug },
        update: offer,
        create: offer
      })
    )
  );

  for (const offer of offers) {
    await prisma.entitlementRule.deleteMany({ where: { offerId: offer.id } });
  }

  await Promise.all([
    prisma.entitlementRule.create({
      data: {
        accessLevel: "member",
        durationPolicy: "lifetime",
        offerId: offers[0].id,
        resourceId: "member",
        resourceScope: "membership"
      }
    }),
    prisma.entitlementRule.create({
      data: {
        accessLevel: "premium",
        durationPolicy: "monthly",
        offerId: offers[1].id,
        resourceId: "premium",
        resourceScope: "membership"
      }
    }),
    prisma.entitlementRule.create({
      data: {
        accessLevel: "premium",
        durationPolicy: "yearly",
        offerId: offers[2].id,
        resourceId: "premium",
        resourceScope: "membership"
      }
    }),
    prisma.entitlementRule.create({
      data: {
        accessLevel: "premium",
        durationPolicy: "event_replay",
        offerId: offers[3].id,
        resourceId: events[1].id,
        resourceScope: "event"
      }
    }),
    prisma.entitlementRule.create({
      data: {
        accessLevel: "enterprise",
        durationPolicy: "90_days",
        offerId: offers[4].id,
        resourceId: courses[4].id,
        resourceScope: "course"
      }
    })
  ]);

  await prisma.coupon.upsert({
    where: { code: "CERCLE-MAI-2026" },
    update: {
      discountType: "percent",
      discountValue: "15",
      maxRedemptions: 100,
      status: "published",
      validFrom: YEAR_START,
      validUntil: YEAR_END
    },
    create: {
      code: "CERCLE-MAI-2026",
      discountType: "percent",
      discountValue: "15",
      maxRedemptions: 100,
      status: "published",
      validFrom: YEAR_START,
      validUntil: YEAR_END
    }
  });

  const payments = await Promise.all([
    prisma.paymentTransaction.upsert({
      where: { providerReference: "wf-pay-mariam-premium-monthly-confirmed" },
      update: {
        amount: "25000",
        confirmedAt: NOW,
        currency: "XOF",
        offerId: offers[1].id,
        paymentMethodType: "card",
        providerName: "cerclepay",
        receiptUrl: "/downloads/recu-mariam-premium-mai-2026.pdf",
        status: "confirmed",
        userId: mariam.id
      },
      create: {
        amount: "25000",
        confirmedAt: NOW,
        currency: "XOF",
        offerId: offers[1].id,
        paymentMethodType: "card",
        providerName: "cerclepay",
        providerReference: "wf-pay-mariam-premium-monthly-confirmed",
        receiptUrl: "/downloads/recu-mariam-premium-mai-2026.pdf",
        status: "confirmed",
        userId: mariam.id
      }
    }),
    prisma.paymentTransaction.upsert({
      where: { providerReference: "wf-pay-yacouba-premium-annual-confirmed" },
      update: {
        amount: "250000",
        confirmedAt: NOW,
        currency: "XOF",
        offerId: offers[2].id,
        paymentMethodType: "mobile_money",
        providerName: "cerclepay",
        receiptUrl: "/downloads/recu-yacouba-premium-annuel-2026.pdf",
        status: "confirmed",
        userId: yacouba.id
      },
      create: {
        amount: "250000",
        confirmedAt: NOW,
        currency: "XOF",
        offerId: offers[2].id,
        paymentMethodType: "mobile_money",
        providerName: "cerclepay",
        providerReference: "wf-pay-yacouba-premium-annual-confirmed",
        receiptUrl: "/downloads/recu-yacouba-premium-annuel-2026.pdf",
        status: "confirmed",
        userId: yacouba.id
      }
    }),
    prisma.paymentTransaction.upsert({
      where: { providerReference: "wf-pay-awa-masterclass-pending" },
      update: {
        amount: "15000",
        confirmedAt: null,
        currency: "XOF",
        offerId: offers[3].id,
        paymentMethodType: "mobile_money",
        providerName: "cerclepay",
        receiptUrl: null,
        status: "pending_confirmation",
        userId: awa.id
      },
      create: {
        amount: "15000",
        currency: "XOF",
        offerId: offers[3].id,
        paymentMethodType: "mobile_money",
        providerName: "cerclepay",
        providerReference: "wf-pay-awa-masterclass-pending",
        receiptUrl: null,
        status: "pending_confirmation",
        userId: awa.id
      }
    }),
    prisma.paymentTransaction.upsert({
      where: { providerReference: "wf-pay-fatou-pack-confirmed" },
      update: {
        amount: "450000",
        confirmedAt: NOW,
        currency: "XOF",
        offerId: offers[4].id,
        paymentMethodType: "bank_transfer",
        providerName: "cerclepay",
        receiptUrl: "/downloads/recu-fatou-pack-pme-2026.pdf",
        status: "confirmed",
        userId: fatou.id
      },
      create: {
        amount: "450000",
        confirmedAt: NOW,
        currency: "XOF",
        offerId: offers[4].id,
        paymentMethodType: "bank_transfer",
        providerName: "cerclepay",
        providerReference: "wf-pay-fatou-pack-confirmed",
        receiptUrl: "/downloads/recu-fatou-pack-pme-2026.pdf",
        status: "confirmed",
        userId: fatou.id
      }
    }),
    prisma.paymentTransaction.upsert({
      where: { providerReference: "wf-pay-salimata-premium-failed" },
      update: {
        amount: "25000",
        confirmedAt: null,
        currency: "XOF",
        offerId: offers[1].id,
        paymentMethodType: "mobile_money",
        providerName: "cerclepay",
        receiptUrl: null,
        status: "failed",
        userId: salimata.id
      },
      create: {
        amount: "25000",
        currency: "XOF",
        offerId: offers[1].id,
        paymentMethodType: "mobile_money",
        providerName: "cerclepay",
        providerReference: "wf-pay-salimata-premium-failed",
        receiptUrl: null,
        status: "failed",
        userId: salimata.id
      }
    })
  ]);

  await Promise.all([
    prisma.entitlement.upsert({
      where: { id: "workflow-entitlement-awa-member" },
      update: {
        resourceId: "member",
        resourceScope: "membership",
        sourceReferenceId: offers[0].id,
        sourceType: "application",
        startsAt: NOW,
        status: "active",
        userId: awa.id
      },
      create: {
        id: "workflow-entitlement-awa-member",
        resourceId: "member",
        resourceScope: "membership",
        sourceReferenceId: offers[0].id,
        sourceType: "application",
        startsAt: NOW,
        status: "active",
        userId: awa.id
      }
    }),
    prisma.entitlement.upsert({
      where: { id: "workflow-entitlement-mariam-premium" },
      update: {
        resourceId: "premium",
        resourceScope: "membership",
        sourceReferenceId: payments[0].id,
        sourceType: "payment",
        startsAt: NOW,
        status: "active",
        userId: mariam.id
      },
      create: {
        id: "workflow-entitlement-mariam-premium",
        resourceId: "premium",
        resourceScope: "membership",
        sourceReferenceId: payments[0].id,
        sourceType: "payment",
        startsAt: NOW,
        status: "active",
        userId: mariam.id
      }
    }),
    prisma.entitlement.upsert({
      where: { id: "workflow-entitlement-yacouba-premium" },
      update: {
        resourceId: "premium",
        resourceScope: "membership",
        sourceReferenceId: payments[1].id,
        sourceType: "payment",
        startsAt: NOW,
        status: "active",
        userId: yacouba.id
      },
      create: {
        id: "workflow-entitlement-yacouba-premium",
        resourceId: "premium",
        resourceScope: "membership",
        sourceReferenceId: payments[1].id,
        sourceType: "payment",
        startsAt: NOW,
        status: "active",
        userId: yacouba.id
      }
    }),
    prisma.entitlement.upsert({
      where: { id: "workflow-entitlement-fatou-pme-course" },
      update: {
        endsAt: at(90),
        resourceId: courses[4].id,
        resourceScope: "course",
        sourceReferenceId: payments[3].id,
        sourceType: "payment",
        startsAt: NOW,
        status: "active",
        userId: fatou.id
      },
      create: {
        endsAt: at(90),
        id: "workflow-entitlement-fatou-pme-course",
        resourceId: courses[4].id,
        resourceScope: "course",
        sourceReferenceId: payments[3].id,
        sourceType: "payment",
        startsAt: NOW,
        status: "active",
        userId: fatou.id
      }
    }),
    prisma.entitlement.upsert({
      where: { id: "workflow-entitlement-mariam-replay" },
      update: {
        resourceId: events[3].id,
        resourceScope: "event",
        sourceReferenceId: offers[3].id,
        sourceType: "offer",
        startsAt: NOW,
        status: "active",
        userId: mariam.id
      },
      create: {
        id: "workflow-entitlement-mariam-replay",
        resourceId: events[3].id,
        resourceScope: "event",
        sourceReferenceId: offers[3].id,
        sourceType: "offer",
        startsAt: NOW,
        status: "active",
        userId: mariam.id
      }
    })
  ]);

  const eventRegistrations = await Promise.all([
    prisma.eventRegistration.upsert({
      where: { eventId_userId: { eventId: events[0].id, userId: awa.id } },
      update: {
        confirmedAt: NOW,
        sourceType: "member_registration",
        status: "confirmed",
        statusUpdatedAt: NOW,
        waitlistPosition: null
      },
      create: {
        confirmedAt: NOW,
        eventId: events[0].id,
        sourceType: "member_registration",
        status: "confirmed",
        statusUpdatedAt: NOW,
        userId: awa.id
      }
    }),
    prisma.eventRegistration.upsert({
      where: { eventId_userId: { eventId: events[1].id, userId: mariam.id } },
      update: {
        confirmedAt: NOW,
        sourceType: "premium_entitlement",
        status: "confirmed",
        statusUpdatedAt: NOW,
        waitlistPosition: null
      },
      create: {
        confirmedAt: NOW,
        eventId: events[1].id,
        sourceType: "premium_entitlement",
        status: "confirmed",
        statusUpdatedAt: NOW,
        userId: mariam.id
      }
    }),
    prisma.eventRegistration.upsert({
      where: { eventId_userId: { eventId: events[2].id, userId: salimata.id } },
      update: {
        confirmedAt: NOW,
        sourceType: "member_registration",
        status: "confirmed",
        statusUpdatedAt: NOW,
        waitlistPosition: null
      },
      create: {
        confirmedAt: NOW,
        eventId: events[2].id,
        sourceType: "member_registration",
        status: "confirmed",
        statusUpdatedAt: NOW,
        userId: salimata.id
      }
    }),
    prisma.eventRegistration.upsert({
      where: { eventId_userId: { eventId: events[0].id, userId: fatou.id } },
      update: {
        sourceType: "member_registration",
        status: "waitlisted",
        statusUpdatedAt: NOW,
        waitlistPosition: 1
      },
      create: {
        eventId: events[0].id,
        sourceType: "member_registration",
        status: "waitlisted",
        statusUpdatedAt: NOW,
        userId: fatou.id,
        waitlistPosition: 1
      }
    }),
    prisma.eventRegistration.upsert({
      where: { eventId_userId: { eventId: events[3].id, userId: yacouba.id } },
      update: {
        confirmedAt: at(-8),
        sourceType: "premium_entitlement",
        status: "attended",
        statusUpdatedAt: NOW,
        waitlistPosition: null
      },
      create: {
        confirmedAt: at(-8),
        eventId: events[3].id,
        sourceType: "premium_entitlement",
        status: "attended",
        statusUpdatedAt: NOW,
        userId: yacouba.id
      }
    })
  ]);

  await Promise.all(
    eventRegistrations.map((registration, index) =>
      prisma.eventRosterAction.upsert({
        where: { id: `workflow-roster-action-${index + 1}` },
        update: {
          actionType: registration.status === "waitlisted" ? "registration_waitlisted" : "registration_confirmed",
          actorUserId: admin.id,
          eventId: registration.eventId,
          reason:
            registration.status === "waitlisted"
              ? "Capacite atteinte, priorite conservee en liste d'attente."
              : "Inscription validee dans le parcours operationnel.",
          registrationId: registration.id
        },
        create: {
          actionType: registration.status === "waitlisted" ? "registration_waitlisted" : "registration_confirmed",
          actorUserId: admin.id,
          eventId: registration.eventId,
          id: `workflow-roster-action-${index + 1}`,
          reason:
            registration.status === "waitlisted"
              ? "Capacite atteinte, priorite conservee en liste d'attente."
              : "Inscription validee dans le parcours operationnel.",
          registrationId: registration.id
        }
      })
    )
  );

  const topics = await Promise.all(
    [
      ["Productivite IA", "productivite-ia", "Routines concretes pour gagner du temps avec l'IA."],
      ["Vente IA", "vente-ia", "Prospection, argumentaires, relances et relation client."],
      ["Gouvernance", "gouvernance-ia", "Regles internes, risques et validation humaine."],
      ["Automatisation", "automatisation-veille", "Veille, synthese et processus repetitifs."],
      ["Retours d'experience", "retours-experience", "Partages terrain des membres apres experimentation."]
    ].map(([name, slug, description], index) =>
      prisma.communityTopic.upsert({
        where: { slug },
        update: {
          description,
          name,
          sortOrder: index + 1,
          status: "published"
        },
        create: {
          description,
          name,
          slug,
          sortOrder: index + 1,
          status: "published"
        }
      })
    )
  );

  const posts = await Promise.all([
    upsertCommunityPost({
      authorUserId: awa.id,
      body: "J'ai remplace mon suivi manuel par une routine de synthese chaque vendredi. Le gain principal est la clarte sur les relances prioritaires.",
      title: "Ma routine IA du vendredi pour piloter l'atelier",
      topicIds: [topics[0].id, topics[4].id]
    }),
    upsertCommunityPost({
      authorUserId: mariam.id,
      body: "Je partage une grille simple: finalite, donnees autorisees, niveau de risque et validation humaine obligatoire pour les livrables clients.",
      title: "Grille de gouvernance IA pour mission conseil",
      topicIds: [topics[2].id]
    }),
    upsertCommunityPost({
      authorUserId: salimata.id,
      body: "Notre cooperative veut comparer les prix chaque semaine. Je cherche une methode legere pour transformer les notes WhatsApp en tableau fiable.",
      title: "Besoin de methode pour veille prix agricole",
      topicIds: [topics[3].id]
    }),
    upsertCommunityPost({
      authorUserId: yacouba.id,
      body: "Pour une agence marketing, la meilleure automatisation a ete la transformation des appels clients en plans d'action classes par priorite.",
      title: "Retour terrain: appels clients vers plans d'action",
      topicIds: [topics[1].id, topics[4].id]
    }),
    upsertCommunityPost({
      authorUserId: fatou.id,
      body: "Je prepare une formation interne. Mon enjeu est de rassurer l'equipe: l'IA assiste, mais ne remplace pas le jugement metier.",
      title: "Former une equipe sans creer de peur autour de l'IA",
      topicIds: [topics[2].id, topics[4].id]
    })
  ]);

  const replies = await Promise.all([
    upsertCommunityReply({
      authorUserId: mariam.id,
      body: "Awa, ton rythme hebdomadaire est bon. Ajoute une colonne decision prise pour montrer ce qui change vraiment apres la synthese.",
      postId: posts[0].id
    }),
    upsertCommunityReply({
      authorUserId: awa.id,
      body: "Merci Mariam. Je vais ajouter cette colonne et partager une capture du canevas apres l'atelier.",
      postId: posts[0].id
    }),
    upsertCommunityReply({
      authorUserId: admin.id,
      body: "La grille est pertinente. Nous allons la relier au support Gouvernance IA pour les membres premium.",
      postId: posts[1].id
    }),
    upsertCommunityReply({
      authorUserId: yacouba.id,
      body: "Salimata, commence avec trois sources fiables seulement. La regularite sera plus importante que l'exhaustivite.",
      postId: posts[2].id
    }),
    upsertCommunityReply({
      authorUserId: ibrahim.id,
      body: "Je peux partager un modele de rituel hebdomadaire pour transformer ces notes en decisions de prix.",
      postId: posts[2].id
    }),
    upsertCommunityReply({
      authorUserId: salimata.id,
      body: "Le sujet m'interesse aussi pour les relances distributeurs, surtout quand les prix changent vite.",
      postId: posts[3].id
    }),
    upsertCommunityReply({
      authorUserId: mariam.id,
      body: "Fatou, je conseille de commencer par les cas ou l'equipe garde toujours la decision finale.",
      postId: posts[4].id
    }),
    upsertCommunityReply({
      authorUserId: admin.id,
      body: "Message masque car il sortait du cadre professionnel de la discussion.",
      postId: posts[4].id,
      visibilityStatus: "hidden"
    })
  ]);

  await Promise.all([
    prisma.communityModerationAction.upsert({
      where: { id: "workflow-moderation-1" },
      update: {
        actionType: "hide",
        actedByUserId: admin.id,
        reason: "Reponse hors sujet masquee pour conserver la qualite du fil.",
        replyId: replies[7].id,
        targetType: "reply"
      },
      create: {
        actionType: "hide",
        actedByUserId: admin.id,
        id: "workflow-moderation-1",
        reason: "Reponse hors sujet masquee pour conserver la qualite du fil.",
        replyId: replies[7].id,
        targetType: "reply"
      }
    }),
    prisma.communityModerationAction.upsert({
      where: { id: "workflow-moderation-2" },
      update: {
        actionType: "restore",
        actedByUserId: admin.id,
        postId: posts[2].id,
        reason: "Discussion restauree apres clarification du besoin operationnel.",
        targetType: "post"
      },
      create: {
        actionType: "restore",
        actedByUserId: admin.id,
        id: "workflow-moderation-2",
        postId: posts[2].id,
        reason: "Discussion restauree apres clarification du besoin operationnel.",
        targetType: "post"
      }
    }),
    prisma.communityModerationAction.upsert({
      where: { id: "workflow-moderation-3" },
      update: {
        actionType: "restore",
        actedByUserId: admin.id,
        postId: posts[0].id,
        reason: "Publication conservee comme retour d'experience utile pour les membres.",
        targetType: "post"
      },
      create: {
        actionType: "restore",
        actedByUserId: admin.id,
        id: "workflow-moderation-3",
        postId: posts[0].id,
        reason: "Publication conservee comme retour d'experience utile pour les membres.",
        targetType: "post"
      }
    }),
    prisma.communityModerationAction.upsert({
      where: { id: "workflow-moderation-4" },
      update: {
        actionType: "restore",
        actedByUserId: admin.id,
        replyId: replies[0].id,
        reason: "Reponse constructive validee dans le fil.",
        targetType: "reply"
      },
      create: {
        actionType: "restore",
        actedByUserId: admin.id,
        id: "workflow-moderation-4",
        reason: "Reponse constructive validee dans le fil.",
        replyId: replies[0].id,
        targetType: "reply"
      }
    }),
    prisma.communityModerationAction.upsert({
      where: { id: "workflow-moderation-5" },
      update: {
        actionType: "restore",
        actedByUserId: admin.id,
        replyId: replies[6].id,
        reason: "Conseil pertinent conserve pour la formation interne.",
        targetType: "reply"
      },
      create: {
        actionType: "restore",
        actedByUserId: admin.id,
        id: "workflow-moderation-5",
        reason: "Conseil pertinent conserve pour la formation interne.",
        replyId: replies[6].id,
        targetType: "reply"
      }
    })
  ]);

  const referralProfiles = await Promise.all(
    [
      [awa, "AWA1001"],
      [mariam, "MARIAM1002"],
      [salimata, "SALI1003"],
      [yacouba, "YACOUBA1004"],
      [fatou, "FATOU1005"]
    ].map(([user, code]) =>
      prisma.referralProfile.upsert({
        where: { userId: user.id },
        update: {
          disabledAt: null,
          eligibilityStatus: "active",
          referralCode: String(code),
          shareLink: `${BASE_URL}/inscription?ref=${code}`
        },
        create: {
          eligibilityStatus: "active",
          referralCode: String(code),
          shareLink: `${BASE_URL}/inscription?ref=${code}`,
          userId: user.id
        }
      })
    )
  );

  const referralRules = await Promise.all(
    [
      {
        description: "Avantage standard pour une premiere adhesion premium confirmee.",
        eligibleOfferScope: offers[1].slug,
        name: "Prime premium mensuelle",
        referredBenefitType: "welcome_bonus",
        referredBenefitValue: "Session de bienvenue premium",
        referrerBenefitType: "growth_credit",
        referrerBenefitValue: "Credit atelier avance",
        status: "active"
      },
      {
        description: "Regle annuelle pour encourager les membres premium a parrainer des profils avances.",
        eligibleOfferScope: offers[2].slug,
        name: "Parrainage premium annuel",
        referredBenefitType: "coaching_credit",
        referredBenefitValue: "30 minutes de revue de cas",
        referrerBenefitType: "coaching_credit",
        referrerBenefitValue: "45 minutes de coaching",
        status: "active"
      },
      {
        description: "Regle pour les billets de masterclass achetes par filleul.",
        eligibleOfferScope: offers[3].slug,
        name: "Bonus masterclass",
        referredBenefitType: "signup_discount",
        referredBenefitValue: "15% sur un billet",
        referrerBenefitType: "access_credit",
        referrerBenefitValue: "Replay premium offert",
        status: "active"
      },
      {
        description: "Regle reservee aux packs PME pilotes.",
        eligibleOfferScope: offers[4].slug,
        name: "Pack PME recommande",
        referredBenefitType: "coaching_credit",
        referredBenefitValue: "Diagnostic pilote inclus",
        referrerBenefitType: "growth_credit",
        referrerBenefitValue: "Credit communaute entreprise",
        status: "active"
      },
      {
        description: "Ancienne regle de decouverte conservee pour historique.",
        eligibleOfferScope: "*",
        name: "Decouverte archivee",
        referredBenefitType: "trial_access",
        referredBenefitValue: "Acces decouverte 7 jours",
        referrerBenefitType: "access_credit",
        referrerBenefitValue: "Ressource premium ponctuelle",
        status: "archived"
      }
    ].map((rule, index) =>
      prisma.referralRewardRule.upsert({
        where: { id: `workflow-referral-rule-${index + 1}` },
        update: {
          ...rule,
          createdByUserId: admin.id,
          effectiveFrom: YEAR_START,
          effectiveTo: rule.status === "archived" ? at(-45) : null,
          qualificationTrigger: "first_confirmed_payment",
          reversalPolicy: "revoke_on_refund",
          updatedByUserId: admin.id
        },
        create: {
          ...rule,
          createdByUserId: admin.id,
          effectiveFrom: YEAR_START,
          effectiveTo: rule.status === "archived" ? at(-45) : null,
          id: `workflow-referral-rule-${index + 1}`,
          qualificationTrigger: "first_confirmed_payment",
          reversalPolicy: "revoke_on_refund",
          updatedByUserId: admin.id
        }
      })
    )
  );

  const referralData = [
    {
      appliedRuleId: referralRules[0].id,
      profile: referralProfiles[0],
      qualifiedAt: NOW,
      qualifyingPaymentId: payments[0].id,
      referred: mariam,
      referrer: awa,
      status: "qualified" as const
    },
    {
      appliedRuleId: referralRules[1].id,
      profile: referralProfiles[1],
      qualifiedAt: null,
      qualifyingPaymentId: null,
      referred: salimata,
      referrer: mariam,
      status: "pending_qualification" as const
    },
    {
      appliedRuleId: referralRules[2].id,
      profile: referralProfiles[3],
      qualifiedAt: null,
      qualifyingPaymentId: null,
      referred: fatou,
      referrer: yacouba,
      status: "cancelled" as const
    },
    {
      appliedRuleId: referralRules[3].id,
      profile: referralProfiles[4],
      qualifiedAt: NOW,
      qualifyingPaymentId: payments[3].id,
      referred: ibrahim,
      referrer: fatou,
      status: "qualified" as const
    },
    {
      appliedRuleId: referralRules[4].id,
      profile: referralProfiles[2],
      qualifiedAt: null,
      qualifyingPaymentId: null,
      referred: awa,
      referrer: salimata,
      status: "revoked" as const
    }
  ];

  const attributions = [];

  for (const item of referralData) {
    const attribution = await prisma.referralAttribution.upsert({
      where: { referredUserId: item.referred.id },
      update: {
        appliedRuleId: item.appliedRuleId,
        cancellationReason:
          item.status === "cancelled" ? "Le filleul a choisi une autre offre avant qualification." : null,
        captureContext: "workflow-guide-utilisateur",
        capturedAt: at(-5),
        capturedFrom: "referral_link",
        qualifiedAt: item.qualifiedAt,
        qualifyingPaymentId: item.qualifyingPaymentId,
        referrerProfileId: item.profile.id,
        referrerUserId: item.referrer.id,
        registeredAt: at(-4),
        status: item.status
      },
      create: {
        appliedRuleId: item.appliedRuleId,
        cancellationReason:
          item.status === "cancelled" ? "Le filleul a choisi une autre offre avant qualification." : null,
        captureContext: "workflow-guide-utilisateur",
        capturedAt: at(-5),
        capturedFrom: "referral_link",
        qualifiedAt: item.qualifiedAt,
        qualifyingPaymentId: item.qualifyingPaymentId,
        referredUserId: item.referred.id,
        referrerProfileId: item.profile.id,
        referrerUserId: item.referrer.id,
        registeredAt: at(-4),
        status: item.status
      }
    });
    attributions.push(attribution);
  }

  for (const [index, attribution] of attributions.entries()) {
    const rule = referralRules[index] ?? referralRules[0];
    await prisma.referralRewardOutcome.upsert({
      where: {
        referralAttributionId_beneficiaryRole: {
          beneficiaryRole: "referrer",
          referralAttributionId: attribution.id
        }
      },
      update: {
        appliedRuleSnapshot: JSON.stringify({ ruleId: rule.id, ruleName: rule.name }),
        beneficiaryUserId: attribution.referrerUserId,
        grantedAt: attribution.status === "qualified" ? NOW : null,
        rewardType: rule.referrerBenefitType,
        rewardValue: rule.referrerBenefitValue,
        status: attribution.status === "qualified" ? "granted" : "pending",
        statusReason:
          attribution.status === "qualified"
            ? "Accorde apres qualification du parrainage."
            : "En attente de qualification ou d'ajustement."
      },
      create: {
        appliedRuleSnapshot: JSON.stringify({ ruleId: rule.id, ruleName: rule.name }),
        beneficiaryRole: "referrer",
        beneficiaryUserId: attribution.referrerUserId,
        grantedAt: attribution.status === "qualified" ? NOW : null,
        referralAttributionId: attribution.id,
        rewardType: rule.referrerBenefitType,
        rewardValue: rule.referrerBenefitValue,
        status: attribution.status === "qualified" ? "granted" : "pending",
        statusReason:
          attribution.status === "qualified"
            ? "Accorde apres qualification du parrainage."
            : "En attente de qualification ou d'ajustement."
      }
    });

    await prisma.referralRewardOutcome.upsert({
      where: {
        referralAttributionId_beneficiaryRole: {
          beneficiaryRole: "referred_member",
          referralAttributionId: attribution.id
        }
      },
      update: {
        appliedRuleSnapshot: JSON.stringify({ ruleId: rule.id, ruleName: rule.name }),
        beneficiaryUserId: attribution.referredUserId,
        grantedAt: attribution.status === "qualified" ? NOW : null,
        rewardType: rule.referredBenefitType,
        rewardValue: rule.referredBenefitValue,
        status: attribution.status === "qualified" ? "granted" : "pending",
        statusReason:
          attribution.status === "qualified"
            ? "Avantage filleul accorde apres qualification."
            : "Avantage conserve en attente."
      },
      create: {
        appliedRuleSnapshot: JSON.stringify({ ruleId: rule.id, ruleName: rule.name }),
        beneficiaryRole: "referred_member",
        beneficiaryUserId: attribution.referredUserId,
        grantedAt: attribution.status === "qualified" ? NOW : null,
        referralAttributionId: attribution.id,
        rewardType: rule.referredBenefitType,
        rewardValue: rule.referredBenefitValue,
        status: attribution.status === "qualified" ? "granted" : "pending",
        statusReason:
          attribution.status === "qualified"
            ? "Avantage filleul accorde apres qualification."
            : "Avantage conserve en attente."
      }
    });

    await prisma.referralAdjustmentEvent.upsert({
      where: { id: `workflow-referral-adjustment-${index + 1}` },
      update: {
        actionType:
          attribution.status === "qualified"
            ? "approve"
            : attribution.status === "cancelled"
              ? "cancel"
              : attribution.status === "revoked"
                ? "revoke"
                : "review",
        actedByUserId: admin.id,
        newStatus: attribution.status,
        previousStatus: "pending_qualification",
        reason: "Ajustement documente pour la tracabilite du workflow utilisateur.",
        referralAttributionId: attribution.id,
        targetType: "referral"
      },
      create: {
        actionType:
          attribution.status === "qualified"
            ? "approve"
            : attribution.status === "cancelled"
              ? "cancel"
              : attribution.status === "revoked"
                ? "revoke"
                : "review",
        actedByUserId: admin.id,
        id: `workflow-referral-adjustment-${index + 1}`,
        newStatus: attribution.status,
        previousStatus: "pending_qualification",
        reason: "Ajustement documente pour la tracabilite du workflow utilisateur.",
        referralAttributionId: attribution.id,
        targetType: "referral"
      }
    });
  }

  await Promise.all(
    [
      ["awa.traore@cercle1000.local", "Awa Traore", "confirmed", true],
      ["mariam.doumbia@cercle1000.local", "Mariam Doumbia", "confirmed", true],
      ["salimata.kone@cercle1000.local", "Salimata Kone", "confirmed", true],
      ["nadine.houessou@cercle1000.local", "Nadine Houessou", "pending", true],
      ["koffi.amouzou@cercle1000.local", "Koffi Amouzou", "unsubscribed", false]
    ].map(([email, name, optInStatus, isActive]) =>
      prisma.newsletterSubscriber.upsert({
        where: { email: String(email) },
        update: {
          confirmedAt: optInStatus === "confirmed" ? NOW : null,
          isActive: Boolean(isActive),
          name: String(name),
          optInStatus: String(optInStatus) as "confirmed" | "pending" | "unsubscribed",
          unsubscribedAt: optInStatus === "unsubscribed" ? NOW : null
        },
        create: {
          confirmedAt: optInStatus === "confirmed" ? NOW : null,
          email: String(email),
          isActive: Boolean(isActive),
          name: String(name),
          optInStatus: String(optInStatus) as "confirmed" | "pending" | "unsubscribed",
          unsubscribedAt: optInStatus === "unsubscribed" ? NOW : null
        }
      })
    )
  );

  const masterclasses = await Promise.all(
    [
      {
        description: "Construire une routine personnelle de veille, synthese et production assistee.",
        instructorName: "Mariam Doumbia",
        price: "25000",
        registrationUrl: "/checkout?masterclass=productivite-ia",
        replayUrl: null,
        scheduledAt: at(14, 18, 30),
        slug: "productivite-ia-createurs-2026",
        status: "upcoming",
        theme: "Productivite",
        title: "Productivite IA pour createurs"
      },
      {
        description: "Mettre en place une politique d'usage IA lisible par toute l'equipe.",
        instructorName: "Aminata Konate",
        price: "30000",
        registrationUrl: "/checkout?masterclass=gouvernance-ia",
        replayUrl: null,
        scheduledAt: at(24, 18, 30),
        slug: "gouvernance-ia-dirigeants",
        status: "upcoming",
        theme: "Gouvernance",
        title: "Gouvernance IA pour dirigeants"
      },
      {
        description: "Atelier avance pour transformer appels clients et notes commerciales en propositions.",
        instructorName: "Yacouba Ouedraogo",
        price: "22000",
        registrationUrl: "/checkout?masterclass=vente-ia",
        replayUrl: null,
        scheduledAt: at(31, 18),
        slug: "vente-consultative-ia",
        status: "upcoming",
        theme: "Vente",
        title: "Vente consultative avec l'IA"
      },
      {
        description: "Replay d'un cas reel sur l'automatisation d'une veille marche.",
        instructorName: "Equipe Cercle1000",
        price: "15000",
        registrationUrl: "/checkout?masterclass=veille-marche",
        replayUrl: "/replays/veille-marche-ia",
        scheduledAt: at(-12, 18),
        slug: "replay-veille-marche-ia",
        status: "replay_available",
        theme: "Veille",
        title: "Replay Veille marche IA"
      },
      {
        description: "Archive d'une session fondatrice sur les premiers usages IA des entrepreneurs.",
        instructorName: "Awa Traore",
        price: "0",
        registrationUrl: "/masterclasses/fondations-archive",
        replayUrl: "/replays/fondations-ia",
        scheduledAt: at(-60, 18),
        slug: "archive-fondations-ia-entrepreneurs",
        status: "archived",
        theme: "Fondations",
        title: "Archive Fondations IA entrepreneurs"
      }
    ].map((masterclass) =>
      prisma.masterclass.upsert({
        where: { slug: masterclass.slug },
        update: {
          ...masterclass,
          currency: "XOF"
        },
        create: {
          ...masterclass,
          currency: "XOF"
        }
      })
    )
  );

  await Promise.all([
    prisma.masterclassRegistration.upsert({
      where: { masterclassId_userId: { masterclassId: masterclasses[0].id, userId: mariam.id } },
      update: {
        providerReference: "wf-masterclass-mariam-productivite",
        status: "confirmed"
      },
      create: {
        masterclassId: masterclasses[0].id,
        providerReference: "wf-masterclass-mariam-productivite",
        status: "confirmed",
        userId: mariam.id
      }
    }),
    prisma.masterclassRegistration.upsert({
      where: { masterclassId_userId: { masterclassId: masterclasses[3].id, userId: awa.id } },
      update: {
        providerReference: "wf-masterclass-awa-replay",
        status: "replay_access"
      },
      create: {
        masterclassId: masterclasses[3].id,
        providerReference: "wf-masterclass-awa-replay",
        status: "replay_access",
        userId: awa.id
      }
    })
  ]);

  const firstLessons = await prisma.lesson.findMany({
    where: {
      module: {
        courseId: {
          in: courses.map((course) => course.id)
        }
      }
    },
    orderBy: [{ orderIndex: "asc" }]
  });

  await Promise.all([
    prisma.lessonProgress.upsert({
      where: { userId_lessonId: { lessonId: firstLessons[0].id, userId: awa.id } },
      update: {
        lastViewedAt: NOW,
        progressPercent: 45,
        status: "in_progress"
      },
      create: {
        lastViewedAt: NOW,
        lessonId: firstLessons[0].id,
        progressPercent: 45,
        status: "in_progress",
        userId: awa.id
      }
    }),
    prisma.lessonProgress.upsert({
      where: { userId_lessonId: { lessonId: firstLessons[1].id, userId: awa.id } },
      update: {
        lastViewedAt: NOW,
        progressPercent: 20,
        status: "in_progress"
      },
      create: {
        lastViewedAt: NOW,
        lessonId: firstLessons[1].id,
        progressPercent: 20,
        status: "in_progress",
        userId: awa.id
      }
    }),
    prisma.lessonProgress.upsert({
      where: { userId_lessonId: { lessonId: firstLessons[0].id, userId: mariam.id } },
      update: {
        completedAt: NOW,
        lastViewedAt: NOW,
        progressPercent: 100,
        status: "completed"
      },
      create: {
        completedAt: NOW,
        lastViewedAt: NOW,
        lessonId: firstLessons[0].id,
        progressPercent: 100,
        status: "completed",
        userId: mariam.id
      }
    }),
    prisma.lessonProgress.upsert({
      where: { userId_lessonId: { lessonId: firstLessons[1].id, userId: mariam.id } },
      update: {
        completedAt: NOW,
        lastViewedAt: NOW,
        progressPercent: 100,
        status: "completed"
      },
      create: {
        completedAt: NOW,
        lastViewedAt: NOW,
        lessonId: firstLessons[1].id,
        progressPercent: 100,
        status: "completed",
        userId: mariam.id
      }
    }),
    prisma.lessonProgress.upsert({
      where: { userId_lessonId: { lessonId: firstLessons[2].id, userId: yacouba.id } },
      update: {
        completedAt: NOW,
        lastViewedAt: NOW,
        progressPercent: 100,
        status: "completed"
      },
      create: {
        completedAt: NOW,
        lastViewedAt: NOW,
        lessonId: firstLessons[2].id,
        progressPercent: 100,
        status: "completed",
        userId: yacouba.id
      }
    })
  ]);

  await Promise.all([
    prisma.certificate.upsert({
      where: { certificateNumber: "C1000-MD-2026-001" },
      update: {
        courseId: courses[0].id,
        issuedAt: NOW,
        pdfAssetUrl: "/downloads/certificat-mariam-fondations-ia.pdf",
        status: "issued",
        userId: mariam.id,
        verificationCode: "VERIFY-MD-001"
      },
      create: {
        certificateNumber: "C1000-MD-2026-001",
        courseId: courses[0].id,
        issuedAt: NOW,
        pdfAssetUrl: "/downloads/certificat-mariam-fondations-ia.pdf",
        status: "issued",
        userId: mariam.id,
        verificationCode: "VERIFY-MD-001"
      }
    }),
    prisma.certificate.upsert({
      where: { certificateNumber: "C1000-YO-2026-001" },
      update: {
        courseId: courses[2].id,
        issuedAt: NOW,
        pdfAssetUrl: "/downloads/certificat-yacouba-veille-ia.pdf",
        status: "issued",
        userId: yacouba.id,
        verificationCode: "VERIFY-YO-001"
      },
      create: {
        certificateNumber: "C1000-YO-2026-001",
        courseId: courses[2].id,
        issuedAt: NOW,
        pdfAssetUrl: "/downloads/certificat-yacouba-veille-ia.pdf",
        status: "issued",
        userId: yacouba.id,
        verificationCode: "VERIFY-YO-001"
      }
    })
  ]);

  await Promise.all([
    prisma.favoriteResource.upsert({
      where: { userId_resourceId: { resourceId: libraryResources[0].id, userId: awa.id } },
      update: {},
      create: {
        resourceId: libraryResources[0].id,
        userId: awa.id
      }
    }),
    prisma.favoriteResource.upsert({
      where: { userId_resourceId: { resourceId: libraryResources[2].id, userId: mariam.id } },
      update: {},
      create: {
        resourceId: libraryResources[2].id,
        userId: mariam.id
      }
    }),
    prisma.favoriteResource.upsert({
      where: { userId_resourceId: { resourceId: libraryResources[3].id, userId: yacouba.id } },
      update: {},
      create: {
        resourceId: libraryResources[3].id,
        userId: yacouba.id
      }
    })
  ]);

  await Promise.all([
    upsertNotification({
      actionUrl: "/admin/candidatures",
      channel: "in_app",
      id: "workflow-admin-notification-1",
      payloadSummary: "Admission approuvee: Awa Traore devient membre de la cohorte Impact IA.",
      referenceId: awa.id,
      referenceType: "user",
      type: "admin_application_reviewed",
      userId: admin.id
    }),
    upsertNotification({
      actionUrl: "/admin/candidatures",
      channel: "in_app",
      id: "workflow-admin-notification-2",
      payloadSummary: "Admission approuvee: Mariam Doumbia est qualifiee pour le parcours premium.",
      referenceId: mariam.id,
      referenceType: "user",
      type: "admin_application_reviewed",
      userId: admin.id
    }),
    upsertNotification({
      actionUrl: "/admin/offers",
      channel: "in_app",
      id: "workflow-admin-notification-3",
      payloadSummary: "Paiement premium confirme pour Mariam Doumbia: Cercle Premium Mensuel.",
      referenceId: payments[0].id,
      referenceType: "payment",
      type: "admin_payment_confirmed",
      userId: admin.id
    }),
    upsertNotification({
      actionUrl: "/admin/events",
      channel: "in_app",
      id: "workflow-admin-notification-4",
      payloadSummary: "Inscription confirmee: Awa Traore pour Atelier Cadrage Pilote IA.",
      referenceId: events[0].id,
      referenceType: "event",
      type: "admin_event_operation",
      userId: admin.id
    }),
    upsertNotification({
      actionUrl: "/admin/community",
      channel: "in_app",
      id: "workflow-admin-notification-5",
      payloadSummary: "Moderation realisee: une reponse hors sujet a ete masquee dans la communaute.",
      referenceId: replies[7].id,
      referenceType: "community_reply",
      type: "admin_community_moderation",
      userId: admin.id
    }),
    upsertNotification({
      actionUrl: "/admin/referrals",
      channel: "in_app",
      id: "workflow-admin-notification-6",
      payloadSummary: "Parrainage qualifie: Awa Traore -> Mariam Doumbia avec recompenses accordees.",
      referenceId: attributions[0].id,
      referenceType: "referral",
      type: "admin_referral_adjusted",
      userId: admin.id
    }),
    upsertNotification({
      actionUrl: "/dashboard",
      channel: "email",
      id: "workflow-awa-notification-1",
      payloadSummary: "Votre candidature est approuvee. Bienvenue dans la cohorte Impact IA.",
      type: "application_approved",
      userId: awa.id
    }),
    upsertNotification({
      actionUrl: "/evenements-membre",
      channel: "in_app",
      id: "workflow-awa-notification-2",
      payloadSummary: "Votre inscription a l'Atelier Cadrage Pilote IA est confirmee.",
      referenceId: events[0].id,
      referenceType: "event",
      type: "event_confirmed",
      userId: awa.id
    }),
    upsertNotification({
      actionUrl: "/referrals",
      channel: "in_app",
      id: "workflow-awa-notification-3",
      payloadSummary: "Votre parrainage de Mariam est qualifie et votre credit atelier avance est disponible.",
      referenceId: attributions[0].id,
      referenceType: "referral",
      type: "referral_qualified",
      userId: awa.id
    }),
    upsertNotification({
      actionUrl: "/dashboard",
      channel: "email",
      id: "workflow-mariam-notification-1",
      payloadSummary: "Votre compte premium est active apres confirmation du paiement.",
      referenceId: payments[0].id,
      referenceType: "payment",
      type: "payment_confirmed",
      userId: mariam.id
    }),
    upsertNotification({
      actionUrl: "/certifications",
      channel: "in_app",
      id: "workflow-mariam-notification-2",
      payloadSummary: "Votre certificat Fondations IA est disponible.",
      referenceId: "C1000-MD-2026-001",
      referenceType: "certificate",
      type: "certificate_issued",
      userId: mariam.id
    }),
    upsertNotification({
      actionUrl: "/communaute",
      channel: "in_app",
      id: "workflow-mariam-notification-3",
      payloadSummary: "Awa a repondu a votre contribution sur la gouvernance IA.",
      referenceId: posts[1].id,
      referenceType: "community_post",
      type: "community_reply",
      userId: mariam.id
    })
  ]);

  const counts = {
    applications: await prisma.application.count(),
    blogPosts: await prisma.blogPost.count(),
    communityPosts: await prisma.communityPost.count(),
    courses: await prisma.course.count(),
    events: await prisma.event.count(),
    offers: await prisma.offer.count(),
    referralAttributions: await prisma.referralAttribution.count(),
    resources: await prisma.resource.count(),
    users: await prisma.user.count(),
    videos: await prisma.video.count()
  };

  console.log("End-to-end workflow data ready");
  console.log(JSON.stringify(counts, null, 2));
}

main()
  .catch((error) => {
    console.error("End-to-end workflow seed failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
