import { ShopCatalogue } from "@/app/components/shop/shop-catalogue";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";
export const metadata = pageMetadata("/boutique");
/** Longueur maximale retenue pour une recherche (paramètre d'adresse, donc saisie libre). */
const MAX_QUERY = 80;
export default async function ShopPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q ?? "").trim().slice(0, MAX_QUERY);
  return (
    <>
      <SiteHeader current="/boutique" />
      <main id="contenu" tabIndex={-1} className="shell">
        <section className="section-heading shop-page-heading" id="catalogue" aria-labelledby="catalogue-title">
          <p className="eyebrow">Boutique</p>
          <h1 id="catalogue-title">Tous les produits</h1>
          <p className="lead">Recherchez un produit, ou filtrez par catégorie et triez par prix.</p>
        </section>
        {/* key : une nouvelle recherche repart de filtres vierges. */}
        <ShopCatalogue key={query} query={query} />
      </main>
    </>
  );
}
