# Plan consolidé : « studio ultime » de création de site web (flow-studio-pro, branche `studio-ultime`)

Ce plan s'appuie sur le rapport d'installation et sur les cinq audits (architecture, catalogue, parcours brief, sécurité, documentation). Le code n'a pas été relu directement. Les chemins et chiffres viennent des audits. Le parcours brief n'a livré aucun contenu exploitable, donc le lot 4 repose sur l'audit d'architecture. Aucune restructuration du workflow n'est faite. Le périmètre dépend de décisions non validées (section 5), et les lots s'enchaînent sur un même socle. La boucle d'implémentation existante exécute donc ce plan lot par lot.

**Contraintes:** pas de push, de publication ni de PR sans accord de l'utilisateur. Pas de commande destructive. Respect d'`AGENTS.md` et `CLAUDE.md`. Aucun secret dans le code ni les logs.

**Commandes sur cette machine:**
- Activer Node: `fnm env --shell powershell | Out-String | Invoke-Expression; fnm use 22`.
- Définir `$env:COREPACK_ENABLE_DOWNLOAD_PROMPT=0`, puis utiliser `corepack pnpm <script>` (pnpm n'est pas dans le PATH).
- Contrôle global: `corepack pnpm check`, soit `node tooling/check.mjs`. Il est rouge à la base.
- Tests de l'usine: `node --test tooling/tests/*.test.mjs`. Les 23 tests passent aujourd'hui.
- Autres scripts cités par les audits: `doctor`, `skills:check`, `pattern:list`, `template:audit`, `github:guard`, `github:check`, `release:check` (dans le gabarit).
- Dans un projet généré: `pnpm check`, qui lance `next build`. La CI génère les 4 presets et lance `pnpm check` dans chacun.

---

## 1. Vision du « studio ultime »

Un studio local, piloté par agents ou par CLI, qui transforme un brief structuré en site prêt à publier. Le résultat est sûr, accessible, rapide et conforme au cadre légal français, avec une identité visuelle propre.

Cinq piliers:

1. **Brief → site.** Un brief JSON validé (nom, type de site, langue, thème, pages, contenu) produit un projet complet. Un mode `--dry-run` montre ce qui sera généré.
2. **Bibliothèque composable.** Des thèmes, des presets multi-pages et des patterns installables (composants TSX avec tokens) remplacent les presets d'une seule page.
3. **Qualité prouvée.** Accessibilité, SEO, performance et sécurité sont mesurés par des tests automatiques, pas seulement déclarés. Chaque statut de maturité (`experimental`, `tested`, `stable`) exige une preuve.
4. **Publication sûre.** Les garde-fous de publication vérifient le contenu (secrets, marqueurs « À compléter », indexation), pas seulement les noms de fichiers.
5. **Fiabilité et découverte.** Cela vaut sous Windows et Linux. Un point d'entrée unique (CLI, index de docs, tableau intention → outil) fait connaître les outils, y compris aux agents.

## 2. Hypothèses de travail (à valider, voir section 5)

- **Public:** freelances et petites agences (suggéré par `docs/CLIENT-WORKFLOW.md`), pas des clients finaux non techniques.
- **Types de site:** vitrine multi-pages (marketing, portfolio, agence), puis blog/éditorial, service local avec contact, landing de lancement. Pas d'e-commerce avec paiement ni de comptes utilisateurs.
- **Marché:** France et UE, français d'abord. Le cadre légal FR reste le socle. L'i18n est reportée (lot optionnel).
- **Pile:** pas de changement. Next.js 16, React 19, Tailwind 4, pnpm et Node 22 restent. Pas d'Astro ni de CMS externe. Le contenu reste en TypeScript (`content/site.ts`).
- **Interface:** CLI et agents d'abord. Le showroom évolue en vitrine de décision, sans devenir une application serveur.
- **Patterns:** copiés dans le projet comme composants TSX (pas de paquet npm), avec un manifeste qui enregistre ce qui a été copié.
- **Sans backend:** le formulaire reste en `mailto:`. La route d'envoi est un lot optionnel.
- **Windows:** plateforme officiellement supportée, en plus de macOS et Linux.
- **Qualité:** cible WCAG 2.2 AA, Lighthouse en diagnostic puis en budget.
- **Mises à jour:** `factory upgrade` est prévu en fin de parcours. Il implique de versionner le gabarit.

## 3. Ordre de priorité

Lots 0 à 3 (socle fiable, sûr et testé), puis 4 à 6, puis 7 à 9, puis 10. Les lots A à C (optionnels) dépendent de décisions.

| Lot | Thème | Priorité | Dépend de |
|---|---|---|---|
| 0 | Rétablir la base verte | P0 | |
| 1 | Windows et DX | P0 | 0 |
| 2 | Sécurité de l'outillage et de la publication | P0 | 0 |
| 3 | Tests de l'usine | P1 | 1 |
| 4 | Moteur de génération et brief | P1 | 3 |
| 5 | Contrat de maturité et thèmes | P1 | 0 |
| 6 | Socle du gabarit (sécurité web, a11y, SEO, assets) | P1 | 5 |
| 7 | Patterns installables et `pattern:add` | P2 | 4, 5, 6 |
| 8 | Presets multi-pages et nouveaux types de site | P2 | 4, 5, 7 |
| 9 | Showroom v2 | P2 | 5, 7, 8 |
| 10 | Évolutivité: `factory upgrade`, CLI unifiée, sync des agents | P3 | 4, 8 |
| A à C | Consentement, route d'envoi, i18n | Optionnels | Décisions |

## 4. Lots

Chaque lot se termine par `node --test tooling/tests/*.test.mjs` et `corepack pnpm check` au vert. Chaque lot est commité localement sur `studio-ultime`, sans push. Pour chaque lot, la ligne « Contrôles » liste ce qui valide le lot en plus de ces deux commandes.

### Lot 0. Rétablir la base verte
- **Objectif:** faire passer `pnpm check` sur un clone propre.
- **Fichiers:** `catalog/assets.json`, `tooling/catalog-check.mjs`, `tooling/check.mjs`, `docs/MIGRATION.md`, `docs/WORKFLOW.md` (mentions de `_archive`).
- **Actions:**
  - Retirer l'entrée `legacy-snippets` de `assets.json`. L'alternative est de rendre les chemins sous `_archive/` non bloquants. Hypothèse retenue: retrait, car le dossier est ignoré par git et absent d'un clone.
  - Faire continuer `check.mjs` après un échec et afficher un résumé final. Le code de sortie reste non nul si une étape échoue.
  - Mettre à jour les docs qui mentionnent l'archive.
- **Critères:**
  - `corepack pnpm check` sort avec le code 0.
  - Si deux étapes échouent volontairement (test local), les deux erreurs sont affichées.
- **Contrôles:** `node tooling/check.mjs`.

### Lot 1. Windows et DX
- **Objectif:** un premier usage réussi sous Windows, avec des instructions neutres.
- **Fichiers:** nouveau `tooling/lib/run-command.mjs`, `tooling/doctor.mjs`, `tooling/lib/github-publish-core.mjs`, `skills/create-site-from-brief/SKILL.md`, `skills/publish-project-to-github/SKILL.md`, `README.md`, nouveau `docs/README.md`, `tooling/security-check.mjs`, `tooling/tests/`.
- **Actions:**
  - Créer un helper de lancement qui gère `pnpm.cmd` sous Windows. Il remplace les `spawnSync` directs dans `doctor.mjs` et `github-publish-core.mjs`.
  - `doctor`: indices de correction (par exemple `corepack enable`) et vérification de `gh`.
  - Retirer les chemins `/Users/...` des deux SKILL.md. Remplacer par « chercher `factory.config.json` dans le dossier courant ou ses parents, sinon demander ». Ajouter à `security-check` une règle qui échoue sur `/Users/` et `C:\Users`.
  - README: exemples PowerShell et bash, chemins neutres, `defaultProjectsDirectory` expliqué, noms harmonisés (FlowStudioPro, flow-studio-pro, flow-site-factory). Compléter la liste des commandes (`learning:*`, `github:*`).
  - `docs/README.md`: index des docs et tableau « intention → skill / commande Cursor / script pnpm ».
  - Remplacer les chiffres codés en dur du README (patterns `stable` / `tested`) par une référence au catalogue.
- **Critères:**
  - Un test couvre le helper (commande trouvée et commande absente).
  - La règle `/Users/` détecte un fichier de test.
  - `corepack pnpm doctor` signale pnpm comme présent sur cette machine.
- **Contrôles:** `corepack pnpm doctor`, `corepack pnpm skills:check`, `node tooling/security-check.mjs` (nom exact du script pnpm à confirmer dans `package.json`).

### Lot 2. Sécurité de l'outillage et de la publication
- **Objectif:** aucun secret ni contenu provisoire ne passe le garde-fou de publication.
- **Fichiers:** `tooling/lib/github-publish-core.mjs`, `tooling/tests/github-publish.test.mjs`, nouveau `tooling/lib/secret-rules.mjs`, `tooling/security-check.mjs`, `templates/base-next/scripts/security-check.mjs`, `showroom/app.js`, `tooling/showroom.mjs`, `.gitignore`, `docs/SECURITY.md`, `.github/workflows/quality.yml`, nouveau `.github/dependabot.yml`.
- **Actions:**
  - `guard` et `publish` appellent `security-check`. Un mode « privé » bloque sur les secrets, un mode « public » bloque aussi sur les marqueurs « À compléter » (`release-check`).
  - Extraire les règles de secrets dans un module unique, partagé par le maître et le gabarit. Ajouter JWT, `"apiKey": "..."` en JSON/TS, URL avec identifiants, Slack, Google. Ne jamais afficher la valeur trouvée.
  - Showroom: remplacer `innerHTML` par un échappement ou `textContent` (`app.js`, vers la ligne 57). Placer `decodeURIComponent` dans le `try` pour qu'une URL mal formée ne fasse pas planter le serveur.
  - `.gitignore`: ajouter `*.pem` et `*.key`. `docs/SECURITY.md`: politique de divulgation.
  - CI: appeler `template:audit`, épingler les actions par SHA, ajouter Dependabot.
  - Le `.env.example` du gabarit n'a pas été lu (accès bloqué dans l'audit). Il doit être relu par l'utilisateur ou par un autre moyen avant le lot.
- **Critères:**
  - Tests négatifs: un secret factice dans un `.ts` fait échouer `guard`. Un marqueur « À compléter » fait échouer le mode public seulement.
  - Une URL mal formée renvoie une erreur HTTP sans arrêter le serveur du showroom.
  - Aucun scan n'affiche de secret.
- **Contrôles:** `node --test tooling/tests/github-publish.test.mjs`, `corepack pnpm github:guard`, `corepack pnpm template:audit`.

### Lot 3. Tests de l'usine
- **Objectif:** couvrir les cas d'erreur et les scripts non testés.
- **Fichiers:** `tooling/tests/factory.test.mjs`, nouveaux `tooling/tests/doctor.test.mjs`, `tooling/tests/check.test.mjs`, `tooling/tests/showroom.test.mjs`, `tooling/lib/factory-core.mjs`, `tooling/factory.mjs`.
- **Actions:**
  - Tester `createProject`: preset inconnu, destination existante, destination dans l'usine, échec de git.
  - `factory.mjs`: rejeter les options inconnues (par exemple `--presett`). Joindre le `stderr` de git à l'erreur d'initialisation. Revoir le `rm` de la destination après échec de git pour qu'il ne touche que le dossier créé par l'appel.
  - Tests de cohérence `assets.json` ↔ disque ↔ `factory.config.json`, catalogue ↔ showroom ↔ fichiers de `patterns/`.
- **Critères:** les nouveaux tests échouent avant la correction et passent après. Aucun test existant n'est cassé (les 23 passent aujourd'hui).
- **Contrôles:** `node --test tooling/tests/*.test.mjs`.

### Lot 4. Moteur de génération et brief
- **Objectif:** créer un site depuis un brief structuré, avec prévisualisation.
- **Fichiers:** nouveau `brief.schema.json`, `tooling/lib/factory-core.mjs`, `tooling/factory.mjs`, nouveau `tooling/lib/brief.mjs`, `templates/base-next/content/site.ts`, `templates/base-next/branding.json`, `skills/create-site-from-brief/SKILL.md`, `docs/`.
- **Actions:**
  - Schéma de brief: nom, type de site, langue, thème, pages, contenu de base, contact. Valider sans dépendance externe, ou avec une dépendance justifiée.
  - `factory create --brief brief.json` renseigne `content/site.ts` et `branding.json`. Les valeurs provisoires restent marquées « À compléter ».
  - `--dry-run`: liste les fichiers et valeurs sans écrire.
  - `.factory.json`: ajouter la version de l'usine et l'empreinte du gabarit (préparation du lot 10).
  - Remplacer les 3 jetons actuels par un système de substitution étendu, en gardant le comportement existant pour les presets actuels.
- **Critères:**
  - Un brief valide produit un projet dont `pnpm check` passe (build inclus).
  - Un brief invalide renvoie une erreur lisible qui nomme le champ fautif.
  - `--dry-run` n'écrit rien sur le disque (test).
  - La création sans `--brief` fonctionne comme avant.
- **Contrôles:** tests d'usine, puis génération d'un projet de test hors de l'usine et `pnpm check` dedans (comme la CI).

### Lot 5. Contrat de maturité et thèmes
- **Objectif:** des statuts vérifiables et plusieurs identités visuelles.
- **Fichiers:** `docs/QUALITY.md`, `catalog/patterns.schema.json`, `catalog/patterns.json`, `catalog/promotions.json`, `tooling/catalog-check.mjs`, nouveau dossier `themes/` (5 à 8 thèmes), `templates/base-next/app/globals.css`, `templates/base-next/branding.json`, `templates/base-next/app/layout.tsx`.
- **Actions:**
  - Définir dans `QUALITY.md` ce qu'exigent `experimental`, `tested` et `stable` (clavier, `reduced-motion`, contraste, poids JS, test automatisé). Ajouter un champ `evidence` au schéma et le faire vérifier par `catalog-check`.
  - Le catalogue actuel (34 patterns, tous `stable` ou `tested`) est reclassé: sans preuve, un pattern passe à `experimental` ou reçoit sa preuve. À valider par l'utilisateur, car cela change des statuts affichés.
  - Thèmes en tokens: palette, typographie via `next/font` (polices auto-hébergées, licences documentées), rayons, ombres, densité. Vérification automatique du contraste.
  - Un thème se choisit à la création (`--theme`, ou via le brief au lot 4).
- **Critères:**
  - `catalog-check` échoue pour un statut sans `evidence`.
  - Chaque thème passe le contrôle de contraste AA.
  - Le thème par défaut reproduit le rendu actuel du gabarit.
- **Contrôles:** `corepack pnpm check`, `corepack pnpm pattern:list`.

### Lot 6. Socle du gabarit : sécurité web, accessibilité, SEO, assets
- **Objectif:** un site généré sûr et mesuré dès l'origine.
- **Fichiers:** `templates/base-next/next.config.ts`, `templates/base-next/app/layout.tsx`, `templates/base-next/app/` (nouveaux `sitemap.ts`, `robots.ts`, `not-found.tsx`, favicon, image Open Graph), `templates/base-next/tests/`, `templates/base-next/package.json`, `templates/base-next/pnpm-lock.yaml`, `.github/workflows/quality.yml`, `docs/QUALITY.md`.
- **Actions:**
  - En-têtes: CSP (avec nonce si compatible avec le rendu statique, sinon une CSP stricte par allowlist), HSTS, COOP, CORP. Ajouter un test sur les en-têtes.
  - Accessibilité: lien d'évitement, `aria-describedby` sur les erreurs du formulaire, indication de champ obligatoire pour les lecteurs d'écran. Cible WCAG 2.2 AA inscrite dans `QUALITY.md`.
  - Tests de rendu: Playwright et axe-core à 360 px et en grand écran. C'est une nouvelle dépendance de développement du gabarit (version exacte épinglée, lockfile mis à jour). Les navigateurs Playwright se téléchargent: prévoir leur installation en CI, sans toucher à l'environnement de l'utilisateur sans accord.
  - SEO de base: `sitemap`, `robots` conditionné par `NEXT_PUBLIC_SITE_INDEXABLE`, métadonnées par page. Le mode `noindex` par défaut et `release-check` restent inchangés.
  - Assets libres de droits: favicon, visuel Open Graph, icônes SVG, images de démo avec `next/image`. Licences documentées.
- **Critères:**
  - `pnpm check` dans un site généré passe, tests de rendu inclus.
  - Les en-têtes de sécurité sont testés.
  - Aucune violation axe sur la page d'accueil de chaque preset existant.
  - `release-check` bloque toujours les valeurs provisoires.
- **Contrôles:** génération des 4 presets et `pnpm check` dans chacun (comme la CI).

### Lot 7. Patterns installables
- **Objectif:** passer de démos CSS à des composants utilisables dans un site généré.
- **Fichiers:** `patterns/` (composants TSX et CSS par pattern), `catalog/patterns.json`, `catalog/patterns.schema.json`, `tooling/patterns.mjs`, nouveaux `tooling/lib/pattern-install.mjs` et `tooling/tests/patterns.test.mjs`, `docs/`.
- **Actions:**
  - Commande `pattern:add <id> --project <chemin>` qui copie le composant et son CSS dans un projet généré, ajoute un manifeste `.factory.json` ou `patterns.lock.json`, et refuse d'écraser un fichier modifié. Elle accepte `--dry-run`.
  - Convertir d'abord les patterns les plus utiles (navigation, boutons, hero, sections, cartes, FAQ, tarifs, témoignages, pied de page, états vides ou d'erreur). Les 34 patterns de motion et galeries se convertissent ensuite, par ordre d'usage.
  - Respecter `prefers-reduced-motion` dans chaque composant et le tester.
  - La galerie 3D (Three.js) reste optionnelle, avec un budget de poids défini et un repli.
  - Nouvelles catégories structurelles ajoutées au catalogue avec `evidence` (lot 5).
- **Critères:**
  - Installer un pattern dans un projet de test fait passer `pnpm check` dans ce projet.
  - Réinstaller sans `--force` ne perd aucune modification locale.
  - Chaque pattern converti a un bloc `reduced-motion` testé.
- **Contrôles:** tests d'usine, `corepack pnpm pattern:list`, `pnpm check` dans un projet de test.

### Lot 8. Presets multi-pages et nouveaux types de site
- **Objectif:** des sites réels, avec pages internes et direction artistique propre.
- **Fichiers:** `presets/<nom>/preset.json` (manifeste: pages, sections, patterns, dépendances, thème par défaut), `presets/marketing`, `presets/portfolio`, `presets/studio`, nouveaux `presets/blog`, `presets/service-local`, `presets/landing`, `factory.config.json`, `tooling/catalog-check.mjs`, `docs/`.
- **Actions:**
  - Manifeste de preset validé par `catalog-check`. Documenter `minimal` (gabarit nu, sans dossier).
  - Enrichir les 3 presets existants: contenu, pages secondaires, composants, thème associé. Les nouveaux presets sont ajoutés dans l'ordre blog/éditorial (MDX, RSS, sitemap), service local (horaires, contact), landing de lancement. Un preset par lot de revue.
  - Les presets utilisent les patterns installables du lot 7.
- **Critères:**
  - Chaque preset se génère, passe `pnpm check` et la vérification axe.
  - Navigation réelle entre pages, 404 et métadonnées par page.
  - Le catalogue référence chaque preset avec son niveau de maturité justifié.
- **Contrôles:** génération des presets et `pnpm check` dans chacun. La CI doit les couvrir tous.

### Lot 9. Showroom v2
- **Objectif:** une vitrine de décision, générée depuis le catalogue.
- **Fichiers:** `showroom/index.html` (généré), `showroom/app.js`, `showroom/showroom.css`, `tooling/showroom.mjs`, `tooling/tests/showroom.test.mjs`.
- **Actions:**
  - Générer la page depuis `catalog/patterns.json`, avec un test de cohérence.
  - Ajouter une vue « sites complets » (preset × thème), des aperçus mobile et desktop, l'affichage de `evidence` par pattern, et un bouton qui affiche la commande `pattern:add` à copier.
  - Le serveur reste sur `127.0.0.1`, sans accès hors du dossier. Le port 4111 devient configurable.
- **Critères:** le test de cohérence échoue si un pattern du catalogue manque dans la page. Les valeurs du catalogue sont échappées. L'aperçu fonctionne à 360 px.
- **Contrôles:** `node --test tooling/tests/showroom.test.mjs`, `corepack pnpm check`.

### Lot 10. Évolutivité
- **Objectif:** maintenir les sites existants et unifier l'outillage.
- **Fichiers:** nouveau `tooling/flow.mjs` (CLI unifiée: `flow create`, `flow pattern add`, `flow audit`, `flow upgrade`) avec `node:util.parseArgs`, `tooling/lib/factory-core.mjs`, `package.json` (scripts existants conservés comme alias), `.cursor/`, `skills/`, `CLAUDE.md`, `tooling/skill-check.mjs`, `docs/CONTRIBUTING.md`.
- **Actions:**
  - `factory upgrade`: rapport de différences fichier par fichier à partir de la version et de l'empreinte de `.factory.json`. Il n'écrase rien sans demande explicite.
  - Étendre `skills:check` pour vérifier la cohérence skill ↔ commande Cursor ↔ règle `.mdc`. Générer ces copies depuis une source unique si c'est simple.
  - `docs/CONTRIBUTING.md`: comment ajouter un pattern, un preset, un thème, une skill (liste des fichiers à mettre à jour ensemble, comme l'exige `AGENTS.md`). Ajouter un CHANGELOG.
  - Décider du sort de `.agents/tasks` (ignorer dans git ou documenter) et de `learning:*` (garder ou retirer faute de données).
- **Critères:** les anciens scripts pnpm fonctionnent toujours. `upgrade` signale les fichiers modifiés localement sans les écraser (test). Une incohérence skill/commande/règle fait échouer `skills:check`.
- **Contrôles:** `corepack pnpm check`, tests d'usine.

### Lots optionnels (selon les décisions)
- **A. Consentement:** composant conforme CNIL (refus aussi simple que l'acceptation), registre `trackers` dans `legal.ts` qui bloque les scripts avant consentement, page cookies générée, `usesConsentRequiredTrackers` dérivé du registre. Nécessaire dès qu'un preset ajoute analytics, vidéo ou carte.
- **B. Route d'envoi du formulaire:** `POST` avec validation, limites de taille et de fréquence, anti-bot, erreurs sans détail, tests négatifs. Rompt avec « sans backend ». Complète aussi la base légale (sous-traitants, transferts, CGV, rétractation, déclaration d'accessibilité).
- **C. i18n:** `lang` issu de la configuration, FR/EN, `hreflang`, textes légaux adaptés par pays.

## 5. Points ouverts / décisions à valider par l'utilisateur

Aucun de ces points n'est tranché. Les hypothèses ci-dessous servent uniquement à ordonner le plan.

1. **Périmètre exact de « ultime ».**
   - *Hypothèse:* outil pour freelances et petites agences, sites statiques en français pour la France et l'UE, types vitrine, portfolio, blog, service local et landing.
   - *À décider:* public (clients non techniques, agences ou usage personnel), types de site prioritaires, e-commerce et comptes utilisateurs inclus ou non, marché et langues.
2. **Changements technologiques majeurs.**
   - *Hypothèse:* aucun. Next.js 16, Tailwind 4 et pnpm restent. Contenu en TypeScript. Patterns copiés en TSX.
   - *À décider:* ajouter Astro ou un second socle, passer à MDX ou à un CMS, faire du showroom une interface web du studio, publier un paquet `@flow/patterns`, accepter npm en plus de pnpm.
3. **Ordre de priorité des lots.**
   - *Hypothèse:* 0 à 3, puis 4 à 6, puis 7 à 9, puis 10. L'ordre peut changer si le rendu visuel (lots 5, 8, 9) prime sur la robustesse de l'outillage (lots 1 à 3).
4. **Niveau de qualité visé.** Hypothèse: WCAG 2.2 AA. À décider: RGAA complet avec déclaration d'accessibilité, objectifs chiffrés Lighthouse et poids JS.
5. **Backend et conformité.** Hypothèse: pas de backend, lots A à C reportés. À décider: route d'envoi, mesure d'audience (laquelle), hébergement (Vercel ou autre, qui détermine les en-têtes et le garde-fou de déploiement).
6. **Direction visuelle.** Hypothèse: 5 à 8 thèmes allant du sobre éditorial à des univers plus contrastés. À décider: univers voulus, place des effets signature et du WebGL.
7. **Statuts du catalogue.** Le lot 5 peut rétrograder des patterns `stable`/`tested` faute de preuve. À valider avant de modifier les statuts.
8. **Archive `_archive` / `legacy-snippets`.** Hypothèse: retrait de l'entrée du catalogue. À décider: la récupérer depuis l'historique git à la place.
9. **Nom du produit.** FlowStudioPro, flow-studio-pro ou flow-site-factory: l'harmonisation du lot 1 dépend du choix.
10. **Langue des docs et agents ciblés.** Hypothèse: docs en français, agents Codex, Cursor et Claude. À décider: version anglaise, support de Kiro, Windows comme plateforme officielle.
11. **Dépendances et environnement.** Playwright (lot 6) et les polices (lot 5) sont de nouvelles dépendances ou ressources. Hypothèse: elles sont acceptées si leurs versions sont épinglées et leurs licences documentées. Les `.env*` du gabarit n'ont pas pu être relus par l'audit sécurité (accès bloqué).
12. **Publication.** Rien n'est poussé ni publié. Le push de `studio-ultime`, toute PR et tout déploiement attendent l'accord explicite de l'utilisateur.
