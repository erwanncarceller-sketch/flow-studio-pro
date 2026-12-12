import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/app/components/cart/add-to-cart-button";
import { ProductCard } from "@/app/components/shop/product-card";
import { ProductVisual } from "@/app/components/shop/product-visual";
import { SiteHeader } from "@/app/components/site-header";
import { PRODUCTS, formatPrice, getCategory, getProduct } from "@/content/products";
import { SHOP, SITE } from "@/content/site";

export const dynamicParams = false;

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const url = `/boutique/${product.slug}`;
  return {
    title: product.name,
    description: product.tagline,
    alternates: { canonical: url },
    openGraph: { title: `${product.name} | ${SITE.name}`, description: product.tagline, url }
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const category = getCategory(product.category);
  const related = [
    ...PRODUCTS.filter((item) => item.category === product.category && item.slug !== product.slug),
    ...PRODUCTS.filter((item) => item.category !== product.category)
  ].slice(0, 3);
  return (
    <>
      <SiteHeader current={`/boutique/${product.slug}`} />
      <main id="contenu" tabIndex={-1} className="shell">
        <nav className="shop-breadcrumb" aria-label="Fil d’Ariane">
          <ol>
            <li><Link href="/boutique">Boutique</Link></li>
            <li>{category.label}</li>
            <li aria-current="page">{product.name}</li>
          </ol>
        </nav>
        <div className="shop-product">
          <div className="shop-product__visual">
            <ProductVisual product={product} priority />
          </div>
          <div className="shop-product__info">
            {product.badge ? <span className="shop-badge">{product.badge}</span> : null}
            <h1>{product.name}</h1>
            <p className="lead">{product.tagline}</p>
            <p className="shop-product__price">{formatPrice(product.priceCents)}</p>
            <p className="shop-product__tax">TTC. Livraison offerte dès {formatPrice(SHOP.freeShippingFromCents)}.</p>
            <AddToCartButton slug={product.slug} name={product.name} />
          </div>
        </div>
        <div className="shop-details">
          <section aria-labelledby="description-title">
            <h2 id="description-title">Description</h2>
            {product.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>
          <section aria-labelledby="specs-title">
            <h2 id="specs-title">Caractéristiques</h2>
            <dl className="shop-specs">
              {product.specs.map(([term, detail]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="includes-title">
            <h2 id="includes-title">Dans le colis</h2>
            <ul>
              {product.includes.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
        </div>
        {related.length > 0 ? (
          <section className="section" aria-labelledby="related-title">
            <h2 id="related-title">Vous aimerez aussi</h2>
            <ul className="shop-grid">
              {related.map((item) => <li key={item.slug}><ProductCard product={item} /></li>)}
            </ul>
          </section>
        ) : null}
      </main>
    </>
  );
}
