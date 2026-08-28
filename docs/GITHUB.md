# Publication GitHub

## Principe

Chaque site possède son dépôt GitHub privé. FlowStudioPro possède un dépôt séparé. Les fichiers privés et archives restent hors GitHub.

La publication ne constitue pas un déploiement. Elle enregistre le code et son historique sur GitHub; Vercel ou un autre hébergeur reste une étape distincte.

## Première connexion

Une seule fois sur le Mac :

```bash
gh auth login
```

Choisir GitHub.com, HTTPS et l’authentification par navigateur. La skill ne lit, ne demande et ne stocke jamais le jeton GitHub.

## Utilisation

Dans Codex :

```text
$publish-project-to-github
```

Dans Cursor :

```text
/publish-to-github
```

Le workflow exécute les contrôles, prépare un commit, affiche le compte GitHub actif, propose le nom du dépôt, puis attend une confirmation précise. L’outil crée uniquement un dépôt privé et refuse tout projet contenant des fichiers sensibles suivis, des changements non commités ou un remote `origin` existant.

## Outil local

```bash
node tooling/github-publish.mjs guard --project <chemin>
node tooling/github-publish.mjs check --project <chemin>
node tooling/github-publish.mjs plan --project <chemin> --repo <nom>
node tooling/github-publish.mjs publish --project <chemin> --repo <nom> --confirm-private
```

La commande `plan` ne contacte pas GitHub. Seule la commande `publish` est externe et ne doit être exécutée qu’après autorisation explicite.
