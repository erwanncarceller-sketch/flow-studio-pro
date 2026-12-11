import type { MetadataRoute } from "next";
import { PAGES } from "@/content/pages";

const indexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
// Les pages viennent de content/pages.ts. Vide tant que le site est en noindex.
const routes = [...PAGES.map((page) => page.route), "/mentions-legales", "/confidentialite"];

export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];
  return routes.map((route) => ({ url: new URL(route, siteUrl).toString() }));
}
