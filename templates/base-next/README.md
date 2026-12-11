# __PROJECT_NAME__

Projet généré par FlowStudioPro avec le preset `__PRESET__`.

## Démarrer

```bash
pnpm install
pnpm check
pnpm dev
```

Puis ouvrir <http://localhost:3000>.

`pnpm check` inclut des tests de rendu (Playwright et axe-core à 360 px et 1440 px). `pnpm install` ne télécharge pas les navigateurs : exécuter une fois `pnpm exec playwright install chromium` (en CI : `pnpm exec playwright install --with-deps chromium`), ou définir `PLAYWRIGHT_CHANNEL=msedge` (ou `chrome`) pour utiliser un navigateur déjà installé.

## Personnaliser

1. Compléter `PROJECT.md`.
2. Adapter `branding.json` et les variables de `app/globals.css`.
3. Remplacer les textes de `content/site.ts` et `app/page.tsx`.
4. Compléter `content/legal.ts` avec les informations vérifiées de l’éditeur et de l’hébergeur.
5. Ajouter seulement les intégrations nécessaires, puis réviser la politique de confidentialité et la décision relative aux cookies.

## Publication

Le site est `noindex` par défaut. Définir `NEXT_PUBLIC_SITE_INDEXABLE=true` uniquement lorsque contenu, domaine, confidentialité et pages légales ont été validés et qu’aucune valeur « À compléter » ne subsiste.
