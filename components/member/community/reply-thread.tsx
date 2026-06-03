import { Badge } from "@/components/ui/badge";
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
    <div id={`reply-${props.activePost.id}`}>
      <Card className="community-thread">
      <div className="community-thread__header">
        <Badge dot variant="level">
          Discussion ouverte
        </Badge>
        <h2>{props.activePost.title}</h2>
        <p className="muted">
          <strong>{props.activePost.authorLabel}</strong> - {props.activePost.body}
        </p>
      </div>

      {props.activePost.latestReplies.length ? (
        <div className="feed-list community-thread__replies">
          {props.activePost.latestReplies.map((reply) => (
            <div key={reply.id} className="quote-card">
              <strong>{reply.authorLabel}</strong>
              <p className="muted">{reply.body}</p>
            </div>
          ))}
        </div>
      ) : null}

      <form action={props.action} className="form-stack community-reply-form">
        <input name="postId" type="hidden" value={props.activePost.id} />
        <Input
          label="Votre reponse"
          name="body"
          placeholder="Partagez une pratique, une astuce ou mentionnez un membre avec @handle."
          rows={5}
          type="textarea"
        />
        <Button type="submit" variant="outline">
          Repondre
        </Button>
      </form>
      </Card>
    </div>
  );
}
