"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ResourceOperationsFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  initialResource?: {
    accessPolicy: string;
    assetUrl: string;
    contentBody?: string | null;
    deliveryMode: string;
    description?: string | null;
    format: string;
    id: string;
    professionTags: string;
    resourceType: string;
    slug: string;
    status: string;
    themeTags: string;
    title: string;
  } | null;
  submitLabel?: string;
};

type DeliveryMode = "text" | "file" | "link";
type ResourceFormat = "text" | "txt" | "pdf" | "word" | "powerpoint" | "link";

const accessOptions = [
  { label: "Libre", value: "free" },
  { label: "Membre", value: "member" },
  { label: "Premium", value: "premium" }
];

const statusOptions = [
  { label: "Brouillon", value: "draft" },
  { label: "Publié", value: "published" },
  { label: "Archivé", value: "archived" }
];

const deliveryOptions: Array<{ label: string; value: DeliveryMode }> = [
  { label: "Texte intégré", value: "text" },
  { label: "Fichier", value: "file" },
  { label: "Lien externe", value: "link" }
];

const formatOptionsByMode: Record<DeliveryMode, Array<{ label: string; value: ResourceFormat }>> = {
  file: [
    { label: "Texte (.txt)", value: "txt" },
    { label: "PDF", value: "pdf" },
    { label: "Word", value: "word" },
    { label: "PowerPoint", value: "powerpoint" }
  ],
  link: [{ label: "Lien", value: "link" }],
  text: [{ label: "Texte à lire", value: "text" }]
};

const defaultFormatByMode: Record<DeliveryMode, ResourceFormat> = {
  file: "pdf",
  link: "link",
  text: "text"
};

const fileAcceptByFormat: Record<Exclude<ResourceFormat, "text" | "link">, string> = {
  pdf: ".pdf,application/pdf",
  powerpoint:
    ".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation",
  txt: ".txt,text/plain",
  word:
    ".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
};

function createSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function SelectField({
  defaultValue,
  hint,
  label,
  name,
  onChange,
  options,
  value
}: {
  defaultValue?: string;
  hint?: string;
  label: string;
  name: string;
  onChange?: (value: string) => void;
  options: Array<{ label: string; value: string }>;
  value?: string;
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <select
        className="field-control"
        defaultValue={value == null ? defaultValue : undefined}
        name={name}
        onChange={(event) => onChange?.(event.target.value)}
        value={value}
      >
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

function asDeliveryMode(value?: string): DeliveryMode {
  return value === "file" || value === "link" || value === "text" ? value : "text";
}

function asResourceFormat(value?: string): ResourceFormat {
  return value === "txt" ||
    value === "pdf" ||
    value === "word" ||
    value === "powerpoint" ||
    value === "link" ||
    value === "text"
    ? value
    : "text";
}

export function ResourceOperationsForm({
  action,
  initialResource,
  submitLabel = "Enregistrer la ressource"
}: ResourceOperationsFormProps) {
  const initialDeliveryMode = asDeliveryMode(initialResource?.deliveryMode);
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>(initialDeliveryMode);
  const [format, setFormat] = useState<ResourceFormat>(
    asResourceFormat(initialResource?.format ?? defaultFormatByMode[initialDeliveryMode])
  );
  const [title, setTitle] = useState(initialResource?.title ?? "");
  const [slug, setSlug] = useState(initialResource?.slug ?? "");
  const [hasEditedSlug, setHasEditedSlug] = useState(Boolean(initialResource?.slug));

  const formatOptions = useMemo(() => formatOptionsByMode[deliveryMode], [deliveryMode]);
  const fileAccept =
    deliveryMode === "file" ? fileAcceptByFormat[format as Exclude<ResourceFormat, "text" | "link">] : undefined;

  return (
    <form action={action} className="form-stack admin-resource-form">
      {initialResource ? <input name="resourceId" type="hidden" value={initialResource.id} /> : null}
      <div className="admin-resource-form__grid admin-resource-form__grid--balanced">
        <Input
          hint="Titre visible dans la bibliothèque membre et dans l'administration."
          label="Titre public"
          name="title"
          onChange={(event) => {
            const nextTitle = event.target.value;
            setTitle(nextTitle);

            if (!hasEditedSlug) {
              setSlug(createSlug(nextTitle));
            }
          }}
          placeholder="Guide de cadrage IA pour décideurs"
          value={title}
        />
        <Input
          hint="Généré automatiquement depuis le titre, puis modifiable si besoin."
          label="Slug"
          name="slug"
          onChange={(event) => {
            setHasEditedSlug(true);
            setSlug(createSlug(event.target.value));
          }}
          placeholder="guide-cadrage-ia-decideurs"
          value={slug}
        />
        <Input
          defaultValue={initialResource?.resourceType}
          hint="Exemples : guide, checklist, template, note, replay."
          label="Type de ressource"
          name="resourceType"
          placeholder="guide"
        />
      </div>

      <div className="admin-resource-form__grid admin-resource-form__grid--balanced">
        <SelectField
          hint="Choisissez si la ressource est lue sur place, téléchargée ou ouverte sur un site externe."
          label="Mode de diffusion"
          name="deliveryMode"
          onChange={(value) => {
            const nextMode = value as DeliveryMode;
            setDeliveryMode(nextMode);
            setFormat(defaultFormatByMode[nextMode]);
          }}
          options={deliveryOptions}
          value={deliveryMode}
        />
        <SelectField
          hint="Le format s'adapte au mode de diffusion choisi."
          label="Format"
          name="format"
          onChange={(value) => setFormat(value as ResourceFormat)}
          options={formatOptions}
          value={format}
        />
        <SelectField
          defaultValue={initialResource?.accessPolicy ?? "member"}
          hint="Définit qui peut voir cette ressource dans l'espace membre."
          label="Accès"
          name="accessPolicy"
          options={accessOptions}
        />
      </div>

      <div className="admin-resource-form__grid admin-resource-form__grid--balanced">
        <SelectField
          defaultValue={initialResource?.status ?? "draft"}
          hint="Commencez en brouillon si le contenu n'est pas encore prêt."
          label="Statut"
          name="status"
          options={statusOptions}
        />
        <Input
          defaultValue={initialResource?.professionTags}
          hint="Optionnel. Liste séparée par des virgules. Exemple : dirigeant,manager,consultant."
          label="Tags métiers"
          name="professionTags"
          placeholder="dirigeant,manager,consultant"
        />
        <Input
          defaultValue={initialResource?.themeTags}
          hint="Optionnel. Liste séparée par des virgules. Exemple : automatisation,stratégie,formation."
          label="Tags thématiques"
          name="themeTags"
          placeholder="automatisation,stratégie,formation"
        />
      </div>

      <Input
        defaultValue={initialResource?.description ?? undefined}
        hint="Résumé optionnel affiché dans les cartes de la bibliothèque."
        label="Résumé"
        name="description"
        placeholder="Quelques lignes pour expliquer à quoi sert cette ressource et dans quel contexte l'utiliser."
        rows={4}
        type="textarea"
      />

      <div className="admin-resource-delivery-panel">
        <div className="section-stack" style={{ gap: "0.35rem" }}>
          <h3>Contenu principal</h3>
          <p className="muted">
            {deliveryMode === "text"
              ? "Le texte sera lisible directement dans l'espace membre."
              : deliveryMode === "file"
                ? "Le document sera téléversé localement et ouvert depuis la bibliothèque."
                : "Le bouton de la ressource redirigera vers un lien externe."}
          </p>
        </div>

        {deliveryMode === "text" ? (
          <Input
            defaultValue={initialResource?.contentBody ?? undefined}
            hint="Collez ici le contenu intégral de la ressource. Les retours à la ligne seront conservés."
            label="Texte de la ressource"
            name="contentBody"
            placeholder="Introduction, plan d'action, checklist ou note opérative."
            rows={14}
            type="textarea"
          />
        ) : null}

        {deliveryMode === "file" ? (
          <>
            {initialResource?.assetUrl ? (
              <input name="assetUrl" type="hidden" value={initialResource.assetUrl} />
            ) : null}
            <label className="field" htmlFor="resource-file">
              <span className="field-label">Document à téléverser</span>
              <input
                accept={fileAccept}
                className="field-control field-control--file"
                id="resource-file"
                name="resourceFile"
                type="file"
              />
              <span className="field-hint">
                {initialResource?.assetUrl
                  ? "Ajoutez un nouveau fichier uniquement si vous voulez remplacer le document actuel."
                  : "Formats acceptés selon votre choix : texte, PDF, Word ou PowerPoint."}
              </span>
            </label>
          </>
        ) : null}

        {deliveryMode === "link" ? (
          <label className="field" htmlFor="resource-link">
            <span className="field-label">Lien externe</span>
            <input
              className="field-control"
              defaultValue={deliveryMode === "link" ? initialResource?.assetUrl : undefined}
              id="resource-link"
              name="assetUrl"
              placeholder="https://exemple.com/ressource"
              type="url"
            />
            <span className="field-hint">
              Utilisez un lien direct vers une page, un document hébergé ou un drive partagé.
            </span>
          </label>
        ) : null}
      </div>

      <div className="admin-resource-tips">
        <div className="admin-resource-tip">
          <span>Texte intégré</span>
          <strong>Idéal pour des notes opératoires, scripts, checklists et consignes à lire rapidement.</strong>
        </div>
        <div className="admin-resource-tip">
          <span>Fichier</span>
          <strong>Utilisez-le pour des livrables téléchargeables comme PDF, Word, PowerPoint ou .txt.</strong>
        </div>
        <div className="admin-resource-tip">
          <span>Lien</span>
          <strong>Pratique pour pointer vers un Notion, un Google Doc, un dossier drive ou une page partenaire.</strong>
        </div>
      </div>

      <div className="admin-resource-form__actions">
        <Button type="submit" variant="accent">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
