import { Card } from "@/components/ui/card";
import { CopyValueButton } from "@/components/admin/referrals/copy-value-button";

export function ReferralReportTable(props: {
  items: Array<{
    activeRuleName: string;
    id: string;
    qualifiedAt: string | null;
    referredLabel: string;
    referrerLabel: string;
    rewardSummaries: Array<{
      beneficiaryLabel: string;
      id: string;
      rewardStatus: string;
      rewardValue: string;
    }>;
    status: string;
  }>;
}) {
  const dateFormatter = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });

  return (
    <Card className="admin-referral-report-card">
      <span className="admin-card-kicker">Suivi</span>
      <h2>Rapport de parrainage</h2>
      <p className="muted">
        Vue consolidée des parrainages captés, qualifiés et récompensés par le programme.
      </p>
      <section className="table-card">
        <table>
          <thead>
            <tr>
              <th>Parrain</th>
              <th>Filleul</th>
              <th>Statut</th>
              <th>Qualification</th>
              <th>Règle</th>
              <th>Récompenses</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {props.items.length ? (
              props.items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="admin-referral-person-cell">
                      <strong>{item.referrerLabel}</strong>
                      <span className="admin-referral-id-line">
                        ID : <code>{item.id}</code>
                        <CopyValueButton value={item.id} />
                      </span>
                    </div>
                  </td>
                  <td>{item.referredLabel}</td>
                  <td>{item.status}</td>
                  <td>
                    {item.qualifiedAt ? dateFormatter.format(new Date(item.qualifiedAt)) : "En attente"}
                  </td>
                  <td>{item.activeRuleName}</td>
                  <td>
                    {item.rewardSummaries.length ? (
                      <div className="admin-referral-rewards">
                        {item.rewardSummaries.map((reward) => (
                          <span
                            className="admin-referral-reward"
                            key={`${item.id}-${reward.beneficiaryLabel}-${reward.rewardValue}`}
                          >
                            <strong>{reward.beneficiaryLabel}</strong>
                            <span>
                              {reward.rewardValue} - {reward.rewardStatus}
                            </span>
                            <span className="admin-referral-id-line">
                              ID : <code>{reward.id}</code>
                              <CopyValueButton value={reward.id} />
                              <a
                                className="admin-referral-adjust-link"
                                href={`/admin/referrals?adjustReferralId=${encodeURIComponent(
                                  item.id
                                )}&adjustRewardId=${encodeURIComponent(
                                  reward.id
                                )}&adjustTargetType=reward#ajustement-manuel`}
                              >
                                Ajuster
                              </a>
                            </span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      "Aucune"
                    )}
                  </td>
                  <td>
                    <a
                      className="admin-referral-adjust-link admin-referral-adjust-link--primary"
                      href={`/admin/referrals?adjustReferralId=${encodeURIComponent(
                        item.id
                      )}&adjustTargetType=referral#ajustement-manuel`}
                    >
                      Ajuster le dossier
                    </a>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7}>Aucun parrainage à afficher.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </Card>
  );
}
