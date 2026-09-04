# Workflow Vercel

## Identifier la cible

- Le chemin du projet doit être exact.
- `.vercel/project.json` peut identifier `projectId`, `orgId` et `projectName`; ce fichier ne prouve pas à lui seul que l’utilisateur souhaite déployer.
- Le compte Vercel actif, le projet et l’équipe doivent correspondre à la demande.
- Le remote Git doit viser le dépôt attendu avant `vercel git connect`.

## Contrôles avant production

1. état Git compris et commit choisi ;
2. `pnpm release:check` réussi ;
3. variables nécessaires présentes côté Vercel sans en afficher la valeur ;
4. domaine, indexation, pages légales, traitements et traceurs confirmés ;
5. stratégie de retour arrière connue.

## Commandes usuelles

```bash
vercel deploy --yes
vercel deploy --prod --yes
vercel git connect <url-du-depot>
```

La troisième commande modifie l’intégration Git et requiert une demande explicite. Ne pas ajouter `--force` pour masquer un problème de cache ou de configuration ; comprendre d’abord la cause.

Si un snapshot propre est nécessaire, copier seulement les fichiers suivis ou utiliser `git archive`. Recréer `.vercel/project.json` séparément et ne jamais embarquer le reste de `.vercel/`.
