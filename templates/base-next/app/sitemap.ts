import type { MetadataRoute } from "next";
const indexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
// Ajouter ici chaque nouvelle page publique. Vide tant que le site est en noindex.
const routes = ["/", "/mentions-legales", "/confidentialite"] as const;
export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];
  return routes.map((route) => ({ url: new URL(route, siteUrl).toString() }));
}
