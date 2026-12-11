export const SITE = {
  name: "__PROJECT_NAME__",
  slug: "__PROJECT_SLUG__",
  description: "__SITE_DESCRIPTION__",
  email: "__SITE_EMAIL__",
  locale: "__SITE_LOCALE__"
} as const;

// Informations pratiques du commerce ou du service. Ce fichier est vérifié par pnpm release:check :
// chaque « À compléter » bloque la publication.
export const BUSINESS = {
  phone: { display: "À compléter", tel: "" },
  address: { street: "À compléter", postalCode: "À compléter", city: "À compléter" },
  access: "À compléter : transports en commun, stationnement, accessibilité des locaux.",
  area: "À compléter : communes ou quartiers desservis.",
  hoursNote: "À compléter : fermetures exceptionnelles et jours fériés.",
  // Horaires en heure locale, au format HH:MM. Un jour sans créneau est affiché « Fermé ».
  hours: [
    { day: "Lundi", slots: [["09:00", "12:00"], ["14:00", "18:00"]] },
    { day: "Mardi", slots: [["09:00", "12:00"], ["14:00", "18:00"]] },
    { day: "Mercredi", slots: [["09:00", "12:00"], ["14:00", "18:00"]] },
    { day: "Jeudi", slots: [["09:00", "12:00"], ["14:00", "18:00"]] },
    { day: "Vendredi", slots: [["09:00", "12:00"], ["14:00", "18:00"]] },
    { day: "Samedi", slots: [["09:00", "12:00"]] },
    { day: "Dimanche", slots: [] }
  ]
} as const;