export const siteStats = [
  { label: "Membres visés", value: "1 000" },
  { label: "Parcours MVP", value: "3 niveaux" },
  { label: "Formats", value: "Cours, ateliers, ressources" }
];

export const offers = [
  {
    id: "offer-free",
    name: "Accès Découverte",
    offerType: "free",
    priceAmount: 0,
    priceCurrency: "XOF",
    description: "Premiers contenus gratuits et inscription membre."
  },
  {
    id: "offer-premium",
    name: "Membre Premium",
    offerType: "subscription_monthly",
    priceAmount: 15000,
    priceCurrency: "XOF",
    description: "Cours premium, ressources téléchargeables et ateliers inclus."
  }
];

export const courses = [
  {
    id: "course-discovery",
    title: "IA Découverte",
    slug: "ia-decouverte",
    level: "discovery",
    accessPolicy: "free",
    summary: "Comprendre les bases et les cas d'usage concrets.",
    progressPercent: 35,
    modules: [
      {
        id: "mod-1",
        title: "Comprendre l'IA appliquée",
        unlockPolicy: "immediate",
        lessons: [
          { id: "lesson-1", title: "Pourquoi l'IA maintenant", status: "available", isFreePreview: true },
          { id: "lesson-2", title: "Cas d'usage métiers", status: "locked", isFreePreview: false }
        ]
      }
    ]
  }
];

export const resources = [
  {
    id: "resource-1",
    title: "Prompts pour entrepreneurs",
    resourceType: "prompt",
    accessPolicy: "free",
    assetUrl: "/downloads/prompts-entrepreneurs.pdf"
  },
  {
    id: "resource-2",
    title: "Checklist atelier IA",
    resourceType: "checklist",
    accessPolicy: "premium",
    assetUrl: "/downloads/checklist-atelier.pdf"
  }
];

export const notifications = [
  { id: "notif-1", channel: "in_app", type: "welcome", status: "sent", sentAt: new Date().toISOString() },
  { id: "notif-2", channel: "in_app", type: "content_published", status: "sent", sentAt: new Date().toISOString() }
];

export const transactions = [
  {
    id: "txn-1",
    offerId: "offer-premium",
    status: "confirmed",
    amount: 15000,
    currency: "XOF",
    paymentMethodType: "mobile_money",
    confirmedAt: new Date().toISOString(),
    receiptUrl: "/downloads/recu-premium.pdf"
  }
];

export const events = [
  {
    id: "event-1",
    title: "Masterclass Productivité IA",
    eventType: "masterclass",
    startsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    capacity: 100,
    remainingSeats: 42,
    accessPolicy: "premium"
  }
];

export const certificates = [
  {
    id: "cert-1",
    courseId: "course-discovery",
    certificateNumber: "CDC1000-0001",
    verificationCode: "VERIFY-0001",
    pdfAssetUrl: "/downloads/certificate-cdc1000-0001.pdf"
  }
];
