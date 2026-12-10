# Migration du 28 août 2026

L’ancien environnement a été conservé sans suppression :

- `_private/clients/` : dossiers et documents clients historiques ;
- `_private/preview-maquette/` : aperçu client historique ;
- `_private/pre-migration.sha256` : manifeste d’intégrité des fichiers avant migration ;
- `_archive/legacy-2026-08-28/` : anciennes règles, mémoire, snippets, compétences, hooks, protocoles et template.

L’entrée `legacy-snippets` a été retirée de `catalog/assets.json` : `_archive/` est ignoré par Git et absent d’un clone, ce qui rendait `pnpm check` rouge. Elle reste récupérable dans l’historique Git (`git log -p -- catalog/assets.json`). Hypothèse documentée (point ouvert 8 du plan) : retrait plutôt que chemins non bloquants.

Ces zones sont exclues de Git et de l’indexation Cursor. Aucun actif archivé n’est considéré sûr ou générique par défaut.

Pour restaurer l’ancien état, utiliser le manifeste et recopier les dossiers depuis ces zones dans un nouvel emplacement. Ne pas les réintroduire dans la racine versionnée sans audit ciblé.
