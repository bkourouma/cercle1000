import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getEventAccessLabel, getEventRegistrationLabel } from "@/lib/events/status";

export function EventDetail(props: {
  item: {
    accessPolicy: string;
    agendaItems: Array<{
      description: string | null;
      endsAt: string | null;
      id: string;
      startsAt: string | null;
      title: string;
    }>;
    description: string;
    eventType: string;
    locationValue: string;
    registrationStatus: string | null;
    speakers: Array<{
      bioSummary: string | null;
      displayName: string;
      id: string;
      roleLabel: string;
    }>;
    startsAt: string;
    summary: string;
    title: string;
  };
}) {
  return (
    <div className="content-stack member-event-detail">
      <Card className="member-event-detail__hero" variant="highlighted">
        <div className="button-row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <div className="section-stack" style={{ gap: "0.5rem" }}>
            <Badge variant="warning">{props.item.eventType}</Badge>
            <h1>{props.item.title}</h1>
            <p className="muted">{props.item.summary}</p>
            <p className="muted">
              {new Date(props.item.startsAt).toLocaleString("fr-FR")} - {props.item.locationValue}
            </p>
          </div>
          <Badge variant="premium">{getEventAccessLabel(props.item.accessPolicy)}</Badge>
        </div>
        {props.item.registrationStatus ? (
          <p className="muted">
            Votre statut actuel : {getEventRegistrationLabel(props.item.registrationStatus as never)}
          </p>
        ) : null}
      </Card>

      <Card className="member-event-detail__section">
        <h2>Description</h2>
        <p className="muted">{props.item.description}</p>
      </Card>

      <div className="two-column">
        <Card className="member-event-detail__section">
          <h2>Agenda</h2>
          <div className="feed-list">
            {props.item.agendaItems.length ? (
              props.item.agendaItems.map((agendaItem) => (
                <div key={agendaItem.id}>
                  <strong>{agendaItem.title}</strong>
                  <p className="muted">
                    {agendaItem.startsAt ? new Date(agendaItem.startsAt).toLocaleString("fr-FR") : "Horaire à confirmer"}
                    {agendaItem.endsAt ? ` - ${new Date(agendaItem.endsAt).toLocaleString("fr-FR")}` : ""}
                  </p>
                  {agendaItem.description ? <p className="muted">{agendaItem.description}</p> : null}
                </div>
              ))
            ) : (
              <p className="muted">Agenda détaillé à venir.</p>
            )}
          </div>
        </Card>

        <Card className="member-event-detail__section">
          <h2>Intervenantes</h2>
          <div className="feed-list">
            {props.item.speakers.length ? (
              props.item.speakers.map((speaker) => (
                <div key={speaker.id}>
                  <strong>{speaker.displayName}</strong>
                  <p className="muted">{speaker.roleLabel}</p>
                  {speaker.bioSummary ? <p className="muted">{speaker.bioSummary}</p> : null}
                </div>
              ))
            ) : (
              <p className="muted">Intervenantes annoncées prochainement.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
