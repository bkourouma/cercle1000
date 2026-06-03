import { revalidatePath } from "next/cache";

import { listAdminOffers, upsertAdminOffer } from "@/lib/billing/offer-admin-service";
import { requireSession } from "@/lib/auth/server-auth";
import { offerAdminSchema } from "@/lib/validation/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default async function AdminOffersPage() {
  await requireSession("admin");
  const offers = await listAdminOffers();

  async function saveOfferAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = offerAdminSchema.parse(Object.fromEntries(formData.entries()));
    await upsertAdminOffer(payload, session.user!.id);
    revalidatePath("/admin/offers");
    revalidatePath("/admin");
  }

  return (
    <div className="content-stack admin-offers-page">
      <Card className="admin-offer-form-card" variant="glass">
        <Badge variant="premium">Offres</Badge>
        <h1>Offres commerciales</h1>
        <form action={saveOfferAction} className="form-stack admin-offer-form">
          <Input label="Nom" name="name" />
          <Input label="Slug" name="slug" />
          <Input label="Type d'offre" name="offerType" />
          <Input label="Montant" name="priceAmount" type="text" />
          <Input label="Devise" name="priceCurrency" defaultValue="XOF" />
          <Input label="Fréquence" name="billingInterval" />
          <Input label="Pays cible" name="launchCountryScope" defaultValue="CI" />
          <Input
            label="Statut"
            name="status"
            options={[
              { label: "Brouillon", value: "draft" },
              { label: "Publié", value: "published" },
              { label: "Archivé", value: "archived" }
            ]}
            type="select"
            defaultValue="draft"
          />
          <Input label="Description" name="description" type="textarea" />
          <Button type="submit">Enregistrer l'offre</Button>
        </form>
      </Card>

      {offers.map((offer) => (
        <Card key={offer.id}>
          <strong>{offer.name}</strong>
          <p className="muted">
            {offer.offerType} · {offer.status} · {offer.priceAmount.toString()} {offer.priceCurrency}
          </p>
        </Card>
      ))}
    </div>
  );
}
