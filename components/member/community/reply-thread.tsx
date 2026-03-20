import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ReplyThread(props: {
  action: (formData: FormData) => Promise<void>;
  activePost?: {
    authorLabel: string;
    body: string;
    id: string;
    latestReplies: Array<{
      authorLabel: string;
      body: string;
      id: string;
    }>;
    title: string;
  } | null;
}) {
  if (!props.activePost) {
    return null;
  }

  return (
    <Card>
      <h2>Repondre a: {props.activePost.title}</h2>
      <p className="muted">
        {props.activePost.authorLabel} - {props.activePost.body}
      </p>
      <div className="feed-list">
        {props.activePost.latestReplies.map((reply) => (
          <div key={reply.id} className="quote-card">
            <strong>{reply.authorLabel}</strong>
            <p className="muted">{reply.body}</p>
          </div>
        ))}
      </div>
      <form action={props.action} className="form-stack">
        <input name="postId" type="hidden" value={props.activePost.id} />
        <Input
          label="Votre reponse"
          name="body"
          placeholder="Reagissez, partagez une pratique ou mentionnez un membre avec @handle."
          type="textarea"
        />
        <Button type="submit" variant="outline">
          Repondre
        </Button>
      </form>
    </Card>
  );
}
