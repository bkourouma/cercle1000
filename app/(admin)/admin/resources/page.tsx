import { revalidatePath } from "next/cache";

import { requireSession } from "@/lib/auth/server-auth";
import { listAdminResources, upsertAdminResource } from "@/lib/content/resource-admin-service";
import { resourceAdminSchema } from "@/lib/validation/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default async function AdminResourcesPage() {
  await requireSession("admin");
  const resources = await listAdminResources();

  async function saveResourceAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = resourceAdminSchema.parse(Object.fromEntries(formData.entries()));
    await upsertAdminResource(payload, session.user!.id);
    revalidatePath("/admin/resources");
    revalidatePath("/admin");
  }

  return (
    <div className="content-stack">
      <Card variant="glass">
        <Badge variant="warning">Ressources</Badge>
        <h1>Ressources</h1>
        <form action={saveResourceAction} className="form-stack">
          <Input label="Titre" name="title" />
          <Input label="Slug" name="slug" />
          <Input label="Type de ressource" name="resourceType" />
          <Input label="Format" name="format" />
          <Input label="Politique d'acces" name="accessPolicy" />
          <Input label="Tags metiers" name="professionTags" />
          <Input label="Tags thematiques" name="themeTags" />
          <Input label="Asset URL" name="assetUrl" />
          <Input
            label="Statut"
            name="status"
            options={[
              { label: "Draft", value: "draft" },
              { label: "Published", value: "published" },
              { label: "Archived", value: "archived" }
            ]}
            type="select"
            defaultValue="draft"
          />
          <Button type="submit">Enregistrer la ressource</Button>
        </form>
      </Card>

      {resources.map((resource) => (
        <Card key={resource.id}>
          <strong>{resource.title}</strong>
          <p className="muted">
            {resource.resourceType} · {resource.status} · {resource.slug}
          </p>
        </Card>
      ))}
    </div>
  );
}
