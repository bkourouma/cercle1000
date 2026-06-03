import { redirect } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getEnv } from "@/lib/env";
import { requireSession } from "@/lib/auth/server-auth";
import { processProviderWebhook } from "@/lib/billing/webhook-handler";
import { listTransactions } from "@/lib/billing/transaction-service";

type BillingHistoryPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BillingHistoryPage({ searchParams }: BillingHistoryPageProps) {
  const session = await requireSession("member_free");
  const items = await listTransactions(session.user!.id);
  const params = (await searchParams) ?? {};
  const pendingReference =
    typeof params.providerReference === "string" ? params.providerReference : undefined;

  async function confirmPaymentAction(formData: FormData) {
    "use server";

    await requireSession("member_free");
    const providerReference = String(formData.get("providerReference") ?? "");
    await processProviderWebhook({
      providerReference,
      signature: getEnv().PAYMENT_PROVIDER_WEBHOOK_SECRET,
      status: "confirmed"
    });
    redirect("/billing/history?confirmed=1");
  }

  async function failPaymentAction(formData: FormData) {
    "use server";

    await requireSession("member_free");
    const providerReference = String(formData.get("providerReference") ?? "");
    await processProviderWebhook({
      providerReference,
      signature: getEnv().PAYMENT_PROVIDER_WEBHOOK_SECRET,
      status: "failed"
    });
    redirect("/billing/history?failed=1");
  }

  return (
    <>
      <Card variant="glass">
        <Badge variant="premium">Historique</Badge>
        <h1>Transactions et confirmations</h1>
        <p className="muted">
          Utilisez le flux sandbox ci-dessous pour confirmer ou échouer une transaction en attente.
        </p>
      </Card>

      {pendingReference ? (
        <Card>
          <h2>Confirmation sandbox</h2>
          <p className="muted">Référence : {pendingReference}</p>
          <div className="button-row">
            <form action={confirmPaymentAction}>
              <input name="providerReference" type="hidden" value={pendingReference} />
              <Button type="submit" variant="accent">
                Confirmer le paiement
              </Button>
            </form>
            <form action={failPaymentAction}>
              <input name="providerReference" type="hidden" value={pendingReference} />
              <Button type="submit" variant="outline">
                Marquer en échec
              </Button>
            </form>
          </div>
        </Card>
      ) : null}

      <section className="table-card">
        <table>
          <thead>
            <tr>
              <th>Transaction</th>
              <th>Offre</th>
              <th>Statut</th>
              <th>Montant</th>
              <th>Reçu</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.providerReference}</td>
                <td>{item.offerName}</td>
                <td>{item.status}</td>
                <td>
                  {item.amount} {item.currency}
                </td>
                <td>{item.receiptUrl ? "Disponible" : "En attente"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
