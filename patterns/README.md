# Bibliothèque de patterns visuels

`pattern-library.css` contient les recettes génériques visibles dans le showroom. `pattern-library.js` active seulement les comportements qui nécessitent le viewport ou un contrôle utilisateur. Les classes sont préfixées `fsp-` pour éviter les collisions.

La source machine-readable est `catalog/patterns.json`. Avant de créer une navigation, un bouton, une galerie ou un effet, rechercher d’abord une entrée de la même catégorie et vérifier son statut.

Pour obtenir le contrat complet d’un pattern sans parcourir le CSS du showroom :

```bash
pnpm pattern:list
pnpm pattern:inspect button-magnetic
```

Cette commande est volontairement en lecture seule. Le projet reprend le comportement utile, puis remappe les tokens locaux ; il ne copie ni n’injecte automatiquement le style du showroom.

## Statuts

- `stable` : réutilisable comme base de production.
- `tested` : utilisable après adaptation et contrôle dans le projet cible.
- `experimental` : bonne piste, à valider dans le contexte avant livraison.
- `quarantined` : démonstration ou référence uniquement ; aucune copie automatique.

## Contrat de réutilisation

1. Reprendre le comportement, pas l’identité visuelle du showroom.
2. Remapper les couleurs, typographies et rayons vers les tokens du projet.
3. Garder les états clavier et `prefers-reduced-motion`.
4. Ne pas cumuler plusieurs effets signatures sur le même parcours.
5. Pour la galerie immersive 3D, utiliser `patterns/museum-webgl.js` avec Three.js dans le showroom ; conserver le fallback CSS si WebGL ou mouvement réduit est indisponible.

## Patterns installables (`pattern:add`)

Les patterns structurels (navigation éditoriale, boutons, héros, sections, cartes, FAQ, tarifs, témoignages, pied de page, états vide et erreur) existent en composants TSX et CSS dans `patterns/components/<id>/`. Ce sont des Server Components sans dépendance npm. Leur entrée `install` dans `catalog/patterns.json` indique la source et les patterns requis (`requires`).

```bash
pnpm pattern:add hero-split --project ../mon-site --dry-run   # simulation, rien n'est écrit
pnpm pattern:add hero-split --project ../mon-site             # installe aussi buttons-core
pnpm pattern:add hero-split --project ../mon-site --force     # écrase aussi les fichiers modifiés
```

- Les fichiers vont dans `app/components/patterns/` du projet ; le CSS est importé par le composant et utilise les tokens du projet (`--primary`, `--surface`, `--border`...) avec des valeurs de repli.
- `patterns.lock.json` (à la racine du projet) enregistre l'empreinte SHA-256 de chaque fichier installé.
- Un fichier modifié localement, ou déjà présent sans être suivi, n'est jamais écrasé sans `--force`. Si un conflit existe, rien n'est écrit. Un fichier resté identique à son enregistrement est mis à jour.
- La cible doit être un projet généré (`package.json` et `app/`), jamais la racine de l'usine ni un gabarit.
- Chaque CSS contient un bloc `prefers-reduced-motion: reduce`, vérifié par `tooling/tests/patterns.test.mjs`.
- Ces patterns sont `experimental` : le test automatisé et le bloc reduced-motion sont référencés dans `evidence`, pas encore le clavier, le contraste ni le poids JS.
- Les patterns de motion et de galerie (dont la galerie 3D Three.js, optionnelle) restent des démos CSS du showroom et ne sont pas encore installables.
