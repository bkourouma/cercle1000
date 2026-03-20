import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { completeLesson } from "@/lib/learning/progress-service";

export async function POST(
  _request: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  return withRouteHandler(async () => {
    const session = await requireSession("member_free");
    const { lessonId } = await context.params;
    return jsonResponse(await completeLesson(session.user!.id, lessonId));
  });
}
