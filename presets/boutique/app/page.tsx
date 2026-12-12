import Link from "next/link";
import { FaqAccordion } from "@/app/components/patterns/faq-accordion";
import { HeroSplit } from "@/app/components/patterns/hero-split";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { ProductCard } from "@/app/components/shop/product-card";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";
import { CATEGORIES, PRODUCTS, formatPrice } from "@/content/products";
import { SHOP } from "@/content/site";
export const metadata = pageMetadata("/");
const questions = [
  { question: "Combien coûte la livraison ?", answer: `${formatPrice(SHOP.flatShippingCents)}, offerte dès ${formatPrice(SHOP.freeShippingFromCents)} d’achat.` },
  { question: "Puis-je retourner un produit ?", answer: SHOP.returnsPolicy },
  { question: "Comment payer ?", answer: SHOP.checkoutNotice }
] as const;
export default function HomePage() {
  const featured = PRODUCTS.filter((product) => product.featured).slice(0, 4);
  return (
    <>
      <SiteHeader current="/" />
      <main id="contenu" tabIndex={-1}>
        <div className="shell">
          <HeroSplit
            eyebrow="__PROJECT_NAME__"
            title="Des produits choisis, décrits avec soin."
            lead="Remplacez cette phrase par ce que vend la boutique, pour qui, et ce qui la distingue."
            primaryAction={{ href: "/boutique", label: "Voir tous les produits" }}
            secondaryAction={{ href: "#questions", label: "Livraison et retours" }}
          />
          <SectionBlock id="selection" eyebrow="Sélection" title="Les produits du moment">
            <ul className="shop-grid">
              {featured.map((product) => (
                <li key={product.slug}><ProductCard product={product} /></li>
              ))}
            </ul>
          </SectionBlock>
          <SectionBlock id="categories" eyebrow="Catégories" title="Parcourir la boutique">
            <ul className="shop-categories">
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <h3>{category.label}</h3>
                  <p>{category.blurb}</p>
                  <Link href="/boutique">Voir les produits<span className="sr-only"> : {category.label}</span></Link>
                </li>
              ))}
            </ul>
          </SectionBlock>
          <SectionBlock id="questions" title="Questions fréquentes">
            <FaqAccordion items={questions} />
          </SectionBlock>
        </div>
      </main>
    </>
  );
}
