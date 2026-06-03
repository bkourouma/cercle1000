"use client";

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

export function EventTitleSlugFields(props: { slug?: string; title?: string }) {
  const [title, setTitle] = useState(props.title ?? "");
  const [slug, setSlug] = useState(props.slug ?? "");
  const [hasEditedSlug, setHasEditedSlug] = useState(Boolean(props.slug));

  return (
    <>
      <Input
        label="Titre"
        name="title"
        onChange={(event) => {
          const nextTitle = event.target.value;
          setTitle(nextTitle);

          if (!hasEditedSlug) {
            setSlug(createSlug(nextTitle));
          }
        }}
        required
        value={title}
      />
      <Input
        label="Slug"
        name="slug"
        onChange={(event) => {
          setHasEditedSlug(true);
          setSlug(createSlug(event.target.value));
        }}
        required
        value={slug}
      />
    </>
  );
}
