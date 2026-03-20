import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { getCourseBySlug } from "@/lib/learning/course-repository";
import { NotFoundError } from "@/lib/errors";

export async function GET(
  _request: Request,
  context: { params: Promise<{ courseSlug: string }> }
) {
  return withRouteHandler(async () => {
    const session = await requireSession("member_free");
    const { courseSlug } = await context.params;
    const course = await getCourseBySlug(session.user!.id, courseSlug);

    if (!course) {
      throw new NotFoundError("Course not found.");
    }

    return jsonResponse(course);
  });
}
