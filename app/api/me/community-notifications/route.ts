import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { listUserNotifications } from "@/lib/notifications/service";

export async function GET() {
  return withRouteHandler(async () => {
    const session = await requireSession("member_free");
    const items = await listUserNotifications(session.user!.id);
    return jsonResponse({
      items: items
        .filter((item) => item.type.startsWith("community_"))
        .map((item) => ({
          actionUrl: item.actionUrl,
          id: item.id,
          payloadSummary: item.payloadSummary,
          postId: item.referenceType === "community_post" ? item.referenceId : null,
          replyId: item.referenceType === "community_reply" ? item.referenceId : null,
          type: item.type
        }))
    });
  });
}
