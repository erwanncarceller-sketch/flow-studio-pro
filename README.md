# FlowStudioPro

Usine locale pour créer des sites Next.js propres, sobres et vérifiables avec Cursor ou Codex.

## Démarrage

Prérequis : Node.js 22 ou plus récent, `pnpm` et Git.

```bash
cd ~/Desktop/FlowStudioPro
pnpm run doctor
pnpm site:list
pnpm site:create mon-site --name "Mon Site" --preset marketing
```

Par défaut, le projet est créé dans `~/Desktop/Sites/mon-site`. Un dépôt Git local vide est initialisé sur `main`, sans commit. La commande ne télécharge rien, n’installe rien et ne déploie rien automatiquement. Utiliser `--no-git` pour désactiver l’initialisation Git.

Ensuite :

```bash
cd ~/Desktop/Sites/mon-site
pnpm install
pnpm check
pnpm dev
```

Pour prévisualiser le build validé sans surveillance de fichiers, utiliser `pnpm preview` après `pnpm check`.

## Créer directement depuis un brief

Dans Codex, colle le brief et demande simplement :

```text
Crée un site complet à partir de ce brief avec FlowStudioPro, vérifie-le et montre-moi l’aperçu local. Ne déploie rien.
```

La skill `create-site-from-brief` peut se déclencher automatiquement. Elle choisit le preset, crée le projet, remplit le contenu et le branding, installe les dépendances et exécute les contrôles. Elle ne pose des questions que lorsqu’un choix manquant modifierait réellement le résultat.

Dans Cursor, utiliser `/create-site-from-brief` puis coller le brief.

## Sauvegarder un projet sur GitHub

Après validation locale, demander dans Codex :

```text
Publie ce projet dans un nouveau dépôt GitHub privé.
```

La skill `publish-project-to-github` vérifie qualité, secrets, commit et remote, puis demande une confirmation juste avant la création. Dans Cursor, utiliser `/publish-to-github`.

GitHub CLI doit être connecté une fois avec `gh auth login`. Aucun dépôt public, remplacement de remote ou déploiement n’est effectué par ce workflow. Voir `docs/GITHUB.md`.

## Presets

| Preset | Usage | Contenu |
|---|---|---|
| `minimal` | page simple ou point de départ libre | structure Next.js, tokens, métadonnées et contrôles |
| `marketing` | TPE, artisan, service | hero, bénéfices, appel à l’action |
| `portfolio` | indépendant, studio, créatif | introduction, sélection de projets, contact |

Exemple avec emplacement explicite :

```bash
pnpm site:create cabinet-martin --name "Cabinet Martin" --preset marketing --target ../Sites/cabinet-martin
```

La commande refuse un nom invalide et n’écrase jamais un dossier existant.

## Commandes de l’usine

```bash
pnpm run doctor      # vérifie l’environnement local
pnpm site:list       # affiche les presets
pnpm security:check  # recherche des secrets sans afficher leur valeur
pnpm template:audit  # vérifie les vulnérabilités connues du template
pnpm catalog:check   # vérifie le catalogue
pnpm test            # teste la génération
pnpm check           # exécute tous les contrôles
```

## Organisation

- `templates/base-next/` : socle minimal copié dans chaque projet.
- `presets/` : surcouches métier légères.
- `catalog/` : inventaire machine-readable.
- `tooling/` : création et validations sans dépendance externe.
- `docs/` : workflow, qualité, sécurité et usage des agents.
- `_private/` : anciens dossiers clients, jamais versionnés ni indexés.
- `_archive/` : ancien système et expérimentations, jamais versionnés ni indexés.

Lire `docs/WORKFLOW.md` avant de promouvoir un ancien composant dans le noyau stable.

## Compatibilité entretenue

Les versions du template sont exactes et verrouillées. Au 28 août 2026, l’audit des dépendances ne signale aucune vulnérabilité connue. ESLint reste temporairement sur la dernière version 9 compatible : les plugins utilisés par Next.js 16.3.3 échouent encore avec ESLint 10. Ce point doit être retesté lors de la prochaine mise à jour de Next.js.
