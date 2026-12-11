# Documentation FlowStudioPro

Point d’entrée des docs de l’usine. Les règles canoniques des agents restent dans `AGENTS.md` à la racine.

## Index

| Document | Contenu |
|---|---|
| `WORKFLOW.md` | cycle de création et promotion des actifs |
| `CLIENT-WORKFLOW.md` | déroulé standard d’un projet client |
| `QUALITY.md` | définition de la qualité et des niveaux de maturité |
| `SECURITY.md` | confidentialité, secrets et sécurité |
| `LEGAL.md` | socle légal et revue avant publication |
| `PRESETS.md` | presets, manifeste `preset.json`, thème par défaut et gabarit `minimal` |
| `GITHUB.md` | publication privée sur GitHub |
| `PROJECT-TRACKING.md` | suivi des projets (`PROJECT.md`, GitHub Project) |
| `LEARNING.md` | capture, validation et promotion des apprentissages |
| `AGENT-ROLES.md` | passes de conception, qualité et livraison |
| `CURSOR-CODEX.md` | usage avec Cursor et Codex |
| `MIGRATION.md` | migration de l’ancien environnement |
| `CONTRIBUTING.md` | fichiers à mettre à jour ensemble pour un pattern, un preset, un thème ou une skill ; CLI unifiée |
| `STUDIO-ULTIME-PLAN.md` | plan d’évolution et points ouverts |
| `brief.example.json` | exemple de brief structuré (contrat : `../brief.schema.json`) |

## Intention → outil

Les scripts se lancent depuis la racine de l’usine avec `pnpm <script>` (ou `corepack pnpm <script>` si pnpm n’est pas dans le PATH).

| Intention | Skill (Codex, Claude) | Commande Cursor | Script pnpm |
|---|---|---|---|
| Vérifier l’environnement | | | `doctor` |
| Créer un site depuis un brief | `create-site-from-brief` | `/create-site-from-brief` | `site:create`, `site:list` |
| Reprendre ou auditer un site existant | `audit-existing-site` | `/audit-existing-site` | |
| Publier sur GitHub (privé) | `publish-project-to-github` | `/publish-to-github` | `github:guard`, `github:check` |
| Déployer sur Vercel (sur demande) | `deploy-project-to-vercel` | `/deploy-vercel` | |
| Capitaliser les apprentissages | `review-factory-learning` | `/review-learning` | `learning:capture`, `learning:list`, `learning:report`, `learning:promote`, `learning:archive` |
| Parcourir les patterns | | | `showroom`, `pattern:list`, `pattern:inspect <id>` |
| Contrôler l’usine | | | `check` (regroupe `catalog:check`, `skills:check`, `security:check`, `test`) |
| Auditer les dépendances du gabarit | | | `template:audit` |
| Comparer un projet généré à l’usine (lecture seule) | | | `site:upgrade <projet>` (`flow upgrade`) |
| Lancer les contrôles de l’usine hors tests | | | `factory:audit` (`flow audit`) |
