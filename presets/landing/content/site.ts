export const SITE = {
  name: "__PROJECT_NAME__",
  slug: "__PROJECT_SLUG__",
  description: "__SITE_DESCRIPTION__",
  email: "__SITE_EMAIL__",
  locale: "__SITE_LOCALE__"
} as const;

// Contenu du lancement. Ce fichier est vérifié par pnpm release:check : chaque « À compléter » bloque la publication.
export const LAUNCH = {
  date: "À compléter",
  offer: "À compléter : avantage réservé aux inscrits (remise, accès anticipé, mois offert)."
} as const;