import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { getUserInitials } from "@/lib/auth/navigation";
import { requireSession } from "@/lib/auth/server-auth";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await requireSession("admin");

  return (
    <AppShell
      variant="admin"
      viewer={{
        avatarFallback: getUserInitials(session.user?.name, session.user?.email),
        email: session.user?.email ?? undefined,
        name: session.user?.name ?? session.user?.email ?? "Administration",
        subtitle: "Supervision active"
      }}
    >
      {children}
    </AppShell>
  );
}
