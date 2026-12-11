---
lastUpdate: '2026-12-11'
feature: figures-details
infix: FIGDETAILS
status: SUBMITTED
statusDate: '2026-12-11'
commit: '88a3199'
resolved: '2026-12-10'
---

# Story : Les éléments dessinés comptent pour la symétrie

## Story

En tant qu'élève de 5e, je veux que les yeux, larmes, graines, étoiles, masques, taches et oreilles de couleur d'une figure comptent pour ses axes et son centre afin que le verdict de pliage et la correction soient justes même quand le contour seul est symétrique.

## Contexte & objectif

Le contour seul décidait du nombre d'axes, du centre et du pliage ; les familles fruits, monstres et peluches posent des éléments de couleur à l'intérieur des figures. Cette fondation commune est livrée seule : aucune figure n'est ajoutée au jeu, les 44 figures gardent leurs résultats, et les cas se vérifient sur des figures d'essai hors jeu (`TRIAL_FIGURES`).

## Delivered

### Requirements

- R-FIGDETAILS-01: A figure may carry `palette` and `elements`; a figure without them is read, computed and drawn as today.
- R-FIGDETAILS-02: An element is a polyline with a palette colour, closed (filled) by default or open (stroke of width `w`, default `ELEMENT_STROKE`); a mouth or whiskers are elements like the others.
- R-FIGDETAILS-03: Two element colours are the same only when their palette values are equal, compared lower-case.
- R-FIGDETAILS-04: The colour of an element is the same in both themes.
- R-FIGDETAILS-21: `symmetryOf` in `tools/symmetry.mjs` holds the whole computation; `tools/compute.mjs` keeps only reading, printing and writing.
- R-FIGDETAILS-22: An axis or a centre exists only when the outline and each element layer (colour value, closed, width) coincide with their image, error under 1e-6, no tolerance.
- R-FIGDETAILS-23: The centroid and the frame stay those of the outline.
- R-FIGDETAILS-24: An element outside the fill, crossing an outline or inside a hole, an unknown colour name, a palette value that is not `#rrggbb` or too few points is refused with a `FigureError` naming the figure, the element and the reason.
- R-FIGDETAILS-25: `npm run figures` prints each refusal and exits 1 without writing `src/figdata.json`; it prints the trial rows after the 44 and never writes them.
- R-FIGDETAILS-26: For the 44 figures, `src/figdata.json` is byte-identical after `npm run figures`.
- R-FIGDETAILS-41: `setFigure` draws the elements above the fill and the outline, in list order, in their palette colours; a figure without elements gets no extra mesh.
- R-FIGDETAILS-42: In a fold, the elements are cut with their half; at the end of the fold both the fixed elements and the image of the moving ones are visible.
- R-FIGDETAILS-43: The tracing paper carries the elements in their colours for a figure that has some, wherever `makeCalque` is used (Atelier step 2, half-turns of Idol Stage and Cahier), per D2 in [decisions-and-questions.md](../decisions-and-questions.md); its verdict colour recolours fill and outline only.
- R-FIGDETAILS-44: The three modes keep deciding with `matchAxis` on `f.axes`, and with `f.hasCenter` and `f.c`; no mode and no stage code computes a symmetry from geometry. AC-FIGDETAILS-5 holds by this construction, checked by `tests/symmetry.cjs` and `tests/details.cjs`: no test plays a trial figure in a mode and no hook loads one there; the family stories replay their traps in the real modes with real figures.
- R-FIGDETAILS-45: `app.thumb` in `src/main.js` draws the elements over the outline in their palette colours (closed filled, open stroked); a thumbnail without elements is the same SVG string as today.
- R-FIGDETAILS-61: `TRIAL_FIGURES` sits beside `FIGURES` in `src/figures.js`, each trial with its expected `axes` and `hasCenter`; no runtime file imports it.
- R-FIGDETAILS-62: The trials cover each situation of AC-FIGDETAILS-1 to AC-FIGDETAILS-4 and AC-FIGDETAILS-8 that a valid figure can carry; the refused figures of AC-FIGDETAILS-8 are fixtures of the test, not trials.
- R-FIGDETAILS-63: `npm run sheet` draws the 44 figures then the trials, elements in their colours (closed filled, open stroked), axes dashed red, centre blue.
- R-FIGDETAILS-64: `tests/symmetry.cjs`, Node only, no build: each trial's computed axes and centre equal its expectation, each refused fixture throws its reason, and `FIGURES.map(symmetryOf)` serialises exactly as the committed `src/figdata.json`. It exits 1 on the first failure.
- R-FIGDETAILS-65: `tests/details.cjs`, Playwright on `dist/index.html`: a trial figure on `window.__app.stage`, folded on an outline axis that is not a figure axis and on a figure axis, and turned on the tracing paper, captured in kawaii and rock under `tests/out/`.
- R-FIGDETAILS-66: `npm test` runs both new tests; the existing parcours run unchanged.

### Acceptance Criteria

- AC-FIGDETAILS-1 : Given une figure dont le contour a un axe mais dont un élément intérieur n'a pas son image miroir de l'autre côté (œil d'un autre type, une seule larme, étoile d'un seul côté), When le nombre d'axes est calculé, Then cet axe n'est pas compté ; un élément posé sur l'axe et symétrique en lui-même, ou deux éléments en miroir, ne retirent aucun axe
- AC-FIGDETAILS-2 : Given une figure dont le contour a un centre de symétrie, When un élément intérieur n'a pas son image par demi-tour, Then la figure n'a pas de centre ; inversement un élément qui coïncide avec son image par demi-tour garde le centre ; au papier calque de l'Atelier (étape 2), le calque copie les éléments avec leurs couleurs, seulement pour les figures qui en ont, pour que l'élève voie pourquoi le demi-tour échoue
- AC-FIGDETAILS-3 : Given deux éléments de même forme placés en miroir mais de couleurs différentes (oreille ou tache orange d'un côté, grise de l'autre), When les axes sont calculés, Then l'axe n'est pas compté ; de même couleur, il l'est
- AC-FIGDETAILS-4 : Given une figure dont le contour coïncide au pliage mais dont un élément intérieur ne coïncide pas (mochi plié à l'horizontale : contour qui coïncide, yeux qui non), When l'élève plie sur cette ligne, Then le décalage des éléments est visible dans le pliage et le verdict est « faux » ; quand tout coïncide, le verdict est « bon » et la figure se replie sur la moitié fixe sans élément en trop
- AC-FIGDETAILS-5 : Given une figure avec éléments intérieurs, When l'élève trace une ligne en Idol Stage, dans l'Atelier ou le Cahier, Then la ligne n'est validée comme axe que si elle est un axe au sens de AC-FIGDETAILS-1, AC-FIGDETAILS-3 et AC-FIGDETAILS-8, et le centre attendu est celui de AC-FIGDETAILS-2
- AC-FIGDETAILS-7 : Given les 44 figures actuelles, les figures d'essai et les deux thèmes, When la fondation est livrée et que la planche de contrôle (`npm run sheet`) est générée, Then chaque figure y montre ses éléments avec leurs couleurs, ses axes en pointillés rouges et son centre en bleu, les figures d'essai comprises ; les 44 figures gardent exactement leurs axes, leur centre, leur pliage et leur aspect, aucune figure d'essai n'apparaît dans une galerie, une setlist Idol Stage ou le Cahier, aucune nouvelle famille n'apparaît, et le build et les parcours existants passent
- AC-FIGDETAILS-8 : Given les cas limites métier, When ils sont rejoués, Then un élément posé sur l'axe mais non symétrique en lui-même (graine en haricot centrée) retire l'axe ; deux éléments en miroir dont l'un est un peu plus grand retirent l'axe (aucune tolérance) ; un élément qui déborde du contour ou sort de la figure est refusé par le calcul avec un message imprimé

## Boundaries

Aucune API entre apps ou modules n'est créée ni modifiée : tout reste à l'intérieur de l'app `symetries` (`src/`, `tools/`, `tests/`). Livré : `src/figures.js` (`TRIAL_FIGURES`, `ELEMENT_STROKE`), `tools/symmetry.mjs` (`symmetryOf`), `src/stage.js` (éléments, pliage, calque), `npm run figures` et `npm run sheet`.

## Decisions

- 2026-12-10 — Les figures d'essai vivent dans `TRIAL_FIGURES`, lue par `tools/compute.mjs`, `tools/sheet.mjs` et les tests, jamais par `geom.js`. Why: aucune figure d'essai ne doit atteindre une galerie, une setlist ou le Cahier.
- 2026-12-10 — Deux couleurs sont les mêmes seulement si leurs valeurs de palette sont égales, sans tolérance. Why: une tache d'une autre couleur casse la symétrie.

## Documentation updates

- changed la description de `figures.js`, `figdata.json`, `tools/compute.mjs` et du pliage dans `CLAUDE.md` (Architecture, Mécanismes)
- changed la règle « nouvelle figure exactement symétrique » dans `CLAUDE.md`
