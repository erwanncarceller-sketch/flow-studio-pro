"use client";
import Link from "next/link";
import { countItems, useCart } from "@/app/components/cart/cart-store";

export function CartLink({ current }: { current?: string }) {
  const count = countItems(useCart());
  return (
    <Link
      className="shop-cart-link"
      href="/panier"
      aria-current={current === "/panier" ? "page" : undefined}
      aria-label={`Panier, ${count} ${count > 1 ? "articles" : "article"}`}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        <path d="M3 4h2.5l2.2 10.2h9.6L19.5 7H6.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9" cy="19" r="1.5" fill="currentColor" />
        <circle cx="17" cy="19" r="1.5" fill="currentColor" />
      </svg>
      <span className="shop-cart-link__count" aria-hidden="true">{count}</span>
    </Link>
  );
}
