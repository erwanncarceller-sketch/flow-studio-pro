# Utiliser Cursor et Codex

## Source commune

`AGENTS.md` contient les règles canoniques. Codex le découvre dans l’arborescence du projet. Cursor reçoit une règle permanente très courte dans `.cursor/rules/` qui renvoie vers ce même fichier.

Chaque site généré contient ses propres `AGENTS.md` et règle Cursor. Il reste donc autonome même si FlowStudioPro n’est pas ouvert dans le même espace de travail.

Pour créer un nouveau site depuis un brief, Codex peut invoquer automatiquement la skill `create-site-from-brief`. Dans Cursor, utiliser `/create-site-from-brief`; la commande applique le même workflow canonique stocké sous `skills/create-site-from-brief/`.

Pour publier un projet, Codex peut invoquer `publish-project-to-github`; Cursor expose `/publish-to-github`. Les deux utilisent le même garde-fou déterministe et demandent une confirmation avant toute création distante.

## Bon contexte

- Ouvrir le dossier du site, pas tout le Desktop.
- Décrire le résultat attendu et les critères de réussite.
- Demander une inspection avant une modification étendue.
- Charger les anciens essais uniquement pour une référence précise.
- Conserver `_private/` et `_archive/` hors de l’index et des prompts.

## Fin de tâche

L’agent doit résumer les fichiers modifiés, les contrôles exécutés et les contrôles non exécutés. Il ne doit pas déployer ou modifier un service externe sans autorisation explicite.
