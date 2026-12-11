Crée un nouveau site local à partir du brief fourni dans mon message.

Applique intégralement `skills/create-site-from-brief/SKILL.md` et `skills/create-site-from-brief/references/workflow.md` : analyse le brief, choisis le preset, crée le projet, personnalise contenu et branding, installe les dépendances, exécute les contrôles et prépare un aperçu local.

Privilégie un brief JSON (`brief.schema.json`, exemple `docs/brief.example.json`) : vérifie-le avec `pnpm site:create --brief <brief.json> --dry-run`, puis crée avec `pnpm site:create --brief <brief.json>`.
Pose uniquement les questions réellement bloquantes. Ne déploie rien et n’active aucun service externe sans mon accord explicite.
