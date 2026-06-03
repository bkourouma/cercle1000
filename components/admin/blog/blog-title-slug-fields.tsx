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

type BlogTitleSlugFieldsProps = {
  children: ReactNode;
  initialSlug?: string;
  initialTitle?: string;
};

export function BlogTitleSlugFields({
  children,
  initialSlug = "",
  initialTitle = ""
}: BlogTitleSlugFieldsProps) {
  const [title, setTitle] = useState(initialTitle);
  const [slug, setSlug] = useState(initialSlug);
  const [hasEditedSlug, setHasEditedSlug] = useState(Boolean(initialSlug));

  return (
    <>
      <Input
        hint="Titre visible sur la page blog et dans l'article public."
        label="Titre de l'article"
        name="title"
        onChange={(event) => {
          const nextTitle = event.target.value;
          setTitle(nextTitle);

          if (!hasEditedSlug) {
            setSlug(createSlug(nextTitle));
          }
        }}
        placeholder="Comment utiliser l'IA au travail sans perdre le sens"
        required
        value={title}
      />

      <div className="admin-blog-form__grid admin-blog-form__grid--balanced">
        <Input
          hint="Identifiant public de l'article, utilisé dans l'URL."
          label="Slug"
          name="slug"
          onChange={(event) => {
            setHasEditedSlug(true);
            setSlug(createSlug(event.target.value));
          }}
          placeholder="utiliser-ia-au-travail"
          required
          value={slug}
        />
        {children}
      </div>
    </>
  );
}
