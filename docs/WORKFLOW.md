# Workflow de production

## 1. Créer

1. Pour un brief complet, utiliser la skill `create-site-from-brief` dans Codex ou `/create-site-from-brief` dans Cursor.
2. Sinon, choisir le preset le plus proche et générer le projet avec `pnpm site:create`.
3. Ouvrir le projet généré dans Cursor ou Codex.
4. Compléter `PROJECT.md`, `branding.json`, `content/site.ts` et `content/legal.ts`.
5. Installer les dépendances, puis exécuter `pnpm check`.

Avant d’inventer une navigation, un bouton, une animation ou une galerie, consulter `catalog/patterns.json`, le showroom local et, si besoin, `pnpm pattern:inspect <id>`. Réutiliser le comportement d’un pattern adapté, puis remapper son apparence vers les tokens du projet. Un pattern `quarantined` reste une référence et ne peut pas être copié automatiquement.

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
7. mentions légales, confidentialité et inventaire réel des traceurs ;
8. scan de secrets.

## 4. Capitaliser

Un actif suit ce cycle :

```text
projet local → candidat → experimental → tested → stable
```

Pour passer à `tested`, il faut un contrat fidèle, un exemple autonome, des dépendances explicites et les tests adaptés. Pour passer à `stable`, il faut au moins deux contextes distincts réussis et aucune donnée métier ou marque codée en dur.

Les anciens snippets, s’ils existent sur la machine locale dans `_archive/` (ignoré par Git, donc absent d’un clone), ne figurent pas au catalogue. Ils sont considérés `quarantined` tant qu’ils n’ont pas suivi ce cycle.

Un workflow peut enregistrer automatiquement une leçon générique dans `_private/learning-inbox/`. Cette capture reste locale, ne doit contenir aucun nom, contenu, URL, chemin ou coordonnée client, et n’autorise aucune modification du noyau. La revue et la promotion suivent `docs/LEARNING.md`.

## 5. Livrer

Le déploiement reste une action explicite, séparée de la création. Avant publication, confirmer le domaine, l’indexation, les variables d’environnement, les traitements de données, les pages légales, l’absence de valeurs « À compléter », la décision relative aux cookies et les procédures de retour arrière.

## 6. Suivre l’avancement

Chaque projet conserve son état, sa prochaine action, ses points à confirmer et ses contrôles dans `PROJECT.md`. Après validation locale, un projet GitHub partagé peut regrouper plusieurs dépôts lorsque l’utilisateur l’autorise et que le compte dispose des droits nécessaires. Le suivi local reste obligatoire et aucune donnée client ne remonte dans le maître.

Voir `docs/PROJECT-TRACKING.md` pour le format et le cycle recommandés.

Pour un projet client, appliquer aussi les étapes de qualification, cadrage, conformité, accès, recette et suivi décrites dans `docs/CLIENT-WORKFLOW.md`.
