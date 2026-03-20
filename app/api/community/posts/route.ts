import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { createCommunityPost } from "@/lib/community/posting-service";
import { createCommunityPostSchema } from "@/lib/validation/community";

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const session = await requireSession("member_free");
    const payload = await parseJson(request, createCommunityPostSchema);
    const item = await createCommunityPost(session.user!.id, payload);
    return jsonResponse({ item }, { status: 201 });
  });
}
