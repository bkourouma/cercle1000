import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function AdminBlogPage() {
  return (
    <Card variant="glass">
      <Badge variant="new">Blog & SEO</Badge>
      <h1>Blog et SEO</h1>
      <p className="muted">Preparez les articles, pages piliers et brouillons du programme.</p>
    </Card>
  );
}
