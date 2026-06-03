"use client";

import Link from "next/link";

import { buttonClasses } from "@/components/ui/button-styles";
import { Card } from "@/components/ui/card";
import { adminSidebarSections } from "@/components/layout/sidebar";

export function AdminNav() {
  return (
    <Card variant="glass">
      <div className="feed-list">
        {adminSidebarSections.map((section) => (
          <div key={section.key} className="feed-list">
            <span className="muted">{section.label}</span>
            {section.items.map((item) => (
              <Link key={item.href} className={buttonClasses({ variant: "ghost" })} href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </Card>
  );
}
