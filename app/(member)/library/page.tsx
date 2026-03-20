import { ResourceList } from "@/components/learning/resource-library/resource-list";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { listLibraryResources } from "@/lib/learning/course-repository";

export default async function LibraryPage() {
  const session = await requireSession("member_free");
  const items = await listLibraryResources(session.user!.id);

  return (
    <>
      <Card variant="glass">
        <Badge variant="premium">Bibliotheque IA</Badge>
        <h1>Ressources pratiques pretes a l'emploi</h1>
        <p className="muted">La bibliotheque reflète maintenant vos droits et votre progression réelle.</p>
      </Card>
      <ResourceList items={items} />
    </>
  );
}
