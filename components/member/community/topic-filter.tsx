import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function TopicFilter(props: {
  activeTopic?: string;
  topics: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
}) {
  return (
    <Card>
      <div className="button-row" style={{ flexWrap: "wrap" }}>
        <Button href="/communaute" size="sm" variant={props.activeTopic ? "ghost" : "accent"}>
          Tout
        </Button>
        {props.topics.map((topic) => (
          <Button
            key={topic.id}
            href={`/communaute?topic=${encodeURIComponent(topic.slug)}`}
            size="sm"
            variant={props.activeTopic === topic.slug ? "accent" : "ghost"}
          >
            {topic.name}
          </Button>
        ))}
      </div>
    </Card>
  );
}
