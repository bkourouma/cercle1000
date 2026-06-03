import { db } from "@/lib/db";
import { queueNotification } from "@/lib/notifications/service";
import type { BlogPostAdminInput } from "@/lib/validation/admin";

function parseTags(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function resolvePublishedAt(input: BlogPostAdminInput, currentPublishedAt?: Date | null) {
  if (input.status !== "published") {
    return null;
  }

  return input.publishedAt ?? currentPublishedAt ?? new Date();
}

function getBlogPostData(input: BlogPostAdminInput, currentPublishedAt?: Date | null) {
  return {
    body: input.body,
    coverImageUrl: input.coverImageUrl ?? null,
    excerpt: input.excerpt,
    isSentAsNewsletter: input.isSentAsNewsletter,
    publishedAt: resolvePublishedAt(input, currentPublishedAt),
    slug: input.slug,
    status: input.status,
    tags: parseTags(input.tags),
    title: input.title
  };
}

export async function listAdminBlogPosts() {
  return db.blogPost.findMany({
    include: {
      author: {
        select: {
          email: true,
          id: true
        }
      }
    },
    orderBy: [{ publishedAt: "desc" }, { title: "asc" }]
  });
}

export async function deleteAdminBlogPost(blogPostId: string, actorUserId: string) {
  const post = await db.blogPost.delete({
    where: { id: blogPostId }
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_blog_deleted",
    payloadSummary: `Article supprimé : ${post.title}`
  });

  return post;
}

export async function upsertAdminBlogPost(input: BlogPostAdminInput, actorUserId: string) {
  if (input.blogPostId) {
    const currentPost = await db.blogPost.findUnique({
      select: { publishedAt: true },
      where: { id: input.blogPostId }
    });

    const post = await db.blogPost.update({
      data: getBlogPostData(input, currentPost?.publishedAt),
      where: { id: input.blogPostId }
    });

    await queueNotification({
      userId: actorUserId,
      channel: "in_app",
      type: "admin_blog_saved",
      payloadSummary: `Article mis à jour : ${post.title}`
    });

    return post;
  }

  const existingPost = await db.blogPost.findUnique({
    select: { id: true, publishedAt: true },
    where: { slug: input.slug }
  });

  if (existingPost) {
    const post = await db.blogPost.update({
      data: getBlogPostData(input, existingPost.publishedAt),
      where: { id: existingPost.id }
    });

    await queueNotification({
      userId: actorUserId,
      channel: "in_app",
      type: "admin_blog_saved",
      payloadSummary: `Article mis à jour : ${post.title}`
    });

    return post;
  }

  const post = await db.blogPost.create({
    data: {
      ...getBlogPostData(input),
      authorUserId: actorUserId
    }
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_blog_saved",
    payloadSummary: `Article enregistré : ${post.title}`
  });

  return post;
}
