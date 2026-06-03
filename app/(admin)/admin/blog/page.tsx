import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { BlogTitleSlugFields } from "@/components/admin/blog/blog-title-slug-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireSession } from "@/lib/auth/server-auth";
import {
  deleteLocalBlogCoverUpload,
  saveLocalBlogCoverUpload
} from "@/lib/content/blog-cover-upload";
import {
  deleteAdminBlogPost,
  listAdminBlogPosts,
  upsertAdminBlogPost
} from "@/lib/content/blog-admin-service";
import { blogPostAdminSchema } from "@/lib/validation/admin";

export const dynamic = "force-dynamic";

const statusOptions = [
  { label: "Brouillon", value: "draft" },
  { label: "Publié", value: "published" },
  { label: "Archivé", value: "archived" }
];

type AdminBlogPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

type NativeSelectProps = {
  defaultValue?: string;
  hint?: string;
  label: string;
  name: string;
  options: Array<{ label: string; value: string }>;
  required?: boolean;
};

function NativeSelect({ defaultValue, hint, label, name, options, required }: NativeSelectProps) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <select className="field-control" defaultValue={defaultValue} name={name} required={required}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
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

function formatDateInput(value?: Date | null) {
  if (!value) {
    return "";
  }

  return value.toISOString().slice(0, 10);
}

function formatDateLabel(value?: Date | null) {
  return value ? value.toLocaleDateString("fr-FR") : "Non publié";
}

function getTagsValue(tags?: string[]) {
  return tags?.length ? tags.join(", ") : "";
}

export default async function AdminBlogPage({ searchParams }: AdminBlogPageProps) {
  await requireSession("admin");
  const params = (await searchParams) ?? {};
  const editSlug = typeof params.edit === "string" ? params.edit : undefined;
  const formResetToken =
    typeof params.saved === "string"
      ? params.saved
      : typeof params.deleted === "string"
        ? params.deleted
        : "initial";
  const posts = await listAdminBlogPosts();
  const editedPost = editSlug ? posts.find((post) => post.slug === editSlug) ?? null : null;
  const publishedCount = posts.filter((post) => post.status === "published").length;
  const newsletterCount = posts.filter((post) => post.isSentAsNewsletter).length;
  const draftCount = posts.filter((post) => post.status === "draft").length;

  async function saveBlogPostAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const previousSlug = String(formData.get("previousSlug") ?? "");
    const previousCoverImageUrl = String(formData.get("previousCoverImageUrl") ?? "");
    const payload = blogPostAdminSchema.parse(Object.fromEntries(formData.entries()));
    const uploadedValue = formData.get("coverImageFile");
    const uploadedFile = uploadedValue instanceof File && uploadedValue.size ? uploadedValue : null;
    const uploadedCover = await saveLocalBlogCoverUpload({
      file: uploadedFile,
      title: payload.title
    });
    const coverImageUrl = uploadedCover?.url ?? payload.coverImageUrl;
    const post = await upsertAdminBlogPost(
      {
        ...payload,
        coverImageUrl
      },
      session.user!.id
    );

    if (uploadedCover && previousCoverImageUrl && previousCoverImageUrl !== uploadedCover.url) {
      await deleteLocalBlogCoverUpload(previousCoverImageUrl);
    }

    revalidatePath("/admin/blog");
    revalidatePath("/admin/content");
    revalidatePath("/admin");
    revalidatePath("/blog");
    revalidatePath(`/blog/${post.slug}`);
    if (previousSlug && previousSlug !== post.slug) {
      revalidatePath(`/blog/${previousSlug}`);
    }

    redirect(`/admin/blog?saved=${Date.now()}`);
  }

  async function deleteBlogPostAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const blogPostId = String(formData.get("blogPostId") ?? "");
    const slug = String(formData.get("slug") ?? "");
    const coverImageUrl = String(formData.get("coverImageUrl") ?? "");

    await deleteAdminBlogPost(blogPostId, session.user!.id);
    await deleteLocalBlogCoverUpload(coverImageUrl);

    revalidatePath("/admin/blog");
    revalidatePath("/admin/content");
    revalidatePath("/admin");
    revalidatePath("/blog");
    if (slug) {
      revalidatePath(`/blog/${slug}`);
    }

    redirect(`/admin/blog?deleted=${Date.now()}`);
  }

  return (
    <div className="content-stack admin-blog-page">
      <Card className="admin-dashboard-hero admin-blog-hero" variant="highlighted">
        <div className="admin-dashboard-hero__layout">
          <div className="admin-dashboard-hero__copy">
            <Badge dot variant="new">
              Blog & SEO
            </Badge>
            <div className="section-stack">
              <h1>Publier les articles du blog</h1>
              <p className="muted">
                Créez des articles publics, préparez des brouillons, planifiez une date de
                publication et classez les contenus avec des tags lisibles côté blog.
              </p>
            </div>
          </div>

          <div className="admin-dashboard-hero__facts">
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Articles</span>
              <strong>{posts.length}</strong>
              <span className="muted">{publishedCount} article(s) publié(s).</span>
            </div>
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Brouillons</span>
              <strong>{draftCount}</strong>
              <span className="muted">Contenus encore invisibles côté public.</span>
            </div>
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Newsletter</span>
              <strong>{newsletterCount}</strong>
              <span className="muted">Article(s) marqués pour une reprise newsletter.</span>
            </div>
          </div>
        </div>
      </Card>

      <Card className="admin-blog-form-card" variant="glass">
        <span className="admin-card-kicker">{editedPost ? "Modification" : "Création"}</span>
        <div className="card-row">
          <div className="section-stack" style={{ gap: "0.35rem" }}>
            <h2>{editedPost ? `Modifier ${editedPost.title}` : "Créer un article"}</h2>
            <p className="muted">
              Le premier tag devient la catégorie affichée sur le blog public. Les articles publiés
              apparaissent automatiquement sur `/blog` et `/blog/[slug]`.
            </p>
          </div>
          <div className="card-row">
            {editedPost ? (
              <Button href="/admin/blog" variant="outline">
                Nouvel article
              </Button>
            ) : null}
            <Badge variant="info">Blog public</Badge>
          </div>
        </div>

        <form
          action={saveBlogPostAction}
          className="form-stack admin-blog-form"
          key={editedPost?.id ?? `new-blog-post-${formResetToken}`}
        >
          {editedPost ? (
            <>
              <input name="blogPostId" type="hidden" value={editedPost.id} />
              <input name="previousSlug" type="hidden" value={editedPost.slug} />
              <input
                name="previousCoverImageUrl"
                type="hidden"
                value={editedPost.coverImageUrl ?? ""}
              />
            </>
          ) : null}

          <BlogTitleSlugFields initialSlug={editedPost?.slug} initialTitle={editedPost?.title}>
            <NativeSelect
              defaultValue={editedPost?.status ?? "draft"}
              hint="Seul le statut Publié rend l'article visible côté public."
              label="Statut"
              name="status"
              options={statusOptions}
              required
            />
            <Input
              defaultValue={formatDateInput(editedPost?.publishedAt)}
              hint="Si l'article est publié sans date, la date du jour sera utilisée."
              label="Date de publication"
              name="publishedAt"
              type="date"
            />
          </BlogTitleSlugFields>

          <div className="admin-blog-form__grid admin-blog-form__grid--balanced">
            <Input
              defaultValue={getTagsValue(editedPost?.tags)}
              hint="Séparez les tags par des virgules. Exemple : Actualités IA, Afrique & IA."
              label="Tags / catégorie"
              name="tags"
              placeholder="Actualités IA, Afrique & IA"
            />
            <label className="field">
              <span className="field-label">Image de couverture</span>
              <input name="coverImageUrl" type="hidden" value={editedPost?.coverImageUrl ?? ""} />
              <input
                accept="image/avif,image/gif,image/jpeg,image/png,image/webp"
                className="field-control field-control--file"
                name="coverImageFile"
                type="file"
              />
              <span className="field-hint">
                Chargez une image depuis votre PC. Formats acceptés : JPG, PNG, WebP, GIF ou AVIF.
              </span>
            </label>
          </div>

          {editedPost?.coverImageUrl ? (
            <div className="admin-blog-cover-current">
              <span className="admin-card-kicker">Image actuelle</span>
              <div className="card-row">
                <span className="muted">{editedPost.coverImageUrl}</span>
                <Button href={editedPost.coverImageUrl} target="_blank" variant="outline">
                  Ouvrir l'image
                </Button>
              </div>
            </div>
          ) : null}

          <Input
            defaultValue={editedPost?.excerpt ?? ""}
            hint="Résumé court affiché sur les cartes du blog et dans les métadonnées SEO."
            label="Extrait"
            name="excerpt"
            placeholder="Un angle clair pour comprendre l'IA et passer à l'action."
            required
            rows={4}
            type="textarea"
          />

          <Input
            defaultValue={editedPost?.body ?? ""}
            hint="Un paragraphe par ligne vide permet une lecture plus claire dans la page article."
            label="Corps de l'article"
            name="body"
            placeholder="Rédigez l'article complet ici..."
            required
            rows={12}
            type="textarea"
          />

          <label className="checkbox-line">
            <input
              defaultChecked={Boolean(editedPost?.isSentAsNewsletter)}
              name="isSentAsNewsletter"
              type="checkbox"
            />
            <span>Marquer cet article comme repris dans la newsletter</span>
          </label>

          <div className="admin-blog-form__actions">
            <Button type="submit">
              {editedPost ? "Mettre à jour l'article" : "Enregistrer l'article"}
            </Button>
          </div>
        </form>
      </Card>

      <Card className="admin-detail-panel" variant="glass">
        <span className="admin-card-kicker">Inventaire</span>
        <div className="card-row">
          <div className="section-stack" style={{ gap: "0.35rem" }}>
            <h2>Articles enregistrés</h2>
            <p className="muted">
              Suivez les brouillons, publications et articles liés à la newsletter.
            </p>
          </div>
          <Badge variant="info">{posts.length} article(s)</Badge>
        </div>

        {posts.length ? (
          <div className="admin-blog-grid">
            {posts.map((post) => (
              <div className="admin-blog-card" key={post.id}>
                <div className="admin-blog-card__head">
                  <div className="section-stack" style={{ gap: "0.22rem" }}>
                    <strong>{post.title}</strong>
                    <p className="muted">{post.slug}</p>
                  </div>
                  <Badge variant={getStatusVariant(post.status)}>
                    {getStatusLabel(post.status)}
                  </Badge>
                </div>

                <p className="muted">{post.excerpt}</p>

                <div className="admin-blog-card__meta">
                  <span className="admin-blog-chip">{formatDateLabel(post.publishedAt)}</span>
                  {post.tags.map((tag) => (
                    <span className="admin-blog-chip" key={tag}>
                      {tag}
                    </span>
                  ))}
                  {post.isSentAsNewsletter ? (
                    <span className="admin-blog-chip">Newsletter</span>
                  ) : null}
                </div>

                <div className="admin-blog-card__actions">
                  {post.status === "published" ? (
                    <Button href={`/blog/${post.slug}`} variant="outline">
                      Voir
                    </Button>
                  ) : null}
                  <Button href={`/admin/blog?edit=${post.slug}`} variant="secondary">
                    Modifier
                  </Button>
                  <form action={deleteBlogPostAction}>
                    <input name="blogPostId" type="hidden" value={post.id} />
                    <input name="slug" type="hidden" value={post.slug} />
                    <input name="coverImageUrl" type="hidden" value={post.coverImageUrl ?? ""} />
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
            <span className="admin-card-kicker">Blog</span>
            <h2>Aucun article pour le moment</h2>
            <p className="muted">
              Commencez par un brouillon, puis publiez-le quand le titre, l'extrait et le contenu
              sont prêts.
            </p>
          </Card>
        )}
      </Card>
    </div>
  );
}
