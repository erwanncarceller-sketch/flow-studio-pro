export const SITE = {
  name: "__PROJECT_NAME__",
  slug: "__PROJECT_SLUG__",
  description: "__SITE_DESCRIPTION__",
  email: "__SITE_EMAIL__",
  locale: "__SITE_LOCALE__"
} as const;
// Réglages de la boutique. Ce fichier est vérifié par pnpm release:check : chaque « À compléter » bloque la publication.
export const SHOP = {
  /** Livraison offerte à partir de ce sous-total, en centimes. */
  freeShippingFromCents: 6000,
  /** Forfait de livraison sous ce seuil, en centimes. */
  flatShippingCents: 490,
  /** Quantité maximale d'un même produit dans le panier. */
  maxQuantity: 10,
  /** Aucun paiement n'est branché : la validation du panier affiche ce message. */
  checkoutNotice: "Le paiement en ligne n’est pas encore ouvert : aucune commande n’est enregistrée et aucun paiement n’est pris.",
  catalogNotice: "À compléter : remplacer le catalogue de démonstration de content/products.ts par les vrais produits, prix et descriptions.",
  returnsPolicy: "À compléter : délai et conditions de retour (14 jours minimum pour une vente à distance en France)."
} as const;
