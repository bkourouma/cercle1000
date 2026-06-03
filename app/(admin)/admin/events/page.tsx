import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { DeleteEventForm, EventOperationsForm } from "@/components/admin/events";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { deleteAdminEvent, listAdminEvents, upsertAdminEvent } from "@/lib/events/event-admin-service";
import { eventAdminSchema } from "@/lib/validation/events";

function getEventStatusLabel(status: string) {
  switch (status) {
    case "published":
      return "Publié";
    case "archived":
      return "Archivé";
    default:
      return "Brouillon";
  }
}

type AdminEventsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminEventsPage({ searchParams }: AdminEventsPageProps) {
  await requireSession("admin");
  const params = (await searchParams) ?? {};
  const formResetToken = typeof params.saved === "string" ? params.saved : "initial";
  const events = await listAdminEvents();

  async function saveEventAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = eventAdminSchema.parse(Object.fromEntries(formData.entries()));
    await upsertAdminEvent(payload, session.user!.id);
    revalidatePath("/admin/events");
    revalidatePath("/admin");
    revalidatePath("/evenements-membre");
    redirect(`/admin/events?saved=${Date.now()}`);
  }

  async function deleteEventAction(formData: FormData) {
    "use server";

    await requireSession("admin");
    const eventId = String(formData.get("eventId") ?? "");
    await deleteAdminEvent(eventId);
    revalidatePath("/admin/events");
    revalidatePath("/admin");
    revalidatePath("/evenements-membre");
    revalidatePath("/dashboard");
    revalidatePath("/notifications");
  }

  return (
    <div className="content-stack admin-events-page">
      <Card variant="highlighted">
        <Badge variant="warning">Événements</Badge>
        <h1>Événements et opérations roster</h1>
        <p className="muted">
          Créez vos prochains rendez-vous, puis ouvrez chaque fiche pour gérer le roster,
          l&apos;attendance et la disponibilité du replay.
        </p>
      </Card>

      <EventOperationsForm
        action={saveEventAction}
        key={`event-form-${formResetToken}`}
        title="Creer ou mettre a jour un evenement"
      />

      <div className="admin-events-grid">
        {events.length ? (
          events.map((event) => (
            <Card className="admin-event-card" key={event.id} variant="glass">
              <div className="admin-event-card__top">
                <Badge
                  variant={
                    event.status === "published"
                      ? "success"
                      : event.status === "archived"
                        ? "default"
                        : "warning"
                  }
                >
                  {getEventStatusLabel(event.status)}
                </Badge>
                <span className="muted">{event.startsAt.toLocaleDateString("fr-FR")}</span>
              </div>
              <div className="admin-event-card__content">
                <h2>{event.title}</h2>
                <p className="muted">
                  {event.startsAt.toLocaleString("fr-FR", {
                    dateStyle: "medium",
                    timeStyle: "short"
                  })}
                </p>
              </div>
              <div className="admin-event-card__stats">
                <div>
                  <span>Confirmés</span>
                  <strong>{event.confirmedRegistrations}</strong>
                </div>
                <div>
                  <span>Liste d&apos;attente</span>
                  <strong>{event.waitlistedRegistrations}</strong>
                </div>
              </div>
              <div className="admin-event-card__actions">
                <Button href={`/admin/events/${event.slug}`} variant="outline">
                  Ouvrir l&apos;opérationnel
                </Button>
                <DeleteEventForm
                  action={deleteEventAction}
                  eventId={event.id}
                  eventTitle={event.title}
                />
              </div>
            </Card>
          ))
        ) : (
          <Card>
            <p className="muted">Aucun événement à afficher pour le moment.</p>
          </Card>
        )}
      </div>
    </div>
  );
}
