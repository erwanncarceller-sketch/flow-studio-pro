# FlowStudioPro

Usine locale pour créer des sites Next.js propres, sobres et vérifiables avec Cursor, Codex ou Claude.

Noms utilisés : **FlowStudioPro** désigne le produit, `flow-studio-pro` le dépôt GitHub et `flow-site-factory` le nom du paquet dans `package.json`. Le choix d’un nom unique reste un point ouvert (voir `docs/STUDIO-ULTIME-PLAN.md`, point 9) ; aucun renommage n’est fait d’ici là.

Index de la documentation et tableau « intention → outil » : `docs/README.md`.

## Démarrage

Prérequis : Node.js 22 ou plus récent (voir `.nvmrc`), `pnpm` et Git. Windows, macOS et Linux sont pris en charge. Si `pnpm` n’est pas dans le PATH, exécuter `corepack enable`, ou préfixer chaque commande par `corepack` (`corepack pnpm run doctor`). `pnpm run doctor` indique quoi corriger.

Bash (macOS, Linux) :

```bash
cd <dossier-de-l-usine>
pnpm run doctor
pnpm site:list
pnpm site:create mon-site --name "Mon Site" --preset marketing
```

PowerShell (Windows) :

```powershell
Set-Location <dossier-de-l-usine>
pnpm run doctor
pnpm site:list
pnpm site:create mon-site --name "Mon Site" --preset marketing
```

Par défaut, le projet est créé dans le dossier indiqué par `defaultProjectsDirectory` de `factory.config.json`. Ce chemin est relatif à la racine de l’usine : avec la valeur `../Sites`, un projet `mon-site` va dans `Sites/mon-site`, à côté du dossier de l’usine. `--target` permet de choisir un autre emplacement. Un dépôt Git local vide est initialisé sur `main`, sans commit. La commande ne télécharge rien, n’installe rien et ne déploie rien automatiquement. Utiliser `--no-git` pour désactiver l’initialisation Git.

Ensuite (identique en bash et PowerShell) :

```bash
cd ../Sites/mon-site
pnpm install
pnpm check
pnpm dev
```

Pour prévisualiser le build validé sans surveillance de fichiers, utiliser `pnpm preview` après `pnpm check`.

## Créer depuis un brief structuré

Un brief JSON décrit le nom, le type de site, la langue, le thème, les pages demandées, la description et le contact. Son contrat est `brief.schema.json` ; un exemple se trouve dans `docs/brief.example.json`.

```bash
pnpm site:create --brief docs/brief.example.json --dry-run   # affiche fichiers et valeurs, n’écrit rien
pnpm site:create --brief docs/brief.example.json             # crée le projet
```

Le slug est déduit du nom si le brief ne le fournit pas. Les options explicites (`--name`, `--preset`, `--theme`, `--target`) priment sur le brief. Les valeurs absentes restent marquées « À compléter » ou `contact@example.com`, ce que `pnpm release:check` bloque avant publication. Le thème (`--theme` ou champ `theme`, voir `themes/README.md`) est appliqué à `branding.json` et aux tokens de `app/globals.css`. Limites actuelles : `pages` produit seulement une liste à cocher dans `PROJECT.md`, sans route générée ; la langue est limitée à `fr`. Types de site acceptés, un par preset : `page-simple` (preset `minimal`), `vitrine` (`marketing`), `portfolio`, `agence` (`studio`), `blog`, `commerce-local` (`service-local`), `lancement` (`landing`) et `boutique`. Le fichier `.factory.json` du projet enregistre la version de l’usine, l’empreinte du gabarit et l’empreinte de chaque fichier généré.

## Créer directement depuis un brief rédigé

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
| `minimal` | page simple ou point de départ libre | structure Next.js, tokens, métadonnées, socle légal et contrôles |
| `marketing` | TPE, artisan, service | 4 pages (accueil, offres, à propos, contact), thème ocean et socle légal |
| `portfolio` | indépendant, studio, créatif | 4 pages (accueil, projets, à propos, contact), thème editorial et socle légal |
| `studio` | agence, architecture, design, collectif | 5 pages (accueil, expertises, projets, méthode, contact), thème atelier et socle légal |
| `blog` | blog, magazine, éditorial | accueil, articles et à propos, articles MDX, flux RSS et sitemap, thème editorial (experimental : dépendances MDX à valider) |
| `service-local` | commerce, artisan, cabinet de proximité | 4 pages (accueil, services, horaires et accès, contact), tableau d’horaires et coordonnées, thème terracotta |
| `landing` | lancement de produit ou de service | 3 pages (accueil, tarifs, inscription), liste d’attente par messagerie, thème contraste |
| `boutique` | boutique en ligne de démonstration | accueil, catalogue avec recherche et filtres, fiches produit, panier local avec livraison calculée, thème ocean (experimental : aucun paiement branché) |

Manifeste `preset.json`, thème par défaut et patterns installés : `docs/PRESETS.md`.

Exemple avec emplacement explicite :

```bash
pnpm site:create cabinet-martin --name "Cabinet Martin" --preset marketing --target ../Sites/cabinet-martin
```

La commande refuse un nom invalide et n’écrase jamais un dossier existant.

## Commandes de l’usine

```bash
pnpm run doctor      # vérifie l’environnement local
pnpm site:list       # affiche les presets
pnpm showroom        # sert la bibliothèque visuelle sur http://127.0.0.1:4111 (--port ou FLOW_SHOWROOM_PORT)
  pnpm showroom:build  # régénère la page depuis le catalogue (sites complets, preuves, commandes pattern:add)
pnpm pattern:list    # liste les comportements réutilisables
pnpm pattern:inspect button-magnetic # affiche le contrat d’un pattern
pnpm learning:capture # enregistre une leçon générique dans _private/learning-inbox/
pnpm learning:list   # affiche les apprentissages locaux à revoir
pnpm learning:report # regroupe les preuves et signale les leçons prêtes à revoir
pnpm learning:promote # promeut une leçon validée et écrit la preuve dans catalog/promotions.json
pnpm learning:archive # archive des captures traitées
pnpm github:guard --project <chemin> # vérifie les fichiers suivis avant publication
pnpm github:check --project <chemin> # exige un dépôt propre, commité et sans remote
pnpm security:check  # recherche des secrets et chemins personnels sans afficher leur valeur
pnpm skills:check    # valide les skills et leur interface
pnpm template:audit  # vérifie les vulnérabilités connues du template
pnpm catalog:check   # vérifie le catalogue
pnpm test            # teste la génération
pnpm check           # exécute tous les contrôles
pnpm flow <commande>  # CLI unifiée : create, list, pattern, audit, upgrade (voir docs/CONTRIBUTING.md)
pnpm site:upgrade <chemin> # rapport de différences projet / usine, en lecture seule
pnpm factory:audit  # contrôles de l’usine hors tests
```

## Organisation

- `templates/base-next/` : socle minimal copié dans chaque projet.
- `presets/` : surcouches métier légères.
- `showroom/` : bibliothèque visuelle interactive des composants et effets disponibles.
- `patterns/` : styles et comportements génériques utilisés par le showroom et réutilisables dans les projets.
- `catalog/` : inventaire machine-readable.
- `tooling/` : création et validations sans dépendance externe.
- `docs/` : workflow, qualité, sécurité et usage des agents.
- `skills/` : workflows de création, audit, apprentissage et publication.
- `_private/` : anciens dossiers clients, jamais versionnés ni indexés.
- `_archive/` : ancien système et expérimentations, jamais versionnés ni indexés.

Lire `docs/WORKFLOW.md` avant de promouvoir un ancien composant dans le noyau stable, `docs/LEARNING.md` avant de capitaliser un apprentissage et `docs/LEGAL.md` avant toute publication.

Chaque projet conserve aussi son état et sa prochaine action dans `PROJECT.md`. Avec une autorisation explicite et les droits GitHub adaptés, plusieurs dépôts peuvent ensuite être regroupés dans un GitHub Project partagé ; voir `docs/PROJECT-TRACKING.md`.

## Apprentissage continu

Les workflows peuvent déposer automatiquement un apprentissage générique dans `_private/learning-inbox/`. Cette boîte locale n’est jamais versionnée. Chaque capture porte une clé de leçon et une clé de contexte génériques, ce qui permet de vérifier qu’au moins deux contextes distincts soutiennent une promotion. Utiliser `pnpm learning:report` pour voir les candidats, puis demander : « Revois les apprentissages FlowStudioPro et propose les promotions utiles. » Une promotion explicite archive les captures et écrit une preuve anonymisée dans `catalog/promotions.json`.

## Bibliothèque visuelle

Lancer `pnpm showroom`, puis ouvrir <http://127.0.0.1:4111>. La page regroupe les navigations, boutons, mouvements et galeries avec filtres par catégorie et statut. `catalog/patterns.json` est la source unique : `pnpm pattern:list` affiche le nombre de patterns et leur statut à jour. `pnpm pattern:inspect <id>` rend le contrat de réutilisation directement exploitable. La section "Sites complets" (preset × thème, aperçu mobile 360 px et bureau) et le catalogue (preuves, commande `pattern:add` à copier) sont générés dans `showroom/index.html` par `pnpm showroom:build` ; un test échoue si la page est périmée. Le port se règle avec `--port` ou `FLOW_SHOWROOM_PORT`. Un actif `quarantined` peut être montré ou étudié, mais ne doit jamais être copié automatiquement dans un site de production.

## Compatibilité entretenue

Les versions du template sont exactes et verrouillées. `pnpm template:audit` est exécuté en CI. Next.js est passé de 16.3.3 à 16.5.1 (et `source-map-js` mis à jour dans le lockfile) car l’audit signalait des vulnérabilités critiques et hautes corrigées à partir de 16.4.1 ; après mise à jour, l’audit ne signale aucune vulnérabilité de niveau haut. ESLint reste temporairement sur la dernière version 9 : les plugins utilisés par Next.js 16.3.3 échouaient avec ESLint 10. Ce point doit être retesté lors de la prochaine mise à jour de Next.js.
