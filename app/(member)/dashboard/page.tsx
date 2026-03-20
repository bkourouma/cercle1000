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
import { offers } from "@/lib/mock-data";
import { getMemberReferralDashboard } from "@/lib/referrals/dashboard-service";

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

  return (
    <>
      <Card variant="highlighted">
        <div className="section-stack">
          <Badge variant="premium">Dashboard membre</Badge>
          <h1>Votre tableau de bord premium</h1>
          <p className="muted">
            {dashboard?.name
              ? `Bienvenue ${dashboard.name}. Retrouvez votre progression, votre profil, vos notifications et l'energie recente de la communaute.`
              : "Toutes vos informations essentielles sont regroupees ici avec une lecture plus nette et plus motivante."}
          </p>
        </div>
      </Card>

      <div className="member-summary-grid">
        <Card>
          <span className="muted">Cours suivis</span>
          <strong className="metric-value">{dashboard?.activeCourses.length ?? 0}</strong>
        </Card>
        <Card>
          <span className="muted">Progression</span>
          <strong className="metric-value">{dashboard?.progressPercent ?? 0}%</strong>
        </Card>
        <Card>
          <span className="muted">Lecons completees</span>
          <strong className="metric-value">{dashboard?.completedLessons ?? 0}</strong>
        </Card>
      </div>

      <WelcomePanel />
      <LearningSummary progressPercent={dashboard?.progressPercent ?? 0} />

      <div className="two-column">
        <Card variant="glass">
          <h2>Formations en cours</h2>
          <div className="feed-list">
            {(dashboard?.activeCourses ?? []).map((course) => (
              <div key={course.id}>
                <strong>{course.title}</strong>
                <p className="muted">
                  {course.progressPercent}% de progression - Derniere lecon: {course.lessonTitle}
                </p>
                <div className="progress-track">
                  <span style={{ width: `${course.progressPercent}%` }} />
                </div>
              </div>
            ))}
          </div>
          <Button href="/mes-cours" variant="outline">
            Voir tous les cours
          </Button>
        </Card>

        <Card>
          <h2>Temps fort de la communaute</h2>
          <div className="feed-list">
            {communityHighlights.length ? (
              communityHighlights.map((item) => (
                <div key={item.id}>
                  <strong>{item.title}</strong>
                  <p className="muted">
                    Par {item.authorLabel} - {item.replyCount} reponse(s)
                  </p>
                  <p className="muted">{item.topicNames.join(", ")}</p>
                </div>
              ))
            ) : (
              <p className="muted">Aucune discussion active a afficher.</p>
            )}
          </div>
          <Button href="/communaute" variant="ghost">
            Aller a la communaute
          </Button>
        </Card>
      </div>

      <Card variant="glass">
        <h2>Vos prochains evenements</h2>
        <div className="feed-list">
          {eventRegistrations.length ? (
            eventRegistrations.slice(0, 3).map((item) => (
              <div key={`${item.eventId}-${item.status}`}>
                <strong>{item.eventTitle}</strong>
                <p className="muted">
                  {new Date(item.startsAt).toLocaleString("fr-FR")} - statut: {item.status}
                </p>
              </div>
            ))
          ) : (
            <p className="muted">Aucun evenement suivi pour le moment.</p>
          )}
        </div>
        <Button href="/evenements-membre" variant="outline">
          Ouvrir les evenements
        </Button>
      </Card>

      <NotificationPanel items={dashboard?.notifications ?? []} />

      <Card variant="glass">
        <Badge variant="premium">Upsell</Badge>
        <h2>Passer au premium</h2>
        <p className="muted">
          Debloquez les parcours premium, les ateliers inclus et un niveau de service superieur.
        </p>
        <strong>{offers[1].name}</strong>
        <Button href="/offres-membre" variant="accent">
          Explorer l&apos;offre
        </Button>
      </Card>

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
    </>
  );
}
