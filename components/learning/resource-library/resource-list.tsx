import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type ResourceListProps = {
  items: Array<{
    id: string;
    title: string;
    resourceType: string;
    accessPolicy: string;
    assetUrl: string;
  }>;
};

export function ResourceList({ items }: ResourceListProps) {
  return (
    <div className="feed-list">
      {items.map((resource) => (
        <Card key={resource.id}>
          <Badge variant={resource.accessPolicy === "premium" ? "premium" : "success"}>
            {resource.resourceType}
          </Badge>
          <h2>{resource.title}</h2>
          <p className="muted">Acces: {resource.accessPolicy}</p>
          <a className={buttonClasses({ variant: "outline" })} href={resource.assetUrl}>
            Ouvrir la ressource
          </a>
        </Card>
      ))}
    </div>
  );
}
