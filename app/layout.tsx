import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { Inter, Poppins } from "next/font/google";

import { AntdProvider } from "@/components/providers/antd-provider";

import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700", "800"]
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter"
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Le Cercle des 1000 | Envol IA",
    template: "%s | Le Cercle des 1000"
  },
  description:
    "Le Cercle des 1000 par Envol IA : newsletter, contenus publics et candidature à une opportunité sélective pour former, orienter et élever 1 000 Africains grâce à l'IA.",
  openGraph: {
    description:
      "Former, orienter et élever 1 000 Africains grâce à l'IA avec des contenus publics, une newsletter et un accès sélectif au Cercle.",
    locale: "fr_FR",
    siteName: "Le Cercle des 1000",
    title: "Le Cercle des 1000 | Envol IA",
    type: "website"
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html className={`${poppins.variable} ${inter.variable}`} lang="fr">
      <body className="app-body">
        <div className="page-backdrop" />
        <AntdRegistry>
          <AntdProvider>{children}</AntdProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
