import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { listAdminCourses, upsertAdminCourse } from "@/lib/learning/course-admin-service";
import { courseAdminSchema } from "@/lib/validation/admin";

export async function GET() {
  return withRouteHandler(async () => {
    await requireSession("admin");
    return jsonResponse({ items: await listAdminCourses() });
  });
}

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const session = await requireSession("admin");
    const payload = await parseJson(request, courseAdminSchema);
    const item = await upsertAdminCourse(payload, session.user!.id);
    return jsonResponse({ item }, { status: 201 });
  });
}
