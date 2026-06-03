import { Card } from "@/components/ui/card";
import { getEventRegistrationLabel } from "@/lib/events/status";

export function EventStatusTimeline(props: {
  registrationStatus: string | null;
  replayPublishedAt: string | null;
  waitlistPosition: number | null;
}) {
  return (
    <Card className="member-event-detail__section">
      <h2>Suivi de participation</h2>
      <div className="feed-list">
        <p className="muted">
          Statut actuel :{" "}
          {props.registrationStatus
            ? getEventRegistrationLabel(props.registrationStatus as never)
            : "Non inscrit"}
        </p>
        {props.waitlistPosition ? (
          <p className="muted">Position actuelle sur la liste d&apos;attente : {props.waitlistPosition}</p>
        ) : null}
        {props.replayPublishedAt ? (
          <p className="muted">
            Replay publié le {new Date(props.replayPublishedAt).toLocaleString("fr-FR")}
          </p>
        ) : (
          <p className="muted">Le replay n&apos;est pas encore disponible.</p>
        )}
      </div>
    </Card>
  );
}
