import { auth } from "@/auth";
import { type AppRole, hasMinimumRole } from "@/lib/auth/permissions";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";

export async function requireSession(minimumRole: AppRole = "member_free") {
  const session = await auth();

  if (!session?.user?.id) {
    throw new UnauthorizedError();
  }

  const currentRole = (session.user.role as AppRole | undefined) ?? "visitor";

  if (!hasMinimumRole(currentRole, minimumRole)) {
    throw new ForbiddenError();
  }

  return session;
}
