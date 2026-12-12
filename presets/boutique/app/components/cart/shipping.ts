import { SHOP } from "@/content/site";

/** Règles de livraison et de quantité, lues depuis content/site.ts. */
export const SHIPPING_RULES = {
  freeFromCents: SHOP.freeShippingFromCents,
  flatCents: SHOP.flatShippingCents,
  maxQuantity: SHOP.maxQuantity
} as const;

export function shippingFor(subtotalCents: number): number {
  if (subtotalCents <= 0) return 0;
  return subtotalCents >= SHIPPING_RULES.freeFromCents ? 0 : SHIPPING_RULES.flatCents;
}
