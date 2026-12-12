import Link from "next/link";
import { ProductVisual } from "@/app/components/shop/product-visual";
import { formatPrice, getCategory, type Product } from "@/content/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="shop-card">
      <div className="shop-card__visual">
        <ProductVisual product={product} decorative />
        {product.badge ? <span className="shop-badge">{product.badge}</span> : null}
      </div>
      <div className="shop-card__body">
        <p className="shop-card__meta">{getCategory(product.category).label}</p>
        <h3>
          {/* Pas de préchargement : une grille de produits déclencherait une requête par carte avant le moindre clic. */}
          <Link className="shop-card__link" href={`/boutique/${product.slug}`} prefetch={false}>{product.name}</Link>
        </h3>
        <p className="shop-card__tagline">{product.tagline}</p>
        <p className="shop-card__price">{formatPrice(product.priceCents)}</p>
      </div>
    </article>
  );
}
