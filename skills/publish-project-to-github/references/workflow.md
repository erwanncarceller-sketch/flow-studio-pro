# Workflow de publication GitHub

## Préconditions

- GitHub CLI `gh` est installé.
- Le projet possède son propre dépôt Git.
- Les contrôles du projet réussissent.
- Aucun secret, fichier d’environnement réel, clé ou document privé n’est suivi.
- Un commit local contient exactement la version à publier.
- Aucun remote `origin` n’existe.

## Préparer le premier commit

Pour un projet neuf généré par l’usine :

1. exécuter `pnpm check` ;
2. consulter `git status --short` ;
3. ajouter les fichiers attendus avec `git add -- .` ;
4. exécuter le mode `guard` de l’outil FlowStudioPro ;
5. lire `git diff --cached --stat` et les changements textuels importants ;
6. exécuter `git diff --cached --check` ;
7. commiter avec un message explicite, par exemple `feat: initialize client site` ;
8. exécuter le mode `check`.

Ne pas ajouter de force un fichier ignoré. Si le projet contient déjà des commits ou des changements utilisateur, adapter la préparation à cet historique au lieu de tout regrouper aveuglément.

## Nom du dépôt

- Utiliser par défaut le slug du projet.
- Employer minuscules, chiffres et tirets.
- Ajouter le suffixe `-site` uniquement s’il améliore la clarté.
- Si l’utilisateur indique une organisation, utiliser `organisation/nom` après confirmation.
- Ne jamais deviner une organisation GitHub.

## Confirmation externe

La confirmation doit intervenir après les contrôles, lorsque le compte propriétaire et le nom exact sont connus, et avant l’appel qui crée le dépôt. Une réponse affirmative à la question précise suffit. Une autorisation générale antérieure ou la simple demande de créer le site ne suffit pas.

Lorsque plusieurs comptes GitHub sont configurés, vérifier le compte actif avec `gh api user --jq .login`. Ne jamais changer automatiquement de compte pour faire passer la création.

## Échecs

- Authentification absente : demander `gh auth login`, puis attendre.
- Nom déjà pris : proposer un autre nom et reconfirmer.
- Remote existant : inspecter et demander une direction ; ne pas le remplacer.
- GitHub indisponible : conserver le commit local et réessayer plus tard avec une nouvelle autorisation si nécessaire.
- Secret découvert : ne pas l’afficher, le retirer du suivi et le révoquer s’il est réel avant toute nouvelle tentative.
