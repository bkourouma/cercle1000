import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { buttonClasses } from "@/components/ui/button-styles";

export function ModerationQueue(props: {
  action: (formData: FormData) => Promise<void>;
  items: Array<{
    authorLabel: string;
    preview: string;
    targetId: string;
    targetType: "post" | "reply";
    visibilityStatus: string;
  }>;
}) {
  return (
    <Card>
      <h2>File de modération</h2>
      <div className="moderation-queue-grid">
        {props.items.length ? (
          props.items.map((item) => (
            <div key={`${item.targetType}-${item.targetId}`} className="moderation-queue-card">
              <strong>
                {item.targetType === "post" ? "Publication" : "Réponse"} | {item.authorLabel}
              </strong>
              <p className="muted">{item.visibilityStatus}</p>
              <p className="muted">{item.preview}</p>
              <form action={props.action} className="form-stack">
                <input name="targetId" type="hidden" value={item.targetId} />
                <input name="targetType" type="hidden" value={item.targetType} />
                <Input
                  label="Raison"
                  minLength={5}
                  name="reason"
                  placeholder="Expliquez cette modération pour garder une piste claire."
                  required
                  type="textarea"
                />
                <div className="button-row">
                  <button
                    className={buttonClasses({ size: "sm", variant: "outline" })}
                    name="actionType"
                    type="submit"
                    value="hide"
                  >
                    Masquer
                  </button>
                  <button
                    className={buttonClasses({ size: "sm", variant: "ghost" })}
                    name="actionType"
                    type="submit"
                    value="restore"
                  >
                    Restaurer
                  </button>
                </div>
              </form>
            </div>
          ))
        ) : (
          <p className="muted">Aucune activité communautaire à modérer.</p>
        )}
      </div>
    </Card>
  );
}
