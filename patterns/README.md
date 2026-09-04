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
