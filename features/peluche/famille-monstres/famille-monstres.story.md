---
lastUpdate: '2026-12-11'
feature: famille-monstres
infix: MONSTRES
status: SUBMITTED
statusDate: '2026-12-11'
commit: '1f63712'
dependsOn: figures-details
resolved: '2026-12-10'
---

# Story : Famille rock Monstres

## Story

En tant qu'élève de 5e en thème rock, je veux de nouvelles figures de monstres, drôles et jamais glauques, afin de chercher des axes et un centre sur des personnages qui me motivent, avec des pièges où l'œil ou la balafre cassent la symétrie.

## Contexte & objectif

Six monstres originaux (chauve-souris, citrouille tordue, rapiécé, rapiécé balafré, valet de crocs, cerveau) forment la famille `monstres`, visible en thème rock seulement et absente du Cahier d'exos. Chacun est cerné de noir avec une lueur rouge et porte son sang (`violet`, `rouge` ou `aucun`) comme donnée, lue plus tard par coupe-sabre.

## Delivered

### Requirements

- R-MONSTRES-01: `FIGURES` gains six figures of family `monstres`, in this order, with these ids, names and levels: `m-bat` Chauve-souris 1, `m-citrouille` Citrouille tordue 2, `m-rapiece` Le rapiécé 2, `m-balafre` Le rapiécé balafré 3, `m-valet` Valet de crocs 3, `m-cerveau` Le cerveau 3. The ids are read by progression-familles.
- R-MONSTRES-02: each monster carries `blood`: `violet` for the bat, the two rapiécés and the cerveau, `rouge` for the valet, `aucun` for the citrouille. No default is written in the data, in `geom` or in `figdata.json`: a figure without `blood` keeps it absent.
- R-MONSTRES-03: each monster has a `fill` colour and its features as elements of its palette, taken from the board (shape, colours, place of the eyes); no element represents blood.
- R-MONSTRES-04: each monster has a `note` that names what gives or breaks its axis and its centre, short enough for a phone.
- R-MONSTRES-21: `npm run figures` gives: bat 1 axis (90°) no centre; citrouille 0 axis no centre; rapiécé 1 axis (90°) no centre; balafré 0 axis no centre; valet 0 axis, 1 centre; cerveau 1 axis (90°) no centre.
- R-MONSTRES-22: the balafré has exactly the `parts` and the elements of the rapiécé plus one scar on one cheek; same silhouette, so same centroid `c`, and the scar alone removes the axis.
- R-MONSTRES-23: the citrouille silhouette (stem included) and its eyes are symmetric about the vertical through `c`; the crooked smile alone removes the axis.
- R-MONSTRES-24: the valet is a card: an outline with 2 axes and a centre, two heads, the lower one the exact half-turn of the upper one, each head asymmetric in itself so that no axis survives.
- R-MONSTRES-25: the cerveau silhouette has no horizontal axis (top and bottom differ), its two hemispheres are exact mirrors.
- R-MONSTRES-41: on stage, a monster is filled with its `fill` colour (famille-fruits rendering), outlined with `#0b0b10` and surrounded by a red glow `#ff2a3c`, through `FAMILY_LOOKS.monstres`; a family absent from `FAMILY_LOOKS` keeps the theme outline and no glow.
- R-MONSTRES-42: the control sheet draws each monster with its `fill` colour, its elements, its black outline and its glow, its axes dashed red and its centre blue.
- R-MONSTRES-43: this story does not change `app.thumb`: a monster tile is its silhouette in its `fill` colour (famille-fruits rule), without elements, outline or glow of `FAMILY_LOOKS`; the two rapiécés share one tile.
- R-MONSTRES-61: `FAMILY_SKIN` gains `monstres: 'rock'`; the theme rule of `pool(app)` (famille-fruits) is unchanged: in rock, Idol Stage and the Atelier draw from every family but those of the kawaii theme; in kawaii, no monster anywhere.
- R-MONSTRES-62: the Atelier chips list `Toutes` then the families visible in the current theme, in `FAMILIES` order: in rock, `Monstres` comes last. A stored filter `monstres` read in kawaii falls back to `Toutes` (existing rule).
- R-MONSTRES-63: `monstres` stays out of `CAHIER_FAMILIES` (famille-fruits): the Cahier d'exos draws exactly its current figures.
- R-MONSTRES-64: until progression-familles, the monsters enter the Idol Stage draw by level in rock, through the theme rule alone, and the `Monstres` chip is open; progression-familles then places them by scene and locks the chip.
- R-MONSTRES-81: the six names, the six notes and the family label `Monstres` are keys of `src/i18n/en.json` and `src/i18n/es.json`; the build already fails on a missing one.
- R-MONSTRES-82: `npm run figures` refuses a `blood` value outside the three, and a `fill` absent from the figure palette, with a line naming the figure.

### Acceptance Criteria

- AC-MONSTRES-1 : Given le thème rock, When l'élève joue avec la famille `monstres` (accessible selon le déblocage de progression-familles, pas forcément dès le départ), Then elle rencontre les 6 monstres ci-dessus, chacun avec son nom, son niveau et son sang comme donnée de la figure : `violet`, `rouge` ou `aucun`, `aucun` étant une valeur explicite, distincte d'une valeur absente
- AC-MONSTRES-2 : Given les 6 monstres, When `npm run figures` est lancé, Then chacun a exactement le nombre d'axes et la présence de centre listés plus haut ; `npm run sheet` les montre avec leurs axes en pointillés rouges et leur centre en bleu, conformes à la planche
- AC-MONSTRES-3 : Given le rapiécé balafré, When on le plie sur l'axe vertical du rapiécé, Then la balafre ne recouvre rien, le verdict est « faux » et la différence se voit ; de même pour le sourire de la citrouille tordue
- AC-MONSTRES-4 : Given le valet de crocs, When l'élève cherche un axe, Then aucun trait n'est validé ; When elle cherche le centre, Then le demi-tour autour du centre est validé
- AC-MONSTRES-5 : Given un monstre affiché en thème rock, When on le regarde sur la planche de contrôle et en capture, Then il est cerné de noir (`#0b0b10`) avec une lueur rouge, son dessin reprend la forme, les couleurs et la place des yeux de la planche sans être copié depuis le SVG, et une relecture humaine confirme qu'aucun ne reprend un personnage existant (ni la créature de Frankenstein des films, tête plate et boulons au cou, ni la famille Addams)
- AC-MONSTRES-6 : Given l'anglais ou l'espagnol, When la page est construite et jouée, Then le nom et la note de correction de chaque monstre sont traduits dans `src/i18n/en.json` et `src/i18n/es.json`, le build passe et aucune phrase française n'apparaît à l'écran
- AC-MONSTRES-7 : Given les cas limites, When ils sont rejoués, Then le cerveau refuse une ligne horizontale entre ses hémisphères (pliage raté, haut et bas ne se recouvrent pas) ; la chauve-souris valide l'axe vertical à 9° près et fait perdre une vie sur une ligne le long d'une aile ; le rapiécé valide l'axe vertical et le rapiécé balafré, de même silhouette, non ; la citrouille refuse l'axe vertical entre les yeux malgré des yeux symétriques ; la citrouille n'a aucune goutte à la coupe (sang `aucun`, jamais une couleur par défaut), alors qu'un monstre sans aucune valeur de sang prend le violet par défaut ; aucun monstre n'apparaît en thème kawaii ni dans le Cahier d'exos ; aucun sang n'est dessiné avant une coupe

## Boundaries

Aucune API entre apps ou modules touchée : tout reste dans l'app unique `symetries` (`src/`, `tools/`). L'API de bibliothèque du package `figures` s'étend : 6 figures de la famille `monstres`, chacune avec un champ `blood` (`'violet'`, `'rouge'` ou `'aucun'`). Une figure sans champ `blood` est un cas distinct, lu par coupe-sabre comme violet par défaut. Le package `skins` gagne `FAMILY_LOOKS` (contour et lueur par famille), lu par `stage` et `tools/sheet.mjs`. `geom` et `modes` lisent `figures`, rien ne pointe vers lui depuis l'extérieur de l'app.

## Decisions

- 2026-12-11 — Soumise sans la relecture humaine de AC-MONSTRES-5 (aucun monstre ne reprend un personnage existant) : elle reste à la QA de Nicolas et ne bloque pas le submit. Why: la relecture est visuelle et humaine par construction ; validation utilisateur accordée par la demande boss atw.
- 2026-12-10 — `fill` est la couleur de corps des monstres, comme pour les fruits. Why: une couleur de corps ne peut pas être un élément, qui reste dans le contour.
- 2026-12-10 — Le sang est un champ `blood` : `aucun` explicite pour la citrouille, une valeur absente se lit violet. Why: arbitrage boss atw, sans effet sur les axes (Réf : OQ-MONSTRES-3).

## Documentation updates

- changed le nombre de figures (56), la famille `monstres` réservée au rock, le champ `blood`, `FAMILY_LOOKS` de `skins.js`, le rendu par famille des deux thèmes et `tests/monstres.cjs` dans `CLAUDE.md`

## Dependencies

- Dep 1: `figures-details` SUBMITTED — lifted
