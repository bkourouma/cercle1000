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
    <Card variant="glass">
      <h2>Lancer une discussion</h2>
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
        <Button type="submit" variant="accent">
          Publier
        </Button>
      </form>
    </Card>
  );
}
