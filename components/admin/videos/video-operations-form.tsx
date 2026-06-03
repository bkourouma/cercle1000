"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type VideoOption = {
  label: string;
  value: string;
};

type VideoOperationsFormProps = {
  accessLevelOptions: VideoOption[];
  categoryOptions: VideoOption[];
};

const MAX_VIDEO_UPLOAD_BYTES = 128 * 1024 * 1024;
const MAX_VIDEO_UPLOAD_LABEL = "128 MB";

export function VideoOperationsForm({
  accessLevelOptions,
  categoryOptions
}: VideoOperationsFormProps) {
  const router = useRouter();
  const [sourceMode, setSourceMode] = useState<"link" | "upload">("link");
  const [resetVersion, setResetVersion] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const uploadedFile = formData.get("videoFile");

    if (sourceMode === "upload" && uploadedFile instanceof File && uploadedFile.size > MAX_VIDEO_UPLOAD_BYTES) {
      setError(
        `Le fichier vidéo dépasse la limite de ${MAX_VIDEO_UPLOAD_LABEL}. Utilisez un fichier plus léger ou un lien.`
      );
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/videos", {
        body: formData,
        method: "POST"
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "La vidéo n'a pas pu être enregistrée.");
      }

      form.reset();
      setSourceMode("link");
      setResetVersion((version) => version + 1);
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "La vidéo n'a pas pu être enregistrée.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="form-stack admin-video-form" key={resetVersion} onSubmit={handleSubmit}>
      <div className="toggle-pill admin-video-source-switch" role="group" aria-label="Source de la vidéo">
        <button
          aria-pressed={sourceMode === "link"}
          className={sourceMode === "link" ? "is-active" : undefined}
          onClick={() => setSourceMode("link")}
          type="button"
        >
          Lien vidéo
        </button>
        <button
          aria-pressed={sourceMode === "upload"}
          className={sourceMode === "upload" ? "is-active" : undefined}
          onClick={() => setSourceMode("upload")}
          type="button"
        >
          Vidéo locale
        </button>
      </div>
      <input name="sourceMode" type="hidden" value={sourceMode} />

      <div className="admin-video-form__grid admin-video-form__grid--balanced">
        {sourceMode === "link" ? (
          <label className="field" htmlFor="video-link">
            <span className="field-label">Lien vidéo</span>
            <input
              className="field-control field-control--file"
              id="video-link"
              name="videoLink"
              placeholder="https://www.youtube.com/watch?v=... ou https://mon-site/video.mp4"
              type="url"
            />
            <span className="field-hint">
              Accepte un lien YouTube ou un lien direct vers un fichier vidéo.
            </span>
          </label>
        ) : (
          <label className="field" htmlFor="video-file">
            <span className="field-label">Vidéo locale</span>
            <input
              accept="video/mp4,video/webm,video/ogg,video/quicktime"
              className="field-control field-control--file"
              id="video-file"
              name="videoFile"
              type="file"
            />
            <span className="field-hint">
              Téléversez un fichier local si la vidéo n'est pas hébergée ailleurs.
            </span>
          </label>
        )}

        <Input
          hint="Catégorise la vidéo dans le bon espace éditorial."
          label="Catégorie"
          name="category"
          options={categoryOptions}
          type="select"
        />
        <Input
          hint="Utilise les mêmes niveaux que les ressources : Libre, Membre ou Premium."
          label="Accès"
          name="accessLevel"
          options={accessLevelOptions}
          type="select"
        />
      </div>

      <Input
        hint="Sélectionnez la date visible dans le catalogue."
        label="Date de publication"
        name="publishedAt"
        type="date"
      />

      <Input
        hint="Titre visible dans le catalogue et sur les pages publiques."
        label="Titre public"
        name="title"
        placeholder="Titre public de la vidéo"
      />
      <Input
        hint="Résumé court affiché dans l'administration et les cartes si besoin."
        label="Description courte"
        name="description"
        placeholder="Quelques lignes pour contextualiser la vidéo."
        type="textarea"
      />

      <div className="admin-video-form__actions">
        <Button disabled={isSubmitting} type="submit" variant="accent">
          {isSubmitting ? "Enregistrement..." : "Enregistrer la vidéo"}
        </Button>
      </div>
      {error ? <span className="field-error">{error}</span> : null}
    </form>
  );
}
