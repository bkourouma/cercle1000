"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/avatar";

import {
  adminSidebarItems,
  memberSidebarItems,
  Sidebar,
  type SidebarItem
} from "./sidebar";

type AppShellProps = {
  children: ReactNode;
  variant?: "member" | "admin";
};

const labelMap: Record<string, string> = {
  admin: "Administration",
  analytics: "Analytics",
  billing: "Offres",
  certificates: "Certifications",
  certifications: "Certifications",
  communaute: "Communaute",
  contact: "Contact",
  content: "Contenus",
  courses: "Mes cours",
  dashboard: "Tableau de bord",
  events: "Evenements",
  "evenements-membre": "Evenements",
  history: "Historique",
  library: "Ressources",
  "mes-cours": "Mes cours",
  notifications: "Notifications",
  "offres-membre": "Offres",
  offers: "Offres",
  parametres: "Parametres",
  resources: "Ressources",
  users: "Utilisateurs"
};

function formatCrumbs(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  return segments.length ? segments.map((segment) => labelMap[segment] ?? segment).join(" / ") : "Accueil";
}

function shellData(variant: "member" | "admin"): {
  items: SidebarItem[];
  subtitle: string;
  title: string;
} {
  if (variant === "admin") {
    return {
      items: adminSidebarItems,
      subtitle: "Pilotage contenus & croissance",
      title: "Studio Admin"
    };
  }

  return {
    items: memberSidebarItems,
    subtitle: "Apprendre, pratiquer, progresser",
    title: "Espace Membre"
  };
}

export function AppShell({ children, variant = "member" }: AppShellProps) {
  const pathname = usePathname();
  const shell = shellData(variant);
  const crumbs = formatCrumbs(pathname);
  const currentLabel = crumbs.split(" / ").slice(-1)[0];

  return (
    <div className="app-shell">
      <Sidebar items={shell.items} subtitle={shell.subtitle} title={shell.title} />

      <div className="shell-main">
        <div className="shell-main__inner">
          <header className="shell-header">
            <div className="shell-header__title">
              <span className="shell-header__crumbs">{crumbs}</span>
              <strong>{currentLabel}</strong>
            </div>
            <Avatar fallback={variant === "admin" ? "AD" : "AW"} size="md" />
          </header>
          <div className="content-stack">{children}</div>
        </div>
      </div>
    </div>
  );
}
