# Contribuer à FlowStudioPro

Règle commune (voir `AGENTS.md`) : code, documentation, catalogue et tests changent ensemble. Contrôle final : `pnpm check` (équivalent : `node --test tooling/tests/*.test.mjs` puis `node tooling/check.mjs`).

## Ajouter un pattern

1. `patterns/` : styles et comportement ; si installable, composant TSX et CSS avec un bloc `prefers-reduced-motion`.
2. `catalog/patterns.json` : entrée (id, statut, catégorie, sélecteur, dépendances, `reducedMotion`, `install`, `evidence`). Un statut `tested` ou `stable` exige des preuves ; sinon l'id va dans `catalog/patterns-without-evidence.json` ou le statut reste `experimental`.
3. `catalog/assets.json` si un actif de premier niveau est ajouté.
4. `showroom/index.html` pour la démo historique, puis `pnpm showroom:build` (un test échoue si la page est périmée).
5. Tests : `tooling/tests/patterns.test.mjs` et, si un preset installe le pattern, le manifeste du preset.
6. Documentation : le README de l'actif et, si utile, `docs/PRESETS.md`.

## Ajouter un preset

1. `presets/<id>/` : surcouche (pages, contenu) et `preset.json` (contrat : `docs/PRESETS.md`).
2. `factory.config.json` : liste `presets`.
3. `catalog/assets.json` : entrée de type `preset` avec son statut de maturité.
4. `brief.schema.json` et `tooling/lib/brief.mjs` seulement si un type de site du brief doit pointer vers lui (décision produit, voir `docs/STUDIO-ULTIME-PLAN.md`, section 5).
5. `pnpm showroom:build` pour régénérer le showroom.
6. Tests : `tooling/tests/factory.test.mjs` et `tooling/tests/preset-manifest.test.mjs`.
7. Documentation : `README.md` (tableau des presets) et `docs/PRESETS.md`.

## Ajouter un thème

1. `themes/<id>.json` (contrat : `themes/README.md` et `themes/theme.schema.json`).
2. Contrastes vérifiés par `pnpm theme:check`.
3. Tests : `tooling/tests/themes-evidence.test.mjs` si une règle nouvelle est introduite.
4. `pnpm showroom:build` : les combinaisons preset × thème du showroom sont générées.

## Ajouter une skill

La skill est la source ; la commande Cursor et la règle `.mdc` la citent. `pnpm skills:check` échoue si l'un des trois manque ou si une commande ou règle cite une skill inconnue.

1. `skills/<nom>/SKILL.md` (frontmatter `name`, `description`), `skills/<nom>/agents/openai.yaml` (le `default_prompt` contient `$<nom>`) et `references/` si besoin.
2. `.cursor/commands/<commande>.md` : cite `skills/<nom>/SKILL.md`.
3. `.cursor/rules/<NN>-<sujet>.mdc` : cite `skills/<nom>/SKILL.md`.
4. `catalog/assets.json` : entrée de type `skill` (un test compare le catalogue au dossier `skills/`).
5. `docs/README.md` (tableau « intention → outil »), `docs/CURSOR-CODEX.md` et `AGENTS.md` si le déclenchement change.

Les copies commande et règle sont rédigées à la main : les générer depuis une source unique n'a pas été retenu, leurs textes diffèrent (consigne pour la commande, rappel de contraintes pour la règle).

## CLI unifiée

`node tooling/flow.mjs` (ou `pnpm flow`) regroupe `create`, `list`, `pattern`, `audit` et `upgrade`. `create` et `pattern` délèguent à `tooling/factory.mjs` et `tooling/patterns.mjs`. Les scripts pnpm historiques (`site:create`, `pattern:add`, `check`, etc.) restent valables.

`flow upgrade <projet>` compare un projet généré à l'usine actuelle à partir de `.factory.json` (version, empreinte du gabarit, empreinte de chaque fichier, jetons de création). Il est en lecture seule : il n'écrit ni n'écrase rien. Statuts : `mise-a-jour`, `modifie-localement`, `conflit`, `deja-aligne`, `nouveau-dans-usine`, `retire-de-usine`, `supprime-localement`, `non-comparable`. `PROJECT.md` appartient au projet et n'est pas comparé. Les projets créés avant le lot 10 n'ont pas de jetons dans `.factory.json` : leurs fichiers qui en dépendent sont `non-comparable`.

## Dossier `.agents/tasks` et scripts `learning:*`

- `.agents/tasks/` : dossier de travail des agents (plans, revues, points ouverts). État actuel : ni versionné ni ignoré, il apparaît comme non suivi dans `git status`. Recommandation : l'ignorer dans `.gitignore`. Rien n'est supprimé ni modifié tant que la décision n'est pas prise.
- `learning:*` : état actuel, aucune capture locale exploitable et `catalog/promotions.json` vide. Recommandation : garder les scripts (testés, sans coût) et réexaminer après les premiers projets réels. Aucun script retiré.

## Journal des changements

Toute modification visible de l'outillage, des presets, des thèmes ou des patterns s'ajoute à `CHANGELOG.md`, sous « Non publié ».
