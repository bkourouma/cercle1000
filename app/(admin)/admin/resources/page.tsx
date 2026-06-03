import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ResourceOperationsForm } from "@/components/admin/resources/resource-operations-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import {
  deleteAdminResource,
  listAdminResources,
  upsertAdminResource
} from "@/lib/content/resource-admin-service";
import { saveLocalResourceUpload } from "@/lib/content/resource-upload";
import { resourceAdminSchema } from "@/lib/validation/admin";

export const dynamic = "force-dynamic";

function getStatusLabel(status: string) {
  switch (status) {
    case "draft":
      return "Brouillon";
    case "published":
      return "Publié";
    case "archived":
      return "Archivé";
    default:
      return status;
  }
}

function getStatusVariant(status: string) {
  switch (status) {
    case "published":
      return "success" as const;
    case "draft":
      return "warning" as const;
    default:
      return "default" as const;
  }
}

function getDeliveryLabel(deliveryMode: string) {
  switch (deliveryMode) {
    case "text":
      return "Texte";
    case "file":
      return "Fichier";
    default:
      return "Lien";
  }
}

function getFormatLabel(format: string) {
  switch (format) {
    case "pdf":
      return "PDF";
    case "powerpoint":
      return "PowerPoint";
    case "txt":
      return "TXT";
    case "word":
      return "Word";
    case "text":
      return "Lecture";
    case "link":
      return "Lien";
    default:
      return format;
  }
}

function getAccessLabel(accessPolicy: string) {
  switch (accessPolicy) {
    case "premium":
      return "Premium";
    case "member":
    case "member_free":
    case "members":
      return "Membre";
    case "free":
    case "public":
    case "all":
      return "Libre";
    default:
      return "Libre";
  }
}

function getActionLabel(deliveryMode: string) {
  switch (deliveryMode) {
    case "text":
      return "Lire";
    case "file":
      return "Ouvrir";
    default:
      return "Visiter";
  }
}

function isExternalUrl(url: string) {
  return /^https?:\/\//.test(url);
}

function isUploadableFormat(format: string): format is "txt" | "pdf" | "word" | "powerpoint" {
  return format === "txt" || format === "pdf" || format === "word" || format === "powerpoint";
}

type AdminResourcesPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminResourcesPage({ searchParams }: AdminResourcesPageProps) {
  await requireSession("admin");
  const params = (await searchParams) ?? {};
  const editSlug = typeof params.edit === "string" ? params.edit : undefined;
  const formResetToken =
    typeof params.saved === "string"
      ? params.saved
      : typeof params.deleted === "string"
        ? params.deleted
        : "initial";
  const resources = await listAdminResources();
  const editedResource = editSlug
    ? resources.find((resource) => resource.slug === editSlug) ?? null
    : null;
  const publishedCount = resources.filter((resource) => resource.status === "published").length;
  const textCount = resources.filter((resource) => resource.deliveryMode === "text").length;
  const fileCount = resources.filter((resource) => resource.deliveryMode === "file").length;

  async function saveResourceAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = resourceAdminSchema.parse(Object.fromEntries(formData.entries()));
    const uploadedValue = formData.get("resourceFile");
    const uploadedFile = uploadedValue instanceof File && uploadedValue.size ? uploadedValue : null;

    let assetUrl = payload.assetUrl;

    if (payload.deliveryMode === "file") {
      if (!isUploadableFormat(payload.format)) {
        throw new Error("Le format du document doit être texte, PDF, Word ou PowerPoint.");
      }

      const uploadedResource = uploadedFile
        ? await saveLocalResourceUpload({
            file: uploadedFile,
            format: payload.format,
            title: payload.title
          })
        : null;

      if (!uploadedResource && !assetUrl) {
        throw new Error("Veuillez téléverser un document pour cette ressource.");
      }

      assetUrl = uploadedResource?.url ?? assetUrl;
    }

    await upsertAdminResource(
      {
        ...payload,
        assetUrl
      },
      session.user!.id
    );

    revalidatePath("/admin/resources");
    revalidatePath("/admin");
    revalidatePath("/library");
    revalidatePath("/ressources");
    revalidatePath(`/library/${payload.slug}`);
    revalidatePath(`/ressources/${payload.slug}`);
    redirect(`/admin/resources?saved=${Date.now()}`);
  }

  async function deleteResourceAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const resourceId = String(formData.get("resourceId") ?? "");
    const slug = String(formData.get("slug") ?? "");

    await deleteAdminResource(resourceId, session.user!.id);

    revalidatePath("/admin/resources");
    revalidatePath("/admin");
    revalidatePath("/library");
    revalidatePath("/ressources");
    if (slug) {
      revalidatePath(`/library/${slug}`);
      revalidatePath(`/ressources/${slug}`);
    }
    redirect(`/admin/resources?deleted=${Date.now()}`);
  }

  return (
    <div className="content-stack admin-resources-page">
      <Card className="admin-dashboard-hero admin-resource-hero" variant="highlighted">
        <div className="admin-dashboard-hero__layout">
          <div className="admin-dashboard-hero__copy">
            <Badge dot variant="warning">
              Bibliothèque de ressources
            </Badge>
            <div className="section-stack">
              <h1>Des ressources plus simples à publier</h1>
              <p className="muted">
                Cette page accepte maintenant trois usages clairs : rédiger un texte, téléverser
                un document ou pointer vers un lien externe.
              </p>
            </div>
          </div>

          <div className="admin-dashboard-hero__facts">
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Catalogue</span>
              <strong>{resources.length}</strong>
              <span className="muted">{publishedCount} ressource(s) déjà publiée(s).</span>
            </div>
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Lecture intégrée</span>
              <strong>{textCount}</strong>
              <span className="muted">Textes consultables directement dans l'espace membre.</span>
            </div>
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Documents</span>
              <strong>{fileCount}</strong>
              <span className="muted">Fichier(s) déjà stocké(s) localement pour la bibliothèque.</span>
            </div>
          </div>
        </div>
      </Card>

      <Card className="admin-resource-form-card" variant="glass">
        <span className="admin-card-kicker">{editedResource ? "Modification" : "Création"}</span>
        <div className="card-row">
          <div className="section-stack" style={{ gap: "0.35rem" }}>
            <h2>{editedResource ? `Modifier ${editedResource.title}` : "Créer une ressource"}</h2>
            <p className="muted">
              Choisissez le bon mode de diffusion, puis laissez l'interface guider les champs
              utiles. Le formulaire s'adapte selon que vous publiez un texte, un document ou un
              lien.
            </p>
          </div>
          <div className="card-row">
            {editedResource ? (
              <Button href="/admin/resources" variant="outline">
                Nouvelle ressource
              </Button>
            ) : null}
            <Badge variant="info">Texte, fichier ou lien</Badge>
          </div>
        </div>

        <ResourceOperationsForm
          action={saveResourceAction}
          initialResource={editedResource}
          key={editedResource?.id ?? `new-resource-${formResetToken}`}
          submitLabel={editedResource ? "Mettre à jour la ressource" : "Enregistrer la ressource"}
        />
      </Card>

      <Card className="admin-detail-panel" variant="glass">
        <span className="admin-card-kicker">Inventaire</span>
        <div className="card-row">
          <div className="section-stack" style={{ gap: "0.35rem" }}>
            <h2>Ressources déjà en catalogue</h2>
            <p className="muted">
              Retrouvez le statut, le mode de diffusion et le type d'accès de chaque ressource.
            </p>
          </div>
          <Badge variant="info">{resources.length} élément(s)</Badge>
        </div>

        {resources.length ? (
          <div className="admin-resource-grid">
            {resources.map((resource) => (
              <div className="admin-resource-card" key={resource.id}>
                <div className="admin-resource-card__head">
                  <div className="section-stack" style={{ gap: "0.22rem" }}>
                    <strong>{resource.title}</strong>
                    <p className="muted">{resource.slug}</p>
                  </div>
                  <Badge variant={getStatusVariant(resource.status)}>
                    {getStatusLabel(resource.status)}
                  </Badge>
                </div>

                <div className="admin-resource-card__meta">
                  <span className="admin-resource-chip">{resource.resourceType}</span>
                  <span className="admin-resource-chip">{getDeliveryLabel(resource.deliveryMode)}</span>
                  <span className="admin-resource-chip">{getFormatLabel(resource.format)}</span>
                  <span className="admin-resource-chip">{getAccessLabel(resource.accessPolicy)}</span>
                </div>

                <p className="muted">
                  {resource.description ??
                    (resource.deliveryMode === "text"
                      ? "Ressource textuelle lisible directement dans l'espace membre."
                      : resource.deliveryMode === "file"
                        ? "Document téléchargeable ou ouvrable depuis la bibliothèque."
                        : "Lien externe référencé dans la bibliothèque membre.")}
                </p>

                <div className="admin-resource-card__actions">
                  <Button
                    href={resource.assetUrl}
                    rel={isExternalUrl(resource.assetUrl) ? "noreferrer" : undefined}
                    target={isExternalUrl(resource.assetUrl) ? "_blank" : undefined}
                    variant="outline"
                  >
                    {getActionLabel(resource.deliveryMode)}
                  </Button>
                  <Button href={`/admin/resources?edit=${resource.slug}`} variant="secondary">
                    Modifier
                  </Button>
                  <form action={deleteResourceAction}>
                    <input name="resourceId" type="hidden" value={resource.id} />
                    <input name="slug" type="hidden" value={resource.slug} />
                    <Button type="submit" variant="danger">
                      Supprimer
                    </Button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Card className="admin-activity-card" variant="glass">
            <span className="admin-card-kicker">Bibliothèque</span>
            <h2>Aucune ressource pour le moment</h2>
            <p className="muted">
              Commencez par un texte, un PDF, un document Word, un PowerPoint ou un lien.
            </p>
          </Card>
        )}
      </Card>
    </div>
  );
}
