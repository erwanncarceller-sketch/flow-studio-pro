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
