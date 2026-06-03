import { NextResponse } from "next/server";
import NextAuth from "next-auth";

import { authConfig } from "@/auth.config";
import { hasMinimumRole, type AppRole } from "@/lib/auth/permissions";

const adminPrefixes = ["/admin"];
const memberPrefixes = [
  "/dashboard",
  "/courses",
  "/formations",
  "/mes-cours",
  "/ressources",
  "/library",
  "/billing",
  "/certificates",
  "/certifications",
  "/notifications",
  "/communaute",
  "/parametres",
  "/offres-membre",
  "/evenements-membre",
  "/lessons"
];

function matchesPrefix(pathname: string, prefixes: string[]) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

const { auth } = NextAuth({
  ...authConfig,
  providers: []
});

export default auth((request) => {
  const role = (request.auth?.user?.role as AppRole | undefined) ?? "visitor";
  const pathname = request.nextUrl.pathname;

  if (matchesPrefix(pathname, adminPrefixes)) {
    if (!hasMinimumRole(role, "admin")) {
      return NextResponse.redirect(new URL("/connexion", request.url));
    }
  }

  if (matchesPrefix(pathname, memberPrefixes)) {
    if (!hasMinimumRole(role, "member_free")) {
      return NextResponse.redirect(new URL("/connexion", request.url));
    }
  }

  if (pathname.startsWith("/api/admin") && !hasMinimumRole(role, "admin")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (pathname.startsWith("/api/me") && !hasMinimumRole(role, "member_free")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/api/admin/:path*",
    "/api/me/:path*",
    "/admin/:path*",
    "/dashboard/:path*",
    "/courses/:path*",
    "/formations/:path*",
    "/mes-cours/:path*",
    "/ressources/:path*",
    "/library/:path*",
    "/billing/:path*",
    "/certificates/:path*",
    "/certifications/:path*",
    "/notifications/:path*",
    "/communaute/:path*",
    "/parametres/:path*",
    "/offres-membre/:path*",
    "/evenements-membre/:path*",
    "/lessons/:path*"
  ]
};
