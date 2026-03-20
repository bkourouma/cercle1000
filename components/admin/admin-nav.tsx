import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const adminLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/users", label: "Utilisateurs" },
  { href: "/admin/content", label: "Contenus" },
  { href: "/admin/courses", label: "Formations" },
  { href: "/admin/resources", label: "Ressources" },
  { href: "/admin/offers", label: "Offres" },
  { href: "/admin/events", label: "Evenements" },
  { href: "/admin/referrals", label: "Parrainage" },
  { href: "/admin/community", label: "Communaute" },
  { href: "/admin/analytics", label: "Analytics" }
];

export function AdminNav() {
  return (
    <Card variant="glass">
      <div className="feed-list">
        {adminLinks.map((item) => (
          <Link key={item.href} className={buttonClasses({ variant: "ghost" })} href={item.href}>
            {item.label}
          </Link>
        ))}
      </div>
    </Card>
  );
}
