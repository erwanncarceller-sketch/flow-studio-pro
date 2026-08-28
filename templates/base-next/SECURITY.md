# Sécurité du projet

- Les valeurs réelles vivent dans `.env.local`, jamais dans Git.
- `.env.example` documente seulement les noms et placeholders.
- Toute donnée externe est validée côté serveur.
- Toute écriture distante vérifie identité, autorisation et portée.
- Aucun formulaire ou service tiers n’est activé sans information utilisateur cohérente avec le traitement réel.
- Déploiement et indexation sont des actions explicites.

En cas de secret découvert, ne pas l’afficher : le révoquer, le retirer et vérifier l’historique Git.
