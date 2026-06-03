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
    <Card className="topic-filter-card">
      <div className="topic-filter__scroller">
        <Button href="/communaute" size="sm" variant={props.activeTopic ? "ghost" : "primary"}>
          Tout
        </Button>
        {props.topics.map((topic) => (
          <Button
            key={topic.id}
            href={`/communaute?topic=${encodeURIComponent(topic.slug)}`}
            size="sm"
            variant={props.activeTopic === topic.slug ? "primary" : "secondary"}
          >
            {topic.name}
          </Button>
        ))}
      </div>
    </Card>
  );
}
