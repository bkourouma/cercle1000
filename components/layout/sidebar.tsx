"use client";

import type { LucideIcon } from "lucide-react";
import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  LayoutDashboard,
  Settings,
  Sparkles,
  Users
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type SidebarItem = {
  href: string;
  icon: LucideIcon;
  label: string;
  notificationCount?: number;
};

export const memberSidebarItems: SidebarItem[] = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
  { href: "/mes-cours", icon: BookOpen, label: "Mes cours" },
  { href: "/communaute", icon: Users, label: "Communaute", notificationCount: 3 },
  { href: "/offres-membre", icon: Sparkles, label: "Offres" },
  { href: "/evenements-membre", icon: CalendarDays, label: "Evenements", notificationCount: 1 },
  { href: "/certifications", icon: Award, label: "Certifications" },
  { href: "/parametres", icon: Settings, label: "Parametres" }
];

export const adminSidebarItems: SidebarItem[] = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/users", icon: Users, label: "Utilisateurs" },
  { href: "/admin/content", icon: BookOpen, label: "Contenus" },
  { href: "/admin/courses", icon: Sparkles, label: "Formations" },
  { href: "/admin/resources", icon: Bell, label: "Ressources" },
  { href: "/admin/offers", icon: Sparkles, label: "Offres" },
  { href: "/admin/events", icon: CalendarDays, label: "Evenements" },
  { href: "/admin/analytics", icon: Award, label: "Analytics" }
];

type SidebarProps = {
  items: SidebarItem[];
  subtitle: string;
  title: string;
};

function activeLink(pathname: string, href: string) {
  if (href === "/admin") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar({ items, subtitle, title }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar__panel">
          <div className="section-stack">
            <Avatar fallback="CD" size="lg" />
            <div>
              <strong>{title}</strong>
              <p className="muted">{subtitle}</p>
            </div>
          </div>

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
        </div>
      </aside>

      <nav className="bottom-nav" aria-label="Navigation mobile">
        <div className="bottom-nav__inner">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeLink(pathname, item.href);

            return (
              <Link key={item.href} className={cn("bottom-nav__link", active && "is-active")} href={item.href}>
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
