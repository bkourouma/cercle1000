import { revalidatePath } from "next/cache";

import {
  CommunityFeed,
  CommunityNotificationList,
  PostComposer,
  ReplyThread,
  TopicFilter
} from "@/components/member/community";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { communityRepository } from "@/lib/community/community-repository";
import { getCommunityFeed } from "@/lib/community/feed-service";
import { createCommunityPost, createCommunityReply } from "@/lib/community/posting-service";
import { listUserNotifications } from "@/lib/notifications/service";
import {
  createCommunityPostSchema,
  createCommunityReplySchema
} from "@/lib/validation/community";

type CommunityPageProps = {
  searchParams?: Promise<{
    post?: string;
    topic?: string;
  }>;
};

function mapActivePost(
  post:
    | Awaited<ReturnType<typeof communityRepository.findPostById>>
    | null
    | undefined
) {
  if (!post || post.visibilityStatus !== "published") {
    return null;
  }

  return {
    authorLabel: communityRepository.mapAuthorLabel(post.author),
    body: post.body,
    id: post.id,
    latestReplies: post.replies.map((reply) => ({
      authorLabel: communityRepository.mapAuthorLabel(reply.author),
      body: reply.body,
      id: reply.id
    })),
    title: post.title
  };
}

export default async function CommunityPage(props: CommunityPageProps) {
  const session = await requireSession("member_free");
  const searchParams = props.searchParams ? await props.searchParams : {};
  const [feed, notifications, activePostRecord] = await Promise.all([
    getCommunityFeed(searchParams.topic),
    listUserNotifications(session.user!.id),
    searchParams.post ? communityRepository.findPostById(searchParams.post) : Promise.resolve(null)
  ]);

  const activePost = mapActivePost(activePostRecord);
  const communityNotifications = notifications
    .filter((item) => item.type.startsWith("community_"))
    .map((item) => ({
      actionUrl: item.actionUrl,
      id: item.id,
      payloadSummary: item.payloadSummary,
      type: item.type
    }));

  async function createPostAction(formData: FormData) {
    "use server";

    const session = await requireSession("member_free");
    const payload = createCommunityPostSchema.parse({
      body: String(formData.get("body") ?? ""),
      title: String(formData.get("title") ?? ""),
      topicSlugs: formData.getAll("topicSlugs").map(String).filter(Boolean)
    });

    await createCommunityPost(session.user!.id, payload);
    revalidatePath("/communaute");
    revalidatePath("/dashboard");
    revalidatePath("/notifications");
    revalidatePath("/admin/community");
    revalidatePath("/admin/analytics");
  }

  async function createReplyAction(formData: FormData) {
    "use server";

    const session = await requireSession("member_free");
    const postId = String(formData.get("postId") ?? "");
    const payload = createCommunityReplySchema.parse({
      body: String(formData.get("body") ?? "")
    });

    await createCommunityReply(session.user!.id, postId, payload);
    revalidatePath("/communaute");
    revalidatePath("/dashboard");
    revalidatePath("/notifications");
    revalidatePath("/admin/community");
    revalidatePath("/admin/analytics");
  }

  return (
    <div className="content-stack">
      <Card variant="highlighted">
        <Badge variant="new">Communaute</Badge>
        <h1>Le feed des membres en action</h1>
        <p className="muted">
          Partagez des retours terrain, posez vos questions et revenez directement dans la bonne
          discussion depuis vos notifications.
        </p>
      </Card>

      <TopicFilter activeTopic={searchParams.topic} topics={feed.topics} />

      <div className="two-column">
        <PostComposer action={createPostAction} topics={feed.topics} />
        <CommunityNotificationList items={communityNotifications} />
      </div>

      <div className="two-column">
        <CommunityFeed activePostId={activePost?.id} items={feed.items} />
        <ReplyThread action={createReplyAction} activePost={activePost} />
      </div>
    </div>
  );
}
