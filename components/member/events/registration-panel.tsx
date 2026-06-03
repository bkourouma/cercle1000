import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getEventRegistrationLabel } from "@/lib/events/status";

export function RegistrationPanel(props: {
  action: () => Promise<void>;
  canRegister: boolean;
  eligible: boolean;
  registrationStatus: string | null;
  remainingSeats: number;
}) {
  return (
    <Card className="member-event-detail__section" variant="glass">
      <h2>Inscription</h2>
      <p className="muted">Places restantes : {props.remainingSeats}</p>
      {props.registrationStatus ? (
        <p className="muted">
          Votre statut : {getEventRegistrationLabel(props.registrationStatus as never)}
        </p>
      ) : null}
      {!props.eligible ? (
        <p className="muted">Cet événement demande un accès premium actif.</p>
      ) : null}
      {!props.registrationStatus && props.canRegister ? (
        <form action={props.action}>
          <Button type="submit" variant="accent">
            {props.remainingSeats > 0 ? "Demander une place" : "Rejoindre la liste d'attente"}
          </Button>
        </form>
      ) : null}
      {!props.registrationStatus && !props.canRegister && props.eligible ? (
        <p className="muted">Les inscriptions ne sont plus ouvertes ou il n&apos;y a plus de place immédiate.</p>
      ) : null}
    </Card>
  );
}
