import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { getLibraryResourceBySlug } from "@/lib/learning/course-repository";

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
    case "text":
      return "Lecture";
    case "pdf":
      return "PDF";
    case "powerpoint":
      return "PowerPoint";
    case "txt":
      return "TXT";
    case "word":
      return "Word";
    default:
      return format;
  }
}

function splitTags(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

type ResourceReaderPageProps = {
  params: Promise<{
    resourceSlug: string;
  }>;
};

export default async function ResourceReaderPage({ params }: ResourceReaderPageProps) {
  const { resourceSlug } = await params;
  const session = await requireSession("member_free");
  const resource = await getLibraryResourceBySlug(session.user!.id, resourceSlug);

  if (!resource || resource.deliveryMode !== "text") {
    notFound();
  }

  const professionTags = splitTags(resource.professionTags);
  const themeTags = splitTags(resource.themeTags);

  return (
    <div className="content-stack">
      <Card className="resource-reader-hero" variant="highlighted">
        <div className="section-stack">
          <div className="card-row">
            <Badge variant={resource.accessPolicy === "premium" ? "premium" : "success"}>
              {getAccessLabel(resource.accessPolicy)}
            </Badge>
            <Badge variant="info">{getFormatLabel(resource.format)}</Badge>
          </div>

          <div className="section-stack" style={{ gap: "0.35rem" }}>
            <h1>{resource.title}</h1>
            <p className="muted">
              {resource.description ??
                "Cette ressource est proposée en lecture directe pour faciliter une consultation rapide."}
            </p>
          </div>

          <div className="resource-reader-tags">
            <span className="resource-reader-tag">{resource.resourceType}</span>
            {professionTags.map((tag) => (
              <span className="resource-reader-tag" key={`profession-${tag}`}>
                {tag}
              </span>
            ))}
            {themeTags.map((tag) => (
              <span className="resource-reader-tag" key={`theme-${tag}`}>
                {tag}
              </span>
            ))}
          </div>

          <div className="card-row">
            <Button href="/library" variant="outline">
              Retour à la bibliothèque
            </Button>
          </div>
        </div>
      </Card>

      <Card className="resource-reader-card" variant="glass">
        <span className="admin-card-kicker">Contenu</span>
        <div className="resource-reader-body">
          <div className="resource-reader-body__text">{resource.contentBody}</div>
        </div>
      </Card>
    </div>
  );
}
