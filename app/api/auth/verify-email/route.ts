import { NextResponse } from "next/server";

import { withRouteHandler } from "@/lib/api";
import { verifyEmailAddress } from "@/lib/auth/user-service";

export async function GET(request: Request) {
  return withRouteHandler(async () => {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");
    const redirectTo = searchParams.get("redirectTo") ?? "/connexion?verified=1";

    if (!token) {
      return NextResponse.redirect(
        new URL("/connexion?error=Lien+de+verification+invalide", request.url)
      );
    }

    await verifyEmailAddress(token);

    return NextResponse.redirect(new URL(redirectTo, request.url));
  });
}
