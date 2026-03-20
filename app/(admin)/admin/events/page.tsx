import { revalidatePath } from "next/cache";

import { EventOperationsForm } from "@/components/admin/events";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { listAdminEvents, upsertAdminEvent } from "@/lib/events/event-admin-service";
import { eventAdminSchema } from "@/lib/validation/events";

export default async function AdminEventsPage() {
  await requireSession("admin");
  const events = await listAdminEvents();

  async function saveEventAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = eventAdminSchema.parse(Object.fromEntries(formData.entries()));
    await upsertAdminEvent(payload, session.user!.id);
    revalidatePath("/admin/events");
    revalidatePath("/admin");
    revalidatePath("/admin/analytics");
    revalidatePath("/evenements-membre");
  }

  return (
    <div className="content-stack">
      <Card variant="highlighted">
        <Badge variant="warning">Evenements</Badge>
        <h1>Evenements et operations roster</h1>
        <p className="muted">
          Creez vos prochains rendez-vous, puis ouvrez chaque fiche pour gerer le roster,
          l&apos;attendance et la disponibilite du replay.
        </p>
      </Card>

      <EventOperationsForm action={saveEventAction} title="Creer ou mettre a jour un evenement" />

      <div className="feed-list">
        {events.map((event) => (
          <Card key={event.id}>
            <strong>{event.title}</strong>
            <p className="muted">
              {event.status} - {event.startsAt.toLocaleString("fr-FR")} - confirmes:{" "}
              {event.confirmedRegistrations} - attente: {event.waitlistedRegistrations}
            </p>
            <Button href={`/admin/events/${event.slug}`} variant="outline">
              Ouvrir l&apos;operationnel
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
