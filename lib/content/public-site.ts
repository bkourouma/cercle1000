export type FaqItem = {
  content: string;
  title: string;
  value: string;
};

export type EditorialFallbackPost = {
  body: string;
  category: string;
  excerpt: string;
  publishedAt: Date;
  readTime: string;
  slug: string;
  tags: string[];
  title: string;
};

export type PublicMasterclassFallback = {
  currency: string;
  description: string;
  durationLabel: string;
  formatLabel: string;
  instructorName: string;
  price: number;
  registrationUrl: string | null;
  replayUrl: string | null;
  scheduledAt: Date;
  seatsLabel: string;
  slug: string;
  status: "archived" | "replay_available" | "upcoming";
  theme: string;
  title: string;
};

export const homeHeroStats = [
  { label: "Africains à élever", value: "1 000" },
  { label: "Pays déjà représentés", value: "24" },
  { label: "Formats publics", value: "3" },
  { label: "Accès sur candidature", value: "Sélectif" }
];

export const proofBarItems = [
  { label: "Sélection", text: "Un Cercle fondé sur la candidature, pas sur la vente agressive." },
  { label: "Pédagogie", text: "Des contenus utiles pour comprendre, tester et progresser vite." },
  { label: "Afrique", text: "Une ambition panafricaine, claire et crédible, reliée à Envol IA." },
  { label: "Progression", text: "Newsletter, contenus publics, candidature, admission, élévation." }
];

export const manifestoItems = [
  {
    description:
      "L'IA change déjà la manière d'apprendre, de produire, d'entreprendre et de transmettre. L'enjeu n'est plus de regarder, mais de participer.",
    title: "Pourquoi maintenant"
  },
  {
    description:
      "Le continent a besoin de profils formés, orientés et reliés à des ressources de qualité pour transformer l'IA en avantage concret.",
    title: "Pourquoi l'Afrique"
  },
  {
    description:
      "Envol IA veut ouvrir une trajectoire exigeante mais accessible, où la curiosité et l'engagement comptent plus que le revenu ou le pedigree.",
    title: "Pourquoi ce Cercle"
  }
];

export const ecosystemItems = [
  {
    description: "Des vidéos publiques pour découvrir les outils, les usages et les signaux faibles.",
    kicker: "Explorer",
    title: "Vidéos"
  },
  {
    description: "Des éditions éditoriales pour prendre du recul, garder le cap et recevoir les ouvertures.",
    kicker: "Comprendre",
    title: "Blog & newsletter"
  },
  {
    description: "Des supports actionnables pour accélérer la mise en pratique sans surcharge inutile.",
    kicker: "Appliquer",
    title: "Ressources"
  },
  {
    description: "Des rendez-vous premium pour approfondir des sujets stratégiques ou opérationnels.",
    kicker: "Monter en gamme",
    title: "Masterclasses"
  }
];

export const discoveryJourney = [
  {
    description: "Recevez une veille claire, rassurante et utile pour rester au niveau des bons signaux.",
    title: "Recevoir la newsletter"
  },
  {
    description: "Explorez les vidéos, les articles et les ressources publiques pour confirmer votre élan.",
    title: "Découvrir l'écosystème"
  },
  {
    description: "Soumettez une candidature concise qui montre votre motivation, votre rigueur et votre ambition utile.",
    title: "Candidater au Cercle"
  },
  {
    description: "Les profils retenus rejoignent une cohorte avec accès privilégié, progression et accompagnement.",
    title: "Entrer dans la cohorte"
  }
];

export const publicExperience = [
  "Newsletter hebdomadaire et éditions éditoriales",
  "Catalogue public de vidéos et analyses",
  "Ressources de démarrage pour tester rapidement",
  "Accès libre pour commencer sans friction"
];

export const circleExperience = [
  "Parcours plus structuré et progression plus nette",
  "Sélection des outils, ressources et replays prioritaires",
  "Accès privilégié à la communauté et à la cohorte",
  "Cadre d'admission fondé sur le potentiel et l'engagement"
];

export const homeFaqItems: FaqItem[] = [
  {
    content:
      "Oui. La newsletter, les vidéos publiques, le blog et certaines ressources sont accessibles librement pour commencer sans attendre.",
    title: "Puis-je commencer gratuitement ?",
    value: "home-start"
  },
  {
    content:
      "Le Cercle des 1000 se présente comme une opportunité sélective. Vous candidatez, votre dossier est étudié, puis vous recevez une réponse.",
    title: "Le Cercle est-il un produit à acheter ?",
    value: "home-opportunity"
  },
  {
    content:
      "Les masterclasses sont des sessions ponctuelles premium. Elles peuvent être payantes, mais la communication reste sobre et distincte du Cercle.",
    title: "À quoi servent les masterclasses ?",
    value: "home-masterclasses"
  },
  {
    content:
      "La newsletter est le meilleur point d'entrée : elle permet de rester informé, de suivre les contenus et de ne pas manquer les ouvertures de candidature.",
    title: "Quel est le meilleur point d'entrée ?",
    value: "home-newsletter"
  }
];

export const circleAudience = [
  {
    description: "Pour ceux qui veulent prendre une longueur d'avance sans attendre des moyens parfaits.",
    title: "Étudiants et autodidactes"
  },
  {
    description: "Pour transformer une curiosité diffuse en pratique utile, régulière et visible.",
    title: "Créateurs et indépendants"
  },
  {
    description: "Pour faire entrer l'IA dans le travail, l'organisation ou la transmission de savoir.",
    title: "Professionnels et educators"
  },
  {
    description: "Pour clarifier une vision, mieux choisir ses outils et construire une progression durable.",
    title: "Entrepreneurs et porteurs de projets"
  }
];

export const circleIsItems = [
  "Une opportunité sélective reliée à Envol IA",
  "Un cadre de progression et d'exigence accessible",
  "Une cohorte qui valorise la curiosité et l'impact",
  "Un accès privilégié à des ressources mieux organisées"
];

export const circleIsNotItems = [
  "Une plateforme e-learning générique",
  "Un abonnement pousse par la promotion",
  "Une promesse floue sans critères de sélection",
  "Un simple catalogue de vidéos sans cap"
];

export const circleBenefits = [
  {
    description: "Un parcours lisible pour aller de la découverte à des usages solides.",
    title: "Parcours structuré"
  },
  {
    description: "Des ressources sélectionnées pour gagner du temps et avancer avec plus de discernement.",
    title: "Sélection d'outils"
  },
  {
    description: "Une progression plus continue grâce aux replays, à la cohorte et à la priorisation des contenus.",
    title: "Accès privilégié"
  },
  {
    description: "Une vision long terme qui relie apprentissage, application et ambition utile.",
    title: "Cap de progression"
  }
];

export const selectionCriteria = [
  "Curiosité active et envie sincère d'apprendre",
  "Rigueur dans l'effort et respect des engagements",
  "Application concrète dans un projet, un métier ou une communauté",
  "Ambition utile, lisible et compatible avec l'esprit du Cercle"
];

export const circlePhilosophy = [
  {
    description: "Le Cercle est ouvert à des profils différents, sans filtre social ou géographique arbitraire.",
    title: "Inclusive"
  },
  {
    description: "L'accès est sélectif parce que la progression demande du sérieux, pas parce que le statut doit exclure.",
    title: "Exigeante"
  },
  {
    description: "L'objectif final reste l'impact sur soi, son activité et son environnement.",
    title: "Tournée vers l'impact"
  }
];

export const circleJourney = [
  "Découvrir l'univers Envol IA",
  "Recevoir la newsletter",
  "Déposer sa candidature",
  "Étude du dossier",
  "Réponse d'admission",
  "Accès à la cohorte"
];

export const circleProfiles = [
  {
    location: "Abidjan, Côte d'Ivoire",
    name: "Aissatou D.",
    quote:
      "Le Cercle m'a donné un cadre. Je ne cours plus après tous les outils : je progresse avec plus de clarté et de calme.",
    role: "Data analyst en transition"
  },
  {
    location: "Dakar, Sénégal",
    name: "Moussa K.",
    quote:
      "J'ai eu l'impression d'entrer dans un écosystème sérieux, pas dans une promesse de marketing. Cela change tout.",
    role: "Créateur de contenu"
  },
  {
    location: "Douala, Cameroun",
    name: "Lydie M.",
    quote:
      "La sélection m'a motivée. Elle donne de la valeur à l'engagement et à la progression, pas au portefeuille.",
    role: "Entrepreneure"
  }
];

export const circleFaqItems: FaqItem[] = [
  {
    content:
      "Non. Le Cercle des 1000 est présenté comme une candidature à une opportunité sélective. Vous ne passez pas par une logique d'achat.",
    title: "Le Cercle est-il une formation payante ?",
    value: "cercle-paid"
  },
  {
    content:
      "Toute personne motivée à apprendre et à progresser : étudiants, créateurs, professionnels, entrepreneurs ou autodidactes.",
    title: "Qui peut candidater ?",
    value: "cercle-who"
  },
  {
    content:
      "La curiosité, la rigueur, l'engagement et la capacité à appliquer les acquis comptent plus que le niveau de revenu ou le prestige du parcours.",
    title: "Quels sont les critères de sélection ?",
    value: "cercle-criteria"
  },
  {
    content:
      "Votre dossier est étudié, puis vous recevez une réponse. Les profils admis rejoignent ensuite leur cohorte et l'espace privilégié.",
    title: "Que se passe-t-il après la candidature ?",
    value: "cercle-after"
  }
];

export const videoLearningPath = [
  {
    description: "Commencer par les notions, les usages et les cas les plus visibles.",
    title: "Commencer"
  },
  {
    description: "Passer à des workflows simples, à la veille et à des habitudes de production utiles.",
    title: "Utiliser"
  },
  {
    description: "Approfondir avec le Cercle, les ressources privilégiées et les masterclasses.",
    title: "Approfondir"
  }
];

export const videoFaqItems: FaqItem[] = [
  {
    content:
      "Oui. Les vidéos présentes ici appartiennent au catalogue public Envol IA. Certaines séries plus structurées restent réservées au Cercle.",
    title: "Ces vidéos sont-elles publiques ?",
    value: "videos-public"
  },
  {
    content:
      "Le Cercle ajoute une progression plus structurée, des replays, une cohorte et des ressources mieux sélectionnées.",
    title: "Que change le Cercle par rapport aux vidéos publiques ?",
    value: "videos-circle"
  },
  {
    content:
      "Commencez par la newsletter puis suivez le parcours de découverte pour aller des fondamentaux aux usages concrets.",
    title: "Comment commencer si je débute ?",
    value: "videos-start"
  }
];

export const masterclassWhyAttend = [
  {
    description: "Des sessions condensées, mieux cadrées et plus exigeantes qu'un contenu de découverte.",
    title: "Approfondir vite"
  },
  {
    description: "Des sujets stratégiques ou opérationnels présentés avec une logique premium et actionnable.",
    title: "Monter en gamme"
  },
  {
    description: "Une continuité naturelle avec l'univers Envol IA et, pour certains profils, un accès privilégié depuis le Cercle.",
    title: "Rester dans l'écosystème"
  }
];

export const masterclassSpeakers = [
  {
    focus: "Stratégie IA, adoption et gouvernance",
    name: "Équipe Envol IA",
    role: "Curateur des sessions premium"
  },
  {
    focus: "Productivité, workflows et exécution",
    name: "Intervenants invités",
    role: "Praticiens et opérateurs"
  },
  {
    focus: "Cas africains, ambition et application",
    name: "Profils du reseau",
    role: "Voix de terrain"
  }
];

export const masterclassFaqItems: FaqItem[] = [
  {
    content:
      "Certaines sessions peuvent être payantes. Cette information est affichée avec sobriété, comme un détail d'inscription et non comme une mise en scène commerciale.",
    title: "Les masterclasses sont-elles payantes ?",
    value: "masterclasses-paid"
  },
  {
    content:
      "Oui. Quand un replay est disponible, il apparaît clairement dans la section dédiée avec son statut.",
    title: "Y a-t-il des replays ?",
    value: "masterclasses-replays"
  },
  {
    content:
      "Le Cercle reste une opportunité sélective. Les masterclasses servent à approfondir ponctuellement certains sujets avec un cadre premium.",
    title: "Quel lien avec Le Cercle des 1000 ?",
    value: "masterclasses-circle"
  }
];

export const blogGuideCards = [
  {
    description: "Suivre les annonces importantes sans bruit, sans panique et sans surcharge informationnelle.",
    title: "Guide de veille IA"
  },
  {
    description: "Comprendre les bons usages avant de multiplier les outils ou les automatisations.",
    title: "Guide des workflows utiles"
  },
  {
    description: "Lire l'IA depuis les enjeux africains, les opportunités et les contraintes réelles.",
    title: "Guide Afrique & IA"
  }
];

export const blogFaqItems: FaqItem[] = [
  {
    content:
      "Le blog sert de hub éditorial public. Il fait connaître la qualité d'Envol IA, nourrit le SEO et transforme la newsletter en actif de découverte.",
    title: "Pourquoi un blog en plus de la newsletter ?",
    value: "blog-why"
  },
  {
    content:
      "Le meilleur point d'entrée reste la newsletter, car elle vous donne les analyses, les nouveaux articles et les prochaines ouvertures.",
    title: "Comment ne rien manquer ?",
    value: "blog-newsletter"
  }
];

export const editorialFallbackPosts: EditorialFallbackPost[] = [
  {
    body:
      "Une bonne veille IA commence par une discipline simple : identifier ce qui peut changer votre travail dans les 30 prochains jours, puis ignorer le reste. Trois sources fiables, une prise de notes légère et une expérimentation concrète valent mieux qu'une hyperconsommation d'annonces.\n\nPour les profils africains, l'enjeu n'est pas de suivre toutes les modes. Il est de répéter un cycle utile : comprendre, tester, documenter, transmettre. Ce rythme crée de l'avance sans épuiser l'attention.\n\nLa newsletter Envol IA existe pour soutenir ce mouvement. Elle donne du contexte, du tri et des points d'application au lieu de multiplier le bruit.",
    category: "Actualités IA",
    excerpt:
      "Une méthode simple pour suivre les annonces IA sans se perdre dans le bruit quotidien.",
    publishedAt: new Date("2026-04-20T08:00:00.000Z"),
    readTime: "5 min",
    slug: "veille-ia-simple",
    tags: ["Actualités IA", "Newsletter"],
    title: "Mettre en place une veille IA utile en 30 minutes par semaine"
  },
  {
    body:
      "Quand on part de zéro, la première compétence n'est pas technique : c'est la capacité à transformer une question vague en demande exploitable. L'IA devient utile quand elle entre dans un rituel de travail, pas quand elle reste un spectacle.\n\nLes premiers projets doivent rester petits : résumer un document, préparer un plan, vérifier des alternatives, structurer des notes. C'est en répétant ces boucles que la confiance apparaît.\n\nLe Cercle des 1000 cherche justement à raccourcir ce passage entre curiosité et progression durable.",
    category: "Outils",
    excerpt:
      "Les compétences qui permettent aux débutants de passer rapidement de la curiosité à la pratique.",
    publishedAt: new Date("2026-04-14T08:00:00.000Z"),
    readTime: "6 min",
    slug: "competences-ia-debutant",
    tags: ["Outils", "Débutant"],
    title: "Les premières compétences IA à apprendre quand on part de zéro"
  },
  {
    body:
      "L'Afrique et l'IA ne doivent pas être pensées à partir d'un retard supposé, mais à partir des usages possibles : meilleure productivité, accessibilité accrue au savoir, nouveaux services et gains d'organisation.\n\nPour cela, il faut des profils capables de relier les outils aux besoins. La valeur ne vient pas seulement des modèles, mais de la capacité à les cadrer, les expliquer et les déployer dans des contextes concrets.\n\nC'est cette lecture appliquée que le blog et le Cercle veulent rendre plus visible.",
    category: "Afrique & IA",
    excerpt:
      "Lire l'IA depuis les opportunités réelles du continent, sans pessimisme automatique ni fantasmes excessifs.",
    publishedAt: new Date("2026-04-08T08:00:00.000Z"),
    readTime: "7 min",
    slug: "afrique-ia-avantage-competitif",
    tags: ["Afrique & IA", "Décryptages"],
    title: "IA & Afrique : bâtir notre avantage compétitif sans copier les autres"
  },
  {
    body:
      "Les outils génératifs changent vite, mais les critères pour bien choisir évoluent moins : clarté du besoin, qualité de l'interface, coût total, vitesse d'apprentissage, robustesse et capacité d'intégration.\n\nUne bonne sélection d'outils commence par une promesse modeste : faire mieux une tâche précise. C'est ensuite seulement qu'on élargit le périmètre.\n\nCette approche limite les effets de mode et favorise une progression plus saine.",
    category: "Outils",
    excerpt:
      "Une grille simple pour choisir les bons outils sans s'épuiser à tout tester.",
    publishedAt: new Date("2026-03-29T08:00:00.000Z"),
    readTime: "4 min",
    slug: "choisir-outils-ia-sans-saturation",
    tags: ["Outils", "Guides"],
    title: "Comment choisir ses outils IA sans saturation ni dispersion"
  }
];

export const fallbackMasterclasses: PublicMasterclassFallback[] = [
  {
    currency: "XOF",
    description:
      "Construire une routine de veille IA, automatiser la synthèse et produire des contenus utiles avec une méthode premium mais concrète.",
    durationLabel: "120 min",
    formatLabel: "Live immersif",
    instructorName: "Équipe Envol IA",
    price: 25000,
    registrationUrl: "/checkout?masterclass=productivite-ia",
    replayUrl: null,
    scheduledAt: new Date("2026-05-16T18:30:00.000Z"),
    seatsLabel: "Places limitées",
    slug: "productivite-ia-2026",
    status: "upcoming",
    theme: "Productivité",
    title: "Productivité IA pour créateurs et entrepreneurs"
  },
  {
    currency: "XOF",
    description:
      "Définir une feuille de route IA crédible, choisir les bons cas d'usage et cadrer les premiers chantiers sans dispersion.",
    durationLabel: "90 min",
    formatLabel: "Session exécutive",
    instructorName: "Équipe Envol IA",
    price: 40000,
    registrationUrl: "/checkout?masterclass=strategie-ia-dirigeants",
    replayUrl: null,
    scheduledAt: new Date("2026-06-04T18:00:00.000Z"),
    seatsLabel: "Cohorte courte",
    slug: "strategie-ia-dirigeants",
    status: "upcoming",
    theme: "Stratégie",
    title: "Stratégie IA pour dirigeants et décideurs"
  },
  {
    currency: "XOF",
    description:
      "Replay complet pour apprendre à concevoir un assistant IA utile sans coder, avec une logique de workflow claire.",
    durationLabel: "Replay 95 min",
    formatLabel: "Replay",
    instructorName: "Équipe Envol IA",
    price: 19000,
    registrationUrl: "/checkout?masterclass=assistant-no-code",
    replayUrl: "/replays/assistant-no-code",
    scheduledAt: new Date("2026-03-28T18:30:00.000Z"),
    seatsLabel: "Disponible maintenant",
    slug: "assistant-no-code",
    status: "replay_available",
    theme: "No-code",
    title: "Créer son assistant IA sans coder"
  },
  {
    currency: "XOF",
    description:
      "Replay avancé pour structurer une production de contenus plus rapide et plus consistante avec l'aide de l'IA.",
    durationLabel: "Replay 80 min",
    formatLabel: "Replay",
    instructorName: "Intervenants invités",
    price: 22000,
    registrationUrl: "/checkout?masterclass=content-systems",
    replayUrl: "/replays/content-systems",
    scheduledAt: new Date("2026-02-18T17:00:00.000Z"),
    seatsLabel: "Accès instantané",
    slug: "content-systems",
    status: "replay_available",
    theme: "Workflows",
    title: "Systèmes de contenu assistés par l'IA"
  }
];
