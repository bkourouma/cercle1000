import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/shared/page-header";
import { SectionWrapper } from "@/components/ui/section-wrapper";

export default function ContactPage() {
  return (
    <>
      <PageHeader
        badge="Contact"
        breadcrumb="Accueil / Contact"
        subtitle="Une page de contact qui prolonge l'identité premium au lieu de sortir du système."
        title="Parlons partenariats, support et accompagnement."
      />
      <SectionWrapper>
        <div className="two-column">
          <Card variant="glass">
            <h2>Nous écrire</h2>
            <p className="muted">contact@cercle1000.local</p>
            <p className="muted">Réponse sous 24 à 48h ouvrées pour les demandes support et partenaires.</p>
          </Card>
          <Card>
            <form className="form-stack">
              <Input label="Nom" name="name" placeholder="Votre nom" />
              <Input label="Email" name="email" placeholder="vous@exemple.com" type="email" />
              <Input label="Message" name="message" placeholder="Décrivez votre demande." type="textarea" />
              <Button type="submit">Envoyer ma demande</Button>
            </form>
          </Card>
        </div>
      </SectionWrapper>
    </>
  );
}
