import { db } from "@/lib/db";
import { logWarn } from "@/lib/logging";
import {
  getYoutubeThumbnailUrl,
  resolveStoredVideoSource,
  type ManagedVideoSourceType
} from "@/lib/videos/source";

export type YoutubeVideoSummary = {
  accessPolicy?: string;
  category: "Actualités IA" | "Comment ça marche" | "Formations" | "Interviews";
  date: string;
  duration: string;
  id: string;
  isFormation: boolean;
  membersOnlyHint?: string;
  sourceType: ManagedVideoSourceType;
  sourceUrl?: string | null;
  thumbnailUrl?: string | null;
  title: string;
  videoId?: string | null;
};

type SeededVideoResult = {
  hasManagedVideos: boolean;
  videos: YoutubeVideoSummary[];
};

const fallbackVideos: YoutubeVideoSummary[] = [
  {
    category: "Actualités IA",
    date: "2026-04-18",
    duration: "12 min",
    id: "fallback-actualites-1",
    isFormation: false,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    thumbnailUrl: getYoutubeThumbnailUrl("dQw4w9WgXcQ"),
    title: "Les 5 annonces IA à comprendre cette semaine",
    videoId: "dQw4w9WgXcQ"
  },
  {
    category: "Formations",
    date: "2026-04-12",
    duration: "24 min",
    id: "fallback-formations-1",
    isFormation: true,
    membersOnlyHint: "Liste complète réservée aux membres",
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
    thumbnailUrl: getYoutubeThumbnailUrl("ysz5S6PUM-U"),
    title: "Créer son premier assistant IA sans coder",
    videoId: "ysz5S6PUM-U"
  },
  {
    category: "Comment ça marche",
    date: "2026-04-05",
    duration: "18 min",
    id: "fallback-comment-1",
    isFormation: false,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    thumbnailUrl: getYoutubeThumbnailUrl("jNQXAC9IVRw"),
    title: "Pourquoi les agents IA changent déjà le travail",
    videoId: "jNQXAC9IVRw"
  },
  {
    category: "Interviews",
    date: "2026-03-29",
    duration: "31 min",
    id: "fallback-interviews-1",
    isFormation: false,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=M7lc1UVf-VE",
    thumbnailUrl: getYoutubeThumbnailUrl("M7lc1UVf-VE"),
    title: "Construire une trajectoire IA depuis l'Afrique francophone",
    videoId: "M7lc1UVf-VE"
  }
];

function mapCategory(value: string): YoutubeVideoSummary["category"] {
  if (value === "formations") {
    return "Formations";
  }

  if (value === "interviews") {
    return "Interviews";
  }

  if (value === "comment_ca_marche") {
    return "Comment ça marche";
  }

  return "Actualités IA";
}

function isoDurationToLabel(duration?: string) {
  if (!duration) {
    return "Vidéo";
  }

  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) {
    return "Vidéo";
  }

  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  const totalMinutes = Math.max(1, hours * 60 + minutes + Math.round(seconds / 60));
  return `${totalMinutes} min`;
}

async function listSeededVideos({
  limit,
  publicOnly = false
}: {
  limit?: number;
  publicOnly?: boolean;
} = {}): Promise<SeededVideoResult | null> {
  try {
    const where = publicOnly ? { accessPolicy: "free", isMembersOnly: false } : undefined;
    const [videos, managedVideoCount] = await Promise.all([
      db.video.findMany({
        orderBy: [{ publishedAt: "desc" }],
        take: limit ?? 24,
        where
      }),
      db.video.count()
    ]);

    return {
      hasManagedVideos: managedVideoCount > 0,
      videos: videos.map((video) => {
      const resolved = resolveStoredVideoSource({
        sourceType: video.sourceType,
        sourceUrl: video.sourceUrl,
        thumbnailUrl: video.thumbnailUrl,
        youtubeId: video.youtubeId
      });

      return {
        category: mapCategory(video.category),
        date: video.publishedAt.toISOString().slice(0, 10),
        duration: video.durationSeconds
          ? `${Math.max(1, Math.round(video.durationSeconds / 60))} min`
          : "Vidéo",
        id: video.id,
        accessPolicy: video.accessPolicy,
        isFormation: video.isFormation,
        membersOnlyHint: video.isFormation ? "Liste complète réservée aux membres" : undefined,
        sourceType: resolved.sourceType,
        sourceUrl: resolved.sourceUrl,
        thumbnailUrl: resolved.thumbnailUrl,
        title: video.title,
        videoId: resolved.youtubeId
      };
      })
    };
  } catch (error) {
    logWarn("Seeded videos unavailable", {
      error: error instanceof Error ? error.message : "unknown"
    });
    return null;
  }
}

export async function listLatestYoutubeVideos(limit = 3): Promise<YoutubeVideoSummary[]> {
  const seeded = await listSeededVideos({ limit, publicOnly: true });
  if (seeded?.hasManagedVideos) {
    return seeded.videos.slice(0, limit);
  }

  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    return fallbackVideos.slice(0, limit);
  }

  try {
    const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
    searchUrl.searchParams.set("part", "snippet");
    searchUrl.searchParams.set("maxResults", String(limit));
    searchUrl.searchParams.set("q", "En Vol IA");
    searchUrl.searchParams.set("type", "video");
    searchUrl.searchParams.set("order", "date");
    searchUrl.searchParams.set("key", apiKey);

    const searchResponse = await fetch(searchUrl, { next: { revalidate: 3600 } });
    if (!searchResponse.ok) {
      throw new Error(`YouTube search failed: ${searchResponse.status}`);
    }

    const searchPayload = (await searchResponse.json()) as {
      items?: Array<{
        id?: { videoId?: string };
      }>;
    };
    const ids = (searchPayload.items ?? [])
      .map((item) => item.id?.videoId)
      .filter((item): item is string => Boolean(item));

    if (!ids.length) {
      return fallbackVideos.slice(0, limit);
    }

    const detailsUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
    detailsUrl.searchParams.set("part", "contentDetails,snippet");
    detailsUrl.searchParams.set("id", ids.join(","));
    detailsUrl.searchParams.set("key", apiKey);

    const detailsResponse = await fetch(detailsUrl, { next: { revalidate: 3600 } });
    if (!detailsResponse.ok) {
      throw new Error(`YouTube details failed: ${detailsResponse.status}`);
    }

    const detailsPayload = (await detailsResponse.json()) as {
      items?: Array<{
        contentDetails?: { duration?: string };
        id: string;
        snippet?: {
          publishedAt?: string;
          thumbnails?: { high?: { url?: string }; medium?: { url?: string } };
          title?: string;
        };
      }>;
    };

    return (detailsPayload.items ?? []).map((item, index) => ({
      category: index === 1 ? "Formations" : index === 2 ? "Comment ça marche" : "Actualités IA",
      date: item.snippet?.publishedAt?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
      duration: isoDurationToLabel(item.contentDetails?.duration),
      id: item.id,
      isFormation: index === 1,
      membersOnlyHint: index === 1 ? "Liste complète réservée aux membres" : undefined,
      sourceType: "youtube",
      sourceUrl: `https://www.youtube.com/watch?v=${item.id}`,
      thumbnailUrl:
        item.snippet?.thumbnails?.high?.url ??
        item.snippet?.thumbnails?.medium?.url ??
        getYoutubeThumbnailUrl(item.id),
      title: item.snippet?.title ?? "Nouvelle vidéo En Vol IA",
      videoId: item.id
    }));
  } catch (error) {
    logWarn("YouTube fallback used", {
      error: error instanceof Error ? error.message : "unknown"
    });
    return fallbackVideos.slice(0, limit);
  }
}

export async function listPublicVideos() {
  const seeded = await listSeededVideos({ limit: 48, publicOnly: true });
  if (seeded?.hasManagedVideos) {
    return seeded.videos;
  }

  return fallbackVideos;
}
