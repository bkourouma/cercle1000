import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { CourseTitleSlugFields } from "@/components/admin/curriculum/course-title-slug-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireSession } from "@/lib/auth/server-auth";
import {
  addCurriculumItem,
  listCurriculumAdminOverview,
  listCurriculumAttachmentCatalog,
  upsertCurriculumCourse,
  updateCurriculumItemOrder
} from "@/lib/learning/curriculum-admin-service";
import {
  curriculumItemAdminSchema,
  curriculumItemOrderSchema,
  courseAdminSchema,
} from "@/lib/validation/admin";

const statusOptions = [
  { label: "Brouillon", value: "draft" },
  { label: "Publié", value: "published" },
  { label: "Archivé", value: "archived" }
];

const accessOptions = [
  { label: "Libre", value: "free" },
  { label: "Membre", value: "member" },
  { label: "Premium", value: "premium" }
];

const itemTypeOptions = [
  { label: "Vidéo", value: "video" },
  { label: "Ressource", value: "resource" },
  { label: "Support", value: "support" },
  { label: "Contenu", value: "content" }
];

function withEmptyOption(
  label: string,
  items: Array<{ label: string; value: string }>
) {
  return [{ label, value: "" }, ...items];
}

function NativeSelect({
  defaultValue,
  label,
  name,
  options
}: {
  defaultValue?: string;
  label: string;
  name: string;
  options: Array<{ label: string; value: string }>;
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <select className="field-control" defaultValue={defaultValue} name={name}>
        {options.map((option) => (
          <option key={option.value || option.label} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function getItemTypeLabel(type: string) {
  switch (type) {
    case "video":
      return "Vidéo";
    case "resource":
      return "Ressource";
    case "support":
      return "Support";
    case "content":
      return "Contenu";
    default:
      return type;
  }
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

export default async function AdminCurriculumPage() {
  await requireSession("admin");

  const [overview, catalog] = await Promise.all([
    listCurriculumAdminOverview(),
    listCurriculumAttachmentCatalog()
  ]);

  const itemsCount = overview.reduce(
    (total, course) =>
      total + course.modules.reduce((moduleTotal, module) => moduleTotal + module.lessons.length, 0),
    0
  );
  const courseOptions = overview.map((course) => ({
    label: course.title,
    value: course.slug
  }));
  const videoOptions = withEmptyOption(
    "Choisir une vidéo",
    catalog.videos.map((video) => ({
      label: video.title,
      value: video.id
    }))
  );
  const supportOptions = withEmptyOption(
    "Choisir un support",
    catalog.supports.map((support) => ({
      label: support.title,
      value: support.slug
    }))
  );
  const resourceOptions = withEmptyOption(
    "Choisir une ressource",
    catalog.resources.map((resource) => ({
      label: resource.title,
      value: resource.slug
    }))
  );
  const contentOptions = withEmptyOption(
    "Choisir un contenu",
    catalog.contents.map((content) => ({
      label: content.title,
      value: content.slug
    }))
  );

  async function saveCourseAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = courseAdminSchema.parse(Object.fromEntries(formData.entries()));

    await upsertCurriculumCourse(payload, session.user!.id);
    revalidatePath("/admin/curriculum");
    revalidatePath("/admin");
    revalidatePath("/courses");
    revalidatePath(`/courses/${payload.slug}`);
    redirect(`/admin/curriculum?savedCourse=${Date.now()}`);
  }

  async function saveCurriculumItemAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = curriculumItemAdminSchema.parse(Object.fromEntries(formData.entries()));

    await addCurriculumItem(payload, session.user!.id);
    revalidatePath("/admin/curriculum");
    revalidatePath("/admin");
    revalidatePath("/courses");
    revalidatePath(`/courses/${payload.courseSlug}`);
    redirect(`/admin/curriculum?savedItem=${Date.now()}`);
  }

  async function updateOrderAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = curriculumItemOrderSchema.parse(Object.fromEntries(formData.entries()));

    await updateCurriculumItemOrder(payload, session.user!.id);
    revalidatePath("/admin/curriculum");
    revalidatePath("/admin");
    revalidatePath("/courses");
    redirect(`/admin/curriculum?ordered=${Date.now()}`);
  }

  return (
    <div className="content-stack admin-curriculum-page">
      <Card variant="highlighted">
        <Badge variant="new">Cursus</Badge>
        <h1>Gestion des cursus de formation</h1>
        <p className="muted">
          Créez un cursus autour d'un objectif pédagogique précis, puis ajoutez les vidéos,
          ressources, supports et contenus dans l'ordre exact de progression.
        </p>
        <div className="card-row">
          <span className="muted">{overview.length} cursus</span>
          <span className="muted">{itemsCount} élément(s) pédagogiques</span>
          <span className="muted">{catalog.videos.length} vidéo(s) disponibles</span>
        </div>
      </Card>

      <div className="two-column">
        <Card variant="glass">
          <Badge variant="premium">1. Créer le cursus</Badge>
          <h2>Définir l'objectif pédagogique</h2>
          <form action={saveCourseAction} className="form-stack">
            <CourseTitleSlugFields />
            <Input label="Niveau" name="level" placeholder="débutant" />
            <Input
              label="Audience tags"
              name="audienceProfessionTags"
              placeholder="manager,consultant,fondateur"
            />
            <NativeSelect
              defaultValue="member"
              label="Accès"
              name="accessPolicy"
              options={accessOptions}
            />
            <NativeSelect
              defaultValue="draft"
              label="Statut"
              name="status"
              options={statusOptions}
            />
            <Input
              label="Résumé"
              name="summary"
              placeholder="Objectif, résultat attendu et logique de progression."
              type="textarea"
            />
            <Button type="submit">Enregistrer le cursus</Button>
          </form>
        </Card>

        <Card variant="glass">
          <Badge variant="warning">2. Ajouter un élément</Badge>
          <h2>Composer le parcours dans l'ordre</h2>
          <p className="muted">
            Choisissez le cursus, le type d'élément et son ordre. Selon le type, sélectionnez une
            vidéo, une ressource, un support ou un contenu éditorial.
          </p>
          <form action={saveCurriculumItemAction} className="form-stack">
            <NativeSelect
              label="Cursus"
              name="courseSlug"
              options={withEmptyOption("Choisir un cursus", courseOptions)}
            />
            <NativeSelect
              defaultValue="video"
              label="Type d'élément"
              name="itemType"
              options={itemTypeOptions}
            />
            <Input label="Ordre" name="orderIndex" placeholder="0" />
            <NativeSelect
              defaultValue="draft"
              label="Statut"
              name="status"
              options={statusOptions}
            />
            <NativeSelect
              label="Vidéo"
              name="videoId"
              options={videoOptions}
            />
            <NativeSelect
              label="Ressource"
              name="resourceSlug"
              options={resourceOptions}
            />
            <NativeSelect
              label="Support"
              name="supportSlug"
              options={supportOptions}
            />
            <NativeSelect
              label="Contenu"
              name="siteContentSlug"
              options={contentOptions}
            />
            <Input label="Titre personnalisé" name="title" placeholder="Optionnel" />
            <Input
              label="Durée estimée (minutes)"
              name="estimatedMinutes"
              placeholder="15"
            />
            <Input
              label="Contenu libre"
              name="contentBody"
              placeholder="Consigne, synthèse ou contenu pédagogique rédigé directement."
              type="textarea"
            />
            <Button type="submit" variant="secondary">
              Ajouter au cursus
            </Button>
          </form>
        </Card>
      </div>

      {overview.length ? (
        <div className="feed-list">
          {overview.map((course) => (
            <Card key={course.id} variant="glass">
              <div className="card-row">
                <Badge variant="new">{course.level}</Badge>
                <Badge variant="default">{getStatusLabel(course.status)}</Badge>
              </div>
              <h2>{course.title}</h2>
              <p className="muted">
                {course.slug} · {course.accessPolicy}
              </p>
              <p className="muted">{course.summary}</p>

              <div className="feed-list">
                {course.modules.length ? (
                  course.modules.map((module) => (
                    <div key={module.id} className="quote-card">
                      <strong>Éléments pédagogiques ordonnés</strong>
                      <p className="muted">{module.lessons.length} élément(s) dans ce cursus.</p>
                      {module.lessons.length ? (
                        <div className="feed-list">
                          {module.lessons.map((lesson) => (
                            <div key={lesson.id} className="feed-row">
                              <div>
                                <strong>{lesson.title}</strong>
                                <p className="muted">
                                  {getItemTypeLabel(lesson.lessonType)} · {getStatusLabel(lesson.status)} · ordre{" "}
                                  {lesson.orderIndex}
                                </p>
                              </div>
                              <form action={updateOrderAction} className="card-row">
                                <input name="lessonId" type="hidden" value={lesson.id} />
                                <Input
                                  defaultValue={String(lesson.orderIndex)}
                                  label="Nouvel ordre"
                                  name="orderIndex"
                                  placeholder="0"
                                />
                                <Button type="submit" variant="outline">
                                  Changer l'ordre
                                </Button>
                              </form>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))
                ) : (
                  <p className="muted">Aucun élément pédagogique encore rattaché à ce cursus.</p>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <h2>Aucun cursus pour le moment</h2>
          <p className="muted">
            Commencez par créer un cursus, puis ajoutez les vidéos, ressources, supports et
            contenus dans l'ordre souhaité.
          </p>
        </Card>
      )}
    </div>
  );
}
