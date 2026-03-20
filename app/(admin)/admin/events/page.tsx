import { revalidatePath } from "next/cache";

import { listAdminEvents, upsertAdminEvent } from "@/lib/events/event-admin-service";
import { requireSession } from "@/lib/auth/server-auth";
import { eventAdminSchema } from "@/lib/validation/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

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
  }

  return (
    <div className="content-stack">
      <Card variant="glass">
        <Badge variant="warning">Evenements</Badge>
        <h1>Evenements et ateliers</h1>
        <form action={saveEventAction} className="form-stack">
          <Input label="Titre" name="title" />
          <Input label="Slug" name="slug" />
          <Input label="Type d'evenement" name="eventType" />
          <Input label="Politique d'acces" name="accessPolicy" />
          <Input label="Debut ISO" name="startsAt" defaultValue="2026-04-01T18:00:00.000Z" />
          <Input label="Fin ISO" name="endsAt" defaultValue="2026-04-01T20:00:00.000Z" />
          <Input label="Capacite" name="capacity" type="text" defaultValue="100" />
          <Input label="Type de lieu" name="locationType" defaultValue="online" />
          <Input label="Lieu / lien" name="locationValue" defaultValue="Zoom" />
          <Input
            label="Statut"
            name="status"
            options={[
              { label: "Draft", value: "draft" },
              { label: "Published", value: "published" },
              { label: "Archived", value: "archived" }
            ]}
            type="select"
            defaultValue="draft"
          />
          <Button type="submit">Enregistrer l'evenement</Button>
        </form>
      </Card>

      {events.map((event) => (
        <Card key={event.id}>
          <strong>{event.title}</strong>
          <p className="muted">
            {event.eventType} · {event.status} · {event.startsAt.toISOString()}
          </p>
        </Card>
      ))}
    </div>
  );
}
