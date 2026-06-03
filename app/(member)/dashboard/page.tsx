import { BookOpenCheck, CalendarDays, Trophy, Users } from "lucide-react";

import { auth } from "@/auth";
import { BillingSummary } from "@/components/member/dashboard/billing-summary";
import { LearningSummary } from "@/components/member/dashboard/learning-summary";
import { NotificationPanel } from "@/components/member/dashboard/notification-panel";
import { WelcomePanel } from "@/components/member/dashboard/welcome-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDashboardState } from "@/lib/auth/user-service";
import { listTransactions } from "@/lib/billing/transaction-service";
import { getCommunityHighlights } from "@/lib/community/feed-service";
import { getMemberRegistrations } from "@/lib/events/registration-service";
import { getMemberReferralDashboard } from "@/lib/referrals/dashboard-service";

const metricIcons = [BookOpenCheck, Trophy, Users, CalendarDays];

export default async function DashboardPage() {
  const session = await auth();
  const userId = session?.user?.id;
  const [dashboard, transactions, referrals, communityHighlights, eventRegistrations] = userId
    ? await Promise.all([
        getDashboardState(userId),
        listTransactions(userId),
        getMemberReferralDashboard(userId),
        getCommunityHighlights(3),
        getMemberRegistrations(userId)
      ])
    : [null, [], null, [], []];

  const metrics = [
    { label: "Cours suivis", value: dashboard?.activeCourses.length ?? 0 },
    { label: "Leçons complétées", value: dashboard?.completedLessons ?? 0 },
    { label: "Sujets actifs", value: communityHighlights.length },
    { label: "Événements suivis", value: eventRegistrations.length }
  ];

  const timelineItems = [
    ...(dashboard?.notifications ?? []).slice(0, 3).map((item) => ({
      label: item.type,
      meta: item.payloadSummary
    })),
    ...eventRegistrations.slice(0, 2).map((item) => ({
      label: item.eventTitle,
      meta: `Statut: ${item.status}`
    }))
  ];

  return (
    <div className="content-stack member-dashboard-page">
      <WelcomePanel activeCourse={dashboard?.activeCourses[0] ?? null} name={dashboard?.name} />

      <Card className="member-card" variant="highlighted">
        <Badge variant="premium">Membre du Cercle</Badge>
        <h2>Carte de membre panafricaine</h2>
        <div className="member-card__meta">
          <span>
            Membre #{dashboard?.user?.memberNumber ?? 247}
          </span>
          <span>{dashboard?.user?.profile?.country ?? "Côte d'Ivoire"}</span>
          <span>{dashboard?.user?.memberCohort ?? "Promotion 2026"}</span>
        </div>
        <p className="muted">
          Cette carte rappelle que vous faites partie d&apos;une communauté sélectionnée pour
          apprendre, pratiquer et contribuer à l&apos;avenir IA du continent.
        </p>
      </Card>

      <div className="member-summary-grid member-summary-grid--single-row">
        {metrics.map((metric, index) => {
          const Icon = metricIcons[index];

          return (
            <Card key={metric.label}>
              <div className="metric-card__icon">
                <Icon size={18} />
              </div>
              <span className="muted">{metric.label}</span>
              <strong className="metric-value">{metric.value}</strong>
              <span className="metric-trend">+12% ce mois</span>
            </Card>
          );
        })}
      </div>

      <LearningSummary
        activeCourseCount={dashboard?.activeCourses.length ?? 0}
        completedLessons={dashboard?.completedLessons ?? 0}
        progressPercent={dashboard?.progressPercent ?? 0}
      />

      <div className="two-column">
        <Card variant="glass">
          <div className="panel-header">
            <Badge dot variant="new">
              Continuer
            </Badge>
            <h2>Formations en cours</h2>
          </div>
          <div className="feed-list">
            {(dashboard?.activeCourses ?? []).map((course) => (
              <div key={course.id} className="feed-row">
                <div>
                  <strong>{course.title}</strong>
                  <p className="muted">Dernière leçon : {course.lessonTitle}</p>
                  <p className="muted">{course.progressPercent}% de progression</p>
                </div>
                <Button href="/mes-cours" size="sm" variant="outline">
                  Reprendre
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="panel-header">
            <Badge dot variant="info">
              Activité récente
            </Badge>
            <h2>Votre rythme cette semaine</h2>
          </div>
          <div className="timeline">
            {timelineItems.length ? (
              timelineItems.map((item) => (
                <div key={`${item.label}-${item.meta}`} className="timeline-item">
                  <Card hoverable={false} variant="glass">
                    <strong>{item.label}</strong>
                    <p className="muted">{item.meta}</p>
                  </Card>
                </div>
              ))
            ) : (
              <p className="muted">Aucune activité récente à afficher.</p>
            )}
          </div>
        </Card>
      </div>

      <div className="two-column">
        <Card variant="glass">
          <div className="panel-header">
            <Badge dot variant="premium">
              Communauté
            </Badge>
            <h2>Temps forts de la communauté</h2>
          </div>
          <div className="feed-list">
            {communityHighlights.length ? (
              communityHighlights.map((item) => (
                <div key={item.id} className="feed-row">
                  <div>
                    <strong>{item.title}</strong>
                    <p className="muted">
                      Par {item.authorLabel} - {item.replyCount} réponse(s)
                    </p>
                    <p className="muted">{item.topicNames.join(", ")}</p>
                  </div>
                  <Button href="/communaute" size="sm" variant="ghost">
                    Voir
                  </Button>
                </div>
              ))
            ) : (
              <p className="muted">Aucune discussion active à afficher.</p>
            )}
          </div>
        </Card>

        <Card variant="glass">
          <div className="panel-header">
            <Badge dot variant="warning">
              Événements
            </Badge>
            <h2>Vos prochains rendez-vous</h2>
          </div>
          <div className="feed-list">
            {eventRegistrations.length ? (
              eventRegistrations.slice(0, 3).map((item) => (
                <div key={`${item.eventId}-${item.status}`} className="feed-row">
                  <div>
                    <strong>{item.eventTitle}</strong>
                    <p className="muted">{new Date(item.startsAt).toLocaleString("fr-FR")}</p>
                    <p className="muted">Statut: {item.status}</p>
                  </div>
                  <Button href="/evenements-membre" size="sm" variant="outline">
                    Ouvrir
                  </Button>
                </div>
              ))
            ) : (
              <p className="muted">Aucun événement suivi pour le moment.</p>
            )}
          </div>
        </Card>
      </div>

      <NotificationPanel items={dashboard?.notifications ?? []} />

      <BillingSummary
        latestTransaction={transactions[0] ?? null}
        referralSummary={
          referrals
            ? {
                qualifiedCount: referrals.summary.qualifiedCount,
                referralCode: referrals.referralCode,
                rewardedCount: referrals.summary.rewardedCount
              }
            : null
        }
      />
    </div>
  );
}
