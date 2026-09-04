---
name: review-factory-learning
description: Revoit les apprentissages anonymisés de FlowStudioPro, rapproche les preuves et propose leur promotion en règle, test, outil, pattern ou preset. Utiliser lorsque l’utilisateur demande d’améliorer le studio, de capitaliser les leçons ou d’enrichir automatiquement les templates. Ne pas utiliser pour copier directement un projet client dans le maître.
---

# Revoir les apprentissages du studio

## Résultat attendu

Transformer uniquement les leçons démontrées en amélioration minimale, testée et réutilisable. Lire `docs/LEARNING.md`, le catalogue et [references/promotion.md](references/promotion.md).

## Examiner

1. Lire uniquement `_private/learning-inbox/`, jamais les autres données privées, lorsque la demande autorise la revue des apprentissages.
2. Rejeter ou réécrire toute capture qui contient une identité, un contenu, une URL, un chemin, un identifiant ou une préférence propre à un client.
3. Regrouper les règles équivalentes par `learningKey` et vérifier les `contextKey` réellement distincts.
4. Chercher d’abord si le catalogue contient déjà une solution.

## Décider

- Une preuve unique reste candidate.
- Deux preuves distinctes peuvent justifier un actif `tested`, jamais automatiquement `stable`.
- Choisir le plus petit support qui empêche réellement la régression.
- Une promotion qui modifie largement le studio ou change un comportement par défaut doit être présentée à l’utilisateur avant application.

## Promouvoir

Mettre à jour ensemble le code ou la règle, sa documentation, le catalogue et les tests. Exécuter `pnpm check`. Une fois le statut catalogue mis à jour, utiliser `pnpm learning:promote --files ... --asset ... --status ... --checks ...` : la commande exige deux contextes distincts, archive les captures et inscrit la promotion anonymisée. Pour une capture non promue, utiliser `pnpm learning:archive --file ... --decision deferred|rejected`; ne jamais supprimer.

## Remise

Lister les candidats promus, conservés et rejetés, les preuves disponibles, les limites, les contrôles exécutés et l’impact sur les prochains sites. Aucun déploiement ou publication distante n’est inclus.
