import Link from "next/link";

const columns = [
  {
    title: "Plateforme",
    links: [
      { href: "/programme", label: "Programme" },
      { href: "/tarifs", label: "Tarifs" },
      { href: "/offres", label: "Offres" }
    ]
  },
  {
    title: "Experience",
    links: [
      { href: "/evenements", label: "Evenements" },
      { href: "/connexion", label: "Connexion" },
      { href: "/inscription", label: "Inscription" }
    ]
  },
  {
    title: "Membres",
    links: [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/mes-cours", label: "Mes cours" },
      { href: "/parametres", label: "Parametres" }
    ]
  },
  {
    title: "Support",
    links: [
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
      { href: "/mot-de-passe-oublie", label: "Mot de passe oublie" }
    ]
  }
];

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__grid">
          {columns.map((column) => (
            <div key={column.title} className="footer__column">
              <strong>{column.title}</strong>
              {column.links.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="footer__bottom">
          Cercle des 1000. Une experience premium dark-first pour apprendre, pratiquer et monetiser l'IA.
        </div>
      </div>
    </footer>
  );
}
