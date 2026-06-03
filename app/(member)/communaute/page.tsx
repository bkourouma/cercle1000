import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  CommunityFeed,
  CommunityNotificationList,
  PostComposer,
  ReplyThread,
  TopicFilter
} from "@/components/member/community";
import { Avatar } from "@/components/ui/avatar";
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

const levels = ["Bronze", "Argent", "Or", "Platine"] as const;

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

  const activeMembers = Array.from(new Set(feed.items.map((item) => item.authorLabel)))
    .slice(0, 4)
    .map((authorLabel, index) => ({
      authorLabel,
      level: levels[index % levels.length]
    }));

  async function createPostAction(formData: FormData) {
    "use server";

    const session = await requireSession("member_free");
    const payload = createCommunityPostSchema.parse({
      body: String(formData.get("body") ?? ""),
      title: String(formData.get("title") ?? ""),
      topicSlugs: formData.getAll("topicSlugs").map(String).filter(Boolean)
    });

    const post = await createCommunityPost(session.user!.id, payload);
    revalidatePath("/communaute");
    revalidatePath("/dashboard");
    revalidatePath("/notifications");
    revalidatePath("/admin/community");
    revalidatePath("/admin");
    redirect(`/communaute?post=${post.id}&posted=${Date.now()}#discussion-${post.id}`);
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
    revalidatePath("/admin");
    redirect(`/communaute?post=${postId}&replied=${Date.now()}#reply-${postId}`);
  }

  return (
    <div className="content-stack member-community-page">
      <Card variant="highlighted">
        <Badge dot variant="new">
          Communauté
        </Badge>
        <h1>Le feed des membres en action</h1>
        <p className="muted">
          Partagez des retours terrain, posez vos questions et revenez directement dans la bonne
          discussion depuis vos notifications.
        </p>
      </Card>

      <TopicFilter activeTopic={searchParams.topic} topics={feed.topics} />

      <div className="two-column community-page-grid">
        <div className="content-stack">
          <PostComposer action={createPostAction} topics={feed.topics} />
          <CommunityFeed activePostId={activePost?.id} items={feed.items} />
        </div>

        <div className="content-stack">
          <CommunityNotificationList items={communityNotifications} />
          <Card variant="glass">
            <div className="panel-header">
              <Badge dot variant="level">
                Membres actifs
              </Badge>
              <h2>Leaders de la semaine</h2>
            </div>
            <div className="feed-list">
              {activeMembers.map((member) => (
                <div key={member.authorLabel} className="feed-row">
                  <div className="feed-item__header">
                    <Avatar fallback={member.authorLabel} size="sm" status="online" />
                    <strong>{member.authorLabel}</strong>
                  </div>
                  <Badge variant="level">{member.level}</Badge>
                </div>
              ))}
            </div>
          </Card>
          <ReplyThread action={createReplyAction} activePost={activePost} />
        </div>
      </div>
    </div>
  );
}
