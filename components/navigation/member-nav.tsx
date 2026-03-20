import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const memberLinks = [
  { href: "/dashboard", label: "Tableau de bord" },
  { href: "/mes-cours", label: "Mes cours" },
  { href: "/evenements-membre", label: "Evenements" },
  { href: "/referrals", label: "Parrainage" },
  { href: "/communaute", label: "Communaute" },
  { href: "/offres-membre", label: "Offres" },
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
