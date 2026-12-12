import { CartView } from "@/app/components/cart/cart-view";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";
export const metadata = pageMetadata("/panier");
export default function CartPage() {
  return (
    <>
      <SiteHeader current="/panier" />
      <main id="contenu" tabIndex={-1} className="shell">
        <section className="section-heading shop-page-heading" id="panier" aria-labelledby="panier-title">
          <p className="eyebrow">Panier</p>
          <h1 id="panier-title">Votre panier</h1>
        </section>
        <CartView />
      </main>
    </>
  );
}
