# Thèmes

Un thème est un fichier `themes/<id>.json` qui fixe les tokens d'identité visuelle d'un site : palette, typographie, rayons, ombre et densité. Le contrat est `theme.schema.json`.

| Thème | Intention |
| --- | --- |
| `default` | Rendu historique du gabarit : crème, vert profond, Georgia. |
| `editorial` | Sobre et typographique, angles presque droits, sans ombre. |
| `ocean` | Bleu marine net, polices système sans empattement. |
| `terracotta` | Tons chauds, titres à empattements classiques, espacement aéré. |
| `atelier` | Prune et lavande, grands rayons, espacement généreux. |
| `contraste` | Noir sur blanc, sans ombre, lisibilité maximale. |

## Utilisation

- `pnpm site:create mon-site --theme ocean`, ou le champ `theme` d'un brief (`--theme` prime).
- La création écrit les couleurs, la typographie et les formes dans `branding.json`, et remplace le bloc entre `/* theme:start */` et `/* theme:end */` de `app/globals.css`. Le thème `default` reproduit à l'identique le gabarit : `pnpm theme:check` le vérifie.
- `pnpm site:list` affiche les thèmes disponibles.

## Contraste

`pnpm theme:check` (inclus dans `pnpm check`) exige 4,5:1 (WCAG 2.2 AA, texte normal) pour chaque paire réellement superposée par `globals.css` : texte, texte atténué, primaire et contraste primaire, texte d'introduction et message d'erreur du formulaire posés sur le primaire.

## Polices

Seules des polices système (piles `font-family` sans fichier à charger) sont utilisées aujourd'hui, donc aucune requête vers un tiers. Une police web n'est admise que si elle est auto-hébergée (via `next/font/local`, fichier versionné) avec sa licence et sa source documentées dans ce dossier. Ce câblage n'est pas encore livré : le schéma refuse donc tout champ `fonts`.
