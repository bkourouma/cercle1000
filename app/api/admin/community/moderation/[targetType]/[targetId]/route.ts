import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { moderateCommunityItem } from "@/lib/community/moderation-service";
import { moderationActionSchema } from "@/lib/validation/community";

type Params = {
  params: Promise<{
    targetId: string;
    targetType: string;
  }>;
};

export async function POST(request: Request, context: Params) {
  return withRouteHandler(async () => {
    const session = await requireSession("admin");
    const { targetId, targetType } = await context.params;
    const payload = await parseJson(request, moderationActionSchema);

    if (targetType !== "post" && targetType !== "reply") {
      throw new Error("Invalid moderation target type.");
    }

    const item = await moderateCommunityItem({
      actionType: payload.actionType,
      actorUserId: session.user!.id,
      reason: payload.reason,
      targetId,
      targetType
    });
    return jsonResponse({ item }, { status: 201 });
  });
}
