import { revalidatePath } from "next/cache";

import { SupportTitleSlugFields } from "@/components/admin/courses/support-title-slug-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireSession } from "@/lib/auth/server-auth";
import { getTrainingSupportTypeLabel } from "@/lib/content/training-support-types";
import {
  listTrainingSupports,
  upsertTrainingSupport
} from "@/lib/content/training-support-admin-service";
import { trainingSupportAdminSchema } from "@/lib/validation/admin";

const supportKindOptions = [
  { label: "PDF", value: "pdf" },
  { label: "PowerPoint", value: "powerpoint" }
];

const accessScopeOptions = [
  { label: "Libre", value: "free" },
  { label: "Membre", value: "member" },
  { label: "Premium", value: "premium" }
];

const statusOptions = [
  { label: "Brouillon", value: "draft" },
  { label: "Publié", value: "published" },
  { label: "Archivé", value: "archived" }
];

function getDurationLabel(durationSeconds: number | null) {
  if (!durationSeconds) {
    return "Durée libre";
  }

  return `${Math.max(1, Math.round(durationSeconds / 60))} min estimées`;
}

function getAccessLabel(accessPolicy: string) {
  switch (accessPolicy) {
    case "premium":
      return "Premium";
    case "member":
    case "member_free":
    case "members":
      return "Membre";
    default:
      return "Libre";
  }
}

export default async function AdminCoursesPage() {
  await requireSession("admin");
  const supports = await listTrainingSupports();
  const publishedCount = supports.filter((support) => support.status === "published").length;
  const memberOnlyCount = supports.filter((support) => support.isMembersOnly).length;

  async function saveSupportAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = trainingSupportAdminSchema.parse(Object.fromEntries(formData.entries()));

    await upsertTrainingSupport(payload, session.user!.id);
    revalidatePath("/admin/courses");
    revalidatePath("/admin/curriculum");
    revalidatePath("/admin");
  }

  return (
    <div className="content-stack admin-courses-page">
      <Card variant="highlighted">
        <Badge variant="premium">Supports de formation</Badge>
        <h1>PDF et PowerPoint pédagogiques</h1>
        <p className="muted">
          Cette page gère les supports de formation qui accompagnent les vidéos et les cursus.
          Chaque support reprend des métadonnées proches des vidéos pour garder une gestion uniforme.
        </p>
        <div className="card-row">
          <span className="muted">{supports.length} support(s) enregistré(s)</span>
          <span className="muted">{publishedCount} publié(s)</span>
          <span className="muted">{memberOnlyCount} réservé(s) aux membres</span>
        </div>
      </Card>

      <Card variant="glass">
        <div className="section-stack" style={{ gap: "0.35rem" }}>
          <Badge variant="warning">Édition</Badge>
          <h2>Ajouter ou mettre à jour un support</h2>
          <p className="muted">
            Renseignez un lien direct vers un PDF ou un PowerPoint. Le support sera ensuite
            réutilisable dans les cursus de formation.
          </p>
        </div>

        <form action={saveSupportAction} className="form-stack">
          <div className="two-column">
            <SupportTitleSlugFields />
          </div>

          <div className="two-column">
            <Input
              label="Type de support"
              name="supportKind"
              options={supportKindOptions}
              type="select"
            />
            <Input
              label="Accès"
              name="accessScope"
              options={accessScopeOptions}
              type="select"
            />
          </div>

          <div className="two-column">
            <Input
              hint="Lien direct vers le document PDF ou PowerPoint."
              label="Lien du document"
              name="assetUrl"
              placeholder="https://cdn.exemple.com/support.pdf"
            />
            <Input
              hint="Optionnel. Utilisé pour illustrer le support dans l'administration."
              label="Aperçu image"
              name="thumbnailUrl"
              placeholder="https://cdn.exemple.com/cover.jpg"
            />
          </div>

          <div className="two-column">
            <Input
              hint="Sélectionnez la date visible dans le catalogue."
              label="Date de publication"
              name="publishedAt"
              type="date"
            />
            <Input
              hint="Optionnel. Permet d'afficher un temps de lecture ou de présentation."
              label="Durée estimée (secondes)"
              name="durationSeconds"
              placeholder="900"
            />
          </div>

          <div className="two-column">
            <Input
              label="Tags métiers"
              name="professionTags"
              placeholder="manager,consultant,fondateur"
            />
            <Input
              label="Tags thématiques"
              name="themeTags"
              placeholder="stratégie,automatisation,formation"
            />
          </div>

          <Input
            label="Statut"
            name="status"
            options={statusOptions}
            type="select"
            defaultValue="draft"
          />

          <Input
            hint="Résumé visible dans l'administration et dans le futur parcours membre."
            label="Description"
            name="description"
            placeholder="Support à lire avant la vidéo de lancement."
            type="textarea"
          />

          <Button type="submit">Enregistrer le support</Button>
        </form>
      </Card>

      {supports.length ? (
        <div className="feature-grid">
          {supports.map((support) => (
            <Card key={support.id} variant="glass">
              <div className="card-row">
                <Badge variant={support.accessPolicy === "premium" ? "premium" : "default"}>
                  {getAccessLabel(support.accessPolicy)}
                </Badge>
                <Badge variant="info">{getTrainingSupportTypeLabel(support.resourceType)}</Badge>
              </div>
              <h2>{support.title}</h2>
              <p className="muted">
                {support.publishedAt.toLocaleDateString("fr-FR")} · {getDurationLabel(support.durationSeconds)}
              </p>
              <p className="muted">{support.description ?? "Aucune description fournie."}</p>
              <p className="muted">
                {support.status} · {support.slug}
              </p>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <h2>Aucun support pour le moment</h2>
          <p className="muted">
            Ajoutez ici vos PDF et PowerPoint de formation avant de les rattacher à un cursus.
          </p>
        </Card>
      )}
    </div>
  );
}
