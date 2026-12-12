"use client";
import Link from "next/link";
import { useState } from "react";
import { MAX_QTY, removeItem, setQty, useCart } from "@/app/components/cart/cart-store";
import { SHIPPING_RULES, shippingFor } from "@/app/components/cart/shipping";
import { ProductVisual } from "@/app/components/shop/product-visual";
import { formatPrice, getProduct, type Product } from "@/content/products";
import { SHOP } from "@/content/site";

export function CartView() {
  const lines = useCart();
  const [confirmed, setConfirmed] = useState(false);
  const rows = lines.flatMap((line) => {
    const product = getProduct(line.slug);
    return product ? [{ product, qty: line.qty }] : [];
  }) as { product: Product; qty: number }[];
  if (rows.length === 0) {
    return (
      <div className="shop-empty">
        <p>Votre panier est vide.</p>
        <Link className="button" href="/boutique">Voir la boutique</Link>
      </div>
    );
  }
  const subtotal = rows.reduce((sum, row) => sum + row.product.priceCents * row.qty, 0);
  const shipping = shippingFor(subtotal);
  return (
    <div className="shop-cart">
      <ul className="shop-cart__lines">
        {rows.map(({ product, qty }) => (
          <li className="shop-cart-line" key={product.slug}>
            <div className="shop-cart-line__visual"><ProductVisual product={product} decorative /></div>
            <div className="shop-cart-line__info">
              <h2><Link href={`/boutique/${product.slug}`}>{product.name}</Link></h2>
              <p className="shop-cart-line__unit">{formatPrice(product.priceCents)} l’unité</p>
              <button className="shop-link-button" type="button" onClick={() => removeItem(product.slug)}>
                Retirer<span className="sr-only"> {product.name}</span>
              </button>
            </div>
            <div className="shop-cart-line__qty" role="group" aria-label={`Quantité de ${product.name}`}>
              <button className="shop-qty-button" type="button" disabled={qty <= 1} onClick={() => setQty(product.slug, qty - 1)} aria-label={`Diminuer la quantité de ${product.name}`}>−</button>
              <span className="shop-qty-value" aria-live="polite">{qty}</span>
              <button className="shop-qty-button" type="button" disabled={qty >= MAX_QTY} onClick={() => setQty(product.slug, qty + 1)} aria-label={`Augmenter la quantité de ${product.name}`}>+</button>
            </div>
            <p className="shop-cart-line__total">{formatPrice(product.priceCents * qty)}</p>
          </li>
        ))}
      </ul>
      <aside className="shop-cart__summary" aria-labelledby="summary-title">
        <h2 id="summary-title">Récapitulatif</h2>
        <dl>
          <div><dt>Sous-total</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div><dt>Livraison</dt><dd>{shipping === 0 ? "Offerte" : formatPrice(shipping)}</dd></div>
          <div className="shop-cart__total"><dt>Total</dt><dd>{formatPrice(subtotal + shipping)}</dd></div>
        </dl>
        <p className="shop-cart__hint">Livraison offerte dès {formatPrice(SHIPPING_RULES.freeFromCents)}.</p>
        <button className="button" type="button" onClick={() => setConfirmed(true)}>Valider la commande</button>
        <p className="shop-cart__status" role="status">{confirmed ? SHOP.checkoutNotice : ""}</p>
      </aside>
    </div>
  );
}
