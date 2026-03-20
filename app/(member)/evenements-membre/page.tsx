import { listEvents } from "@/lib/events/registration-service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function MemberEventsPage() {
  const events = await listEvents();

  return (
    <>
      <Card variant="glass">
        <Badge variant="warning">Evenements membre</Badge>
        <h1>Vos prochains rendez-vous</h1>
        <p className="muted">Ateliers, masterclass et replays restent visibles dans le même shell membre.</p>
      </Card>
      <div className="events-grid">
        {events.map((event) => (
          <Card key={event.id} variant="glass">
            <Badge variant="premium">{event.eventType}</Badge>
            <h2>{event.title}</h2>
            <p className="muted">Places restantes: {event.remainingSeats}</p>
            <Button href="/evenements" variant="accent">
              Voir le detail
            </Button>
          </Card>
        ))}
      </div>
    </>
  );
}
