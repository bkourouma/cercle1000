"use client";

import { Menu, type MenuProps } from "antd";
import type { LucideIcon } from "lucide-react";
import {
  Award,
  Bell,
  BookOpen,
  Briefcase,
  CalendarDays,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Newspaper,
  PlayCircle,
  Settings,
  Shield,
  Share2,
  Sparkles,
  User,
  Users
} from "lucide-react";
import { signOut as nextAuthSignOut } from "next-auth/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type SidebarItem = {
  href: string;
  icon: LucideIcon;
  label: string;
  notificationCount?: number;
};

export type SidebarSection = {
  items: SidebarItem[];
  key: string;
  label: string;
};

export const memberSidebarItems: SidebarItem[] = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
  { href: "/courses", icon: BookOpen, label: "Cursus" },
  { href: "/formations", icon: PlayCircle, label: "Vidéos" },
  { href: "/library", icon: Sparkles, label: "Ressources" },
  { href: "/offres-membre", icon: Briefcase, label: "Offres" },
  { href: "/communaute", icon: Users, label: "Communauté", notificationCount: 3 },
  { href: "/evenements-membre", icon: CalendarDays, label: "Événements", notificationCount: 1 },
  { href: "/notifications", icon: Bell, label: "Notifications" },
  { href: "/referrals", icon: Share2, label: "Parrainage" },
  { href: "/certifications", icon: Award, label: "Certifications" },
  { href: "/parametres", icon: Settings, label: "Paramètres" }
];

export const memberBottomNavItems: SidebarItem[] = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Accueil" },
  { href: "/courses", icon: BookOpen, label: "Cursus" },
  { href: "/communaute", icon: Users, label: "Communauté", notificationCount: 3 },
  { href: "/notifications", icon: Bell, label: "Notifs", notificationCount: 2 },
  { href: "/parametres", icon: Settings, label: "Profil" }
];

export const adminPrimarySidebarItems: SidebarItem[] = [
  { href: "/admin", icon: LayoutDashboard, label: "Tableau de bord" }
];

export const adminSidebarSections: SidebarSection[] = [
  {
    key: "operations",
    label: "Opérations",
    items: [
      { href: "/admin/candidatures", icon: FolderKanban, label: "Candidatures" },
      { href: "/admin/membres", icon: Users, label: "Membres" },
      { href: "/admin/users", icon: Shield, label: "Utilisateurs" },
      { href: "/admin/community", icon: MessageSquare, label: "Communauté" }
    ]
  },
  {
    key: "content",
    label: "Contenu & diffusion",
    items: [
      { href: "/admin/videos", icon: BookOpen, label: "Vidéos" },
      { href: "/admin/curriculum", icon: BookOpen, label: "Cursus" },
      { href: "/admin/courses", icon: FileText, label: "Supports" },
      { href: "/admin/content", icon: FileText, label: "Contenus" },
      { href: "/admin/blog", icon: Newspaper, label: "Blog" },
      { href: "/admin/resources", icon: Sparkles, label: "Ressources" },
      { href: "/admin/newsletter", icon: Mail, label: "Newsletter" }
    ]
  },
  {
    key: "program",
    label: "Programme",
    items: [
      { href: "/admin/offers", icon: Briefcase, label: "Offres" },
      { href: "/admin/events", icon: CalendarDays, label: "Événements" }
    ]
  }
];

const adminSectionSidebarItems: SidebarItem[] = adminSidebarSections.flatMap((section) => section.items);

export const adminSidebarItems: SidebarItem[] = [...adminPrimarySidebarItems, ...adminSectionSidebarItems];

export const adminBottomNavItems: SidebarItem[] = [
  { href: "/admin", icon: LayoutDashboard, label: "Accueil" },
  { href: "/admin/candidatures", icon: FolderKanban, label: "Candidats" },
  { href: "/admin/membres", icon: Users, label: "Membres" },
  { href: "/admin/videos", icon: BookOpen, label: "Vidéos" },
  { href: "/admin/events", icon: CalendarDays, label: "Événements" },
];

type SidebarProps = {
  avatarFallback?: string;
  items: SidebarItem[];
  mobileItems?: SidebarItem[];
  subtitle: string;
  title: string;
  variant?: "member" | "admin";
  viewerDetail?: string;
  viewerName?: string;
};

function activeLink(pathname: string, href: string) {
  if (href === "/admin") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function resolveActiveItem(pathname: string, items: SidebarItem[]) {
  return [...items]
    .sort((firstItem, secondItem) => secondItem.href.length - firstItem.href.length)
    .find((item) => activeLink(pathname, item.href));
}

function buildAdminMenuItems(sections: SidebarSection[]): MenuProps["items"] {
  return sections.map((section) => ({
    children: section.items.map((item) => {
      const Icon = item.icon;

      return {
        icon: <Icon size={17} strokeWidth={1.9} />,
        key: item.href,
        label: (
          <Link className="sidebar-menu__link" href={item.href}>
            <span>{item.label}</span>
            {item.notificationCount ? (
              <span className="sidebar-link__meta">
                <Badge variant="warning">{item.notificationCount}</Badge>
              </span>
            ) : null}
          </Link>
        )
      };
    }),
    key: section.key,
    label: section.label,
    type: "group"
  }));
}

export function Sidebar({
  avatarFallback,
  items,
  mobileItems = items,
  subtitle,
  title,
  variant = "member",
  viewerDetail,
  viewerName
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, startLogoutTransition] = useTransition();
  const selectedSectionItem = resolveActiveItem(pathname, adminSectionSidebarItems);
  const viewerLabel = viewerName ?? title;
  const viewerMeta = viewerDetail ?? subtitle;

  const handleLogout = () => {
    startLogoutTransition(() => {
      void nextAuthSignOut({ callbackUrl: "/connexion", redirect: false })
        .then((response) => {
          window.location.assign(response.url || "/connexion");
        })
        .catch(() => {
          router.replace("/connexion");
          router.refresh();
        });
    });
  };

  return (
    <>
      <aside className="sidebar">
        <div className={cn("sidebar__panel", variant === "admin" && "sidebar__panel--admin")}>
          <div className="sidebar__scroll">
            <div className="sidebar__brand">
              <Avatar
                fallback={avatarFallback ?? (variant === "admin" ? "AD" : "CD")}
                size="lg"
              />
              <div className="sidebar__brand-copy">
                <strong>{title}</strong>
                <span>{variant === "admin" ? "Navigation principale" : "Navigation membre"}</span>
              </div>
            </div>

            {variant === "admin" ? (
              <div className="sidebar__nav-stack">
                <nav className="sidebar__primary-links" aria-label="Accès rapides">
                  {adminPrimarySidebarItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeLink(pathname, item.href);

                    return (
                      <Link
                        key={item.href}
                        className={cn("sidebar__primary-link", active && "is-active")}
                        href={item.href}
                      >
                        <Icon size={18} />
                        <span>{item.label}</span>
                        {item.notificationCount ? (
                          <span className="sidebar-link__meta">
                            <Badge variant="warning">{item.notificationCount}</Badge>
                          </span>
                        ) : null}
                      </Link>
                    );
                  })}
                </nav>

                <div className="sidebar__menu-shell">
                  <Menu
                    className="sidebar-menu"
                    items={buildAdminMenuItems(adminSidebarSections)}
                    mode="inline"
                    selectedKeys={selectedSectionItem ? [selectedSectionItem.href] : []}
                  />
                </div>
              </div>
            ) : (
              <nav className="sidebar__group">
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = activeLink(pathname, item.href);

                  return (
                    <Link key={item.href} className={cn("sidebar-link", active && "is-active")} href={item.href}>
                      <Icon size={18} />
                      <span>{item.label}</span>
                      {item.notificationCount ? (
                        <span className="sidebar-link__meta">
                          <Badge variant="warning">{item.notificationCount}</Badge>
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>

          <div className="sidebar__footer">
            <div className="sidebar__viewer">
              <Avatar
                fallback={avatarFallback ?? (variant === "admin" ? "AD" : "CD")}
                size="md"
                status="online"
              />
              <div>
                <strong>{viewerLabel}</strong>
                <span>{viewerMeta}</span>
              </div>
            </div>

            <div className="sidebar__footer-actions">
              <Link className="sidebar__footer-action" href="/parametres">
                <User size={16} />
                <span>Profil</span>
              </Link>
              <button
                aria-busy={isLoggingOut}
                className="sidebar__footer-action"
                disabled={isLoggingOut}
                onClick={handleLogout}
                type="button"
              >
                  <LogOut size={16} />
                <span>{isLoggingOut ? "Sortie..." : "Déconnexion"}</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      <nav className="bottom-nav" aria-label="Navigation mobile">
        <div className="bottom-nav__inner">
          {mobileItems.map((item) => {
            const Icon = item.icon;
            const active = activeLink(pathname, item.href);

            return (
              <Link key={item.href} className={cn("bottom-nav__link", active && "is-active")} href={item.href}>
                <span className="bottom-nav__icon">
                  <Icon size={18} />
                  {item.notificationCount ? <span className="bottom-nav__badge" /> : null}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
