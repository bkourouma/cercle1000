import Link from "next/link";

import { buttonClasses } from "@/components/ui/button-styles";
import { Card } from "@/components/ui/card";

const memberLinks = [
  { href: "/dashboard", label: "Tableau de bord" },
  { href: "/courses", label: "Cursus" },
  { href: "/formations", label: "Vidéos" },
  { href: "/ressources", label: "Ressources" },
  { href: "/evenements-membre", label: "Événements" },
  { href: "/referrals", label: "Parrainage" },
  { href: "/communaute", label: "Communauté" },
  { href: "/certifications", label: "Certifications" }
];

export function MemberNav() {
  return (
    <Card variant="glass">
      <div className="feed-list">
        {memberLinks.map((link) => (
          <Link key={link.href} className={buttonClasses({ variant: "ghost" })} href={link.href}>
            {link.label}
          </Link>
        ))}
      </div>
    </Card>
  );
}
