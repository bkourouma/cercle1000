"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type OfferItem = {
  description: string;
  id: string;
  name: string;
  offerType: string;
  priceAmount: number;
  priceCurrency: string;
};

const categories = [
  { id: "all", label: "Toutes" },
  { id: "free", label: "Découverte" },
  { id: "subscription", label: "Abonnements" }
];

export function OffersBrowser({ items }: { items: OfferItem[] }) {
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredItems = useMemo(() => {
    if (activeCategory === "all") {
      return items;
    }

    if (activeCategory === "free") {
      return items.filter((item) => item.priceAmount === 0);
    }

    return items.filter((item) => item.priceAmount > 0);
  }, [activeCategory, items]);

  return (
    <div className="section-stack">
      <div className="tab-list">
        {categories.map((category) => (
          <button
            key={category.id}
            className={activeCategory === category.id ? "tab-button is-active" : "tab-button"}
            onClick={() => setActiveCategory(category.id)}
            type="button"
          >
            {category.label}
          </button>
        ))}
      </div>

      <div className="offer-grid">
        {filteredItems.map((offer) => (
          <Card key={offer.id} variant={offer.priceAmount > 0 ? "glass" : "default"}>
            <div
              style={{
                minHeight: "12rem",
                borderRadius: "16px",
                background:
                  "linear-gradient(135deg, rgba(26,107,90,0.42), rgba(200,135,58,0.18))"
              }}
            />
            <Badge variant={offer.priceAmount > 0 ? "premium" : "success"}>{offer.offerType}</Badge>
            <h3>{offer.name}</h3>
            <p className="muted">{offer.description}</p>
            <div className="button-row" style={{ alignItems: "baseline" }}>
              {offer.priceAmount > 0 ? (
                <>
                  <span style={{ textDecoration: "line-through", color: "var(--color-text-muted)" }}>
                    {(offer.priceAmount + 5000).toLocaleString("fr-FR")} {offer.priceCurrency}
                  </span>
                  <strong>{offer.priceAmount.toLocaleString("fr-FR")} {offer.priceCurrency}</strong>
                </>
              ) : (
                <strong>Gratuit</strong>
              )}
            </div>
            <Button href="/offres-membre" variant="accent">
              Voir l&apos;offre
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
