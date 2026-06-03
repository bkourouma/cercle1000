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

export function CourseTitleSlugFields() {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [hasEditedSlug, setHasEditedSlug] = useState(false);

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
        placeholder="Automatiser sa veille IA"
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
        placeholder="automatiser-veille-ia"
        required
        value={slug}
      />
    </>
  );
}
