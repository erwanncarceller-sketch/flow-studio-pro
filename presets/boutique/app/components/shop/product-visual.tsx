import Image from "next/image";
import type { Product } from "@/content/products";

type ProductVisualProps = {
  product: Pick<Product, "slug" | "name" | "color" | "image">;
  /** true dans les cartes et le panier (le nom est déjà écrit à côté), false sur la fiche produit. */
  decorative?: boolean;
  /** true pour la première image visible de la page (fiche produit). */
  priority?: boolean;
};

/**
 * Photo réelle du produit si elle est déclarée, sinon une illustration SVG neutre aux couleurs du produit.
 * Images servies depuis public/ : même origine, compatibles avec la CSP du gabarit.
 */
export function ProductVisual({ product, decorative = false, priority = false }: ProductVisualProps) {
  if (product.image) {
    return (
      <Image
        className="shop-visual"
        src={product.image.src}
        alt={decorative ? "" : product.image.alt}
        width={product.image.width}
        height={product.image.height}
        sizes="(max-width: 48rem) 100vw, 33vw"
        priority={priority}
      />
    );
  }
  const a11y = decorative
    ? ({ "aria-hidden": true, focusable: "false" } as const)
    : ({ role: "img", "aria-label": `Illustration : ${product.name}` } as const);
  const id = `${product.slug}-${decorative ? "d" : "p"}`;
  return (
    <svg className="shop-visual" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" {...a11y}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={product.color} stopOpacity={0.16} />
          <stop offset="1" stopColor={product.color} stopOpacity={0.32} />
        </linearGradient>
      </defs>
      <rect width={400} height={300} fill={`url(#${id}-bg)`} />
      <circle cx={290} cy={86} r={54} fill={product.color} opacity={0.28} />
      <rect x={110} y={92} width={180} height={132} rx={18} fill={product.color} />
      <rect x={126} y={108} width={148} height={30} rx={10} fill="#FFFFFF" opacity={0.28} />
      <ellipse cx={200} cy={244} rx={110} ry={10} fill="#000000" opacity={0.12} />
    </svg>
  );
}
