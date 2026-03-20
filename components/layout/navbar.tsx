"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const publicLinks = [
  { href: "/", label: "Accueil" },
  { href: "/programme", label: "Programme" },
  { href: "/tarifs", label: "Tarifs" },
  { href: "/offres", label: "Offres" },
  { href: "/evenements", label: "Evenements" }
];

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isMemberArea = useMemo(
    () =>
      ["/dashboard", "/mes-cours", "/communaute", "/parametres", "/admin"].some((item) =>
        pathname.startsWith(item)
      ),
    [pathname]
  );

  return (
    <header className="site-nav">
      <div className="site-nav__inner">
        <Link className="brand" href="/">
          <strong>Le Cercle des 1000</strong>
          <span>IA, apprentissage, croissance</span>
        </Link>

        <nav className="site-nav__links" aria-label="Navigation principale">
          {publicLinks.map((link) => (
            <Link
              key={link.href}
              className={cn("site-nav__link", isActive(pathname, link.href) && "is-active")}
              href={link.href}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="site-nav__actions">
          {isMemberArea ? (
            <details className="profile-menu">
              <summary>
                <Avatar fallback="AW" size="md" />
              </summary>
              <div className="profile-menu__content">
                <div>
                  <strong>Awa Konan</strong>
                  <p className="muted">Membre Premium</p>
                </div>
                <Button href="/dashboard" size="sm" variant="ghost">
                  Mon Espace
                </Button>
                <Button href="/parametres" size="sm" variant="outline">
                  Parametres
                </Button>
              </div>
            </details>
          ) : (
            <>
              <Button href="/connexion" size="sm" variant="ghost">
                Connexion
              </Button>
              <Button href="/dashboard" size="sm" variant="primary">
                Mon Espace
              </Button>
            </>
          )}

          <button
            aria-expanded={menuOpen}
            aria-label="Ouvrir le menu"
            className="ds-button ds-button--ghost ds-button--sm site-nav__menu-toggle"
            onClick={() => setMenuOpen((current) => !current)}
            type="button"
          >
            <Menu size={18} />
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="section-inner">
          <div className="site-nav__menu">
            {publicLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
            {!isMemberArea ? (
              <Button href="/inscription" size="sm" variant="accent">
                Rejoindre le Cercle
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
