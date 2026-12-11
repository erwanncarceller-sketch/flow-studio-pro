# Sécurité et confidentialité

## Données interdites dans Git

- clés API, mots de passe, cookies, jetons et clés privées ;
- identifiants d’accès temporaires ou permanents ;
- coordonnées et documents clients ;
- exports de production, sauvegardes et données réelles ;
- identifiants de ressources cloud lorsqu’ils ne sont pas publics et nécessaires.

Utiliser `.env.local` pour les valeurs locales et `.env.example` pour des placeholders explicites comme `replace_me`.

## Intégrations

Avant d’ajouter un formulaire, stockage, paiement, authentification ou CMS :

1. documenter les données reçues et leur destination ;
2. valider au serveur les entrées ;
3. vérifier identité, autorisation et portée ;
4. limiter taille, type, fréquence et durée de conservation ;
5. traiter les erreurs sans exposer de détails internes ;
6. tester les cas négatifs ;
7. mettre à jour l’information utilisateur et les documents du projet.

## Agents

Cursor et Codex ignorent `_private/` et `_archive/` par défaut. Ne coller aucune valeur secrète dans un prompt. Les permissions d’un agent doivent rester limitées au projet courant. Déploiement, envoi d’e-mail, écriture distante et suppression de données exigent une demande explicite.

## Contrôles automatiques

Les règles de détection ont une source unique : `templates/base-next/scripts/secret-rules.mjs`, copiée dans chaque projet généré et réexposée à l’usine par `tooling/lib/secret-rules.mjs`. Elles couvrent clés privées, AWS, GitHub, OpenAI, Stripe, Slack, Google, JWT, URL avec identifiants et affectations `API_KEY=…` ou `"apiKey": "…"`. Aucun contrôle n’affiche la valeur trouvée : seulement fichier, ligne et règle.

- `pnpm security:check` (usine) ajoute la règle `personal-path` : aucun chemin `/Users/<nom>/` ou `C:\Users\<nom>\` dans la partie versionnée.
- `pnpm github:guard --project <chemin>` analyse le contenu des fichiers suivis par Git. Le mode par défaut `--mode private` bloque sur les secrets ; `--mode public` bloque aussi sur les marqueurs provisoires (« À compléter », `contact@example.com`…) de `content/site.ts` et `content/legal.ts`, comme `pnpm release:check` dans le projet.
- Limites : seuls les fichiers suivis de l’arbre de travail sont lus. Les fichiers de plus de 1 Mo ou binaires sont ignorés, et un secret présent dans un commit antérieur n’est pas détecté alors que `publish` envoie l’historique. Vérifier l’historique (`git log -p`) avant toute publication.
- `check` et `publish` appliquent les mêmes contrôles que `guard` en mode privé.

Le `.env.example` du gabarit n’a pas été relu lors de l’ajout de ces règles (accès refusé par la configuration locale de l’agent). Il reste à relire par l’utilisateur pour confirmer qu’il ne contient que des placeholders.

## Signaler une vulnérabilité

Ne pas ouvrir d’issue publique. Utiliser le signalement privé de vulnérabilité de GitHub (onglet « Security » du dépôt, « Report a vulnerability ») ; si l’option n’est pas activée, contacter le propriétaire du dépôt par un canal privé. Décrire le problème et sa reproduction sans joindre de secret réel. Un accusé de réception est visé sous 7 jours ; la correction est publiée avant toute divulgation. Hypothèse : le signalement privé doit être activé dans les réglages du dépôt par son propriétaire.

## Incident

En cas de secret découvert : ne pas l’afficher, le révoquer, retirer la source, vérifier l’historique Git puis documenter uniquement la nature de l’incident et sa résolution.
