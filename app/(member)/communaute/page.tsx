import { CommunityFeed } from "@/components/member/community-feed";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function CommunityPage() {
  return (
    <>
      <Card variant="highlighted">
        <Badge variant="new">Communaute</Badge>
        <h1>Le feed de la communauté</h1>
        <p className="muted">Filtres, publication rapide et ambiance premium jusque dans les interactions sociales.</p>
      </Card>
      <CommunityFeed />
    </>
  );
}
