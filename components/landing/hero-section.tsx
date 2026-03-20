import { ArrowRight, Sparkles, Star } from "lucide-react";

import { offers, siteStats } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";

export function HeroSection() {
  return (
    <SectionWrapper bg="accent" id="hero">
      <div className="hero-panel">
        <div className="hero-grid">
          <div className="hero-copy" style={{ padding: "2.5rem" }}>
            <Badge variant="premium">Cercle Premium</Badge>
            <div className="section-stack" style={{ gap: "1rem" }}>
              <span className="eyebrow">Le Cercle des 1000</span>
              <h1 className="display-title">La plateforme premium pour apprendre, pratiquer et monetiser l&apos;IA.</h1>
              <p className="lead">
                Un parcours clair, des offres structurées, des événements exclusifs et un espace membre pensé pour garder l&apos;élan.
              </p>
            </div>

            <div className="hero-actions">
              <Button href="/inscription" size="lg">
                Rejoindre maintenant
              </Button>
              <Button href="/programme" size="lg" variant="outline">
                Voir le programme <ArrowRight size={16} />
              </Button>
            </div>

            <div className="stats-grid">
              {siteStats.map((item) => (
                <Card key={item.label} variant="glass">
                  <strong className="metric-value">{item.value}</strong>
                  <span className="muted">{item.label}</span>
                </Card>
              ))}
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-orb hero-orb--teal" />
            <div className="hero-orb hero-orb--gold" />
            <div className="hero-metric-board">
              <Card variant="glass">
                <Badge variant="new">Nouveau</Badge>
                <strong>Masterclass live</strong>
                <span className="muted">Chaque semaine avec ateliers et replay.</span>
              </Card>
              <Card variant="highlighted">
                <Badge variant="premium">Mobile Money</Badge>
                <strong>{offers[1].priceAmount.toLocaleString("fr-FR")} XOF</strong>
                <span className="muted">Paiement simplifié pour la souscription premium.</span>
              </Card>
              <Card variant="glass">
                <Sparkles size={20} />
                <strong>Parcours guidés</strong>
                <span className="muted">Découverte, usage métier, exécution avancée.</span>
              </Card>
              <Card variant="glass">
                <Star size={20} />
                <strong>Communauté active</strong>
                <span className="muted">Retours pairs, défis concrets et entraide.</span>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
