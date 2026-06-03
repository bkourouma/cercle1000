"use client";

import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, PlayCircle, Sparkles, Star, TrendingUp } from "lucide-react";

import { offers, siteStats } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } }
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  }
} as const;

const highlights = [
  "Apprendre des cas d'usage concrets",
  "Pratiquer avec des ateliers guidés",
  "Monétiser plus vite son expertise"
];

export function HeroSection() {
  return (
    <SectionWrapper bg="accent" id="hero">
      <motion.div animate="visible" className="hero-panel" initial="hidden" variants={containerVariants}>
        <div className="hero-grid hero-grid--premium">
          <motion.div className="hero-copy hero-copy--premium" variants={itemVariants}>
            <Badge className="hero-badge" dot variant="premium">
              Programme live - Cohorte 2025
            </Badge>
            <div className="section-stack" style={{ gap: "1rem" }}>
              <span className="eyebrow">Le Cercle des 1000</span>
              <h1 className="display-title">
                La plateforme premium pour <span className="display-accent">apprendre</span>,
                pratiquer et monétiser l&apos;IA.
              </h1>
              <p className="lead">
        Une expérience mobile-first pour transformer la curiosité en exécution, avec des
        parcours structurés, une communauté active et des événements qui accélèrent les
                résultats.
              </p>
            </div>

            <motion.ul className="hero-feature-list" variants={containerVariants}>
              {highlights.map((highlight) => (
                <motion.li key={highlight} variants={itemVariants}>
                  <CheckCircle2 size={18} />
                  <span>{highlight}</span>
                </motion.li>
              ))}
            </motion.ul>

            <motion.div className="hero-actions hero-actions--premium" variants={itemVariants}>
              <Button href="/inscription" size="xl" variant="primary">
                Rejoindre maintenant <ArrowRight size={17} />
              </Button>
              <Button href="/programme" size="lg" variant="ghost">
                Voir le programme <PlayCircle size={16} />
              </Button>
            </motion.div>

            <motion.div className="hero-statline" variants={itemVariants}>
              <span>1000+ membres</span>
              <span>50+ modules</span>
              <span>95% satisfaction</span>
            </motion.div>
          </motion.div>

          <motion.div className="hero-visual hero-visual--premium" variants={itemVariants}>
            <div className="hero-orb hero-orb--teal" />
            <div className="hero-orb hero-orb--gold" />
            <div className="hero-mesh" aria-hidden="true" />
            <div className="hero-metric-board hero-metric-board--premium">
              <Card className="hero-card hero-card--feature" variant="glass">
                <Badge variant="new">Nouveau</Badge>
                <strong>Masterclass live</strong>
                <span className="muted">Chaque semaine avec ateliers, débriefs et replay.</span>
              </Card>
              <Card className="hero-card hero-card--spotlight" variant="highlighted">
                <Badge variant="premium">Mobile Money</Badge>
                <strong>{offers[1].priceAmount.toLocaleString("fr-FR")} XOF</strong>
                <span className="muted">Souscription premium simplifiée, pensée pour l&apos;Afrique.</span>
              </Card>
              <Card className="hero-card hero-card--metric" variant="glass">
                <TrendingUp size={20} />
                <strong>Progression visible</strong>
            <span className="muted">Dynamique claire du premier module à l&apos;exécution avancée.</span>
              </Card>
              <Card className="hero-card hero-card--metric" variant="glass">
                <Sparkles size={20} />
                <strong>Parcours guidés</strong>
            <span className="muted">Découverte, productivité métier et monétisation premium.</span>
              </Card>
              <Card className="hero-card hero-card--metric" variant="glass">
                <Star size={20} />
          <strong>Communauté active</strong>
                <span className="muted">Retours pairs, défis concrets et entraide de haut niveau.</span>
              </Card>
              <Card className="hero-card hero-card--stats" variant="glass">
                {siteStats.map((item) => (
                  <div key={item.label}>
                    <strong>{item.value}</strong>
                    <span className="muted">{item.label}</span>
                  </div>
                ))}
              </Card>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </SectionWrapper>
  );
}
