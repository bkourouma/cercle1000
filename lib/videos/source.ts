export type ManagedVideoSourceType = "youtube" | "external" | "upload";

const YOUTUBE_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

export function getYoutubeThumbnailUrl(youtubeId?: string | null) {
  return youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg` : null;
}

export function extractYoutubeId(input: string) {
  const value = input.trim();

  if (!value) {
    return null;
  }

  if (YOUTUBE_ID_PATTERN.test(value)) {
    return value;
  }

  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0] ?? "";
      return YOUTUBE_ID_PATTERN.test(id) ? id : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      const watchId = url.searchParams.get("v");
      if (watchId && YOUTUBE_ID_PATTERN.test(watchId)) {
        return watchId;
      }

      const pathSegments = url.pathname.split("/").filter(Boolean);
      const candidate = pathSegments.at(-1) ?? "";
      return YOUTUBE_ID_PATTERN.test(candidate) ? candidate : null;
    }
  } catch {
    return null;
  }

  return null;
}

export function resolveVideoSourceFromLink(link: string) {
  const trimmedLink = link.trim();

  if (!trimmedLink) {
    return null;
  }

  const youtubeId = extractYoutubeId(trimmedLink);

  if (youtubeId) {
    return {
      sourceType: "youtube" as const,
      sourceUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
      thumbnailUrl: getYoutubeThumbnailUrl(youtubeId),
      youtubeId
    };
  }

  return {
    sourceType: "external" as const,
    sourceUrl: trimmedLink,
    thumbnailUrl: null,
    youtubeId: null
  };
}

export function resolveStoredVideoSource(input: {
  sourceType?: ManagedVideoSourceType | null;
  sourceUrl?: string | null;
  thumbnailUrl?: string | null;
  youtubeId?: string | null;
}) {
  const normalizedSourceType =
    input.sourceType ?? (input.youtubeId ? "youtube" : input.sourceUrl?.startsWith("/uploads/") ? "upload" : "external");
  const normalizedYoutubeId = input.youtubeId ?? extractYoutubeId(input.sourceUrl ?? "");
  const normalizedSourceUrl =
    input.sourceUrl ?? (normalizedYoutubeId ? `https://www.youtube.com/watch?v=${normalizedYoutubeId}` : null);
  const normalizedThumbnailUrl =
    input.thumbnailUrl ?? getYoutubeThumbnailUrl(normalizedYoutubeId);

  return {
    sourceType: normalizedSourceType,
    sourceUrl: normalizedSourceUrl,
    thumbnailUrl: normalizedThumbnailUrl,
    youtubeId: normalizedYoutubeId
  };
}

export function getManagedVideoSourceLabel(sourceType: ManagedVideoSourceType) {
  switch (sourceType) {
    case "upload":
      return "Fichier local";
    case "external":
      return "Lien externe";
    case "youtube":
    default:
      return "YouTube";
  }
}
