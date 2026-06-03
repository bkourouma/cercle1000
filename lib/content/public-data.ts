import { db } from "@/lib/db";

import {
  editorialFallbackPosts,
  fallbackMasterclasses,
  type EditorialFallbackPost,
  type PublicMasterclassFallback
} from "./public-site";

export type PublicEditorialPost = {
  body?: string;
  category: string;
  coverImageUrl?: string | null;
  excerpt: string;
  publishedAt: Date | null;
  readTime: string;
  slug: string;
  tags: string[];
  title: string;
};

function estimateReadTime(value: string) {
  const words = value.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(3, Math.ceil(words / 180));
  return `${minutes} min`;
}

function normalizeFallbackPost(post: EditorialFallbackPost): PublicEditorialPost {
  return {
    body: post.body,
    category: post.category,
    coverImageUrl: null,
    excerpt: post.excerpt,
    publishedAt: post.publishedAt,
    readTime: post.readTime,
    slug: post.slug,
    tags: post.tags,
    title: post.title
  };
}

export async function listPublishedPosts(limit?: number): Promise<PublicEditorialPost[]> {
  try {
    const posts = await db.blogPost.findMany({
      orderBy: [{ publishedAt: "desc" }],
      select: {
        body: true,
        coverImageUrl: true,
        excerpt: true,
        publishedAt: true,
        slug: true,
        tags: true,
        title: true
      },
      take: limit,
      where: { status: "published" }
    });

    if (posts.length) {
      return posts.map((post) => ({
        body: post.body,
        category: post.tags?.[0] ?? "Décryptages",
        coverImageUrl: post.coverImageUrl,
        excerpt: post.excerpt,
        publishedAt: post.publishedAt,
        readTime: estimateReadTime(post.body),
        slug: post.slug,
        tags: post.tags,
        title: post.title
      }));
    }
  } catch {
    return editorialFallbackPosts.slice(0, limit ?? editorialFallbackPosts.length).map(normalizeFallbackPost);
  }

  return editorialFallbackPosts.slice(0, limit ?? editorialFallbackPosts.length).map(normalizeFallbackPost);
}

export async function getPublishedPostBySlug(slug: string): Promise<PublicEditorialPost | null> {
  try {
    const post = await db.blogPost.findUnique({
      where: { slug }
    });

    if (post?.status === "published") {
      return {
        body: post.body,
        category: post.tags?.[0] ?? "Décryptages",
        coverImageUrl: post.coverImageUrl,
        excerpt: post.excerpt,
        publishedAt: post.publishedAt,
        readTime: estimateReadTime(post.body),
        slug: post.slug,
        tags: post.tags,
        title: post.title
      };
    }
  } catch {
    const fallbackPost = editorialFallbackPosts.find((item) => item.slug === slug);
    return fallbackPost ? normalizeFallbackPost(fallbackPost) : null;
  }

  const fallbackPost = editorialFallbackPosts.find((item) => item.slug === slug);
  return fallbackPost ? normalizeFallbackPost(fallbackPost) : null;
}

export async function listPublicMasterclasses(limit?: number): Promise<PublicMasterclassFallback[]> {
  try {
    const items = await db.masterclass.findMany({
      orderBy: [{ scheduledAt: "asc" }],
      take: limit ?? 24
    });

    if (items.length) {
      return items.map((item) => ({
        currency: item.currency,
        description: item.description,
        durationLabel: item.status === "replay_available" ? "Replay disponible" : "Session premium",
        formatLabel: item.status === "replay_available" ? "Replay" : "Live",
        instructorName: item.instructorName,
        price: Number(item.price),
        registrationUrl: item.registrationUrl,
        replayUrl: item.replayUrl,
        scheduledAt: item.scheduledAt,
        seatsLabel: item.status === "upcoming" ? "Places limitées" : "Accès selon disponibilité",
        slug: item.slug,
        status: item.status,
        theme: item.theme,
        title: item.title
      }));
    }
  } catch {
    return fallbackMasterclasses.slice(0, limit ?? fallbackMasterclasses.length);
  }

  return fallbackMasterclasses.slice(0, limit ?? fallbackMasterclasses.length);
}
