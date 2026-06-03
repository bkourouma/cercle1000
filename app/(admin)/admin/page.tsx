import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Clock3,
  EyeOff,
  FileText,
  Mail,
  MessageSquare,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet
} from "lucide-react";

import { getRecentAdminActivity } from "@/lib/admin/activity-service";
import { getAdminMetrics } from "@/lib/admin/metrics-service";
import { requireSession } from "@/lib/auth/server-auth";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type AdminMetrics = Awaited<ReturnType<typeof getAdminMetrics>>;
type MetricKey = keyof AdminMetrics;

type MetricMeta = {
  description: string;
  eyebrow: string;
  icon: LucideIcon;
  label: string;
};

const metricCatalog: Record<MetricKey, MetricMeta> = {
  users: {
    description: "Base totale de comptes créés sur la plateforme.",
    eyebrow: "Audience",
    icon: Users,
    label: "Utilisateurs inscrits"
  },
  premiumMembers: {
    description: "Membres premium actifs ou avec un accès en cours.",
    eyebrow: "Premium",
    icon: ShieldCheck,
    label: "Membres premium"
  },
  revenues: {
    description: "Montant cumulé des paiements confirmés.",
    eyebrow: "Finances",
    icon: Wallet,
    label: "Revenus encaissés"
  },
  courseCompletionRate: {
    description: "Progression moyenne observée dans les parcours.",
    eyebrow: "Apprentissage",
    icon: BookOpen,
    label: "Progression moyenne"
  },
  courses: {
    description: "Formations actuellement disponibles au catalogue.",
    eyebrow: "Catalogue",
    icon: BookOpen,
    label: "Formations publiées"
  },
  resources: {
    description: "Ressources téléchargeables ou consultables en ligne.",
    eyebrow: "Bibliothèque",
    icon: Sparkles,
    label: "Ressources disponibles"
  },
  offers: {
    description: "Offres commerciales ou d’adhésion configurées.",
    eyebrow: "Programme",
    icon: FileText,
    label: "Offres actives"
  },
  events: {
    description: "Événements programmés dans l’espace membre.",
    eyebrow: "Événements",
    icon: CalendarDays,
    label: "Événements planifiés"
  },
  qualifiedReferrals: {
    description: "Parrainages ayant atteint le statut qualifié.",
    eyebrow: "Acquisition",
    icon: ArrowUpRight,
    label: "Parrainages qualifiés"
  },
  grantedReferralRewards: {
    description: "Récompenses de parrainage accordées ou utilisées.",
    eyebrow: "Parrainage",
    icon: Sparkles,
    label: "Récompenses attribuées"
  },
  communityPosts: {
    description: "Publications créées dans la communauté.",
    eyebrow: "Communauté",
    icon: MessageSquare,
    label: "Publications communauté"
  },
  communityReplies: {
    description: "Réponses publiées sous les discussions.",
    eyebrow: "Communauté",
    icon: MessageSquare,
    label: "Réponses communauté"
  },
  communityModerations: {
    description: "Actions de modération enregistrées.",
    eyebrow: "Modération",
    icon: ShieldCheck,
    label: "Actions de modération"
  },
  communityHiddenItems: {
    description: "Messages ou réponses masqués après modération.",
    eyebrow: "Modération",
    icon: EyeOff,
    label: "Éléments masqués"
  },
  communityContributors: {
    description: "Membres ayant publié ou répondu récemment.",
    eyebrow: "Engagement",
    icon: Users,
    label: "Contributeurs actifs"
  },
  confirmedEventRegistrations: {
    description: "Participants confirmés sur les événements.",
    eyebrow: "Événements",
    icon: CalendarDays,
    label: "Inscriptions confirmées"
  },
  waitlistedEventRegistrations: {
    description: "Demandes encore positionnées sur liste d’attente.",
    eyebrow: "Événements",
    icon: Clock3,
    label: "Liste d’attente"
  },
  publishedReplays: {
    description: "Replays déjà publiés après les sessions live.",
    eyebrow: "Contenu",
    icon: PlayCircle,
    label: "Replays publiés"
  },
  pendingApplications: {
    description: "Dossiers à valider ou à relancer côté admission.",
    eyebrow: "Priorité",
    icon: FileText,
    label: "Candidatures en attente"
  },
  approvedMembers: {
    description: "Membres validés et actifs dans le programme.",
    eyebrow: "Membres",
    icon: Users,
    label: "Membres approuvés"
  },
  newsletterSubscribers: {
    description: "Contacts inscrits à la newsletter, tous statuts confondus.",
    eyebrow: "Diffusion",
    icon: Mail,
    label: "Abonnés newsletter"
  },
  confirmedNewsletterSubscribers: {
    description: "Abonnés confirmés, prêts pour les campagnes e-mail.",
    eyebrow: "Diffusion",
    icon: Mail,
    label: "Abonnés confirmés"
  },
  videos: {
    description: "Vidéos publiées dans la médiathèque.",
    eyebrow: "Médiathèque",
    icon: PlayCircle,
    label: "Vidéos publiées"
  }
};

const spotlightMetricKeys: MetricKey[] = [
  "pendingApplications",
  "approvedMembers",
  "confirmedNewsletterSubscribers",
  "revenues",
  "courseCompletionRate",
  "confirmedEventRegistrations"
];

const heroFactKeys: MetricKey[] = [
  "pendingApplications",
  "communityHiddenItems",
  "publishedReplays"
];

const detailedMetricKeys: MetricKey[] = [
  "users",
  "premiumMembers",
  "courses",
  "resources",
  "offers",
  "events",
  "qualifiedReferrals",
  "grantedReferralRewards",
  "communityPosts",
  "communityReplies",
  "communityModerations",
  "communityContributors",
  "waitlistedEventRegistrations",
  "newsletterSubscribers",
  "videos"
];

export default async function AdminDashboardPage() {
  await requireSession("admin");
  const [metrics, activity] = await Promise.all([getAdminMetrics(), getRecentAdminActivity()]);
  const spotlightMetrics = spotlightMetricKeys.map((key) => ({
    key,
    ...metricCatalog[key],
    value: metrics[key]
  }));
  const detailedMetrics = detailedMetricKeys.map((key) => ({
    key,
    ...metricCatalog[key],
    value: metrics[key]
  }));

  return (
    <div className="content-stack admin-dashboard-page">
      <Card className="admin-dashboard-hero" variant="highlighted">
        <div className="admin-dashboard-hero__layout">
          <div className="admin-dashboard-hero__copy">
            <Badge variant="premium">Administration</Badge>
            <h1>Tableau de bord du Cercle des 1000</h1>
            <p className="muted">
              Suivez les candidatures, les membres, la diffusion et l’activité du programme avec
              une lecture plus claire, plus compacte et plus agréable à parcourir.
            </p>
          </div>

          <div className="admin-dashboard-hero__facts">
            {heroFactKeys.map((key) => (
              <div key={key} className="admin-dashboard-hero__fact">
                <span className="admin-card-kicker">{metricCatalog[key].label}</span>
                <strong>{metrics[key]}</strong>
                <span className="muted">{metricCatalog[key].description}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="admin-overview-grid">
        {spotlightMetrics.map(({ key, description, eyebrow, icon: Icon, label, value }) => (
          <Card key={key} className="admin-overview-card">
            <div className="admin-overview-card__top">
              <div className="metric-card__icon">
                <Icon size={18} />
              </div>
              <div className="admin-overview-card__copy">
                <span className="admin-card-kicker">{eyebrow}</span>
                <span>{label}</span>
              </div>
            </div>
            <strong className="metric-value">{value}</strong>
            <p className="muted">{description}</p>
          </Card>
        ))}
      </div>

      <div className="two-column">
        <Card className="admin-detail-panel" variant="glass">
          <div className="panel-header">
            <div>
              <Badge dot variant="info">
                Vue détaillée
              </Badge>
              <h2>Indicateurs complémentaires</h2>
            </div>
          </div>

          <div className="admin-detail-grid">
            {detailedMetrics.map(({ key, description, label, value }) => (
              <div key={key} className="admin-mini-metric">
                <span className="admin-mini-metric__label">{label}</span>
                <strong>{value}</strong>
                <span className="muted">{description}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="admin-activity-card">
          <div className="panel-header">
            <div>
              <Badge dot variant="warning">
                Journal
              </Badge>
              <h2>Activité récente</h2>
            </div>
          </div>

          <div className="admin-activity-list">
            {activity.length ? (
              activity.map((item) => (
                <div key={item.id} className="admin-activity-item">
                  <p>{item.payloadSummary}</p>
                </div>
              ))
            ) : (
              <p className="muted">Aucune activité d’administration récente.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
