import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Playfair_Display } from "next/font/google";

import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair"
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter"
});

export const metadata: Metadata = {
  title: "Le Cercle des 1000",
  description: "Plateforme de conversion, formation et monetisation pour l'initiative Envol IA."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html className={`${playfair.variable} ${inter.variable}`} lang="fr">
      <body className="app-body">
        <div className="page-backdrop" />
        {children}
      </body>
    </html>
  );
}
