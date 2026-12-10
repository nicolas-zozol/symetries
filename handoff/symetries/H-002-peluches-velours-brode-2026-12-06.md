# H-002 — Peluches en velours brodé, kit d'yeux, de nez et de bouches

Version du canvas `1796461161-1782` (2026-12-06 UTC). S'ajoute à H-001, dont il **remplace la partie A** (famille Peluches) en entier : rendu, liste des figures et critères. Les parties B à H de H-001 restent valables telles quelles.
Ne change rien d'autre que ce qui est listé ici.

## Vue d'ensemble

- **A** — Une seule matière pour toutes les peluches : **velours brodé**, avec un reflet satiné symétrique.
- **B** — Un **kit de pièces** : 6 yeux, 5 nez et 6 bouches, chacun symétrique en lui-même, que l'on croise d'une peluche à l'autre.
- **C** — La **nouvelle liste** de la famille Peluches : 6 figures symétriques et 2 pièges.

## Où lire le canvas

Canvas : https://claude.ai/artifact/QzJnxBTXtyTfBmw9o2eQqs (slug `c2428c87-83c6-4dc9-ab02-fc5e5ef891e6`, version `1796461161-1782`).

Dans `canvas/`, ces copies font foi :

| Fichier | Contenu |
|---|---|
| `KitVelours.dc.html` | **La référence de H-002** : les 6 exemples, les pièces (yeux, nez, bouches) et les règles |
| `StylesPeluches.dc.html` | Les 5 styles proposés. Seul le n° 1 « Velours brodé » est retenu ; les autres servent de contexte, **ne pas les implémenter** |
| `assets/velours-*.svg` | Les 6 peluches d'exemple (boba, mochi, chat, panda, ours, dumpling) |
| `assets/kit-oeil-*.svg`, `kit-nez-*.svg`, `kit-bouche-*.svg` | Chaque pièce seule, sur un fond de velours rose |

`Main.dc.html` (la planche des peluches de H-001) **n'est plus la référence** pour les peluches. Son nom de fichier reste dans `canvas/` pour l'historique.

Comme dans H-001, les SVG sont des **références visuelles**. Chaque figure se redéfinit dans `src/figures.js` avec une géométrie exactement symétrique, et le calcul des symétries tient compte des yeux, du nez, de la bouche, des joues et des taches.

## A — Matière velours brodé

**Où** : `KitVelours.dc.html`, section « Les règles », et les 6 exemples.

- **Corps** : un dégradé radial doux centré en haut (clair au centre, plus soutenu au bord), un grain très fin à peine visible et une ombre douce à l'intérieur du contour. Aucun poil ne dépasse : le contour reste net.
- **Reflet satiné** : **deux** taches de lumière floues et blanches, en miroir de part et d'autre de l'axe vertical, dans le haut de la figure. Opacité 0,4 à 0,6. Il n'y a jamais un reflet d'un seul côté.
- **Coutures** : un pointillé fin là où deux pièces de tissu se rejoignent (le couvercle du boba, le chignon du dumpling).
- **Joues** : au choix, brodées (ovale rose, contour pointillé) ou floues (rose estompé). Toujours par paire, en miroir.
- **Étincelles** : de petites étoiles à 4 branches, blanches ou jaunes `#ffd23f`, autour de la figure. Toujours par paires en miroir. Elles sont décoratives : elles ne font pas partie de la figure.
- Le rendu reste généré par le code, sans image externe, à cause de la CSP de l'artefact.

**Critère** : sur chaque peluche, retourner la figure en miroir sur son axe vertical ne change pas le rendu, reflets satinés compris. Les pièges font exception, voir C.

## B — Le kit de pièces

**Où** : `KitVelours.dc.html`, sections Yeux, Nez et Bouches.

**Règle commune** : chaque pièce est **symétrique par rapport à son propre axe vertical**. Une paire d'yeux est donc toujours l'image miroir d'elle-même, quel que soit le type d'œil.

| Yeux | Description |
|---|---|
| `brode` | Cercle sombre, iris brun (ou violet), **pupille noire centrée**, contour piqué en pointillé, reflet blanc **centré en haut** |
| `perle` | Perle noire vernie, grand reflet ovale centré en haut, petit point blanc centré en bas, léger arc bleuté en bas |
| `etoile` | Ovale violet en dégradé, reflet centré en haut, petit reflet centré en bas, une étincelle au centre |
| `rieur` | Œil fermé en arc vers le haut (celui du chat) |
| `chevron` | Œil fermé en pointe ^ |
| `panda` | Perle dans un masque noir ovale, avec un anneau blanc. Le masque est incliné de ±25°, en miroir dans la paire |

| Nez | Description |
|---|---|
| `truffe` | Ovale noir, petit reflet centré (panda) |
| `chat` | Triangle rose, pointe en bas |
| `ours` | Ovale brun, reflet centré |
| `point` | Petit point |
| `bec` | Bec orange |

| Bouches | Description |
|---|---|
| `fil` | Sourire en fil (bubble tea) |
| `ouverte` | Bouche ouverte avec langue rose et petites fossettes (dumpling) |
| `w` | Trait vertical puis W (chat, panda) |
| `ours` | Trait vertical puis sourire |
| `omega` | Petite bouche en ω |
| `o` | O de surprise avec langue |

- Le nez et la bouche sont **toujours centrés sur l'axe vertical** de la figure.
- Le code organise ces pièces pour qu'on puisse les combiner librement : une figure déclare son corps, ses couleurs, et un type d'yeux, de nez et de bouche. La structure exacte est au choix du code.

**Critères** :

- Les 17 pièces existent et se combinent : en changeant une seule ligne de la définition d'une peluche, on change son type d'yeux.
- Pour chaque type d'œil, la paire placée en miroir sur un corps symétrique donne bien 1 axe dans `npm run figures`.

## C — Nouvelle liste de la famille Peluches

Cette liste remplace celle de H-001 (A). Les ids `p-*` de H-001 ne sont pas à créer.

| id proposé | Exemple sur le canvas | Yeux | Nez | Bouche | Axes | Centre | Niveau |
|---|---|---|---|---|---|---|---|
| `p-boba` | Bubble tea, 6 perles placées par paires, paille centrée | brode | — | fil | 1 | non | 1 |
| `p-ours` | Nounours | brode | ours | ours | 1 | non | 1 |
| `p-chat` | Chat blanc, collier et grelot centrés | rieur | chat | w | 1 | non | 1 |
| `p-panda` | Panda | panda | truffe | w | 1 | non | 2 |
| `p-mochi` | Mochi (dôme) | perle | — | ouverte | 1 | non | 2 |
| `p-dumpling` | Dumpling avec chignon | etoile | — | omega | 1 | non | 2 |
| `p-chat-tricolore` | **Piège** : le chat blanc, mais avec une oreille et une tache orange à gauche, une oreille et une tache grise à droite | rieur | chat | w | 0 | non | 3 |
| `p-mochi-clin` | **Piège** : le mochi, avec un œil `perle` et un œil `etoile` | perle + etoile | — | ouverte | 0 | non | 3 |

Les deux pièges n'ont pas encore de planche à eux : ils reprennent exactement le chat et le mochi des exemples, avec la seule différence indiquée. Pour le chat tricolore, voir `StylesPeluches.dc.html`, style 4.

Le texte de correction (`note`) de chaque figure explique ce qui donne ou casse l'axe. Par exemple, pour `p-chat-tricolore` : « Les oreilles ne sont pas de la même couleur : aucun pli ne marche. »

**Critères** :

- `npm run figures` donne exactement les axes et centres du tableau.
- `npm run sheet` montre les 8 peluches, conformes aux exemples du kit.
- Au pliage de `p-mochi-clin` sur l'axe vertical, l'œil étoilé ne recouvre pas l'œil perle, et le verdict est « faux ».

## Réponses aux RFI

Aucune RFI à ce jour.

## En attente

- **Écran d'accueil kawaii** : Nicolas préfère l'ancienne image à 3 têtes plutôt que le nounours. Elle sera redessinée avec le kit velours dans un prochain handoff. D'ici là, garder l'accueil de H-001 (G), avec l'image actuelle du dépôt.

## Ne pas faire

- N'implémenter aucun des styles 2 à 5 de `StylesPeluches.dc.html` (poil long, masques et perles, yeux rieurs en minky, feutrine). Seules certaines de leurs pièces ont été reprises dans le kit, déjà en velours.
- Pas de reflet d'un seul côté, ni dans les yeux ni sur le corps.
- Pas de poil ni de mèches qui dépassent du contour.
- Ne pas reprendre les étiquettes ou marques des photos d'inspiration.
