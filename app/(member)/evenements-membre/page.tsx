import { EventCatalog } from "@/components/member/events";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { listEvents } from "@/lib/events/registration-service";

export default async function MemberEventsPage() {
  const session = await requireSession("member_free");
  const events = await listEvents(session.user!.id);

  return (
    <div className="content-stack">
      <Card variant="glass">
        <Badge variant="warning">Événements membre</Badge>
        <h1>Vos prochains rendez-vous</h1>
        <p className="muted">
          Explorez les ateliers, masterclass et replays disponibles selon votre niveau
          d&apos;accès, puis suivez votre statut d&apos;inscription sans quitter l&apos;espace membre.
        </p>
      </Card>

      <EventCatalog items={events} />
    </div>
  );
}
