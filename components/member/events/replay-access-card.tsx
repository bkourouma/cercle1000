import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function ReplayAccessCard(props: {
  replayAvailable: boolean;
  replayUrl: string | null;
}) {
  return (
    <Card>
      <h2>Replay</h2>
      {props.replayAvailable && props.replayUrl ? (
        <>
          <p className="muted">Le replay est disponible pour votre compte.</p>
          <Button href={props.replayUrl} variant="outline">
            Ouvrir le replay
          </Button>
        </>
      ) : (
        <p className="muted">Le replay sera visible ici des qu&apos;il sera publie pour les membres eligibles.</p>
      )}
    </Card>
  );
}
