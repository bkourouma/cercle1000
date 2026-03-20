import { Accordion } from "@/components/ui/accordion";
import { PageHeader } from "@/components/shared/page-header";
import { SectionWrapper } from "@/components/ui/section-wrapper";

export default function FaqPage() {
  return (
    <>
      <PageHeader
        badge="FAQ"
        breadcrumb="Accueil / FAQ"
        subtitle="Les réponses essentielles sont présentées dans le même langage visuel que le reste de la plateforme."
        title="Les questions les plus fréquentes."
      />
      <SectionWrapper>
        <Accordion
          items={[
            {
              value: "beginner",
              title: "Le programme est-il accessible aux debutants ?",
              content: "Oui. Le premier niveau est pensé pour les profils qui découvrent l'IA et veulent des usages concrets."
            },
            {
              value: "mobile-money",
              title: "Puis-je payer avec Mobile Money ?",
              content: "Oui. La plateforme met en avant Mobile Money et la carte pour une expérience locale fluide."
            },
            {
              value: "replays",
              title: "Les événements sont-ils disponibles en replay ?",
              content: "Oui, selon l'offre choisie, vous retrouvez les sessions en replay dans votre espace membre."
            }
          ]}
        />
      </SectionWrapper>
    </>
  );
}
