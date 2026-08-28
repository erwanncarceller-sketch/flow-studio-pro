# Standard qualité

## Définition de terminé

Un site est prêt pour revue lorsque :

- `pnpm check` réussit ;
- aucune valeur secrète n’est suivie par Git ;
- la page fonctionne sans erreur à 360 px et sur grand écran ;
- tous les parcours sont utilisables au clavier ;
- les états focus, chargement, vide, erreur et succès nécessaires existent ;
- les textes, liens, titres, métadonnées et images sont vérifiés ;
- les animations respectent la réduction des mouvements ;
- l’indexation reste désactivée tant que la publication n’est pas validée.

## Performance

- Server Components par défaut.
- JavaScript client limité aux interactions réelles.
- Images dimensionnées et optimisées.
- Polices limitées, avec stratégie de chargement explicite.
- Aucune dépendance lourde pour un effet réalisable proprement en CSS.

Les scores Lighthouse sont des mesures de diagnostic, pas une garantie contractuelle absolue. Les régressions doivent être comprises et documentées.

## Accessibilité

- Structure de titres logique et zones sémantiques.
- Libellés explicites pour formulaires et boutons.
- Focus visible, ordre logique et aucune zone clavier piégée.
- Contraste vérifié avec les vraies couleurs de marque.
- Texte alternatif utile seulement pour les images informatives.

## Revue

Une revue porte d’abord sur les défauts, risques et régressions. Elle sépare les problèmes bloquants, importants et esthétiques. Une vérification non exécutée doit être mentionnée comme telle.
