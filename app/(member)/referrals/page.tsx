import { ReferralActivityList, ReferralSummary, RewardHistory } from "@/components/member/referrals";
import { requireSession } from "@/lib/auth/server-auth";
import { getMemberReferralDashboard } from "@/lib/referrals/dashboard-service";

export default async function MemberReferralsPage() {
  const session = await requireSession("member_free");
  const dashboard = await getMemberReferralDashboard(session.user!.id);

  return (
    <div className="content-stack">
      <ReferralSummary
        referralCode={dashboard.referralCode}
        shareLink={dashboard.shareLink}
        summary={dashboard.summary}
      />
      <div className="two-column">
        <ReferralActivityList items={dashboard.referrals} />
        <RewardHistory items={dashboard.rewards} />
      </div>
    </div>
  );
}
