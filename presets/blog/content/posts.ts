import type { ComponentType } from "react";

export type Post = {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  // Date de publication au format AAAA-MM-JJ.
  readonly date: string;
  readonly load: () => Promise<{ default: ComponentType }>;
};

// Registre des articles : source unique de la liste, des pages, du flux RSS et du sitemap.
// Pour ajouter un article, créer content/posts/<slug>.mdx puis ajouter une entrée ici (le plus récent en premier).
export const POSTS: readonly Post[] = [
  {
    slug: "ecrire-pour-etre-lu",
    title: "Écrire pour être lu",
    description: "Exemple d’article : comment structurer un texte court pour qu’il reste clair sur un écran de téléphone.",
    date: "2026-03-12",
    load: () => import("./posts/ecrire-pour-etre-lu.mdx")
  },
  {
    slug: "premier-article",
    title: "Premier article",
    description: "Exemple d’article : présenter le blog, son sujet et le rythme de publication prévu à ses premiers lecteurs.",
    date: "2026-02-02",
    load: () => import("./posts/premier-article.mdx")
  }
];

export function findPost(slug: string): Post | undefined {
  return POSTS.find((post) => post.slug === slug);
}

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });

export function formatDate(date: string): string {
  return dateFormat.format(new Date(`${date}T00:00:00Z`));
}