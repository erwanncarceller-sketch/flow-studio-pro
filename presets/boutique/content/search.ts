import { CATEGORIES, PRODUCTS, type Product } from "./products";

/**
 * Recherche dans le catalogue, entièrement dans le navigateur (aucune requête).
 * Insensible à la casse et aux accents ; tous les mots doivent correspondre.
 * Pertinence : nom, puis catégorie, puis accroche et caractéristiques.
 */

const STOP_WORDS = new Set(["le", "la", "les", "de", "des", "du", "un", "une", "et", "en", "au", "aux", "pour", "avec"]);

export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function tokenize(query: string): string[] {
  return normalize(query)
    .split(" ")
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

type Entry = { product: Product; order: number; primary: string; secondary: string; rest: string };

const INDEX: readonly Entry[] = PRODUCTS.map((product, order) => ({
  product,
  order,
  primary: ` ${normalize(product.name)}`,
  secondary: normalize(CATEGORIES.find((category) => category.id === product.category)?.label ?? ""),
  rest: normalize(`${product.tagline} ${product.specs.map(([label, value]) => `${label} ${value}`).join(" ")}`)
}));

/** Produits correspondant à la recherche, du plus pertinent au moins pertinent. */
export function searchProducts(query: string): Product[] {
  const words = tokenize(query);
  if (words.length === 0) return [];
  const scored: { product: Product; score: number; order: number }[] = [];
  for (const entry of INDEX) {
    let score = 0;
    let matches = true;
    for (const word of words) {
      if (entry.primary.includes(` ${word}`)) score += 5;
      else if (entry.primary.includes(word)) score += 4;
      else if (entry.secondary.includes(word)) score += 2;
      else if (entry.rest.includes(word)) score += 1;
      else {
        matches = false;
        break;
      }
    }
    if (matches) scored.push({ product: entry.product, score, order: entry.order });
  }
  return scored.sort((a, b) => b.score - a.score || a.order - b.order).map((item) => item.product);
}
