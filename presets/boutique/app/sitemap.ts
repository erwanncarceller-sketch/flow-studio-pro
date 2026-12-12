import type { MetadataRoute } from "next";
import { PAGES } from "@/content/pages";
import { PRODUCTS } from "@/content/products";
const indexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
// Pages de content/pages.ts et une entrée par fiche produit. Vide tant que le site est en noindex.
const routes = [...PAGES.map((page) => page.route), ...PRODUCTS.map((product) => `/boutique/${product.slug}`), "/mentions-legales", "/confidentialite"];
export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];
  return routes.map((route) => ({ url: new URL(route, siteUrl).toString() }));
}
