# Standard qualité

## Définition de terminé

Un site est prêt pour revue lorsque :

- `pnpm check` réussit ;
- aucune valeur secrète n’est suivie par Git ;
- la page fonctionne sans erreur à 360 px et sur grand écran ;
- tous les parcours sont utilisables au clavier ;
- les états focus, chargement, vide, erreur et succès nécessaires existent ;
- les textes, liens, titres, métadonnées et images sont vérifiés ;
- le pied de page donne accès aux mentions légales et à la politique de confidentialité sur toutes les pages ;
- `content/legal.ts` ne contient plus aucune mention « À compléter » avant publication ;
- les traitements de données, prestataires et traceurs réellement présents correspondent aux informations publiées ;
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

## Socle légal et vie privée

- Les mentions légales identifient l’éditeur, son statut et son adresse, les identifiants professionnels applicables, la direction de la publication, un moyen de contact et l’hébergeur.
- La politique de confidentialité décrit le responsable, les finalités, bases juridiques, catégories de données, destinataires, durées, droits et moyen de réclamation.
- L’absence de bannière cookies est une décision documentée : elle n’est admise que si aucun traceur soumis au consentement n’est utilisé.
- Toute nouvelle intégration (mesure d’audience, média distant, carte, publicité, formulaire ou CRM) déclenche une nouvelle revue des traitements, des traceurs et des textes légaux.
- Le modèle fournit une structure et des champs à confirmer ; il ne constitue pas un avis juridique et ne garantit pas à lui seul la conformité d’un projet.

## Revue

Une revue porte d’abord sur les défauts, risques et régressions. Elle sépare les problèmes bloquants, importants et esthétiques. Une vérification non exécutée doit être mentionnée comme telle.
