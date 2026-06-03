"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import { Input } from "@/components/ui/input";

function createSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ContentTitleSlugFields({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [hasEditedSlug, setHasEditedSlug] = useState(false);

  return (
    <>
      <Input
        hint="Titre visible dans le back-office et dans la zone publique concernée."
        label="Titre public"
        name="title"
        onChange={(event) => {
          const nextTitle = event.target.value;
          setTitle(nextTitle);

          if (!hasEditedSlug) {
            setSlug(createSlug(nextTitle));
          }
        }}
        placeholder="Passez à l'action avec l'IA"
        required
        value={title}
      />

      <div className="admin-content-form__grid admin-content-form__grid--balanced">
        <Input
          hint="Identifiant stable utilisé dans l'URL ou la configuration."
          label="Slug"
          name="slug"
          onChange={(event) => {
            setHasEditedSlug(true);
            setSlug(createSlug(event.target.value));
          }}
          placeholder="homepage-hero"
          required
          value={slug}
        />
        {children}
      </div>
    </>
  );
}
