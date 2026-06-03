import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockDb } = vi.hoisted(() => ({
  mockDb: {
    video: {
      count: vi.fn(),
      findMany: vi.fn()
    }
  }
}));

vi.mock("@/lib/db", () => ({
  db: mockDb
}));

vi.mock("@/lib/logging", () => ({
  logWarn: vi.fn()
}));

function makeVideo(overrides: Record<string, unknown> = {}) {
  return {
    accessPolicy: "free",
    category: "actualites_ia",
    durationSeconds: null,
    id: "video-1",
    isFormation: false,
    isMembersOnly: false,
    publishedAt: new Date("2026-05-01T00:00:00.000Z"),
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    thumbnailUrl: null,
    title: "Video libre",
    youtubeId: "dQw4w9WgXcQ",
    ...overrides
  };
}

describe("public video listings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("queries only free non-member videos for the public catalog", async () => {
    mockDb.video.findMany.mockResolvedValue([makeVideo()]);
    mockDb.video.count.mockResolvedValue(3);

    const { listPublicVideos } = await import("@/lib/youtube");
    const videos = await listPublicVideos();

    expect(mockDb.video.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        take: 48,
        where: {
          accessPolicy: "free",
          isMembersOnly: false
        }
      })
    );
    expect(videos).toHaveLength(1);
    expect(videos[0]?.accessPolicy).toBe("free");
  });

  it("does not fall back to demo videos when managed videos exist but none are public", async () => {
    mockDb.video.findMany.mockResolvedValue([]);
    mockDb.video.count.mockResolvedValue(2);

    const { listPublicVideos } = await import("@/lib/youtube");

    await expect(listPublicVideos()).resolves.toEqual([]);
  });
});
