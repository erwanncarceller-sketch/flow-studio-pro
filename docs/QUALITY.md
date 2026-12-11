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

## Tests de rendu et sécurité web
- `pnpm check` d'un site généré exécute Playwright et axe-core à 360 px et 1440 px sur l'accueil, les pages légales et la 404. Aucune violation axe n'est admise (WCAG 2.2 AA).
- Les navigateurs Playwright ne sont pas installés par `pnpm install`. En CI : `pnpm exec playwright install --with-deps chromium`. En local : `pnpm exec playwright install chromium`, ou `PLAYWRIGHT_CHANNEL=msedge` pour un navigateur déjà présent.
- En-têtes servis par `next.config.ts` : CSP par allowlist (pas de nonce, qui imposerait un rendu dynamique ; `'unsafe-inline'` reste requis pour les scripts Next), HSTS, COOP, CORP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`. Toute intégration externe (média, mesure d'audience, carte) exige d'élargir la CSP explicitement. Le HSTS suppose un hébergement en HTTPS.
- `robots.txt` interdit tout et `sitemap.xml` reste vide tant que `NEXT_PUBLIC_SITE_INDEXABLE` n'est pas `true`.
- Assets : `public/ASSETS.md` consigne source et licence de chaque fichier.
## Performance

- Server Components par défaut.
- JavaScript client limité aux interactions réelles.
- Images dimensionnées et optimisées.
- Polices limitées, avec stratégie de chargement explicite.
- Aucune dépendance lourde pour un effet réalisable proprement en CSS.

Les scores Lighthouse sont des mesures de diagnostic, pas une garantie contractuelle absolue. Les régressions doivent être comprises et documentées.

## Accessibilité
- Cible : WCAG 2.2 niveau AA (la conformité RGAA complète reste à décider, voir le plan).
- Lien d'évitement vers `#contenu` sur toutes les pages ; chaque `main` porte `id="contenu"`.
- Erreurs de formulaire reliées au champ par `aria-describedby`, champs obligatoires indiqués visuellement et aux lecteurs d'écran.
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

## Maturité des patterns
Le statut d'un pattern de `catalog/patterns.json` se justifie par le champ `evidence`, vérifié par `pnpm catalog:check`. Chaque preuve est `{ "kind", "ref" }` (fichier existant du dépôt) ou `{ "kind", "notApplicable" }` avec une raison d'au moins 20 caractères.

| Statut | Exigence |
| --- | --- |
| `quarantined` | Référence uniquement, aucune preuve exigée. |
| `experimental` | Entrée complète du catalogue avec son repli `reducedMotion`. Aucune preuve exigée, aucune dépendance de production. |
| `tested` | Preuves `automated-test`, `keyboard` (usage au clavier, focus visible) et `reduced-motion` (comportement sous `prefers-reduced-motion`). |
| `stable` | Les preuves de `tested`, plus `contrast` (AA, 4,5:1) et `js-weight` (poids JavaScript mesuré et documenté). |

Les patterns antérieurs au contrat sont listés dans `catalog/patterns-without-evidence.json` (« sans preuve connue »). Leur statut affiché reste inchangé tant que l'utilisateur n'a pas validé leur reclassification. La liste ne peut que diminuer : un nouveau pattern `tested` ou `stable` sans preuve fait échouer le contrôle, et un pattern de la liste qui reçoit ses preuves doit en être retiré.

## Thèmes
Chaque thème de `themes/` passe `pnpm theme:check` : contraste AA des paires superposées, thème `default` identique au gabarit. Voir `themes/README.md`.
## Revue

Une revue porte d’abord sur les défauts, risques et régressions. Elle sépare les problèmes bloquants, importants et esthétiques. Une vérification non exécutée doit être mentionnée comme telle.
