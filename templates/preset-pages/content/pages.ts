import type { Metadata } from "next";
import { SITE } from "@/content/site";

export type PageEntry = {
  readonly route: string;
  readonly label: string;
  readonly title: string;
  readonly description: string;
  readonly nav: boolean;
};

// Généré depuis presets/<nom>/preset.json : source unique de la navigation, du sitemap, des métadonnées et des tests.
export const PAGES: readonly PageEntry[] = __PAGES_JSON__;

export function pageMetadata(route: string): Metadata {
  const page = PAGES.find((entry) => entry.route === route);
  if (!page) throw new Error(`Page inconnue : ${route}`);
  const isHome = route === "/";
  const shownTitle = isHome ? `${SITE.name} | ${page.title}` : `${page.title} | ${SITE.name}`;
  return {
    title: isHome ? { absolute: shownTitle } : page.title,
    description: page.description,
    alternates: { canonical: route },
    openGraph: { title: shownTitle, description: page.description, url: route }
  };
}
