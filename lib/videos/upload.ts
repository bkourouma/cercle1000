import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

function sanitizeStem(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "video";
}

function getExtension(file: File) {
  const fromName = path.extname(file.name).toLowerCase();
  if (fromName) {
    return fromName;
  }

  switch (file.type) {
    case "video/webm":
      return ".webm";
    case "video/ogg":
      return ".ogv";
    case "video/quicktime":
      return ".mov";
    default:
      return ".mp4";
  }
}

export async function saveLocalVideoUpload(input: {
  file: File | null;
  title: string;
}) {
  if (!input.file || !input.file.size) {
    return null;
  }

  const uploadDirectory = path.join(process.cwd(), "public", "uploads", "videos");
  const extension = getExtension(input.file);
  const stem = sanitizeStem(input.title || input.file.name.replace(/\.[^.]+$/, ""));
  const filename = `${stem}-${randomUUID().slice(0, 8)}${extension}`;
  const absolutePath = path.join(uploadDirectory, filename);
  const relativeUrl = `/uploads/videos/${filename}`;

  await mkdir(uploadDirectory, { recursive: true });
  await writeFile(absolutePath, Buffer.from(await input.file.arrayBuffer()));

  return {
    sourceType: "upload" as const,
    sourceUrl: relativeUrl,
    thumbnailUrl: null,
    youtubeId: null
  };
}
