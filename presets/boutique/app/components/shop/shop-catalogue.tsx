"use client";
import { useState } from "react";
import Link from "next/link";
import { ProductCard } from "@/app/components/shop/product-card";
import { CATEGORIES, PRODUCTS, type CategoryId } from "@/content/products";
import { searchProducts } from "@/content/search";

type SortKey = "selection" | "prix-asc" | "prix-desc";

/**
 * Catalogue filtrable. query vient de l'adresse (?q=), lue par la page côté serveur :
 * les résultats d'une recherche sont dans le HTML dès le premier affichage.
 */
export function ShopCatalogue({ query = "" }: { query?: string }) {
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [sort, setSort] = useState<SortKey>("selection");
  // Avec une recherche, l'ordre « Sélection » devient l'ordre de pertinence.
  const base = query ? searchProducts(query) : PRODUCTS;
  const visible = base
    .filter((product) => category === "all" || product.category === category)
    .sort((a, b) => {
      if (sort === "prix-asc") return a.priceCents - b.priceCents;
      if (sort === "prix-desc") return b.priceCents - a.priceCents;
      return 0;
    });
  const options = [{ id: "all" as const, label: "Tout" }, ...CATEGORIES.map((item) => ({ id: item.id, label: item.label }))];
  return (
    <div className="shop-catalogue">
      <div className="shop-catalogue__filters">
        <div className="shop-catalogue__group" role="group" aria-label="Catégorie">
          {options.map((option) => (
            <button key={option.id} type="button" className="shop-chip" aria-pressed={category === option.id} onClick={() => setCategory(option.id)}>
              {option.label}
            </button>
          ))}
        </div>
        <label className="shop-catalogue__sort">
          Trier par
          <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
            <option value="selection">{query ? "Pertinence" : "Sélection"}</option>
            <option value="prix-asc">Prix croissant</option>
            <option value="prix-desc">Prix décroissant</option>
          </select>
        </label>
      </div>
      {query ? (
        <p className="shop-catalogue__query">
          Résultats pour « <strong>{query}</strong> »
          <Link href="/boutique" scroll={false}>Effacer la recherche</Link>
        </p>
      ) : null}
      <p className="shop-catalogue__count" role="status">
        {visible.length} {visible.length > 1 ? "produits" : "produit"}
      </p>
      {visible.length > 0 ? (
        <ul className="shop-grid">
          {visible.map((product) => (
            <li key={product.slug}><ProductCard product={product} /></li>
          ))}
        </ul>
      ) : query && base.length === 0 ? (
        <p className="shop-empty">Aucun produit ne correspond à « {query} ». Essayez un autre mot, ou parcourez les catégories.</p>
      ) : (
        <p className="shop-empty">Aucun produit dans cette catégorie pour le moment. Revenez à « Tout ».</p>
      )}
    </div>
  );
}
