import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { listEvents } from "@/lib/events/registration-service";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const items = await listEvents();

  return (
    <>
      <PageHeader
        badge="Evenements"
        breadcrumb="Accueil / Evenements"
        subtitle="Live, replay, ateliers et masterclass dans une chronologie visuellement unifiée."
        title="Les prochains rendez-vous pour accélérer avec l'IA."
      />
      <SectionWrapper>
        <div className="events-grid">
          {items.map((event) => {
            const date = new Date(event.startsAt);
            const variant =
              event.eventType === "masterclass" ? "premium" : event.eventType === "atelier" ? "warning" : "new";

            return (
              <Card key={event.id} variant="glass">
                <div className="button-row" style={{ alignItems: "flex-start", justifyContent: "space-between" }}>
                  <div className="event-date">
                    <span>{date.toLocaleString("fr-FR", { month: "short" })}</span>
                    <strong>{date.toLocaleString("fr-FR", { day: "2-digit" })}</strong>
                  </div>
                  <Badge variant={variant}>{event.eventType}</Badge>
                </div>
                <h2>{event.title}</h2>
                <p className="muted">Lieu: En ligne · Cercle Live Studio</p>
                <p className="muted">Places restantes: {event.remainingSeats}</p>
                <Button href="/inscription" variant="accent">
                  S&apos;inscrire
                </Button>
              </Card>
            );
          })}
        </div>
      </SectionWrapper>
    </>
  );
}
