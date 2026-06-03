import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getEventAccessLabel, getEventRegistrationLabel } from "@/lib/events/status";

export function EventCatalog(props: {
  items: Array<{
    accessPolicy: string;
    eligible: boolean;
    eventType: string;
    id: string;
    locationValue: string;
    registrationStatus: string | null;
    remainingSeats: number;
    slug: string;
    startsAt: string;
    summary: string;
    title: string;
  }>;
}) {
  return (
    <div className="events-grid">
      {props.items.length ? (
        props.items.map((event) => (
          <Card className="member-event-card" key={event.id} variant="glass">
            <div className="section-stack" style={{ gap: "0.75rem" }}>
              <div className="button-row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                <Badge variant="warning">{event.eventType}</Badge>
                <Badge variant={event.eligible ? "premium" : "default"}>
                  {getEventAccessLabel(event.accessPolicy)}
                </Badge>
              </div>
              <h2>{event.title}</h2>
              <p className="muted">{event.summary}</p>
              <p className="muted">
                {new Date(event.startsAt).toLocaleString("fr-FR")} - {event.locationValue}
              </p>
              <p className="muted">Places restantes : {event.remainingSeats}</p>
              {event.registrationStatus ? (
                <p className="muted">Votre statut : {getEventRegistrationLabel(event.registrationStatus as never)}</p>
              ) : null}
              <Button href={`/evenements-membre/${event.slug}`} variant="accent">
                Voir le détail
              </Button>
            </div>
          </Card>
        ))
      ) : (
        <Card>
          <p className="muted">Aucun événement à afficher pour le moment.</p>
        </Card>
      )}
    </div>
  );
}
