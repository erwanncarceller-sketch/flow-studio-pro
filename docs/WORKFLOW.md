# Workflow de production

## 1. Créer

1. Pour un brief complet, utiliser la skill `create-site-from-brief` dans Codex ou `/create-site-from-brief` dans Cursor.
2. Sinon, choisir le preset le plus proche et générer le projet avec `pnpm site:create`.
3. Ouvrir le projet généré dans Cursor ou Codex.
4. Compléter `PROJECT.md`, `branding.json` et `content/site.ts`.
5. Installer les dépendances, puis exécuter `pnpm check`.

Le brief brut ne doit pas être copié dans le maître. La skill produit une fiche `PROJECT.md` assainie et conserve les incertitudes comme points à confirmer.

## 2. Construire

- Commencer par le contenu, la hiérarchie et les parcours.
- Définir les tokens de marque avant les composants décoratifs.
- Utiliser les composants locaux simples ; ne promouvoir une abstraction que si elle apporte un gain démontré.
- Ajouter une intégration uniquement lorsqu’elle est nécessaire au projet.
- Conserver les secrets dans `.env.local` et les placeholders dans `.env.example`.

## 3. Vérifier

Avant toute revue :

1. lint et types ;
2. tests ;
3. build de production ;
4. navigation clavier et focus ;
5. mobile et bureau ;
6. contenu, liens et métadonnées ;
7. scan de secrets.

## 4. Capitaliser

Un actif suit ce cycle :

```text
projet local → candidat → experimental → tested → stable
```

Pour passer à `tested`, il faut un contrat fidèle, un exemple autonome, des dépendances explicites et les tests adaptés. Pour passer à `stable`, il faut au moins deux contextes distincts réussis et aucune donnée métier ou marque codée en dur.

Les anciens snippets se trouvent dans `_archive/legacy-2026-08-28/snippets`. Ils sont tous considérés `quarantined` tant qu’ils n’ont pas suivi ce cycle.

## 5. Livrer

Le déploiement reste une action explicite, séparée de la création. Avant publication, confirmer le domaine, l’indexation, les variables d’environnement, les traitements de données, les pages légales et les procédures de retour arrière.
