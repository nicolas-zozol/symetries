---
feature: famille-peluches
infix: VELOURS
status: IMPLEMENTED
statusDate: '2026-12-11'
commit: 'dc3cd5b'
sources: 'famille-peluches.story.md, famille-peluches.brainstorm.md, ../peluche.epic.md, ../figures-details/figures-details.story.md'
---

# Design: Peluches family in embroidered velvet

Status note: validated by boss atw

## Goal

Add the 8 peluches of H-002 §C as a family `peluche`, built from a kit of 17 pieces (6 eyes, 5 noses, 6 mouths), with a generated velvet rendering that stays mirror-symmetric. Pieces, ears, spots and cheeks are elements in the sense of `figures-details`, so they count for axes, centre and fold; the velvet decoration never does. Why: [story](famille-peluches.story.md).

## Boundaries

No API between apps or modules (story). Inside app `symetries`, package `src` changes its files `figures.js`, `modes.js`, `stage.js`, `main.js` and gains `plush.js` and `velvet.js`; package `tools` changes `sheet.mjs`. The package split is the one of [figures-details.design.md](../figures-details/figures-details.design.md), whose figure this design leaves unchanged.

Types owned by `figures-details` are cited by name and never redeclared: `Figure` (with `palette` and `elements`), `Element` (`pts`, `color` a palette name, `closed`, `w`), `TrialFigure` (with `expect`), `GameFigure`, `Part`, `Point`, and the list `TRIAL_FIGURES`.

- library API of package `src`, file `plush.js` — new

The kit and the 8 peluches. Pure ES module: no DOM, no `three`, because `src/figures.js` imports it and `tools/compute.mjs`, `tools/sheet.mjs`, `tools/build.mjs` and `tests/symmetry.cjs` load `src/figures.js` in Node.

Types:

```ts
type Figure, TrialFigure, Element, Point; // figures-details, unchanged

type EyeKind = 'brode' | 'perle' | 'etoile' | 'rieur' | 'chevron' | 'panda';
type NoseKind = 'truffe' | 'chat' | 'ours' | 'point' | 'bec';
type MouthKind = 'fil' | 'ouverte' | 'w' | 'ours' | 'omega' | 'o';
type BodyKind = 'boba' | 'ours' | 'chat' | 'panda' | 'mochi' | 'dumpling';

type Piece = {
  elements: Element[];              // piece frame: centred on (0, 0), symmetric about x = 0
  palette: Record<string, string>;  // colour names the elements use, merged into the figure palette
};

type PlushSpec = {
  id: string;                          // 'p-boba' … 'p-mochi-clin' (H-002 §C)
  body: BodyKind;
  eyes: EyeKind | [EyeKind, EyeKind];  // [left, right] only for p-mochi-clin
  nose?: NoseKind;                     // absent: no nose (boba, mochi, dumpling)
  mouth: MouthKind;
  // … name, note, lvl, palette (overrides: the two ear colours of p-chat-tricolore)
};

type Velvet = {
  base: string;             // colour name of the body in the figure palette
  highlights: Point[];      // satin highlight centres, x > 0 only
  seams: Point[][];         // dotted open lines, x >= 0 only
  sparkles: Point[];        // 4-branch stars outside the outline, x > 0 only
  cheeks: 'brode' | 'floue';
};
```

Interfaces:

```ts
interface PlushKit {
  /** one piece in its own frame; throws on an unknown kind */
  eye(kind: EyeKind): Piece;
  nose(kind: NoseKind): Piece;
  mouth(kind: MouthKind): Piece;
}

interface PlushFactory {
  /** a Figure with fam 'peluche' and a velvet field; throws "plush <id>: …" on an unknown kind or a decoration point with x < 0 */
  plush(spec: PlushSpec): Figure & { velvet: Velvet };
  /** 17 trial figures, one per piece, ids 'essai-kit-<oeil|nez|bouche>-<kind>', expect { axes: [90], hasCenter: false } */
  plushTrials(): TrialFigure[];
}
```

Exports: `PLUSH_FIGURES` (the 8 figures, `PLUSH_SPECS.map(plush)`), `plushTrials`, `KIT` (a `PlushKit`).

Rules of the contract:

- A piece is built from its right half (x >= 0) and its mirror (x -> -x), so it is exactly symmetric about its own vertical axis; the highlights inside an eye sit on x = 0 of the piece.
- A body (parts, ears, cheeks, spots, pearls, collar, bell) is built from its right half and its mirror the same way; its axis falls on 90°.
- Every element lies strictly inside the fill: a coloured ear is an element inside the ear outline, never on it (`FigureError` `outside` of figures-details otherwise).
- `plush` places nose and mouth at x = 0. The right eye goes at (+dx, dy), the left eye is the exact mirror image of the right one (x -> -x), so the panda mask, tilted by -25° on one side, is +25° on the other. With `eyes: [left, right]`, each side gets its own piece at the same mirrored position.
- A trap spreads its base spec and changes only the difference of H-002 §C: `p-chat-tricolore` = `p-chat` with the left ear and spot in a colour `orange`, the right ones in a colour `gris` of another value; `p-mochi-clin` = `p-mochi` with `eyes: ['perle', 'etoile']`.
- Palette merge: body, pieces, then spec overrides; two pieces naming the same colour with different values throw `plush <id>: colour <name>`.
- Changing the `eyes`, `nose` or `mouth` value of a spec changes that piece and nothing else in the figure.

Client code, in `src/figures.js`:

```ts
import { PLUSH_FIGURES, plushTrials } from './plush.js';

export const FIGURES = [/* the 44 figures */, ...PLUSH_FIGURES];
export const TRIAL_FIGURES = [/* figures-details trials */, ...plushTrials()];
```

- library API of package `src`, file `figures.js` — modified

```ts
FAMILIES: Record<string, string>;                   // gains peluche: 'Peluches'
FAMILY_SKIN: Record<string, 'kawaii' | 'rock'>;     // gains peluche: 'kawaii'
```

`FAMILY_SKIN`, `CAHIER_FAMILIES` (in `modes.js`) and the theme rule of `pool(app)` are the contract of [famille-fruits.design.md](../famille-fruits/famille-fruits.design.md): the first family story delivered creates them, this one adds the key `peluche`. `peluche` is not in `CAHIER_FAMILIES`. The Atelier chips are `tout` then the keys of `FAMILIES` visible in the theme, in their order: `Peluches` comes last in kawaii.

- library API of package `src`, file `modes.js` — modified, `pool` export and Idol Stage draw

```ts
/** figures of the current theme (theme rule of famille-fruits); exported for the home counter of main.js */
export function pool(app: App): GameFigure[];
/** Idol Stage figures of scene t (0, 1, 2): pool(app) without peluches before scene 3 */
function idolPool(app: App, t: number): GameFigure[];
```

`progression-familles` exports `pool` too: the first of the two stories delivered creates the export.

Internal to `idolMode`: `pickFigs(t)` reads `idolPool(app, t)` instead of `pool(app)`; the draw rule itself is unchanged. `progression-familles` replaces `pickFigs` with `idolScene` and drops `idolPool`.

Client code, in `idolMode`:

```ts
const idolPool = (app, t) => pool(app).filter((f) => f.fam !== 'peluche' || t === 2);
const P = idolPool(app, t); // in pickFigs, was pool(app)
```

- library API of package `src`, file `velvet.js` — new

The velvet painter. Uses canvas 2D and `three`; imported by `src/stage.js` only.

```ts
interface VelvetPainter {
  /** canvas texture framed on f.bb, mirror-symmetric pixel for pixel about the vertical axis */
  velvetTexture(f: Figure & { velvet: Velvet }): THREE.CanvasTexture;
  /** sparkles in mirrored pairs, white or #ffd23f, around the outline */
  sparkles(f: Figure & { velvet: Velvet }): THREE.Group;
}
```

The texture holds: radial gradient centred at the top (light at the centre, deeper at the edge), fine grain, soft inner shadow along the outline, the two satin highlights (white, blurred, opacity 0.4 to 0.6), the dotted seams, the stitch ring of a `brode` cheek or the halo of a `floue` cheek. The painter draws each decoration point and its mirror; a one-sided highlight cannot be declared.

- library API of package `src`, file `stage.js` — modified

```ts
interface Stage {
  /** a figure with velvet: unlit textured body, sparkles in figGroup, elements above (figures-details); texture disposed at the next setFigure */
  setFigure(f: GameFigure, opts?: { pop?: boolean }): void;
  /** never repaints a velvet body with pal.fill */
  setPalette(p: Palette): void;
}
```

`makeFold`, `foldAnim`, `verdictFold` and `makeCalque` keep their signatures: the fold rig clones `fillMat`, which keeps its map, so both halves show the velvet and the verso keeps `pal.verso`. Sparkles live in `figGroup` and are hidden with it during a fold.

- library API of package `src`, file `main.js` — modified, `app.thumb` and home counter; CLI API of package `tools`, `npm run sheet` — modified

`app.thumb(f)` keeps its signature. It fills a figure that has a `velvet` with the colour of `velvet.base` instead of the theme class, then draws its elements in their palette colours (figures-details leaves the thumbnail outline-only). `npm run sheet` fills a velvet figure the same way; its elements already come from figures-details. No grain, highlight or sparkle in either.

The home counter « {n} figures à plier » (`#atelierMeta`) counts `pool(app).length` instead of `ALL.length`: the number of figures the `Toutes` gallery shows in the current theme, peluches counted in kawaii only. The `tr` key is unchanged.

```ts
import { idolMode, atelierGallery, cahierMode, pool } from './modes.js';

tr('{n} figures à plier', { n: pool(app).length }); // was ALL.length
```

## Technical Constraints

- `src/plush.js` runs in Node (figures, sheet, build) and in the bundle: no `document`, no `three`, no `window`.
- No image, audio or `data:` bitmap stored: the texture is generated at runtime (CSP of the claude.ai artifact, single HTML file of about 670 KB).
- Exactness: `tools/compute.mjs` accepts an axis under 1e-6 on 0.5° steps. Mirroring by x -> -x is exact in IEEE 754; a full ring generated by trigonometry (`circle`, `ellipse` of `figures.js`) is not, so each body and piece is a right half plus its mirror.
- `THREE.ShapeGeometry` UVs are the figure coordinates: the texture is framed on `f.bb` through `repeat` and `offset`. Canvas width even (512 px max side), so the mirror column is exact; the grain is drawn on the right half then copied mirrored.
- The body uses an unlit material (`MeshBasicMaterial` with the map): the directional light of the stage sits at x = 0.7 and would shade a lit body asymmetrically. Shading lives in the texture.
- One texture per `setFigure`, shared by the fold rig, never regenerated per frame; created and disposed like the other temporary objects (`stage.temps` pattern of CLAUDE.md).
- Sparkles stay inside the stage margin (`R` = half the bb size + 0.32), so they are never cut by the frame.
- Three.js 0.170: `CanvasTexture` with `colorSpace = SRGBColorSpace`, like `gridTexture`.

## Requirements

Figures and kit

- R-VELOURS-01: `PLUSH_FIGURES` holds the 8 figures `p-boba`, `p-ours`, `p-chat`, `p-panda`, `p-mochi`, `p-dumpling`, `p-chat-tricolore`, `p-mochi-clin`, family `peluche`, levels 1, 1, 1, 2, 2, 2, 3, 3, with the eye, nose and mouth combinations of the H-002 §C table and their French names and correction notes.
- R-VELOURS-02: `KIT` holds the 17 pieces of H-002 §B, each exactly symmetric about its own vertical axis, eye highlights centred; chevron, point, bec and o exist though no figure uses them.
- R-VELOURS-03: one `PlushSpec` declares a peluche; nose and mouth sit on x = 0, the left eye is the exact mirror of the right one.
- R-VELOURS-04: a trap is its base spec plus the single difference of H-002 §C (ear and spot colours, or the two eye kinds).
- R-VELOURS-05: boba has 6 pearls in mirrored pairs and a centred straw; the white cat has a centred collar and bell; the dumpling's bun and the boba's lid carry a dotted seam.

Symmetry and trials

- R-VELOURS-21: `npm run figures` gives axes `[90]` and no centre for the 6 symmetric peluches, axes `[]` and no centre for the 2 traps.
- R-VELOURS-22: eyes, nose, mouth, cheeks, spots, coloured ears, pearls, collar and bell are elements; seams, satin highlights, sparkles, grain, gradient and inner shadow are `velvet` decoration, never read by `tools/compute.mjs`.
- R-VELOURS-23: `plushTrials()` gives 17 `TrialFigure`s on one trial body (the mochi dome with eyes `brode`, nose `point`, mouth `fil`), each differing from it by one piece, appended to `TRIAL_FIGURES`; each expects axes `[90]` and no centre, checked by `tests/symmetry.cjs` of figures-details.
- R-VELOURS-24: the 44 existing entries of `src/figdata.json` stay byte-identical; the 8 peluches are appended after them.
- R-VELOURS-25: `tests/peluches.cjs`, Playwright on `dist/index.html`, plays the edge cases below through the game and `window.__app.stage`, captures in kawaii under `tests/out/`; `npm test` runs it.

Rendering

- R-VELOURS-41: a peluche body is drawn with `velvetTexture`: top-centred radial gradient, fine grain, inner shadow, net outline, no fur.
- R-VELOURS-42: `Velvet` declares highlights, seams and sparkles for x >= 0 only; the painter draws each and its mirror; `plush` throws on a point with x < 0.
- R-VELOURS-43: the texture is mirror-symmetric pixel for pixel and the body material is unlit, so flipping the stage on the vertical axis changes no pixel beyond anti-aliasing.
- R-VELOURS-44: the texture is generated once per `setFigure`, shared by the fold rig, disposed at the next `setFigure`.
- R-VELOURS-45: cheeks follow the canvas example of each figure, `brode` or `floue`, always a mirrored pair.
- R-VELOURS-46: `setPalette` keeps the velvet body; theme colours apply to outline, lines and verso only.
- R-VELOURS-47: gallery thumbnail and control sheet show a peluche in its body colour with its elements.

Families and visibility

- R-VELOURS-61: `FAMILIES.peluche` is `'Peluches'`; `FAMILY_SKIN.peluche` is `'kawaii'`.
- R-VELOURS-62: `pool(app)` holds no peluche in rock; `peluche` stays out of `CAHIER_FAMILIES`, so the Cahier draws exactly today's figures in both themes.
- R-VELOURS-63: `idolPool(app, t)` holds peluches only for scene 3 (`t === 2`), traps included; the scene 3 draw keeps its current rule (4 figures of level 3, 2 of level 2 with 0 axis), so a trap may come up there.
- R-VELOURS-64: in kawaii the gallery shows a `Peluches` chip, and `Toutes` includes the peluches; in rock no chip and no peluche, a stored `peluche` filter falls back to `Toutes`.
- R-VELOURS-65: the home counter « {n} figures à plier » shows `pool(app).length`, so it equals the `Toutes` gallery count in each theme; `pool` is exported by `modes.js`.

Translation

- R-VELOURS-81: the 8 names, 8 notes and `Peluches` are in `src/i18n/en.json` and `src/i18n/es.json`; the build reads them through `FIGURES` and `FAMILIES`, nothing is added to `tr(...)` calls.
- R-VELOURS-82: each note names what gives or breaks the axis (two ear colours, two different eyes) and fits the correction panel of an iPhone SE in Spanish, checked on the `tests/out/i18n-*` captures in kawaii.

## Acceptance Criteria

- AC-VELOURS-1 : Étant donné le thème kawaii, Quand l'élève ouvre la famille Peluches, Alors elle voit les 8 figures de la liste, aux niveaux 1, 1, 1, 2, 2, 2, 3, 3, avec leurs noms et leurs notes de correction.
- AC-VELOURS-2 : Étant donné une peluche symétrique, Quand l'élève cherche ses axes et son centre, Alors elle en trouve exactement un, vertical, et pas de centre ; yeux, nez, bouche, joues et taches comptent dans ce calcul, les coutures pointillées, étincelles et reflets décoratifs non.
- AC-VELOURS-3 : Étant donné une peluche, Quand elle est affichée, Alors le corps est en velours brodé au contour net, sans poil qui dépasse, avec deux reflets satinés en miroir en haut, et retourner la figure en miroir sur son axe vertical ne change pas le rendu, à une petite tolérance près qui absorbe le crénelage et le grain (pièges exceptés). Réf : OQ-VELOURS-2.
- AC-VELOURS-4 : Étant donné le kit de 17 pièces, Quand chaque pièce est posée tour à tour sur une figure d'essai hors du jeu, Alors la figure prend la pièce sans autre modification et garde 1 axe, nez et bouche restent centrés sur l'axe, et chaque paire d'yeux en miroir sur un corps symétrique garde 1 axe ; les pièces qu'aucune des 8 figures n'emploie sont couvertes de la même façon.
- AC-VELOURS-5 : Étant donné un piège, Quand l'élève plie la figure sur l'axe vertical, Alors le pliage montre ce qui ne se recouvre pas (œil étoile sur œil perle, oreille orange sur oreille grise) et le verdict est « faux » ; en Idol Stage, « Aucun axe ! » est la bonne réponse et ne coûte aucune vie.
- AC-VELOURS-6 : Étant donné la langue anglaise ou espagnole, Quand l'élève ouvre les peluches, Alors noms, notes de correction et nom de famille sont traduits, les notes nomment ce qui donne ou casse l'axe (oreilles de deux couleurs, deux yeux différents), tiennent sur un téléphone, et le build ne signale aucune phrase manquante.
- AC-VELOURS-7 : Étant donné les cas limites, Quand ils sont rejoués, Alors aucune peluche n'apparaît en thème rock, y compris quand l'élève quitte l'Atelier sur la pastille Peluches en kawaii puis passe en rock (la galerie montre toutes les figures, sans peluche) ; le Cahier d'exos ne contient aucune peluche ; aucune peluche n'est atteignable avant la scène 3, pièges compris ; aucun reflet n'existe d'un seul côté, ni dans les yeux ni sur le corps ; les deux pièges donnent 0 axe ; sur une peluche symétrique, un tracé diagonal ou horizontal échoue visiblement (yeux, nez et bouche ne coïncident pas, même si la silhouette coïncide, comme le dôme du mochi plié à l'horizontale).

The « petite tolérance » of AC-VELOURS-3: the stage canvas, captured after the pop animation, is compared with its horizontal mirror; the check fails above 0.5 % of pixels differing by more than 32 on any channel. Both numbers are settings of `tests/peluches.cjs`.

Edge cases to test:

- Atelier left on the Peluches chip in kawaii, theme switched to rock: the gallery opens on `Toutes`, no peluche.
- Cahier d'exos in kawaii and rock: no peluche among the 10 exercises.
- Idol Stage scenes 1 and 2 in kawaii: no peluche drawn; scene 3 may draw a trap.
- `p-mochi-clin` folded on the vertical axis: star eye over pearl eye, verdict « faux »; `p-chat-tricolore`: orange ear over grey ear, verdict « faux ».
- Trap in Idol Stage: « Aucun axe ! » is right, no life lost.
- `p-mochi` folded on the horizontal line through its centre: eyes, nose and mouth do not coincide, verdict « faux »; same for a diagonal on another symmetric peluche.
- Stage capture of each symmetric peluche compared with its horizontal mirror: within the threshold; traps skipped.
- A decoration point with x < 0 in a `Velvet`: `npm run figures` fails with the figure id.
- Each of the 17 trial figures: axes `[90]`, no centre.

## Dependencies

- Depends on: `figures-details` (`Figure` palette, `Element`, `TRIAL_FIGURES`, elements in compute, fold, calque, sheet and thumbnail drawing). `famille-fruits` shares `FAMILY_SKIN`, `CAHIER_FAMILIES` and the theme rule of `pool(app)`: the first family story delivered creates them, the others add their key.
- Blocks: `progression-familles` (family key `peluche`; its `idolScene` replaces `idolPool` and R-VELOURS-63, and it adds the Atelier lock).
