import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type OfferGridProps = {
  checkoutAction: (formData: FormData) => void | Promise<void>;
  items: Array<{
    billingInterval?: string | null;
    description: string;
    id: string;
    name: string;
    offerType: string;
    priceAmount: number;
    priceCurrency: string;
  }>;
};

export function OfferGrid({ checkoutAction, items }: OfferGridProps) {
  return (
    <div className="offer-grid">
      {items.map((offer) => (
        <Card key={offer.id} variant={offer.priceAmount > 0 ? "glass" : "default"}>
          <Badge variant={offer.priceAmount > 0 ? "premium" : "success"}>{offer.offerType}</Badge>
          <h2>{offer.name}</h2>
          <p className="muted">{offer.description}</p>
          <strong>
            {offer.priceAmount === 0
              ? "Gratuit"
              : `${offer.priceAmount.toLocaleString("fr-FR")} ${offer.priceCurrency}`}
          </strong>
          {offer.billingInterval ? <p className="muted">Frequence: {offer.billingInterval}</p> : null}
          <form action={checkoutAction} className="button-row">
            <input name="offerId" type="hidden" value={offer.id} />
            <input name="paymentMethodType" type="hidden" value="mobile_money" />
            <Button type="submit" variant="accent">
              Choisir cette offre
            </Button>
          </form>
        </Card>
      ))}
    </div>
  );
}
