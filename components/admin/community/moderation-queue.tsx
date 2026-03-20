import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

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
      <h2>File de moderation</h2>
      <div className="feed-list">
        {props.items.length ? (
          props.items.map((item) => (
            <div key={`${item.targetType}-${item.targetId}`}>
              <strong>
                {item.targetType} - {item.authorLabel}
              </strong>
              <p className="muted">{item.visibilityStatus}</p>
              <p className="muted">{item.preview}</p>
              <form action={props.action} className="form-stack">
                <input name="targetId" type="hidden" value={item.targetId} />
                <input name="targetType" type="hidden" value={item.targetType} />
                <Input
                  label="Raison"
                  name="reason"
                  placeholder="Expliquez cette moderation pour garder une piste claire."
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
          <p className="muted">Aucune activite communautaire a moderer.</p>
        )}
      </div>
    </Card>
  );
}
