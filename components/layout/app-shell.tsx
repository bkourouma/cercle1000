"use client";

import { BellRing, Compass, Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  adminBottomNavItems,
  adminSidebarItems,
  memberBottomNavItems,
  memberSidebarItems,
  Sidebar,
  type SidebarItem
} from "./sidebar";

type AppShellProps = {
  children: ReactNode;
  variant?: "member" | "admin";
  viewer?: {
    avatarFallback: string;
    email?: string;
    name: string;
    subtitle: string;
  };
};

const labelMap: Record<string, string> = {
  admin: "Administration",
  billing: "Facturation",
  blog: "Blog",
  certificates: "Certifications",
  certifications: "Certifications",
  communaute: "Communauté",
  community: "Communauté",
  content: "Contenus",
  courses: "Cursus",
  dashboard: "Tableau de bord",
  events: "Événements",
  "evenements-membre": "Événements",
  candidatures: "Candidatures",
  formations: "Formations",
  history: "Historique",
  lessons: "Leçons",
  library: "Bibliothèque",
  notifications: "Notifications",
  membres: "Membres",
  newsletter: "Newsletter",
  offers: "Offres",
  "offres-membre": "Offres",
  parametres: "Paramètres",
  referrals: "Parrainage",
  resources: "Ressources",
  ressources: "Ressources",
  users: "Utilisateurs",
  videos: "Vidéos"
};

function formatCrumbs(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  return segments.length ? segments.map((segment) => labelMap[segment] ?? segment).join(" / ") : "Accueil";
}

function shellData(variant: "member" | "admin"): {
  eyebrow: string;
  items: SidebarItem[];
  mobileItems: SidebarItem[];
  subtitle: string;
  title: string;
} {
  if (variant === "admin") {
    return {
      eyebrow: "Pilotage central",
      items: adminSidebarItems,
      mobileItems: adminBottomNavItems,
      subtitle: "Opérations, contenu et croissance du programme",
      title: "Console d’administration"
    };
  }

  return {
      eyebrow: "Espace membre",
    items: memberSidebarItems,
    mobileItems: memberBottomNavItems,
      subtitle: "Apprendre, pratiquer, progresser",
      title: "Espace Membre"
  };
}

export function AppShell({ children, variant = "member", viewer }: AppShellProps) {
  const pathname = usePathname();
  const shell = shellData(variant);
  const crumbs = formatCrumbs(pathname);
  const currentLabel = crumbs.split(" / ").slice(-1)[0];
  const resolvedViewer = viewer ?? {
    avatarFallback: variant === "admin" ? "AD" : "CD",
    name: variant === "admin" ? "Administration" : "Membre du Cercle",
    subtitle: variant === "admin" ? "Supervision active" : "Membre du Cercle"
  };

  return (
    <div className="app-shell">
      <Sidebar
        avatarFallback={resolvedViewer.avatarFallback}
        items={shell.items}
        mobileItems={shell.mobileItems}
        subtitle={shell.subtitle}
        title={shell.title}
        variant={variant}
        viewerDetail={resolvedViewer.email ?? resolvedViewer.subtitle}
        viewerName={resolvedViewer.name}
      />

      <div className="shell-main">
        <div className="shell-main__inner">
          <header className="shell-header">
            <div className="shell-header__title">
              <Badge dot variant={variant === "admin" ? "warning" : "premium"}>
                {shell.eyebrow}
              </Badge>
              <span className="shell-header__crumbs">{crumbs}</span>
              <strong>{currentLabel}</strong>
              <p className="muted">
                {variant === "admin"
                  ? "Gardez une lecture claire des opérations et des performances."
                  : "Retrouvez votre progression, votre communauté et vos prochaines actions."}
              </p>
            </div>

            <div className="shell-header__actions">
              <div className="shell-header__quick-actions">
                <Button href={variant === "admin" ? "/admin/candidatures" : "/courses"} size="sm" variant="secondary">
                  <Compass size={16} />
                  Explorer
                </Button>
                <Button href={variant === "admin" ? "/admin/events" : "/notifications"} size="sm" variant="ghost">
                  <BellRing size={16} />
                  Alertes
                </Button>
              </div>

              <div className="shell-header__profile">
                <Avatar fallback={resolvedViewer.avatarFallback} size="md" status="online" />
                <div>
                  <strong>{resolvedViewer.name}</strong>
                  <span className="muted">{resolvedViewer.subtitle}</span>
                </div>
                <Sparkles className="shell-header__sparkle" size={18} />
              </div>
            </div>
          </header>
          <div className="content-stack">{children}</div>
        </div>
      </div>
    </div>
  );
}
