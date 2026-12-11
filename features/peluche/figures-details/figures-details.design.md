---
feature: figures-details
infix: FIGDETAILS
status: IMPLEMENTED
statusDate: '2026-12-11'
commit: '88a3199'
sources: 'figures-details.story.md figures-details.brainstorm.md ../peluche.epic.md'
---

# Design: drawn elements count for symmetry

Status note: validated by boss atw

## Goal

A figure can carry coloured elements (eyes, tears, seeds, spots, mouths) drawn inside its outline. The symmetry computation, the fold, the tracing paper and the control sheet take them into account, colour included; the 44 current figures, which have none, keep the same data and the same rendering. Why: [the story](figures-details.story.md).

The gallery thumbnail draws the elements too, so the three family stories find them there. Out of scope: the look of the elements (velvet, shine, black outline) and a body colour other than the theme fill, which belong to the family stories.

## Boundaries

No API between apps or modules (story). Inside the app `symetries`, the packages `src`, `tools` and `tests`:

```likec4
specification {
  element app
  element package
  tag new
  tag modified
}
model {
  src = package 'src' {
    #modified
  }
  tools = package 'tools' {
    #modified
  }
  tests = package 'tests' {
    #modified
  }
  tools -> src 'library'
  tests -> tools 'library'
  tests -> src 'library'
}
```

`src/figdata.json` keeps its format (`{id, c, axes, hasCenter, bb}`), read by `src/geom.js` unchanged: `ALL` spreads the figure, so `palette` and `elements` reach the modes and the stage without a change in `geom.js`.

- library API of package `src`, file `figures.js` — modified

Types:

```ts
type Point = [number, number];
type Part; // already known: { outer: Point[], holes: Point[][] }

type Figure = {
  id: string;
  parts: Part[];
  palette?: Record<string, string>; // colour name -> '#rrggbb'
  elements?: Element[];             // drawn in list order, later above earlier
  // … name, fam, lvl, note unchanged
};

type Element = {
  pts: Point[];
  color: string;     // a name of the figure's palette
  closed?: boolean;  // default true: filled shape; false: stroke along pts (mouth, whisker)
  w?: number;        // stroke width of an open element, default ELEMENT_STROKE
};

type TrialFigure = {
  id: string;        // prefixed 'essai-'
  name: string;      // sheet label, never translated
  parts: Part[];
  expect: { axes: number[]; hasCenter: boolean };
  // … palette, elements as in Figure
};
```

Exports:

```ts
const FIGURES: Figure[];             // unchanged, the 44 figures of the game
const TRIAL_FIGURES: TrialFigure[];  // new, beside FIGURES
const ELEMENT_STROKE: number;        // new, default width of an open element
```

Rules:

- Two colours are the same when their palette values are equal, compared lower-case; the names do not count.
- `TRIAL_FIGURES` is imported by `tools/compute.mjs`, `tools/sheet.mjs` and `tests/` only. `geom.js`, `main.js`, `modes.js`, `bonus.js` and `tools/build.mjs` never import it.

- library API of package `tools`, file `symmetry.mjs` — new

The computation leaves `compute.mjs` for a file without side effect, shared by `compute.mjs`, `sheet.mjs` and the tests.

Types:

```ts
type FigData; // already known: one entry of src/figdata.json
type FigureError = Error & {
  figureId: string;
  element: number;   // index in elements, -1 for a palette error
  reason: 'outside' | 'unknown-colour' | 'bad-colour' | 'too-few-points';
};
```

Interfaces:

```ts
interface Symmetry {
  /** Axes, centre and frame of the outline and the elements together. Throws FigureError. */
  symmetryOf(f: Figure | TrialFigure): FigData;
}
```

Contract of `symmetryOf`:

- `c` is the centroid of the outline, `bb` the frame of the outline: elements move neither.
- An angle (0 to 179.5, step 0.5) is an axis, the half-turn about `c` a centre, only when every layer maps onto itself with an error under 1e-6. Layers: the outline (rings of `outer` and `holes`, as today), then one layer per (colour value, `closed`, `w`) over the elements. Each sample of a layer must land on a segment of the same layer: a mirror pair, an element on the axis that is symmetric in itself, a pair of another colour and a slightly larger twin all follow from this rule, with no tolerance.
- Errors: `outside` when a point of an element is outside the fill of the figure (outside every `outer`, or inside a hole) or a segment of an element crosses an outline; `unknown-colour` when `color` is not in `palette`; `bad-colour` when a palette value is not `#rrggbb`; `too-few-points` under 3 points for a closed element, 2 for an open one.
- For a figure without elements, the result is the one `compute.mjs` gives today, number for number.

Client code, in `tools/compute.mjs`:

```js
import { FIGURES, TRIAL_FIGURES } from '../src/figures.js';
import { symmetryOf } from './symmetry.mjs';

const data = FIGURES.map(symmetryOf);          // FigureError stops the run
const trials = TRIAL_FIGURES.map(symmetryOf);  // printed, never written
```

- CLI API of package `tools`: `npm run figures` — modified

```
npm run figures
  exit 0  stdout: one row per figure of FIGURES (format unchanged), a line '— essais', one row per trial;
          src/figdata.json written with FIGURES only
  exit 1  stdout: '<id> élément <i> : <reason>' per refused figure or trial; src/figdata.json not written
```

- CLI API of package `tools`: `npm run sheet` — modified

```
npm run sheet
  exit 0  tools/out/sheet.html: FIGURES (from src/figdata.json), then TRIAL_FIGURES (from symmetryOf),
          each with its elements in their palette colours, axes dashed red, centre blue
  exit 1  a trial refused by symmetryOf, its message printed
```

- library API of package `src`, file `stage.js` — modified

Client code: `src/modes.js`, unchanged; `tests/details.cjs` through `window.__app.stage`.

Types:

```ts
type GameFigure = Figure & FigData;  // what ALL holds, and what a test builds for a trial
type Line, Fold, Calque;             // already known
```

Interfaces:

```ts
function strokeGeometry(lines: Point[][], w: number, closed = true): BufferGeometry; // closed=false: open polylines

interface Stage {
  /** Draws f.elements above the fill and the outline, in their palette colours. Nothing more without elements. */
  setFigure(f: GameFigure, opts?: { pop?: boolean }): void;
  /** Elements are cut with their half. At t=1 the elements of the fixed half and the image of the
   *  moving half's elements are both visible: coincident ones overlap exactly, the others show the gap. */
  makeFold(line: Line): Fold;
  /** The tracing paper carries the elements in their colours when f has some. color() recolours fill
   *  and outline only; fade() fades the elements too. */
  makeCalque(center: Point): Calque;
}
```

Client code, in `tests/details.cjs`:

```js
const { TRIAL_FIGURES } = await import('../src/figures.js');
const { symmetryOf } = await import('../tools/symmetry.mjs');
const t = TRIAL_FIGURES.find((f) => f.id === 'essai-mochi-yeux');
const f = { ...t, ...symmetryOf(t) };
await page.evaluate((f) => {
  const st = window.__app.stage; st.setFigure(f, { pop: false });
  st.makeFold({ p: f.c, u: [1, 0] }).set(1);
}, f);
```

## Technical Constraints

- Three.js 0.170: the renderer has no tone mapping and colour management is on, so an unlit `MeshBasicMaterial` set from `'#rrggbb'` shows the palette value as written. Elements use it; the fill keeps its lit material.
- Fold: the moving half shows its verso (`BackSide`, opacity 0.92) after the fold, which hides what lies under it. The moving half's elements need a copy facing the back, like `bSt2`; the fixed half's elements need a draw order that keeps them visible through the verso. Every element mesh of the rig registers its plane through `_clip`, since the planes are recomputed in world space each frame.
- Element geometries are built in `setFigure` and disposed with the figure; rig and calque materials are disposed in `dispose()`, per the `stage.temps` scheme.
- Exactness: an element is as exactly symmetric as an outline (symmetric sampling of curves, axes on multiples of 0.5 degree). Element samples use the outline's step (0.02); a small element is sampled at its vertices.
- Node 22: `tests/*.cjs` reach ES modules with `await import()`. `src/geom.js` does not load in Node (JSON import without attribute, virtual module `i18n:dict`), so `matchAxis` is not called from a Node test.
- esbuild may keep the `TRIAL_FIGURES` literal in the bundle (calls to shape helpers are not known pure); no runtime code references it. Cost: under 2 KB.
- No new text in the app: the tools' messages are French console output, outside the dictionaries.

## Requirements

Data

- R-FIGDETAILS-01: A figure may carry `palette` and `elements`; a figure without them is read, computed and drawn as today.
- R-FIGDETAILS-02: An element is a polyline with a palette colour, closed (filled) by default or open (stroke of width `w`, default `ELEMENT_STROKE`); a mouth or whiskers are elements like the others.
- R-FIGDETAILS-03: Two element colours are the same only when their palette values are equal, compared lower-case.
- R-FIGDETAILS-04: The colour of an element is the same in both themes.

Computation

- R-FIGDETAILS-21: `symmetryOf` in `tools/symmetry.mjs` holds the whole computation; `tools/compute.mjs` keeps only reading, printing and writing.
- R-FIGDETAILS-22: An axis or a centre exists only when the outline and each element layer (colour value, closed, width) coincide with their image, error under 1e-6, no tolerance.
- R-FIGDETAILS-23: The centroid and the frame stay those of the outline.
- R-FIGDETAILS-24: An element outside the fill, crossing an outline or inside a hole, an unknown colour name, a palette value that is not `#rrggbb` or too few points is refused with a `FigureError` naming the figure, the element and the reason.
- R-FIGDETAILS-25: `npm run figures` prints each refusal and exits 1 without writing `src/figdata.json`; it prints the trial rows after the 44 and never writes them.
- R-FIGDETAILS-26: For the 44 figures, `src/figdata.json` is byte-identical after `npm run figures`.

Stage

- R-FIGDETAILS-41: `setFigure` draws the elements above the fill and the outline, in list order, in their palette colours; a figure without elements gets no extra mesh.
- R-FIGDETAILS-42: In a fold, the elements are cut with their half; at the end of the fold both the fixed elements and the image of the moving ones are visible.
- R-FIGDETAILS-43: The tracing paper carries the elements in their colours for a figure that has some, wherever `makeCalque` is used (Atelier step 2, half-turns of Idol Stage and Cahier), per D2 in [decisions-and-questions.md](../decisions-and-questions.md); its verdict colour recolours fill and outline only.
- R-FIGDETAILS-44: The three modes keep deciding with `matchAxis` on `f.axes`, and with `f.hasCenter` and `f.c`; no mode and no stage code computes a symmetry from geometry. AC-FIGDETAILS-5 holds by this construction, checked by `tests/symmetry.cjs` and `tests/details.cjs`: no test plays a trial figure in a mode and no hook loads one there; the family stories replay their traps in the real modes with real figures.
- R-FIGDETAILS-45: `app.thumb` in `src/main.js` draws the elements over the outline in their palette colours (closed filled, open stroked); a thumbnail without elements is the same SVG string as today.

Trial figures, sheet and tests

- R-FIGDETAILS-61: `TRIAL_FIGURES` sits beside `FIGURES` in `src/figures.js`, each trial with its expected `axes` and `hasCenter`; no runtime file imports it.
- R-FIGDETAILS-62: The trials cover each situation of AC-FIGDETAILS-1 to AC-FIGDETAILS-4 and AC-FIGDETAILS-8 that a valid figure can carry; the refused figures of AC-FIGDETAILS-8 are fixtures of the test, not trials.
- R-FIGDETAILS-63: `npm run sheet` draws the 44 figures then the trials, elements in their colours (closed filled, open stroked), axes dashed red, centre blue.
- R-FIGDETAILS-64: `tests/symmetry.cjs`, Node only, no build: each trial's computed axes and centre equal its expectation, each refused fixture throws its reason, and `FIGURES.map(symmetryOf)` serialises exactly as the committed `src/figdata.json`. It exits 1 on the first failure.
- R-FIGDETAILS-65: `tests/details.cjs`, Playwright on `dist/index.html`: a trial figure on `window.__app.stage`, folded on an outline axis that is not a figure axis and on a figure axis, and turned on the tracing paper, captured in kawaii and rock under `tests/out/`.
- R-FIGDETAILS-66: `npm test` runs both new tests; the existing parcours run unchanged.

## Acceptance Criteria

- AC-FIGDETAILS-1 : Given une figure dont le contour a un axe mais dont un élément intérieur n'a pas son image miroir de l'autre côté (œil d'un autre type, une seule larme, étoile d'un seul côté), When le nombre d'axes est calculé, Then cet axe n'est pas compté ; un élément posé sur l'axe et symétrique en lui-même, ou deux éléments en miroir, ne retirent aucun axe
- AC-FIGDETAILS-2 : Given une figure dont le contour a un centre de symétrie, When un élément intérieur n'a pas son image par demi-tour, Then la figure n'a pas de centre ; inversement un élément qui coïncide avec son image par demi-tour garde le centre ; au papier calque de l'Atelier (étape 2), le calque copie les éléments avec leurs couleurs, seulement pour les figures qui en ont, pour que l'élève voie pourquoi le demi-tour échoue
- AC-FIGDETAILS-3 : Given deux éléments de même forme placés en miroir mais de couleurs différentes (oreille ou tache orange d'un côté, grise de l'autre), When les axes sont calculés, Then l'axe n'est pas compté ; de même couleur, il l'est
- AC-FIGDETAILS-4 : Given une figure dont le contour coïncide au pliage mais dont un élément intérieur ne coïncide pas (mochi plié à l'horizontale : contour qui coïncide, yeux qui non), When l'élève plie sur cette ligne, Then le décalage des éléments est visible dans le pliage et le verdict est « faux » ; quand tout coïncide, le verdict est « bon » et la figure se replie sur la moitié fixe sans élément en trop
- AC-FIGDETAILS-5 : Given une figure avec éléments intérieurs, When l'élève trace une ligne en Idol Stage, dans l'Atelier ou le Cahier, Then la ligne n'est validée comme axe que si elle est un axe au sens de AC-FIGDETAILS-1, AC-FIGDETAILS-3 et AC-FIGDETAILS-8, et le centre attendu est celui de AC-FIGDETAILS-2
- AC-FIGDETAILS-7 : Given les 44 figures actuelles, les figures d'essai et les deux thèmes, When la fondation est livrée et que la planche de contrôle (`npm run sheet`) est générée, Then chaque figure y montre ses éléments avec leurs couleurs, ses axes en pointillés rouges et son centre en bleu, les figures d'essai comprises ; les 44 figures gardent exactement leurs axes, leur centre, leur pliage et leur aspect, aucune figure d'essai n'apparaît dans une galerie, une setlist Idol Stage ou le Cahier, aucune nouvelle famille n'apparaît, et le build et les parcours existants passent
- AC-FIGDETAILS-8 : Given les cas limites métier, When ils sont rejoués, Then un élément posé sur l'axe mais non symétrique en lui-même (graine en haricot centrée) retire l'axe ; deux éléments en miroir dont l'un est un peu plus grand retirent l'axe (aucune tolérance) ; un élément qui déborde du contour ou sort de la figure est refusé par le calcul avec un message imprimé

Edge cases to test:

- A bean-shaped seed centred on the outline's axis removes that axis.
- Two mirrored eyes, one slightly larger, remove the axis.
- An element overflowing the outline, lying outside it or inside a hole is refused with a printed message.
- Mirrored ears of the same shape, orange and grey, remove the axis; both orange, the axis stays.
- An element that breaks the half-turn is visible on the tracing paper turned by 180 degrees about the outline's centre.
- No trial figure is reachable from a gallery, an Idol Stage setlist or the Cahier.

## Dependencies

- Blocks: [famille-fruits](../famille-fruits/famille-fruits.story.md), [famille-monstres](../famille-monstres/famille-monstres.story.md), [famille-peluches](../famille-peluches/famille-peluches.story.md): they write figures in the element format above, and famille-peluches puts its kit pieces on `TRIAL_FIGURES`.
