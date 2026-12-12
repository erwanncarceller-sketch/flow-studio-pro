import { useSyncExternalStore } from "react";
import { getProduct } from "@/content/products";
import { SHIPPING_RULES } from "@/app/components/cart/shipping";

/**
 * Panier conservé dans le stockage local du navigateur : slugs et quantités uniquement, aucune donnée personnelle.
 * Toute valeur lue est revalidée (JSON illisible, produit inconnu, quantité hors bornes) : un stockage corrompu donne un panier vide.
 */
export type CartLine = { slug: string; qty: number };

export const CART_KEY = "__PROJECT_SLUG__:panier:v1";
export const MAX_QTY = SHIPPING_RULES.maxQuantity;
const EMPTY: readonly CartLine[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; lines: readonly CartLine[] } = { raw: null, lines: EMPTY };

function parse(raw: string | null): readonly CartLine[] {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return EMPTY;
    const lines: CartLine[] = [];
    for (const item of data) {
      if (!item || typeof item !== "object") continue;
      const { slug, qty } = item as { slug?: unknown; qty?: unknown };
      if (typeof slug !== "string" || !getProduct(slug)) continue;
      if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) continue;
      if (lines.some((line) => line.slug === slug)) continue;
      lines.push({ slug, qty });
    }
    return lines;
  } catch {
    return EMPTY;
  }
}

function read(): readonly CartLine[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(CART_KEY);
  } catch {
    return EMPTY;
  }
  if (raw !== cache.raw) cache = { raw, lines: parse(raw) };
  return cache.lines;
}

function write(lines: readonly CartLine[]) {
  try {
    if (lines.length === 0) window.localStorage.removeItem(CART_KEY);
    else window.localStorage.setItem(CART_KEY, JSON.stringify(lines));
  } catch {
    // Stockage indisponible (navigation privée stricte) : le panier reste en mémoire pour la page.
  }
  cache = { raw: lines.length === 0 ? null : JSON.stringify(lines), lines };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === CART_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart(): readonly CartLine[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function addItem(slug: string) {
  const lines = read();
  const existing = lines.find((line) => line.slug === slug);
  if (existing) write(lines.map((line) => (line.slug === slug ? { slug, qty: Math.min(MAX_QTY, line.qty + 1) } : line)));
  else write([...lines, { slug, qty: 1 }]);
}

export function setQty(slug: string, qty: number) {
  const bounded = Math.max(1, Math.min(MAX_QTY, Math.round(qty)));
  write(read().map((line) => (line.slug === slug ? { slug, qty: bounded } : line)));
}

export function removeItem(slug: string) {
  write(read().filter((line) => line.slug !== slug));
}

export function countItems(lines: readonly CartLine[]): number {
  return lines.reduce((total, line) => total + line.qty, 0);
}
