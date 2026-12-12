import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/app/components/site-footer";
import { SITE } from "@/content/site";
import "./globals.css";
const indexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: SITE.name,
    template: `%s | ${SITE.name}`
  },
  description: SITE.description,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
    title: SITE.name,
    description: SITE.description
  },
  robots: {
    index: indexable,
    follow: indexable
  }
};
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    // data-scroll-behavior : depuis Next 16, sans cet attribut, le défilement doux de globals.css reste actif pendant
    // une navigation ; le retour en haut de la nouvelle page est alors annulé et elle s'ouvre décalée.
    <html lang="fr" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#contenu">Aller au contenu principal</a>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
