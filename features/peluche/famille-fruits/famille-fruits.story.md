---
lastUpdate: '2026-12-11'
feature: famille-fruits
infix: FRUITS
status: SUBMITTED
statusDate: '2026-12-11'
commit: '8c053e5'
dependsOn: figures-details
resolved: '2026-12-10'
---

# Story : Famille kawaii Fruits

## Story

En tant qu'élève de 5e, je veux de nouvelles figures en forme de fruits brillants dans le thème kawaii afin de chercher des axes et un centre de symétrie sur des figures plus variées, avec quelques pièges (la banane, la pastèque).

## Contexte & objectif

Six fruits brillants (fraise, cerises, pastèque, kiwi, banane, tranche d'orange) forment la famille `fruits`, visible dans les seuls thèmes kawaii et absente du Cahier. Leurs graines comptent pour la symétrie (`figures-details`), et la tranche d'orange a sa propre tolérance angulaire (4°).

## Delivered

### Requirements

- R-FRUITS-01: `FIGURES` gains `f-fraise` (lvl 1), `f-cerises` (1), `f-pasteque` (1), `f-kiwi` (2), `f-banane` (2), `f-orange` (3), family `fruits`, with the French names and notes of the story.
- R-FRUITS-02: each fruit follows the shape and colours of its `canvas/assets/fruit-*.svg`, redrawn by code: body as `parts` with its colour in `fill`, coloured zones (flesh, rind band, core, segments, seeds, stems' green, shine) as elements with exact colours of the figure palette, the solid stop of each SVG gradient. The cherries drop the two shines of their reference.
- R-FRUITS-03: `npm run figures` prints for the six fruits exactly the axes and centre of the story table; `figdata.json` gets six new rows and the 44 others are unchanged.
- R-FRUITS-04: five fruits carry a shine, a white element (`#ffffff`), symmetric in itself with respect to every axis of its fruit: on the vertical axis for the strawberry and the watermelon, centred for the kiwi and the orange (orange: a 10-fold symmetric disc), along the curve for the banana. The cherries have no shine: their axis crosses neither cherry.
- R-FRUITS-05: strawberry seeds are mirror pairs plus seeds on the axis that are symmetric in themselves; kiwi seeds form a ring symmetric with respect to both axes and the centre (count multiple of 4), the outline being an ellipse with distinct radii so that no seed adds an axis.
- R-FRUITS-06: the cherries are one figure: two discs and two stems meeting at a joint on the vertical axis, the stems and leaves being parts of the outline. Their only axis is the vertical through the joint; the wrong line of AC-FRUITS-7 is the horizontal through the centres of the two cherries.
- R-FRUITS-07: the banana outline is itself asymmetric (stalk at one end, rounded tip at the other), so that neither a fold nor a half-turn matches on the outline alone.
- R-FRUITS-21: `FAMILIES` gains `fruits: 'Fruits'`; `FAMILY_SKIN` ties `kawaii` and `fruits` to kawaii, `rock` to rock; a family absent from it is in both themes.
- R-FRUITS-22: `pool(app)` keeps a figure whose family is in both themes or tied to `app.skin`; Idol Stage draws fruits by level like any figure of the pool, the setlist is unchanged.
- R-FRUITS-23: the Atelier chips are `'tout'` then the keys of `FAMILIES` visible in the theme, in their order; a stored chip not visible falls back to `'tout'` (current rule).
- R-FRUITS-24: the Cahier draws only from `CAHIER_FAMILIES`, the five current families: its figures are exactly the current ones.
- R-FRUITS-41: `matchAxis` uses `f.tolDeg` instead of its `tolDeg` argument when the figure has one; `f-orange` has `tolDeg: 4`; the distance tolerance and every other figure are unchanged, in Idol Stage (9°) and in the Atelier (7°).
- R-FRUITS-42: nothing advances on its own when the 10 axes of the orange are found (current Idol Stage rule); the Atelier limit of 10 drawn lines is kept.
- R-FRUITS-61: a figure with `fill` has that palette colour as its body in `Stage.setFigure`, after `Stage.setPalette`, in the fold (clone of the fill material), in `app.thumb` and in `tools/sheet.mjs`; the verso, the stroke and the tracing paper keep the theme colours.
- R-FRUITS-81: `src/i18n/en.json` and `es.json` gain the family, the six names and the six notes of the story, word for word.

### Acceptance Criteria

- AC-FRUITS-1 : Given les six fruits, When on lance le calcul des figures et la planche de contrôle, Then chaque fruit affiche exactement le nombre d'axes et le centre des six lignes ci-dessus, axes en pointillés rouges et centre en bleu.
- AC-FRUITS-2 : Given un fruit brillant, When on regarde son reflet blanc, Then il est posé sur un axe du fruit (ou centré s'il a un centre) et reste symétrique par rapport à chaque axe annoncé ; sur la banane, il ne fait apparaître aucun axe.
- AC-FRUITS-3 : Given la fraise, le kiwi, la pastèque ou les cerises, When l'élève plie la figure sur un vrai axe, Then les graines (ou les queues) se superposent, le verdict est « bon » et la figure se replie sans écart visible.
- AC-FRUITS-4 : Given le kiwi ou la tranche d'orange, When l'élève plie sur une droite qui n'est pas un axe (une diagonale du kiwi, une droite entre deux axes de l'orange, une droite par le milieu d'une cerise), Then le dépassement se voit et le verdict est « faux ».
- AC-FRUITS-5 : Given la tranche d'orange, When l'élève glisse le doigt (Idol Stage) ou trace une droite (Atelier) sur un de ses 10 axes, Then l'axe est validé ; une droite par le centre à 9° d'un axe est refusée et coûte une vie en Idol Stage : la tranche d'orange a sa propre tolérance angulaire (environ 4°), dans les deux modes ; les autres figures gardent leurs tolérances actuelles. Quand les 10 axes sont trouvés, le jeu ne passe pas seul à la suite : « C'est tout ! » reste le choix de l'élève.
- AC-FRUITS-6 : Given l'appli en français, en anglais ou en espagnol, When un fruit est affiché ou corrigé, Then son nom, sa famille et sa note sont dans la langue de la page, le build n'a aucune phrase manquante et aucune phrase française n'apparaît sur les pages `en/` et `es/`.
- AC-FRUITS-7 : Given les cas limites, When ils sont rejoués, Then banane : aucun pliage ne marche, ni de face ni à l'envers, et répondre « Aucun axe ! » puis « Pas de centre » est correct, la correction explique le piège ; pastèque : pas de centre, le demi-tour sur le calque est refusé, et le bord plat (la droite horizontale) n'est pas un axe ; cerises : l'axe passe par le point d'attache des queues et pas par le milieu entre les deux fruits ; kiwi : les deux axes sont valides, pas ses diagonales, et les graines n'ajoutent aucun axe ni centre ; aucun fruit dans le thème rock, ni en Idol Stage ni dans la galerie de l'Atelier.

## Boundaries

Aucune API entre apps, modules ou packages n'est créée, modifiée ou supprimée : tout se passe dans l'app unique `symetries` (`src/figures.js`, `src/geom.js`, `src/modes.js`, `src/stage.js`, `src/main.js`, `src/i18n/*.json`, `tools/`, `tests/fruits.cjs`).

## Decisions

- 2026-12-10 — `fill` est le seul champ de couleur de corps des familles fruits, monstres et peluches. Why: une couleur de corps ne peut pas être un élément, qui reste dans le contour.
- 2026-12-10 — `FAMILY_SKIN` lie les familles kawaii (`kawaii`, `fruits`) au thème kawaii ; une famille absente est dans les deux thèmes. Why: les fruits ne doivent pas apparaître en rock.

## Documentation updates

- changed la tolérance d'Idol Stage (`tolDeg` par figure, 4° pour l'orange), les familles du Cahier (`CAHIER_FAMILIES`), la description de `figures.js` (50 figures, famille `fruits`, `FAMILY_SKIN`, `fill`) et la liste des tests (`tests/fruits.cjs`) dans `CLAUDE.md`

## Dependencies

- Dep 1: `figures-details` SUBMITTED — lifted
