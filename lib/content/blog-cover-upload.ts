import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

const allowedExtensions = new Set([".avif", ".gif", ".jpeg", ".jpg", ".png", ".webp"]);
const allowedMimeTypes = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp"
]);

function sanitizeStem(value: string) {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "blog-cover"
  );
}

function getValidatedExtension(file: File) {
  const extension = path.extname(file.name).toLowerCase();

  if (!allowedExtensions.has(extension) || !allowedMimeTypes.has(file.type)) {
    throw new Error("Veuillez téléverser une image au format JPG, PNG, WebP, GIF ou AVIF.");
  }

  return extension;
}

export async function saveLocalBlogCoverUpload(input: { file: File | null; title: string }) {
  if (!input.file || !input.file.size) {
    return null;
  }

  const uploadDirectory = path.join(process.cwd(), "public", "uploads", "blog");
  const extension = getValidatedExtension(input.file);
  const stem = sanitizeStem(input.title || input.file.name.replace(/\.[^.]+$/, ""));
  const filename = `${stem}-${randomUUID().slice(0, 8)}${extension}`;
  const absolutePath = path.join(uploadDirectory, filename);
  const relativeUrl = `/uploads/blog/${filename}`;

  await mkdir(uploadDirectory, { recursive: true });
  await writeFile(absolutePath, Buffer.from(await input.file.arrayBuffer()));

  return {
    url: relativeUrl
  };
}

export async function deleteLocalBlogCoverUpload(coverImageUrl?: string | null) {
  if (!coverImageUrl?.startsWith("/uploads/blog/")) {
    return;
  }

  const filename = path.basename(coverImageUrl);
  const uploadPath = path.join(process.cwd(), "public", "uploads", "blog", filename);

  try {
    await unlink(uploadPath);
  } catch {
    // The article should still be saved or deleted if the old local image is already gone.
  }
}
