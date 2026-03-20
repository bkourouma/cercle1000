import { revalidatePath } from "next/cache";

import { EventOperationsForm, RosterTable } from "@/components/admin/events";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { getAdminEventBySlug, upsertAdminEvent } from "@/lib/events/event-admin-service";
import { updateRegistrationStatus } from "@/lib/events/roster-service";
import { eventAdminSchema, rosterUpdateSchema } from "@/lib/validation/events";

type AdminEventDetailPageProps = {
  params: Promise<{
    eventSlug: string;
  }>;
};

export default async function AdminEventDetailPage(props: AdminEventDetailPageProps) {
  await requireSession("admin");
  const { eventSlug } = await props.params;
  const event = await getAdminEventBySlug(eventSlug);

  async function updateEventAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = eventAdminSchema.parse(Object.fromEntries(formData.entries()));
    await upsertAdminEvent(payload, session.user!.id);
    revalidatePath(`/admin/events/${eventSlug}`);
    revalidatePath("/admin/events");
    revalidatePath("/admin/analytics");
    revalidatePath("/evenements-membre");
  }

  async function updateRosterAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = rosterUpdateSchema.parse(Object.fromEntries(formData.entries()));
    const registrationId = String(formData.get("registrationId") ?? "");
    await updateRegistrationStatus({
      actorUserId: session.user!.id,
      eventId: event.id,
      reason: payload.reason,
      registrationId,
      status: payload.status
    });
    revalidatePath(`/admin/events/${eventSlug}`);
    revalidatePath("/admin/events");
    revalidatePath("/admin/analytics");
    revalidatePath("/evenements-membre");
    revalidatePath("/notifications");
  }

  const agendaEntries = event.agendaItems
    .map((item) => `${item.title}${item.description ? ` | ${item.description}` : ""}`)
    .join("\n");
  const speakerEntries = event.speakers
    .map((speaker) => `${speaker.displayName} | ${speaker.roleLabel}${speaker.bioSummary ? ` | ${speaker.bioSummary}` : ""}`)
    .join("\n");

  return (
    <div className="content-stack">
      <Card variant="highlighted">
        <Badge variant="premium">Operations evenement</Badge>
        <h1>{event.title}</h1>
        <p className="muted">
          Gelez la capacite, gerez la liste d&apos;attente, marquez la presence et publiez le replay
          sans sortir du back-office.
        </p>
      </Card>

      <EventOperationsForm
        action={updateEventAction}
        defaultValues={{
          accessPolicy: event.accessPolicy,
          agendaEntries,
          capacity: event.capacity,
          description: event.description,
          endsAt: event.endsAt?.toISOString() ?? "",
          eventType: event.eventType,
          locationType: event.locationType,
          locationValue: event.locationValue,
          registrationClosesAt: event.registrationClosesAt?.toISOString() ?? "",
          registrationOpensAt: event.registrationOpensAt?.toISOString() ?? "",
          replayUrl: event.replayUrl ?? "",
          slug: event.slug,
          speakerEntries,
          startsAt: event.startsAt.toISOString(),
          status: event.status,
          summary: event.summary,
          title: event.title
        }}
        title="Mettre a jour l'evenement"
      />

      <RosterTable
        action={updateRosterAction}
        items={event.registrations.map((registration) => ({
          createdAt: registration.createdAt.toISOString(),
          id: registration.id,
          name:
            `${registration.user.profile?.firstName ?? ""} ${registration.user.profile?.lastName ?? ""}`.trim() ||
            registration.user.email,
          status: registration.status,
          waitlistPosition: registration.waitlistPosition
        }))}
      />
    </div>
  );
}
