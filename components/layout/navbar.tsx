"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ApplicationModal } from "@/components/forms/application-modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const publicLinks = [
  { href: "/", label: "Accueil" },
  { href: "/cercle", label: "Le Cercle" },
  { href: "/videos", label: "Vidéos" },
  { href: "/masterclasses", label: "Masterclasses" },
  { href: "/blog", label: "Blog" }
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

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className="site-nav">
      <div className="site-nav__inner">
        <div className="site-nav__shell">
          <Link className="brand" href="/">
            <span className="brand__mark" aria-hidden="true">
              C1000
            </span>
            <span className="brand__content">
              <strong className="brand__title">Le Cercle des 1000</strong>
        <span className="brand__tagline">Envol IA - newsletter - candidature sélective</span>
            </span>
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
            <Button href="/connexion" size="sm" variant="ghost">
              Se connecter
            </Button>
            <ApplicationModal
              triggerLabel="Candidater"
              triggerSize="sm"
              triggerVariant="primary"
            />
            <button
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              className="ds-button ds-button--secondary ds-button--sm site-nav__menu-toggle"
              onClick={() => setMenuOpen((current) => !current)}
              type="button"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen ? (
          <>
            <motion.button
              animate={{ opacity: 1 }}
              aria-label="Fermer le menu"
              className="site-nav__overlay"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              type="button"
            />

            <motion.div
              animate={{ opacity: 1, x: 0 }}
              className="site-nav__drawer"
              exit={{ opacity: 0, x: "100%" }}
              initial={{ opacity: 0, x: "100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="site-nav__drawer-header">
                <Link className="brand" href="/">
                  <span className="brand__mark" aria-hidden="true">
                    C1000
                  </span>
                  <span className="brand__content">
                    <strong className="brand__title">Le Cercle des 1000</strong>
        <span className="brand__tagline">Envol IA - accès privilégié</span>
                  </span>
                </Link>

                <button
                  aria-label="Fermer le menu"
                  className="ds-button ds-button--secondary ds-button--sm"
                  onClick={() => setMenuOpen(false)}
                  type="button"
                >
                  <X size={18} />
                </button>
              </div>

              <nav className="site-nav__drawer-links" aria-label="Navigation mobile">
                {publicLinks.map((link) => (
                  <Link
                    key={link.href}
                    className={cn(
                      "site-nav__drawer-link",
                      isActive(pathname, link.href) && "is-active"
                    )}
                    href={link.href}
                  >
                    <span>{link.label}</span>
                    <ArrowRight size={16} />
                  </Link>
                ))}
              </nav>

              <div className="site-nav__drawer-footer">
                <p className="muted">
                  Commencer par la newsletter, explorer les contenus publics, puis candidater a une
          opportunité sélective.
                </p>
                <Button href="/connexion" size="lg" variant="outline">
                  Se connecter
                </Button>
                <ApplicationModal
                  triggerLabel="Soumettre ma candidature"
                  triggerSize="lg"
                  triggerVariant="accent"
                />
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
