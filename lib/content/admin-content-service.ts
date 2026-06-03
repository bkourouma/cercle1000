import { db } from "@/lib/db";
import { queueNotification } from "@/lib/notifications/service";
import type { SiteContentAdminInput } from "@/lib/validation/admin";

export async function listManagedContent() {
  const [siteContent, blogPosts] = await Promise.all([
    db.siteContent.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }]
    }),
    db.blogPost.findMany({
      orderBy: [{ publishedAt: "desc" }]
    })
  ]);

  return [
    ...siteContent.map((item) => ({
      audienceScope: item.audienceScope,
      id: item.id,
      slug: item.slug,
      sortOrder: item.sortOrder,
      source: "site" as const,
      title: item.title,
      type: item.contentType,
      status: item.status
    })),
    ...blogPosts.map((item) => ({
      audienceScope: "free",
      id: item.id,
      slug: item.slug,
      sortOrder: null,
      source: "blog" as const,
      title: item.title,
      type: "blog",
      status: item.status
    }))
  ];
}

export async function upsertSiteContent(input: SiteContentAdminInput, actorUserId: string) {
  const content = await db.siteContent.upsert({
    where: { slug: input.slug },
    update: {
      audienceScope: input.audienceScope,
      body: input.body,
      contentType: input.contentType,
      sortOrder: input.sortOrder,
      status: input.status,
      title: input.title
    },
    create: {
      audienceScope: input.audienceScope,
      body: input.body,
      contentType: input.contentType,
      slug: input.slug,
      sortOrder: input.sortOrder,
      status: input.status,
      title: input.title
    }
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_content_saved",
    payloadSummary: `Contenu enregistré : ${content.title}`
  });

  return content;
}
