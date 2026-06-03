import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function PostComposer(props: {
  action: (formData: FormData) => Promise<void>;
  topics: Array<{
    name: string;
    slug: string;
  }>;
}) {
  return (
    <Card className="community-composer" variant="glass">
      <div className="feed-item__header">
        <Avatar fallback="AK" size="md" status="online" />
        <div className="feed-item__meta">
          <strong>Lancer une discussion utile</strong>
          <span className="muted">Partagez un retour terrain, un prompt ou une question concrète.</span>
        </div>
      </div>
      <form action={props.action} className="form-stack">
        <Input label="Titre" name="title" />
        <Input label="Votre message" name="body" type="textarea" />
        <Input
          label="Sujet principal"
          name="topicSlugs"
          type="select"
          defaultValue={props.topics[0]?.slug}
          options={props.topics.map((topic) => ({
            label: topic.name,
            value: topic.slug
          }))}
        />
        <Button type="submit" variant="primary">
          Publier la discussion
        </Button>
      </form>
    </Card>
  );
}
