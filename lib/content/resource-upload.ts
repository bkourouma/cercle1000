import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

type UploadableResourceFormat = "txt" | "pdf" | "word" | "powerpoint";

const extensionsByFormat: Record<UploadableResourceFormat, string[]> = {
  pdf: [".pdf"],
  powerpoint: [".ppt", ".pptx"],
  txt: [".txt"],
  word: [".doc", ".docx"]
};

function sanitizeStem(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "resource";
}

function getValidatedExtension(file: File, format: UploadableResourceFormat) {
  const extension = path.extname(file.name).toLowerCase();

  if (extensionsByFormat[format].includes(extension)) {
    return extension;
  }

    throw new Error("Le format du fichier ne correspond pas au type de document sélectionné.");
}

export async function saveLocalResourceUpload(input: {
  file: File | null;
  format: UploadableResourceFormat;
  title: string;
}) {
  if (!input.file || !input.file.size) {
    return null;
  }

  const uploadDirectory = path.join(process.cwd(), "public", "uploads", "resources");
  const extension = getValidatedExtension(input.file, input.format);
  const stem = sanitizeStem(input.title || input.file.name.replace(/\.[^.]+$/, ""));
  const filename = `${stem}-${randomUUID().slice(0, 8)}${extension}`;
  const absolutePath = path.join(uploadDirectory, filename);
  const relativeUrl = `/uploads/resources/${filename}`;

  await mkdir(uploadDirectory, { recursive: true });
  await writeFile(absolutePath, Buffer.from(await input.file.arrayBuffer()));

  return {
    format: input.format,
    url: relativeUrl
  };
}
