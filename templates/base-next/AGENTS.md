# __PROJECT_NAME__ — règles du projet

## Objectif

Construire un site clair, rapide, accessible et maintenable. `PROJECT.md`, `branding.json` et `content/site.ts` décrivent le projet ; ils ne doivent contenir aucun secret.

## Avant de modifier

1. Lire la demande, `PROJECT.md` et les fichiers concernés.
2. Vérifier l’état Git et préserver les changements non liés.
3. Proposer le changement le plus simple qui couvre le besoin.
4. Ne pas ajouter une dépendance ou un service externe sans nécessité explicite.

## Conventions

- Next.js App Router, TypeScript strict et Server Components par défaut.
- Contenu métier séparé des composants réutilisables.
- Valeurs de marque via `branding.json` et variables CSS.
- HTML sémantique, focus visible, clavier complet et réduction des animations.
- Jamais de secret dans Git ; placeholders uniquement dans `.env.example`.
- L’indexation reste désactivée jusqu’à validation explicite de la publication.
- Le pied de page, les mentions légales et la politique de confidentialité sont obligatoires ; compléter `content/legal.ts` avant publication.
- Ne pas ajouter de bannière cookies par défaut : auditer les traceurs réels et recueillir le consentement uniquement lorsque la réglementation l’exige.

## Vérification

Avant livraison, exécuter `pnpm check`. Pour un changement visuel, vérifier aussi mobile, bureau et navigation clavier. Signaler tout contrôle non exécuté.

Ne jamais déployer, envoyer un message ou modifier une ressource distante sans demande explicite.
