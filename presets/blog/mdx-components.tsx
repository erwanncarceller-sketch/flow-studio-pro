import type { MDXComponents } from "mdx/types";

// Obligatoire pour @next/mdx dans l'App Router. Les éléments MDX gardent leur balise native, stylée par app/articles/article.css.
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...components };
}