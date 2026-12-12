# Presets

Un preset est une surcouche appliquée au gabarit `templates/base-next`. `factory.config.json` liste les presets, `catalog/assets.json` donne leur maturité.

## `minimal`

Gabarit nu : aucun dossier `presets/minimal`, aucun manifeste, aucune page en plus de l’accueil et des pages légales, aucun pattern installé, thème `default`. Il sert de point de départ libre et de référence pour ce que les autres presets ajoutent.

## Presets multi-pages

`marketing`, `portfolio`, `studio`, `blog`, `service-local`, `landing` et `boutique` ont chacun un dossier `presets/<nom>/` :

- `preset.json` : le manifeste (non copié dans le projet généré) ;
- `app/**/page.tsx` : une page par route déclarée.

À la création, l’usine ajoute les fichiers communs de `templates/preset-pages/` (en-tête de navigation, `app/sitemap.ts`, `content/pages.ts`, `tests/e2e/pages.spec.ts`), applique la surcouche du preset, installe les patterns listés (voir `patterns/README.md`, fichiers et `patterns.lock.json`) et applique le thème par défaut du preset.

### Manifeste `preset.json`

| Champ | Contrat |
| --- | --- |
| `schemaVersion` | `1` |
| `id` | identique au nom du dossier |
| `description` | au moins 20 caractères |
| `theme` | identifiant d’un fichier de `themes/` |
| `pages` | au moins 2 pages ; chacune a `route`, `label` (24 caractères max), `title` (5 à 60, unique), `description` (50 à 160), `nav` (présence dans la navigation) et `sections` (ancres `id="..."` présentes dans la page) |
| `patterns` | patterns installables du catalogue, jamais en quarantaine |
| `dynamicRoutes` | facultatif : routes à segment dynamique (`/articles/[slug]`), chacune avec un `page.tsx` qui exporte `generateMetadata` |
| `dependencies` | paquets npm ajoutés au `package.json` généré : `name`, `version` exacte (sans `^` ni `~`) et `license` parmi MIT, ISC, Apache-2.0, BSD-2-Clause, BSD-3-Clause. Un preset avec dépendances livre son `pnpm-lock.yaml`. Tableau vide sinon. |
| `maturity` | `status` égal à celui de `catalog/assets.json`, et `justification` d’au moins 40 caractères |

`pnpm catalog:check` valide chaque manifeste : thème et patterns existants, un fichier `app/.../page.tsx` par route, aucun fichier de page non déclaré, `export const metadata = pageMetadata("<route>")` dans chaque page, sections présentes, maturité identique au catalogue.

### Ce qui est généré depuis le manifeste

`content/pages.ts` expose `PAGES` et `pageMetadata(route)` (titre, description, URL canonique, Open Graph). La navigation, le sitemap et les tests e2e lisent cette liste. Les tests e2e vérifient pour chaque page : un seul `h1`, titre et description, axe WCAG 2.2 AA, absence de défilement horizontal ; puis la navigation réelle entre pages (`aria-current`), l’unicité des titres et la page 404.

### Thème par défaut

Sans `--theme` ni brief, le thème du manifeste s’applique (`marketing` : ocean, `portfolio` : editorial, `studio` : atelier, `blog` : editorial, `service-local` : terracotta, `landing` : contraste, `boutique` : ocean). `--theme` prime. Un brief porte toujours son propre thème (`default` s’il n’en précise pas).

### `blog`

Pages du manifeste : accueil (derniers articles), `/articles` (liste) et `/a-propos`. Les articles sont des fichiers `content/posts/<slug>.mdx` compilés par `@next/mdx` (sans plugin remark ou rehype) et déclarés dans `content/posts.ts` (titre, description, date). Ce registre alimente la route `/articles/[slug]` (pages statiques, slug inconnu en 404, métadonnées et Open Graph `article` par article), le flux RSS 2.0 `/feed.xml` (généré sans dépendance, valeurs échappées) et `app/sitemap.ts`. Le preset remplace `next.config.ts` pour activer MDX en gardant les en-têtes de sécurité du gabarit, et ajoute `tests/e2e/articles.spec.ts` (axe, métadonnées, navigation vers chaque article, 404, flux RSS). Dépendances épinglées : `@next/mdx` 16.5.1, `@mdx-js/loader` 3.1.1, `@mdx-js/react` 3.1.1, `@types/mdx` 2.0.14 (licence MIT, vérifiée sur le registre npm).

Quand `templates/base-next/next.config.ts` ou `package.json` change, reporter le changement dans `presets/blog/next.config.ts` et régénérer `presets/blog/pnpm-lock.yaml` (générer le preset, `pnpm install`, recopier le lockfile).

### `service-local`

Pages : accueil (prestations phares, horaires et coordonnées), `/services` (prestations, zone desservie, FAQ), `/horaires` (tableau des horaires, fermetures exceptionnelles, adresse et accès) et `/contact` (coordonnées et formulaire). Les informations pratiques (`BUSINESS` : téléphone, adresse, accès, zone, horaires par jour au format `HH:MM`) vivent dans `content/site.ts`, que le preset remplace par le fichier du gabarit suivi de `BUSINESS` : `pnpm release:check` bloque donc la publication tant qu’une valeur « À compléter » subsiste. Le lien `tel:` n’est rendu qu’une fois `BUSINESS.phone.tel` renseigné. Composants locaux : `opening-hours` (tableau avec en-têtes de ligne et `<time>`) et `contact-details` (liste de définitions, `<address>`, liens `tel:` et `mailto:`). Test e2e ajouté : `tests/e2e/service-local.spec.ts`. Aucune dépendance ajoutée.

Quand `templates/base-next/content/site.ts` change, reporter le changement en tête de `presets/service-local/content/site.ts` et de `presets/landing/content/site.ts` (un test d’usine échoue sinon).

### `landing`

Landing de lancement : accueil (promesse, problème, fonctionnalités, premiers retours, FAQ), `/tarifs` (formules de lancement, prix « À compléter ») et `/inscription` (liste d’attente). La date et l’avantage de lancement (`LAUNCH`) vivent dans `content/site.ts`, bloqués par `pnpm release:check` tant qu’ils valent « À compléter ». Le formulaire `waitlist-form` (composant client local) valide l’adresse et l’accord, place le focus et `aria-invalid` sur le champ fautif, annonce l’erreur (`role="alert"`) puis ouvre la messagerie du visiteur avec l’inscription préremplie, comme le formulaire du gabarit : aucun service d’e-mailing n’est branché. Les témoignages sont des emplacements à remplacer par des retours réels, publiés avec l’accord de leurs auteurs. Test e2e ajouté : `tests/e2e/landing.spec.ts`. Aucune dépendance ajoutée.

### `boutique`
Boutique en ligne de démonstration : accueil (sélection, catégories, questions sur livraison, retours et paiement), `/boutique` (catalogue avec filtres par catégorie, tri par prix et recherche par l’adresse `?q=`), `/boutique/[slug]` (une fiche statique par produit, slug inconnu en 404, métadonnées et Open Graph par produit) et `/panier`. Le catalogue vit dans `content/products.ts` (slug, nom, catégorie, prix en centimes, caractéristiques, contenu du colis, couleur de l’illustration, photo facultative servie depuis `public/`) ; la fiche, le catalogue, la recherche et `app/sitemap.ts` en découlent. Les réglages (`SHOP` : seuil de livraison offerte, forfait, quantité maximale, message de validation, conditions de retour) vivent dans `content/site.ts`, que le preset remplace par le fichier du gabarit suivi de `SHOP` : `catalogNotice` et `returnsPolicy` valent « À compléter », donc `pnpm release:check` bloque la publication tant que le catalogue de démonstration n’est pas remplacé.

Composants locaux : en-tête (remplace celui des presets, même navigation `PAGES`, avec recherche et panier), recherche (`content/search.ts`, insensible à la casse et aux accents, tous les mots requis ; suggestions en combobox ARIA 1.2 au clavier et à la souris), panier (`cart-store.ts` : stockage local du navigateur, slugs et quantités uniquement, toute valeur relue est revalidée) et illustration SVG neutre aux couleurs du produit tant qu’aucune photo n’est fournie. `content/legal.ts` reprend celui du gabarit, seule la phrase sur les traceurs mentionne le panier local (un test d’usine vérifie l’écart). Aucun paiement, stock ni service tiers n’est branché : la validation du panier affiche `SHOP.checkoutNotice`. Brancher un paiement demande une décision explicite (prestataire, CSP, politique de confidentialité, conditions générales de vente). Test e2e ajouté : `tests/e2e/boutique.spec.ts` (catalogue, filtres, tri, recherche, chaque fiche avec axe, 404, ouverture en haut de page, panier, livraison, stockage corrompu, aucune requête hors origine). Aucune dépendance ajoutée.

Quand `templates/base-next/content/site.ts` ou `content/legal.ts` change, reporter le changement dans `presets/boutique/content/` (un test d’usine échoue sinon).

### Ajouter ou modifier un preset

1. Créer ou modifier `presets/<nom>/preset.json` et les pages.
2. Ajouter l’actif `preset-<nom>` à `catalog/assets.json`, l’ajouter à `factory.config.json` et à la boucle de la CI.
3. Générer le preset hors de l’usine, puis lancer `pnpm install` et `pnpm check` dedans.
4. Lancer `pnpm check` dans l’usine.
