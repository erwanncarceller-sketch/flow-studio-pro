# Journal des changements

Format : une section par version de l’usine (`package.json`), les changements non publiés en tête. Les lots renvoient à `docs/STUDIO-ULTIME-PLAN.md`.

## Non publié (branche `studio-ultime`)

- Lot 10 : CLI unifiée `tooling/flow.mjs` (`create`, `list`, `pattern`, `audit`, `upgrade`) ; `flow upgrade` produit un rapport fichier par fichier sans rien écrire ; `.factory.json` conserve désormais les jetons de création (`tokens`) ; `skills:check` vérifie la cohérence skill, commande Cursor et règle `.mdc` ; `docs/CONTRIBUTING.md`.
- Lot 9 : showroom v2 généré depuis le catalogue.
- Lot 8 : manifeste `preset.json` et presets marketing, portfolio, studio, blog, service-local et landing.
- Lot 7 : patterns installables (`pattern:add`, `patterns.lock.json`).
- Lots 0 à 6 : base verte, outillage Windows, sécurité, tests, moteur de brief, thèmes et socle du gabarit.

## 1.0.0

- Version initiale de l’usine.