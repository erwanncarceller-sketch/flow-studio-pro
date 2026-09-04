---
name: deploy-project-to-vercel
description: Prépare puis déploie un projet web existant vers Vercel après vérification du build, du dépôt, des informations légales et de la cible exacte. Utiliser lorsque l’utilisateur demande un déploiement, redéploiement ou raccordement Vercel. Ne pas utiliser pour une simple publication GitHub ni pour créer un site.
---

# Déployer un projet vers Vercel

## Résultat attendu

Déployer la version contrôlée vers le projet Vercel explicitement identifié, sans exposer de jeton, modifier une protection ou toucher un autre projet. Lire [references/workflow.md](references/workflow.md) avant toute mutation distante.

## Limite d’autorisation

- Une demande explicite de déployer autorise un déploiement vers la cible déjà connue et vérifiée.
- Créer un projet Vercel, connecter ou remplacer un dépôt Git, modifier un domaine, une protection, une variable, une équipe ou supprimer un déploiement exige une autorisation explicite correspondante.
- Si la cible locale et la cible attendue ne coïncident pas, s’arrêter avant toute écriture distante.

## Préparer

1. Lire les instructions du projet, son état Git, son remote et `.vercel/project.json` s’il existe.
2. Ne jamais lire, afficher, copier ou commiter `.vercel/.env*.local`, jeton ou secret.
3. Exécuter `pnpm release:check` lorsqu’il existe, sinon `pnpm check` puis contrôler les valeurs provisoires et le socle légal séparément.
4. Vérifier la branche et le commit exacts à publier.

## Déployer et vérifier

- Utiliser le projet localement lié lorsqu’il correspond à la demande.
- Préférer un aperçu si l’utilisateur ne demande pas explicitement la production.
- Pour la production explicitement demandée, utiliser la commande Vercel standard sans `--force` par défaut.
- Vérifier le résultat final et l’URL affectée. Ne pas conclure au succès sur la seule création d’une tâche de build.
- Si Git est connecté, confirmer que les prochains push de la branche de production déclencheront le bon projet.

## Remise

Indiquer cible, environnement, commit, URL et résultat des contrôles. En cas d’échec, conserver la dernière production fonctionnelle et expliquer l’étape bloquante sans contourner les protections.
