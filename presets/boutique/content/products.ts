// Catalogue de la boutique. Les produits ci-dessous sont des exemples à remplacer :
// SHOP.catalogNotice (content/site.ts) bloque pnpm release:check tant qu'il vaut « À compléter ».
// Pour ajouter un produit : slug unique en kebab-case, prix en centimes, catégorie existante.
// La fiche /boutique/<slug>, le catalogue, la recherche et le sitemap se mettent à jour seuls.

export type CategoryId = "maison" | "papeterie" | "accessoires";

export type Product = {
  readonly slug: string;
  readonly name: string;
  readonly category: CategoryId;
  readonly tagline: string;
  readonly description: readonly string[];
  readonly priceCents: number;
  readonly badge?: "Nouveau" | "Édition limitée";
  /** Caractéristiques affichées dans la fiche technique, dans l'ordre. */
  readonly specs: readonly (readonly [string, string])[];
  readonly includes: readonly string[];
  /** Couleur de l'illustration de démonstration (hexadécimal). */
  readonly color: string;
  /**
   * Photo réelle facultative, servie depuis public/ (même origine, CSP inchangée).
   * Sans photo, une illustration SVG neutre est affichée.
   */
  readonly image?: { readonly src: string; readonly alt: string; readonly width: number; readonly height: number };
  readonly featured?: boolean;
};

export const CATEGORIES: readonly { id: CategoryId; label: string; blurb: string }[] = [
  { id: "maison", label: "Maison", blurb: "Des objets du quotidien, choisis pour durer." },
  { id: "papeterie", label: "Papeterie", blurb: "Carnets, cartes et fournitures pour écrire et ranger." },
  { id: "accessoires", label: "Accessoires", blurb: "Les petites pièces qui accompagnent le reste." }
];

export const PRODUCTS: readonly Product[] = [
  {
    slug: "tasse-gres",
    name: "Tasse en grès",
    category: "maison",
    tagline: "Une tasse épaisse qui garde le café chaud plus longtemps.",
    description: [
      "Produit de démonstration : remplacez ce texte par la description réelle, avec la matière, les dimensions et l’entretien.",
      "Expliquez en une phrase ce qui distingue ce produit des autres de la même catégorie."
    ],
    priceCents: 2400,
    badge: "Nouveau",
    specs: [["Matière", "Grès émaillé"], ["Contenance", "30 cl"], ["Entretien", "Lave-vaisselle"]],
    includes: ["1 tasse"],
    color: "#2F6F8F",
    featured: true
  },
  {
    slug: "plaid-laine",
    name: "Plaid en laine",
    category: "maison",
    tagline: "Un grand plaid tissé, chaud sans être lourd.",
    description: [
      "Produit de démonstration : remplacez ce texte par la description réelle, avec la matière, les dimensions et l’entretien.",
      "Précisez l’origine de la matière et le lieu de fabrication si vous les connaissez."
    ],
    priceCents: 8900,
    specs: [["Matière", "Laine"], ["Dimensions", "130 × 180 cm"], ["Entretien", "Lavage à la main"]],
    includes: ["1 plaid", "1 pochette de rangement"],
    color: "#8A5A44",
    featured: true
  },
  {
    slug: "vase-ceramique",
    name: "Vase en céramique",
    category: "maison",
    tagline: "Un vase simple pour quelques tiges de saison.",
    description: ["Produit de démonstration : remplacez ce texte par la description réelle du produit."],
    priceCents: 3900,
    badge: "Édition limitée",
    specs: [["Matière", "Céramique"], ["Hauteur", "22 cm"]],
    includes: ["1 vase"],
    color: "#5E7D5A"
  },
  {
    slug: "carnet-a5",
    name: "Carnet A5",
    category: "papeterie",
    tagline: "Un carnet cousu qui s’ouvre à plat.",
    description: [
      "Produit de démonstration : remplacez ce texte par la description réelle, avec le grammage et le nombre de pages.",
      "Indiquez à quel usage il convient le mieux."
    ],
    priceCents: 1600,
    specs: [["Format", "A5"], ["Pages", "160 pages, papier 100 g"], ["Reliure", "Cousue, s’ouvre à plat"]],
    includes: ["1 carnet"],
    color: "#3F4C7A",
    featured: true
  },
  {
    slug: "cartes-postales",
    name: "Lot de cartes postales",
    category: "papeterie",
    tagline: "Six cartes illustrées, avec leurs enveloppes.",
    description: ["Produit de démonstration : remplacez ce texte par la description réelle du produit."],
    priceCents: 1200,
    specs: [["Format", "10,5 × 14,8 cm"], ["Papier", "300 g, mat"]],
    includes: ["6 cartes", "6 enveloppes"],
    color: "#B0533F"
  },
  {
    slug: "trousse-toile",
    name: "Trousse en toile",
    category: "accessoires",
    tagline: "Une trousse solide pour les stylos ou les câbles.",
    description: ["Produit de démonstration : remplacez ce texte par la description réelle du produit."],
    priceCents: 1900,
    specs: [["Matière", "Toile de coton"], ["Dimensions", "22 × 10 cm"], ["Fermeture", "Zip métal"]],
    includes: ["1 trousse"],
    color: "#4F6B6B"
  },
  {
    slug: "sac-cabas",
    name: "Sac cabas",
    category: "accessoires",
    tagline: "Un grand cabas qui tient debout, même vide.",
    description: ["Produit de démonstration : remplacez ce texte par la description réelle du produit."],
    priceCents: 3400,
    specs: [["Matière", "Toile épaisse"], ["Dimensions", "40 × 38 × 14 cm"]],
    includes: ["1 sac"],
    color: "#6B5A2E",
    featured: true
  }
];

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}

export function getCategory(id: CategoryId) {
  const category = CATEGORIES.find((item) => item.id === id);
  if (!category) throw new Error(`Catégorie inconnue : ${id}`);
  return category;
}

const priceFormatter = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export function formatPrice(cents: number): string {
  return priceFormatter.format(cents / 100);
}
