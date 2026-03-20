import { z } from "zod";

export const communityFeedQuerySchema = z.object({
  topic: z.string().trim().min(1).optional()
});

export const createCommunityPostSchema = z.object({
  title: z.string().trim().min(4).max(120),
  body: z.string().trim().min(10).max(4000),
  topicSlugs: z.array(z.string().trim().min(1)).min(1).max(3)
});

export const createCommunityReplySchema = z.object({
  body: z.string().trim().min(2).max(2000)
});

export const moderationActionSchema = z.object({
  actionType: z.enum(["hide", "restore"]),
  reason: z.string().trim().min(5).max(500)
});

export type CommunityFeedQuery = z.infer<typeof communityFeedQuerySchema>;
export type CreateCommunityPostInput = z.infer<typeof createCommunityPostSchema>;
export type CreateCommunityReplyInput = z.infer<typeof createCommunityReplySchema>;
export type ModerationActionInput = z.infer<typeof moderationActionSchema>;
