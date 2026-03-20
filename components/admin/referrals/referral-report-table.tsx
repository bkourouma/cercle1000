import { Card } from "@/components/ui/card";

export function ReferralReportTable(props: {
  items: Array<{
    activeRuleName: string;
    id: string;
    qualifiedAt: string | null;
    referredLabel: string;
    referrerLabel: string;
    rewardStatuses: string[];
    status: string;
  }>;
}) {
  return (
    <Card>
      <h2>Rapport de parrainage</h2>
      <section className="table-card">
        <table>
          <thead>
            <tr>
              <th>Parrain</th>
              <th>Filleul</th>
              <th>Statut</th>
              <th>Regle</th>
              <th>Recompenses</th>
            </tr>
          </thead>
          <tbody>
            {props.items.length ? (
              props.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.referrerLabel}</td>
                  <td>{item.referredLabel}</td>
                  <td>{item.status}</td>
                  <td>{item.activeRuleName}</td>
                  <td>{item.rewardStatuses.join(", ") || "Aucune"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5}>Aucun parrainage a afficher.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </Card>
  );
}
