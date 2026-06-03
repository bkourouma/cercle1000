// Existing dependencies reused: Next.js App Router and shared UI form components.
import type { Metadata } from "next";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/shared/page-header";
import { SectionWrapper } from "@/components/ui/section-wrapper";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contacter l'équipe du Cercle des 1000 et de la chaîne En Vol IA."
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        badge="Contact"
        breadcrumb="Accueil / Contact"
        subtitle="Pour les partenariats, la presse, les questions de candidature ou le support membre."
        title="Parlons de formation IA pour l'Afrique."
      />
      <SectionWrapper>
        <div className="two-column">
          <Card variant="glass">
            <h2>Nous ecrire</h2>
            <p className="muted">contact@cercle1000.local</p>
            <p className="muted">
          Réponse sous 24 à 48 h ouvrées pour les demandes support, partenaires et candidatures.
            </p>
          </Card>
          <Card>
            <form className="form-stack">
              <Input label="Nom" name="name" placeholder="Votre nom" />
              <Input label="Email" name="email" placeholder="vous@exemple.com" type="email" />
              <Input label="Message" name="message" placeholder="Decrivez votre demande." type="textarea" />
              <Button type="submit" variant="accent">
                Envoyer ma demande
              </Button>
            </form>
          </Card>
        </div>
      </SectionWrapper>
    </>
  );
}
