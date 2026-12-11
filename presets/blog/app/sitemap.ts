import type { MetadataRoute } from "next";
import { PAGES } from "@/content/pages";
import { POSTS } from "@/content/posts";

const indexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// Pages du manifeste, articles du registre et pages légales. Vide tant que le site est en noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];
  const url = (route: string) => new URL(route, siteUrl).toString();
  return [
    ...PAGES.map((page) => ({ url: url(page.route) })),
    ...POSTS.map((post) => ({ url: url(`/articles/${post.slug}`), lastModified: post.date })),
    { url: url("/mentions-legales") },
    { url: url("/confidentialite") }
  ];
}
