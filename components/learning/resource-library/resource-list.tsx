import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type ResourceListProps = {
  items: Array<{
    id: string;
    title: string;
    resourceType: string;
    accessPolicy: string;
    assetUrl: string;
    deliveryMode: string;
    description?: string | null;
    format: string;
    slug: string;
  }>;
};

function getAccessLabel(accessPolicy: string) {
  switch (accessPolicy) {
    case "premium":
      return "Premium";
    case "member":
      return "Membres";
    default:
      return "Libre";
  }
}

function getFormatLabel(format: string) {
  switch (format) {
    case "pdf":
      return "PDF";
    case "powerpoint":
      return "PowerPoint";
    case "txt":
      return "Texte";
    case "word":
      return "Word";
    case "link":
      return "Lien";
    case "text":
      return "Lecture";
    default:
      return format;
  }
}

function getActionLabel(deliveryMode: string) {
  switch (deliveryMode) {
    case "text":
      return "Lire la ressource";
    case "file":
      return "Ouvrir le document";
    default:
      return "Ouvrir le lien";
  }
}

export function ResourceList({ items }: ResourceListProps) {
  return (
    <div className="feed-list">
      {items.map((resource) => (
        <Card key={resource.id}>
          <div className="card-row">
            <Badge variant={resource.accessPolicy === "premium" ? "premium" : "success"}>
              {getAccessLabel(resource.accessPolicy)}
            </Badge>
            <Badge variant="info">{getFormatLabel(resource.format)}</Badge>
          </div>
          <h2>{resource.title}</h2>
          <p className="muted">
            {resource.resourceType} - {resource.slug}
          </p>
          <p className="muted">{resource.description ?? "Aucun résumé renseigné."}</p>
          <Button
            href={resource.assetUrl}
            rel={resource.deliveryMode === "link" ? "noreferrer" : undefined}
            target={resource.deliveryMode === "link" ? "_blank" : undefined}
            variant="outline"
          >
            {getActionLabel(resource.deliveryMode)}
          </Button>
        </Card>
      ))}
    </div>
  );
}
