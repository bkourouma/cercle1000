import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ContentTitleSlugFields } from "@/components/admin/content/content-title-slug-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireSession } from "@/lib/auth/server-auth";
import { listManagedContent, upsertSiteContent } from "@/lib/content/admin-content-service";
import { siteContentAdminSchema } from "@/lib/validation/admin";

const audienceOptions = [
  { label: "Libre", value: "free" },
  { label: "Membre", value: "member" },
  { label: "Premium", value: "premium" }
];

type AdminContentPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function humanizeToken(value: string) {
  return value
    .split("_")
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

function getStatusLabel(status: string) {
  switch (status) {
    case "draft":
      return "Brouillon";
    case "published":
      return "Publié";
    case "archived":
      return "Archivé";
    default:
      return humanizeToken(status);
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

function getTypeLabel(type: string) {
  switch (type) {
    case "hero":
      return "Héros de page";
    case "blog":
      return "Article de blog";
    case "faq":
      return "FAQ";
    case "editorial":
      return "Bloc éditorial";
    case "spotlight":
      return "Mise en avant";
    case "announcement":
      return "Annonce";
    case "section":
      return "Section";
    default:
      return humanizeToken(type);
  }
}

function getAudienceLabel(scope?: string | null) {
  switch (scope) {
    case "free":
    case "public":
    case "all":
      return "Libre";
    case "member":
    case "members":
      return "Membre";
    case "premium":
      return "Premium";
    default:
      return scope ? humanizeToken(scope) : "Non défini";
  }
}

export default async function AdminContentPage({ searchParams }: AdminContentPageProps) {
  await requireSession("admin");
  const params = (await searchParams) ?? {};
  const formResetToken = typeof params.saved === "string" ? params.saved : "initial";
  const items = await listManagedContent();
  const siteContentCount = items.filter((item) => item.source === "site").length;
  const blogCount = items.filter((item) => item.source === "blog").length;
  const publishedCount = items.filter((item) => item.status === "published").length;

  async function saveContentAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = siteContentAdminSchema.parse(Object.fromEntries(formData.entries()));
    await upsertSiteContent(payload, session.user!.id);
    revalidatePath("/admin/content");
    revalidatePath("/admin");
    revalidatePath("/");
    redirect(`/admin/content?saved=${Date.now()}`);
  }

  return (
    <div className="content-stack admin-content-page">
      <Card className="admin-dashboard-hero admin-content-hero" variant="highlighted">
        <div className="admin-dashboard-hero__layout">
          <div className="admin-dashboard-hero__copy">
            <Badge dot variant="new">
              Contenus éditoriaux
            </Badge>
            <div className="section-stack">
              <h1>Pilotage des contenus publics</h1>
              <p className="muted">
                Organisez les héros de page, blocs éditoriaux et annonces du site public depuis
                une interface plus claire et mieux structurée.
              </p>
            </div>
          </div>

          <div className="admin-dashboard-hero__facts">
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Contenus gérés</span>
              <strong>{items.length}</strong>
              <span className="muted">{siteContentCount} élément(s) de site configurés.</span>
            </div>
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Articles visibles</span>
              <strong>{blogCount}</strong>
              <span className="muted">Le blog public est inclus dans cet inventaire.</span>
            </div>
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Déjà publiés</span>
              <strong>{publishedCount}</strong>
              <span className="muted">Éléments actuellement visibles côté public.</span>
            </div>
          </div>
        </div>
      </Card>

      <Card className="admin-content-form-card" variant="glass">
        <span className="admin-card-kicker">Édition</span>
        <div className="card-row">
          <div className="section-stack" style={{ gap: "0.35rem" }}>
            <h2>Créer ou mettre à jour un contenu</h2>
            <p className="muted">
              Préparez un message public, un héros de page, une FAQ ou un bloc éditorial avec des
              champs mieux guidés pour l’équipe admin.
            </p>
          </div>
          <Badge variant="info">Site public</Badge>
        </div>

        <form
          action={saveContentAction}
          className="form-stack admin-content-form"
          key={`content-form-${formResetToken}`}
        >
          <ContentTitleSlugFields>
            <Input
              defaultValue="hero"
              hint="Exemples : hero, faq, editorial, spotlight, announcement."
              label="Type de contenu"
              name="contentType"
              placeholder="hero"
            />
            <Input
              defaultValue="free"
              hint="Définit le niveau d'accès prioritaire."
              label="Accès"
              name="audienceScope"
              options={audienceOptions}
              type="select"
            />
          </ContentTitleSlugFields>

          <div className="admin-content-form__grid admin-content-form__grid--balanced">
            <Input
              defaultValue="draft"
              hint="Commencez en brouillon avant publication si besoin."
              label="Statut"
              name="status"
              options={[
                { label: "Brouillon", value: "draft" },
                { label: "Publié", value: "published" },
                { label: "Archivé", value: "archived" }
              ]}
              type="select"
            />
            <Input
              defaultValue="0"
              hint="Un chiffre plus petit apparaît plus tôt dans la liste."
              label="Ordre d’affichage"
              name="sortOrder"
              placeholder="0"
            />
          </div>

          <Input
            hint="Rédigez ici le texte éditorial, le message de section ou le contenu à injecter."
            label="Contenu éditorial"
            name="body"
            placeholder="Accédez aux formations, aux événements premium et aux ressources actionnables."
            type="textarea"
          />

          <div className="admin-content-tips">
            <div className="admin-content-tip">
              <span>Type utile</span>
              <strong>`hero` pour une bannière, `faq` pour une réponse, `editorial` pour un bloc.</strong>
            </div>
            <div className="admin-content-tip">
              <span>Bon slug</span>
              <strong>Court, lisible, stable et sans date si le contenu doit durer.</strong>
            </div>
            <div className="admin-content-tip">
              <span>Accès</span>
              <strong>`free` pour Libre, `member` pour Membre, `premium` pour Premium.</strong>
            </div>
          </div>

          <div className="admin-content-form__actions">
            <Button type="submit">Enregistrer le contenu</Button>
          </div>
        </form>
      </Card>

      <Card className="admin-detail-panel" variant="glass">
        <span className="admin-card-kicker">Inventaire</span>
        <div className="card-row">
          <div className="section-stack" style={{ gap: "0.35rem" }}>
            <h2>Contenus et articles suivis</h2>
            <p className="muted">
              Retrouvez ici les contenus du site et les articles du blog avec leur statut, leur
              type et leur audience.
            </p>
          </div>
          <Badge variant="info">{items.length} élément(s)</Badge>
        </div>

        <div className="admin-content-grid">
          {items.map((item) => (
            <div className="admin-content-card" key={item.id}>
              <div className="admin-content-card__head">
                <div className="section-stack" style={{ gap: "0.22rem" }}>
                  <strong>{item.title}</strong>
                  <p className="muted">{item.slug || "Sans slug dédié"}</p>
                </div>
                <Badge variant={getStatusVariant(item.status)}>{getStatusLabel(item.status)}</Badge>
              </div>

              <div className="admin-content-card__meta">
                <span className="admin-content-chip">{getTypeLabel(item.type)}</span>
                <span className="admin-content-chip">{getAudienceLabel(item.audienceScope)}</span>
                <span className="admin-content-chip">
                  {item.sortOrder != null ? `Ordre ${item.sortOrder}` : "Ordre géré automatiquement"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
