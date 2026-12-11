---
lastUpdate: '2026-12-11'
feature: famille-peluches
infix: VELOURS
status: SUBMITTED
statusDate: '2026-12-11'
commit: 'dc3cd5b'
dependsOn: figures-details
resolved: '2026-12-10'
---

# Story : Famille kawaii Peluches en velours brodé

## Story

En tant qu'élève de 5e en thème kawaii, je veux une famille de peluches en velours brodé, dont deux pièges, afin de chercher des axes et des centres de symétrie sur des figures qui me plaisent.

## Contexte & objectif

Huit peluches (six symétriques, deux pièges) forment la famille `peluche`, propre au thème kawaii, absente du Cahier d'exos et atteignable en Idol Stage à partir de la scène 3. Elles sont assemblées depuis un kit de 17 pièces (yeux, nez, bouches) et rendues en velours brodé généré par le code, d'après H-002 qui remplace H-001 §A. Le déblocage par scène et par étoiles relève de `progression-familles`, l'accueil kawaii à 3 têtes n'est pas dessiné.

## Delivered

### Requirements

- R-VELOURS-01: `PLUSH_FIGURES` holds the 8 figures `p-boba`, `p-ours`, `p-chat`, `p-panda`, `p-mochi`, `p-dumpling`, `p-chat-tricolore`, `p-mochi-clin`, family `peluche`, levels 1, 1, 1, 2, 2, 2, 3, 3, with the eye, nose and mouth combinations of the H-002 §C table and their French names and correction notes.
- R-VELOURS-02: `KIT` holds the 17 pieces of H-002 §B, each exactly symmetric about its own vertical axis, eye highlights centred; chevron, point, bec and o exist though no figure uses them.
- R-VELOURS-03: one `PlushSpec` declares a peluche; nose and mouth sit on x = 0, the left eye is the exact mirror of the right one.
- R-VELOURS-04: a trap is its base spec plus the single difference of H-002 §C (ear and spot colours, or the two eye kinds).
- R-VELOURS-05: boba has 6 pearls in mirrored pairs and a centred straw; the white cat has a centred collar and bell; the dumpling's bun and the boba's lid carry a dotted seam.
- R-VELOURS-21: `npm run figures` gives axes `[90]` and no centre for the 6 symmetric peluches, axes `[]` and no centre for the 2 traps.
- R-VELOURS-22: eyes, nose, mouth, cheeks, spots, coloured ears, pearls, collar and bell are elements; seams, satin highlights, sparkles, grain, gradient and inner shadow are `velvet` decoration, never read by `tools/compute.mjs`.
- R-VELOURS-23: `plushTrials()` gives 17 `TrialFigure`s on one trial body (the mochi dome with eyes `brode`, nose `point`, mouth `fil`), each differing from it by one piece, appended to `TRIAL_FIGURES`; each expects axes `[90]` and no centre, checked by `tests/symmetry.cjs` of figures-details.
- R-VELOURS-24: the 44 existing entries of `src/figdata.json` stay byte-identical; the 8 peluches are appended after them.
- R-VELOURS-25: `tests/peluches.cjs`, Playwright on `dist/index.html`, plays the edge cases below through the game and `window.__app.stage`, captures in kawaii under `tests/out/`; `npm test` runs it.
- R-VELOURS-41: a peluche body is drawn with `velvetTexture`: top-centred radial gradient, fine grain, inner shadow, net outline, no fur.
- R-VELOURS-42: `Velvet` declares highlights, seams and sparkles for x >= 0 only; the painter draws each and its mirror; `plush` throws on a point with x < 0.
- R-VELOURS-43: the texture is mirror-symmetric pixel for pixel and the body material is unlit, so flipping the stage on the vertical axis changes no pixel beyond anti-aliasing.
- R-VELOURS-44: the texture is generated once per `setFigure`, shared by the fold rig, disposed at the next `setFigure`.
- R-VELOURS-45: cheeks follow the canvas example of each figure, `brode` or `floue`, always a mirrored pair.
- R-VELOURS-46: `setPalette` keeps the velvet body; theme colours apply to outline, lines and verso only.
- R-VELOURS-47: gallery thumbnail and control sheet show a peluche in its body colour with its elements.
- R-VELOURS-61: `FAMILIES.peluche` is `'Peluches'`; `FAMILY_SKIN.peluche` is `'kawaii'`.
- R-VELOURS-62: `pool(app)` holds no peluche in rock; `peluche` stays out of `CAHIER_FAMILIES`, so the Cahier draws exactly today's figures in both themes.
- R-VELOURS-63: `idolPool(app, t)` holds peluches only for scene 3 (`t === 2`), traps included; the scene 3 draw keeps its current rule (4 figures of level 3, 2 of level 2 with 0 axis), so a trap may come up there.
- R-VELOURS-64: in kawaii the gallery shows a `Peluches` chip, and `Toutes` includes the peluches; in rock no chip and no peluche, a stored `peluche` filter falls back to `Toutes`.
- R-VELOURS-65: the home counter « {n} figures à plier » shows `pool(app).length`, so it equals the `Toutes` gallery count in each theme; `pool` is exported by `modes.js`.
- R-VELOURS-81: the 8 names, 8 notes and `Peluches` are in `src/i18n/en.json` and `src/i18n/es.json`; the build reads them through `FIGURES` and `FAMILIES`, nothing is added to `tr(...)` calls.
- R-VELOURS-82: each note names what gives or breaks the axis (two ear colours, two different eyes) and fits the correction panel of an iPhone SE in Spanish, checked on the `tests/out/i18n-*` captures in kawaii.

### Acceptance Criteria

- AC-VELOURS-1 : Étant donné le thème kawaii, Quand l'élève ouvre la famille Peluches, Alors elle voit les 8 figures de la liste, aux niveaux 1, 1, 1, 2, 2, 2, 3, 3, avec leurs noms et leurs notes de correction.
- AC-VELOURS-2 : Étant donné une peluche symétrique, Quand l'élève cherche ses axes et son centre, Alors elle en trouve exactement un, vertical, et pas de centre ; yeux, nez, bouche, joues et taches comptent dans ce calcul, les coutures pointillées, étincelles et reflets décoratifs non.
- AC-VELOURS-3 : Étant donné une peluche, Quand elle est affichée, Alors le corps est en velours brodé au contour net, sans poil qui dépasse, avec deux reflets satinés en miroir en haut, et retourner la figure en miroir sur son axe vertical ne change pas le rendu, à une petite tolérance près qui absorbe le crénelage et le grain (pièges exceptés). Réf : OQ-VELOURS-2.
- AC-VELOURS-4 : Étant donné le kit de 17 pièces, Quand chaque pièce est posée tour à tour sur une figure d'essai hors du jeu, Alors la figure prend la pièce sans autre modification et garde 1 axe, nez et bouche restent centrés sur l'axe, et chaque paire d'yeux en miroir sur un corps symétrique garde 1 axe ; les pièces qu'aucune des 8 figures n'emploie sont couvertes de la même façon.
- AC-VELOURS-5 : Étant donné un piège, Quand l'élève plie la figure sur l'axe vertical, Alors le pliage montre ce qui ne se recouvre pas (œil étoile sur œil perle, oreille orange sur oreille grise) et le verdict est « faux » ; en Idol Stage, « Aucun axe ! » est la bonne réponse et ne coûte aucune vie.
- AC-VELOURS-6 : Étant donné la langue anglaise ou espagnole, Quand l'élève ouvre les peluches, Alors noms, notes de correction et nom de famille sont traduits, les notes nomment ce qui donne ou casse l'axe (oreilles de deux couleurs, deux yeux différents), tiennent sur un téléphone, et le build ne signale aucune phrase manquante.
- AC-VELOURS-7 : Étant donné les cas limites, Quand ils sont rejoués, Alors aucune peluche n'apparaît en thème rock, y compris quand l'élève quitte l'Atelier sur la pastille Peluches en kawaii puis passe en rock (la galerie montre toutes les figures, sans peluche) ; le Cahier d'exos ne contient aucune peluche ; aucune peluche n'est atteignable avant la scène 3, pièges compris ; aucun reflet n'existe d'un seul côté, ni dans les yeux ni sur le corps ; les deux pièges donnent 0 axe ; sur une peluche symétrique, un tracé diagonal ou horizontal échoue visiblement (yeux, nez et bouche ne coïncident pas, même si la silhouette coïncide, comme le dôme du mochi plié à l'horizontale).

## Boundaries

Aucune API entre apps ou modules créée, modifiée ou supprimée : tout reste dans l'app unique `symetries` (`src/`, `tools/`). Le rendu est généré par le code, sans image ni fichier externe. Le package `src` gagne `plush.js` (kit et 8 peluches, module pur sans DOM ni `three`) et `velvet.js` (texture de velours).

## Decisions

- 2026-12-11 — Soumise sur validation utilisateur accordée par la demande boss atw. Why: implémentation commitée (dc3cd5b), checkbot vert.

## Documentation updates

- changed le nombre de figures (64), la famille `peluche` réservée au kawaii, `src/plush.js`, `src/velvet.js` et `tests/peluches.cjs` dans `CLAUDE.md`
- changed le rendu des peluches (H-002 porté dans le code) dans `handoff/symetries/JOURNAL.md`

## Dependencies

- Dep 1: `figures-details` SUBMITTED — lifted
- Dep 2: `progression-familles` gère le déblocage par scène et par étoiles, hors de cette story.
