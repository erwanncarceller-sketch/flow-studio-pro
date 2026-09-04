# Apprentissage continu

FlowStudioPro apprend à partir de problèmes réellement rencontrés, sans copier les projets clients dans le maître. L’objectif est de transformer une preuve locale en règle, test, outil ou template réutilisable.

## Deux niveaux

1. **Capture locale automatique** : une skill peut déposer une leçon anonymisée dans `_private/learning-inbox/`. Cette zone est ignorée par Git et n’est jamais une source de vérité.
2. **Promotion volontaire** : la skill `review-factory-learning` rapproche les preuves, vérifie les limites et propose une modification versionnée. Une promotion n’est jamais automatique.

## Contenu d’un candidat

Chaque capture contient :

- un identifiant générique ;
- une clé de leçon, commune à toutes les captures qui soutiennent la même amélioration ;
- une clé de contexte, générique et distincte pour chaque contexte observé ;
- un titre court ;
- la règle proposée ;
- ses limites ;
- un contexte anonymisé ;
- une preuve observable.

Les noms, contenus, coordonnées, URL, chemins locaux, identifiants cloud et détails permettant d’identifier un client sont interdits. Le script de capture bloque les formes les plus évidentes, mais l’agent reste responsable de l’anonymisation.

Les clés sont en `kebab-case` et décrivent un type de contexte, jamais un projet ou un client : `menu-mobile-stable`, `portfolio-mobile-navigation`, `marketing-mobile-navigation` sont recevables ; un nom, domaine ou identifiant réel ne l’est pas.

## Règle de promotion

- Une seule occurrence produit un `candidat`.
- Deux contextes distincts et des preuves compatibles permettent une revue pour `tested`.
- Un actif devient `stable` seulement après deux usages réussis, un contrat documenté, des dépendances explicites et des tests adaptés.
- Une préférence esthétique propre à un client ne devient jamais une règle universelle.

La promotion doit choisir le plus petit support utile : test pour prévenir une régression, règle pour guider une décision, outil pour une opération déterministe, pattern pour un composant réutilisable, preset pour une structure métier complète.

Après mise à jour de l’actif, de son contrat, du catalogue et des tests, `pnpm learning:promote` vérifie les deux contextes, archive les captures dans `_private/learning-archive/` et ajoute une ligne anonymisée à `catalog/promotions.json`. Le registre ne remplace jamais la revue humaine : il rend la décision et les contrôles vérifiables.

Le registre commence avec ce système : il ne fabrique pas de preuve rétrospective pour les actifs déjà présents. Avant une prochaine promotion d’un actif historique, sa preuve doit donc être reconstituée ou son statut réévalué explicitement.

## Utilisation

```bash
pnpm learning:report
```

Exemple de promotion après revue et contrôles :

```bash
pnpm learning:promote --files capture-a.json,capture-b.json --asset navigation-editorial --status stable --checks "pnpm check,clavier vérifié"
```

Puis demander à Codex ou Cursor de revoir les apprentissages FlowStudioPro. Les captures rejetées ou différées sont archivées avec `pnpm learning:archive`; elles ne sont jamais supprimées automatiquement.
