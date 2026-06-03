import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Card } from "@/components/ui/card";

const columns = [
  {
    links: [
      { href: "/", label: "Accueil" },
      { href: "/cercle", label: "Le Cercle" },
  { href: "/videos", label: "Vidéos" }
    ],
    title: "Explorer"
  },
  {
    links: [
      { href: "/masterclasses", label: "Masterclasses" },
      { href: "/blog", label: "Blog" },
      { href: "/#newsletter", label: "Newsletter" }
    ],
    title: "Contenus"
  },
  {
    links: [
      { href: "/connexion", label: "Connexion" },
      { href: "/contact", label: "Contact" },
      { href: "/faq", label: "FAQ" }
    ],
    title: "Support"
  }
];

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__topline" />
        <div className="footer__grid">
          <div className="footer__brand">
            <div className="brand">
              <span className="brand__mark" aria-hidden="true">
                C1000
              </span>
              <span className="brand__content">
                <strong className="brand__title">Le Cercle des 1000</strong>
        <span className="brand__tagline">Former, orienter et élever 1 000 Africains grâce à l'IA</span>
              </span>
            </div>
            <p>
            Un écosystème premium et accessible signé Envol IA : newsletter, contenus publics,
            candidature sélective au Cercle et masterclasses ponctuelles pour aller plus loin.
            </p>
            <div className="footer__meta">
              <span>Afrique et diaspora</span>
            <span>Cohortes, progression et accès privilégié</span>
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title} className="footer__column">
              <strong>{column.title}</strong>
              {column.links.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <Card className="footer__newsletter" variant="glass">
          <div className="footer__newsletter-copy">
            <span className="eyebrow">Newsletter Envol IA</span>
            <h3>Recevoir les analyses, les nouvelles ressources et les ouvertures de candidature</h3>
            <p className="muted">
              Une veille claire pour rester au niveau des bons signaux, sans ton agressif ni
              surcharge.
            </p>
          </div>
          <div className="footer__newsletter-form">
          <NewsletterForm compact submitLabel="Recevoir les prochaines éditions" />
          </div>
        </Card>

        <div className="footer__bottom">
          <span>(c) 2026 Le Cercle des 1000 - Envol IA</span>
          <Link href="/cercle">
            Comprendre le Cercle <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
