import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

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
      <form action={props.action} className="form-stack">
        <Input label="Titre" name="title" defaultValue={props.defaultValues?.title} />
        <Input label="Slug" name="slug" defaultValue={props.defaultValues?.slug} />
        <Input label="Resume" name="summary" type="textarea" defaultValue={props.defaultValues?.summary} />
        <Input label="Description" name="description" type="textarea" defaultValue={props.defaultValues?.description} />
        <Input label="Type d'evenement" name="eventType" defaultValue={props.defaultValues?.eventType ?? "masterclass"} />
        <Input label="Politique d'acces" name="accessPolicy" defaultValue={props.defaultValues?.accessPolicy ?? "member"} />
        <Input label="Debut ISO" name="startsAt" defaultValue={props.defaultValues?.startsAt ?? "2026-05-01T18:00:00.000Z"} />
        <Input label="Fin ISO" name="endsAt" defaultValue={props.defaultValues?.endsAt ?? "2026-05-01T20:00:00.000Z"} />
        <Input
          label="Ouverture inscriptions ISO"
          name="registrationOpensAt"
          defaultValue={props.defaultValues?.registrationOpensAt ?? "2026-04-20T08:00:00.000Z"}
        />
        <Input
          label="Fermeture inscriptions ISO"
          name="registrationClosesAt"
          defaultValue={props.defaultValues?.registrationClosesAt ?? "2026-05-01T16:00:00.000Z"}
        />
        <Input label="Capacite" name="capacity" type="text" defaultValue={String(props.defaultValues?.capacity ?? 50)} />
        <Input label="Type de lieu" name="locationType" defaultValue={props.defaultValues?.locationType ?? "online"} />
        <Input label="Lieu / lien" name="locationValue" defaultValue={props.defaultValues?.locationValue ?? "Zoom"} />
        <Input
          label="Replay URL"
          name="replayUrl"
          defaultValue={props.defaultValues?.replayUrl ?? ""}
          hint="Laisser vide si aucun replay n'est encore publie."
        />
        <Input
          label="Agenda (une ligne = titre | description)"
          name="agendaEntries"
          type="textarea"
          defaultValue={props.defaultValues?.agendaEntries ?? ""}
        />
        <Input
          label="Intervenantes (une ligne = nom | role | bio)"
          name="speakerEntries"
          type="textarea"
          defaultValue={props.defaultValues?.speakerEntries ?? ""}
        />
        <Input
          label="Statut"
          name="status"
          type="select"
          defaultValue={props.defaultValues?.status ?? "draft"}
          options={[
            { label: "Draft", value: "draft" },
            { label: "Published", value: "published" },
            { label: "Archived", value: "archived" }
          ]}
        />
        <Button type="submit">Enregistrer l&apos;evenement</Button>
      </form>
    </Card>
  );
}
