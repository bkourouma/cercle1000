import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { getCommunityFeed } from "@/lib/community/feed-service";
import { communityFeedQuerySchema } from "@/lib/validation/community";

export async function GET(request: Request) {
  return withRouteHandler(async () => {
    await requireSession("member_free");
    const query = communityFeedQuerySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams.entries())
    );
    return jsonResponse(await getCommunityFeed(query.topic));
  });
}
