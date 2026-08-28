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

## Incident

En cas de secret découvert : ne pas l’afficher, le révoquer, retirer la source, vérifier l’historique Git puis documenter uniquement la nature de l’incident et sa résolution.
