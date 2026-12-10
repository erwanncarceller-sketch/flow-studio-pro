---
name: publish-project-to-github
description: Prépare un projet local puis crée et pousse un nouveau dépôt GitHub privé après contrôles de qualité, sécurité et Git. Utiliser lorsque l’utilisateur demande de sauvegarder, publier, pousser ou créer le dépôt GitHub d’un projet. Ne pas utiliser pour déployer le site, rendre un dépôt public ou modifier un dépôt distant existant.
---

# Publier un projet sur GitHub

## Résultat attendu

Créer un nouveau dépôt GitHub **privé**, ajouter `origin` et pousser la branche courante sans exposer de secret ou document privé. La demande d’installer ou configurer cette skill n’autorise pas la création d’un dépôt réel.

## Limite d’autorisation

- Les inspections, tests et préparations locales peuvent précéder la confirmation.
- Juste avant la commande `publish`, obtenir une confirmation explicite portant sur le nom du dépôt et sa création privée.
- Ne jamais interpréter une demande de création de site comme une autorisation de créer une ressource GitHub.
- Ne jamais utiliser `--public`, changer la visibilité d’un dépôt ou remplacer un remote existant.

## Préparer

1. Localiser FlowStudioPro : chercher `factory.config.json` dans le dossier courant puis dans ses parents ; à défaut, demander le chemin à l’utilisateur (aucun chemin machine codé en dur).
2. Lire `AGENTS.md` et [references/workflow.md](references/workflow.md).
3. Identifier la racine exacte du projet à publier et lire ses instructions locales.
4. Exécuter les contrôles du projet, normalement `pnpm check`.
5. Examiner `git status --short`; préserver les modifications de l’utilisateur et ne pas commiter un changement sans rapport avec le projet.
6. Préparer le commit, puis exécuter le garde-fou déterministe :

   ```bash
   node <FlowStudioPro>/tooling/github-publish.mjs guard --project <projet>
   ```

7. Après revue des fichiers préparés : `git diff --cached --check`, puis créer un commit local clair.
8. Vérifier que la publication est prête :

   ```bash
   node <FlowStudioPro>/tooling/github-publish.mjs check --project <projet>
   ```

9. Afficher le plan non mutateur avant de demander confirmation :

   ```bash
   node <FlowStudioPro>/tooling/github-publish.mjs plan --project <projet> --repo <nom>
   ```

10. Identifier le compte GitHub actif avec `gh api user --jq .login`. S’il ne correspond pas au propriétaire attendu, s’arrêter et demander une direction sans changer de compte automatiquement.

## Confirmer et publier

Présenter le propriétaire et le nom proposés, puis demander une confirmation courte, par exemple : « Créer maintenant le dépôt GitHub privé `compte/atelier-martin-site` et pousser ce projet ? »

Après réponse affirmative seulement :

```bash
node <FlowStudioPro>/tooling/github-publish.mjs publish --project <projet> --repo <nom> --confirm-private
```

Si GitHub CLI n’est pas connecté, demander à l’utilisateur d’exécuter `gh auth login` et s’arrêter. Ne pas rechercher ni manipuler ses jetons.

## Arrêts obligatoires

S’arrêter sans contournement si un secret ou fichier privé est suivi, si le projet n’est pas propre et commité, si `origin` existe déjà, si l’authentification manque ou si GitHub refuse la création. Ne jamais effacer l’historique, forcer un push ou retirer un remote pour faire passer l’opération.

## Remise

Indiquer le dépôt créé, sa visibilité privée, le commit poussé et le fait qu’aucun déploiement n’a été effectué. Si aucune création réelle n’a eu lieu, le dire explicitement.
