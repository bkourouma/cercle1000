import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { getDefaultRouteForRole, getUserInitials } from "@/lib/auth/navigation";
import { requireSession } from "@/lib/auth/server-auth";

export default async function MemberLayout({ children }: { children: ReactNode }) {
  const session = await requireSession("member_free");

  if (session.user?.role === "admin") {
    redirect(getDefaultRouteForRole(session.user.role));
  }

  return (
    <AppShell
      viewer={{
        avatarFallback: getUserInitials(session.user?.name, session.user?.email),
        email: session.user?.email ?? undefined,
        name: session.user?.name ?? session.user?.email ?? "Membre du Cercle",
        subtitle: "Membre du Cercle"
      }}
    >
      {children}
    </AppShell>
  );
}
