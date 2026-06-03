"use client";

import { Play } from "lucide-react";
import { useState } from "react";

import type { ManagedVideoSourceType } from "@/lib/videos/source";
import { resolveStoredVideoSource } from "@/lib/videos/source";

type YoutubeFacadeProps = {
  sourceType?: ManagedVideoSourceType;
  sourceUrl?: string | null;
  thumbnailUrl?: string | null;
  title: string;
  videoId?: string | null;
};

export function YoutubeFacade({
  sourceType,
  sourceUrl,
  thumbnailUrl,
  title,
  videoId
}: YoutubeFacadeProps) {
  const [loaded, setLoaded] = useState(false);
  const resolved = resolveStoredVideoSource({
    sourceType,
    sourceUrl,
    thumbnailUrl,
    youtubeId: videoId
  });

  if (loaded) {
    if (resolved.sourceType === "youtube" && resolved.youtubeId) {
      return (
        <iframe
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="youtube-frame"
          src={`https://www.youtube.com/embed/${resolved.youtubeId}?autoplay=1`}
          title={title}
        />
      );
    }

    if (resolved.sourceUrl) {
      return (
        <video
          className="youtube-frame"
          controls
          preload="metadata"
          src={resolved.sourceUrl}
          title={title}
        />
      );
    }
  }

  return (
    <button
      aria-label={`Lire la vidéo ${title}`}
      className="youtube-facade"
      onClick={() => setLoaded(true)}
      style={resolved.thumbnailUrl ? { backgroundImage: `url(${resolved.thumbnailUrl})` } : undefined}
      type="button"
    >
      <span className="youtube-facade__scrim" />
      <span className="youtube-facade__play">
        <Play fill="currentColor" size={24} />
      </span>
    </button>
  );
}
