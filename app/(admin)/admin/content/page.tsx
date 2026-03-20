import { revalidatePath } from "next/cache";

import { requireSession } from "@/lib/auth/server-auth";
import { listManagedContent, upsertSiteContent } from "@/lib/content/admin-content-service";
import { siteContentAdminSchema } from "@/lib/validation/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default async function AdminContentPage() {
  await requireSession("admin");
  const items = await listManagedContent();

  async function saveContentAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = siteContentAdminSchema.parse(Object.fromEntries(formData.entries()));
    await upsertSiteContent(payload, session.user!.id);
    revalidatePath("/admin/content");
    revalidatePath("/admin");
    revalidatePath("/");
  }

  return (
    <div className="content-stack">
      <Card variant="glass">
        <Badge variant="new">Contenus publics</Badge>
        <h1>Contenus publics</h1>
        <form action={saveContentAction} className="form-stack">
          <Input label="Titre" name="title" />
          <Input label="Slug" name="slug" />
          <Input label="Type" name="contentType" />
          <Input label="Audience" name="audienceScope" />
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
          <Input label="Ordre" name="sortOrder" type="text" defaultValue="0" />
          <Input label="Contenu" name="body" type="textarea" />
          <Button type="submit">Enregistrer le contenu</Button>
        </form>
      </Card>

      {items.map((item) => (
        <Card key={item.id}>
          <strong>{item.title}</strong>
          <p className="muted">
            {item.type} - {item.status}
          </p>
        </Card>
      ))}
    </div>
  );
}
