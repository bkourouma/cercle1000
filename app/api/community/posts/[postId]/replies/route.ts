import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { createCommunityReply } from "@/lib/community/posting-service";
import { createCommunityReplySchema } from "@/lib/validation/community";

type Params = {
  params: Promise<{
    postId: string;
  }>;
};

export async function POST(request: Request, context: Params) {
  return withRouteHandler(async () => {
    const session = await requireSession("member_free");
    const { postId } = await context.params;
    const payload = await parseJson(request, createCommunityReplySchema);
    const item = await createCommunityReply(session.user!.id, postId, payload);
    return jsonResponse({ item }, { status: 201 });
  });
}
