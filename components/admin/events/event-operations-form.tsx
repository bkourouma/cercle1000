import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EventTitleSlugFields } from "./event-title-slug-fields";

function formatDateTimeLocal(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

export function EventOperationsForm(props: {
  action: (formData: FormData) => Promise<void>;
  defaultValues?: {
    accessPolicy?: string;
    agendaEntries?: string;
    capacity?: number;
    description?: string;
    endsAt?: string | null;
    eventType?: string;
    locationType?: string;
    locationValue?: string;
    registrationClosesAt?: string | null;
    registrationOpensAt?: string | null;
    replayUrl?: string | null;
    slug?: string;
    speakerEntries?: string;
    startsAt?: string;
    status?: string;
    summary?: string;
    title?: string;
  };
  title?: string;
}) {
  return (
    <Card variant="glass">
      <h2>{props.title ?? "Configurer un evenement"}</h2>
      <form action={props.action} className="form-stack admin-event-form">
        <EventTitleSlugFields
          slug={props.defaultValues?.slug}
          title={props.defaultValues?.title}
        />
        <Input
          defaultValue={props.defaultValues?.summary}
          label="Resume"
          name="summary"
          required
          type="textarea"
        />
        <Input
          defaultValue={props.defaultValues?.description}
          label="Description"
          name="description"
          required
          type="textarea"
        />
        <Input
          defaultValue={props.defaultValues?.eventType}
          label="Type d'evenement"
          name="eventType"
          required
        />
        <Input
          defaultValue={props.defaultValues?.accessPolicy}
          label="Politique d'acces"
          name="accessPolicy"
          required
        />
        <Input
          defaultValue={formatDateTimeLocal(props.defaultValues?.startsAt)}
          label="Date et heure de debut"
          name="startsAt"
          required
          type="datetime-local"
        />
        <Input
          defaultValue={formatDateTimeLocal(props.defaultValues?.endsAt)}
          label="Date et heure de fin"
          name="endsAt"
          type="datetime-local"
        />
        <Input
          defaultValue={formatDateTimeLocal(props.defaultValues?.registrationOpensAt)}
          label="Ouverture des inscriptions"
          name="registrationOpensAt"
          type="datetime-local"
        />
        <Input
          defaultValue={formatDateTimeLocal(props.defaultValues?.registrationClosesAt)}
          label="Fermeture des inscriptions"
          name="registrationClosesAt"
          type="datetime-local"
        />
        <Input
          defaultValue={
            props.defaultValues?.capacity === undefined
              ? undefined
              : String(props.defaultValues.capacity)
          }
          label="Capacite"
          min={1}
          name="capacity"
          required
          type="number"
        />
        <Input
          defaultValue={props.defaultValues?.locationType}
          label="Type de lieu"
          name="locationType"
          required
        />
        <Input
          defaultValue={props.defaultValues?.locationValue}
          label="Lieu / lien"
          name="locationValue"
          required
        />
        <Input
          defaultValue={props.defaultValues?.replayUrl ?? undefined}
          hint="Laisser vide si aucun replay n'est encore publie."
          label="Replay URL"
          name="replayUrl"
          type="url"
        />
        <Input
          defaultValue={props.defaultValues?.agendaEntries}
          label="Agenda (une ligne = titre | description)"
          name="agendaEntries"
          type="textarea"
        />
        <Input
          defaultValue={props.defaultValues?.speakerEntries}
          label="Intervenantes (une ligne = nom | role | bio)"
          name="speakerEntries"
          type="textarea"
        />
        <Input
          defaultValue={props.defaultValues?.status ?? ""}
          label="Statut"
          name="status"
          options={[
            { label: "Choisir un statut", value: "" },
            { label: "Brouillon", value: "draft" },
            { label: "Publie", value: "published" },
            { label: "Archive", value: "archived" }
          ]}
          required
          type="select"
        />
        <Button type="submit">Enregistrer l&apos;evenement</Button>
      </form>
    </Card>
  );
}
