---
feature: famille-monstres
infix: MONSTRES
status: IMPLEMENTED
statusDate: '2026-12-11'
commit: '1f63712'
sources: '[story](famille-monstres.story.md), [brainstorm](famille-monstres.brainstorm.md), [epic](../peluche.epic.md), [figures-details story](../figures-details/figures-details.story.md)'
---

# Design: Rock family Monstres

Status note: validated by boss atw

## Goal

Add six monster figures in a new family `monstres`, shown in the rock theme only, built on the drawn elements of [figures-details](../figures-details/figures-details.story.md): silhouette in `parts`, eyes, stitches, scar, fangs and smile as elements with exact named colours. Each monster carries its blood colour as data for coupe-sabre, its body colour in the `fill` field of [famille-fruits](../famille-fruits/famille-fruits.design.md), and a rock family look (black outline `#0b0b10`, red glow) on stage and on the control sheet. Why: [story](famille-monstres.story.md).

## Boundaries

No API between apps or modules changes: everything stays inside the single app `symetries`. The library APIs of the packages `figures`, `skins` and `stage`, and the CLI of the two tools, change. Each source file of `src/` is a package of its own, as in the brainstorm.

famille-fruits is delivered first and creates `fill` (figure body colour, with its rendering on stage, in the fold, in `app.thumb` and on the sheet), `FAMILY_SKIN`, `CAHIER_FAMILIES` and the theme rule of `pool(app)`: this story adds the key `monstres` to `FAMILY_SKIN` and creates `FAMILY_LOOKS`.

```likec4
specification {
  element app
  element package
  tag new
  tag modified
}
model {
  figures = package 'src/figures.js' {
    #modified
  }
  skins = package 'src/skins.js' {
    #modified
  }
  stage = package 'src/stage.js' {
    #modified
  }
  geom = package 'src/geom.js'
  modes = package 'src/modes.js'
  main = package 'src/main.js'
  compute = package 'tools/compute.mjs' {
    #modified
  }
  sheet = package 'tools/sheet.mjs' {
    #modified
  }
  geom -> figures 'library'
  modes -> geom 'library'
  modes -> figures 'library'
  main -> figures 'library'
  main -> stage 'library'
  stage -> skins 'library'
  compute -> figures 'library'
  sheet -> figures 'library'
  sheet -> skins 'library'
}
```

- library API of package `figures` (`src/figures.js`) — modified

Types:

```ts
type Element, Palette; // figures-details: an element is a closed or open outline with one named colour of the figure palette
type Skin = 'kawaii' | 'rock';
type Blood = 'violet' | 'rouge' | 'aucun';
type Figure = {
  id: string;     // 'm-bat', 'm-citrouille', 'm-rapiece', 'm-balafre', 'm-valet', 'm-cerveau'
  fam: string;    // 'monstres'
  fill?: string;  // famille-fruits: name of a palette colour filling the silhouette; absent: the theme fill
  blood?: Blood;  // new: absent is not 'aucun'
  // … name, lvl, parts, note, and the elements and palette of figures-details
};
```

Exports:

```ts
FIGURES: Figure[];                 // + 6 monsters, after the rock forms
FAMILIES: Record<string, string>;  // + monstres: 'Monstres', last key
FAMILY_SKIN: Record<string, Skin>; // famille-fruits; + monstres: 'rock'
```

The field names of the elements and the palette are those of the figures-details design; when they differ from this document, figures-details wins.

Client code, in package `modes` (theme pool of famille-fruits, unchanged) and later in coupe-sabre (blood read):

```ts
import { FAMILY_SKIN } from './figures.js';

const visible = (app, fam) => (FAMILY_SKIN[fam] ?? app.skin) === app.skin; // monstres: rock only

// coupe-sabre, not this story
const blood = f.blood ?? 'violet';
if (blood !== 'aucun') drip(blood);
```

- library API of package `skins` (`src/skins.js`) — modified

```ts
type FamilyLook = {
  outline: string; // hex, replaces the theme stroke colour
  glow: string;    // hex, halo around the silhouette
};

FAMILY_LOOKS: Record<string, FamilyLook>; // new, created by this story: { monstres: { outline: '#0b0b10', glow: '#ff2a3c' } }; a family absent from it keeps the theme look
```

- library API of package `stage` (`src/stage.js`) — modified

```ts
interface Stage {
  /** body from f.fill (famille-fruits); outline and glow from FAMILY_LOOKS[f.fam] when present; otherwise the theme palette, as today */
  setFigure(f: Figure, opts?: { pop?: boolean }): void;
  /** keeps the figure's own fill, outline and glow; changes only the theme colours */
  setPalette(p: StagePalette): void;
}
```

Guarantees: the fold halves clone the figure materials, so the `fill` colour and the black outline follow the fold; the verso, `ok`, `wrong` and `calque` colours stay the theme's. The glow belongs to the figure display: hidden with it during a fold, never copied on a fold half or on the calque, destroyed by `setFigure` like the fill.

- CLI API of package `compute` (`npm run figures`) — modified

```
npm run figures   stdout: one row per figure, format unchanged, the 6 monsters included
                  exit 1, a line naming the figure id: a `blood` value outside violet | rouge | aucun, or a `fill` that is not a palette colour name
```

- CLI API of package `sheet` (`npm run sheet`) — modified

```
npm run sheet     writes tools/out/sheet.html: a figure with `fill` is filled with that colour (famille-fruits), a family of FAMILY_LOOKS gets its outline and its glow (SVG drop shadow); axes dashed red, centre blue, elements per figures-details
```

## Technical Constraints

- `tools/compute.mjs` tests axes every 0.5° with an error under 1e-6, the centroid being the outline's (figures-details). A vertical axis is 90°; every curve of a silhouette or an element is sampled symmetrically: one half built, the other half its exact mirror (axis figures) or its exact half-turn (valet).
- Exact colour equality (figures-details): two mirrored elements share the same palette name, never two names with the same value.
- Single HTML file: no SVG of `handoff/symetries/canvas/assets/` is imported or copied; each monster is redrawn in coordinates of about [-1, 1] with the helpers of `figures.js`. Added weight: a few KB.
- Flat colours: the body is one named colour (`fill`), its shading comes from the stage lights. The radial gradients of the board are off-centre and would break the visual symmetry.
- Glow: no post-processing pass (bundle weight, entry-level phone GPU); one generated mesh or texture behind the fill, `depthWrite: false`, no external image.
- On the rock background (`gridBg` `#15171c`), the black outline is read through the glow: captures in rock theme are the check.

## Requirements

Figures and data

- R-MONSTRES-01: `FIGURES` gains six figures of family `monstres`, in this order, with these ids, names and levels: `m-bat` Chauve-souris 1, `m-citrouille` Citrouille tordue 2, `m-rapiece` Le rapiécé 2, `m-balafre` Le rapiécé balafré 3, `m-valet` Valet de crocs 3, `m-cerveau` Le cerveau 3. The ids are read by progression-familles.
- R-MONSTRES-02: each monster carries `blood`: `violet` for the bat, the two rapiécés and the cerveau, `rouge` for the valet, `aucun` for the citrouille. No default is written in the data, in `geom` or in `figdata.json`: a figure without `blood` keeps it absent.
- R-MONSTRES-03: each monster has a `fill` colour and its features as elements of its palette, taken from the board (shape, colours, place of the eyes); no element represents blood.
- R-MONSTRES-04: each monster has a `note` that names what gives or breaks its axis and its centre, short enough for a phone.

Symmetry of each monster

- R-MONSTRES-21: `npm run figures` gives: bat 1 axis (90°) no centre; citrouille 0 axis no centre; rapiécé 1 axis (90°) no centre; balafré 0 axis no centre; valet 0 axis, 1 centre; cerveau 1 axis (90°) no centre.
- R-MONSTRES-22: the balafré has exactly the `parts` and the elements of the rapiécé plus one scar on one cheek; same silhouette, so same centroid `c`, and the scar alone removes the axis.
- R-MONSTRES-23: the citrouille silhouette (stem included) and its eyes are symmetric about the vertical through `c`; the crooked smile alone removes the axis.
- R-MONSTRES-24: the valet is a card: an outline with 2 axes and a centre, two heads, the lower one the exact half-turn of the upper one, each head asymmetric in itself so that no axis survives.
- R-MONSTRES-25: the cerveau silhouette has no horizontal axis (top and bottom differ), its two hemispheres are exact mirrors.

Rendering

- R-MONSTRES-41: on stage, a monster is filled with its `fill` colour (famille-fruits rendering), outlined with `#0b0b10` and surrounded by a red glow `#ff2a3c`, through `FAMILY_LOOKS.monstres`; a family absent from `FAMILY_LOOKS` keeps the theme outline and no glow.
- R-MONSTRES-42: the control sheet draws each monster with its `fill` colour, its elements, its black outline and its glow, its axes dashed red and its centre blue.
- R-MONSTRES-43: this story does not change `app.thumb`: a monster tile is its silhouette in its `fill` colour (famille-fruits rule), without elements, outline or glow of `FAMILY_LOOKS`; the two rapiécés share one tile.

Where monsters appear

- R-MONSTRES-61: `FAMILY_SKIN` gains `monstres: 'rock'`; the theme rule of `pool(app)` (famille-fruits) is unchanged: in rock, Idol Stage and the Atelier draw from every family but those of the kawaii theme; in kawaii, no monster anywhere.
- R-MONSTRES-62: the Atelier chips list `Toutes` then the families visible in the current theme, in `FAMILIES` order: in rock, `Monstres` comes last. A stored filter `monstres` read in kawaii falls back to `Toutes` (existing rule).
- R-MONSTRES-63: `monstres` stays out of `CAHIER_FAMILIES` (famille-fruits): the Cahier d'exos draws exactly its current figures.
- R-MONSTRES-64: until progression-familles, the monsters enter the Idol Stage draw by level in rock, through the theme rule alone, and the `Monstres` chip is open; progression-familles then places them by scene and locks the chip.

Translations and validation

- R-MONSTRES-81: the six names, the six notes and the family label `Monstres` are keys of `src/i18n/en.json` and `src/i18n/es.json`; the build already fails on a missing one.
- R-MONSTRES-82: `npm run figures` refuses a `blood` value outside the three, and a `fill` absent from the figure palette, with a line naming the figure.

## Acceptance Criteria

- AC-MONSTRES-1 : Given le thème rock, When l'élève joue avec la famille `monstres` (accessible selon le déblocage de progression-familles, pas forcément dès le départ), Then elle rencontre les 6 monstres ci-dessus, chacun avec son nom, son niveau et son sang comme donnée de la figure : `violet`, `rouge` ou `aucun`, `aucun` étant une valeur explicite, distincte d'une valeur absente
- AC-MONSTRES-2 : Given les 6 monstres, When `npm run figures` est lancé, Then chacun a exactement le nombre d'axes et la présence de centre listés plus haut ; `npm run sheet` les montre avec leurs axes en pointillés rouges et leur centre en bleu, conformes à la planche
- AC-MONSTRES-3 : Given le rapiécé balafré, When on le plie sur l'axe vertical du rapiécé, Then la balafre ne recouvre rien, le verdict est « faux » et la différence se voit ; de même pour le sourire de la citrouille tordue
- AC-MONSTRES-4 : Given le valet de crocs, When l'élève cherche un axe, Then aucun trait n'est validé ; When elle cherche le centre, Then le demi-tour autour du centre est validé
- AC-MONSTRES-5 : Given un monstre affiché en thème rock, When on le regarde sur la planche de contrôle et en capture, Then il est cerné de noir (`#0b0b10`) avec une lueur rouge, son dessin reprend la forme, les couleurs et la place des yeux de la planche sans être copié depuis le SVG, et une relecture humaine confirme qu'aucun ne reprend un personnage existant (ni la créature de Frankenstein des films, tête plate et boulons au cou, ni la famille Addams)
- AC-MONSTRES-6 : Given l'anglais ou l'espagnol, When la page est construite et jouée, Then le nom et la note de correction de chaque monstre sont traduits dans `src/i18n/en.json` et `src/i18n/es.json`, le build passe et aucune phrase française n'apparaît à l'écran
- AC-MONSTRES-7 : Given les cas limites, When ils sont rejoués, Then le cerveau refuse une ligne horizontale entre ses hémisphères (pliage raté, haut et bas ne se recouvrent pas) ; la chauve-souris valide l'axe vertical à 9° près et fait perdre une vie sur une ligne le long d'une aile ; le rapiécé valide l'axe vertical et le rapiécé balafré, de même silhouette, non ; la citrouille refuse l'axe vertical entre les yeux malgré des yeux symétriques ; la citrouille n'a aucune goutte à la coupe (sang `aucun`, jamais une couleur par défaut), alors qu'un monstre sans aucune valeur de sang prend le violet par défaut ; aucun monstre n'apparaît en thème kawaii ni dans le Cahier d'exos ; aucun sang n'est dessiné avant une coupe

Edge cases to test:

- Cerveau: a horizontal line through `c` is refused and its fold shows top and bottom not coinciding.
- Bat: the vertical drawn 9° off is validated; a line along a wing costs a life in Idol Stage.
- Rapiécé and balafré: the vertical of `m-rapiece` (its `axes[0]` through its `c`) validates on the rapiécé, and folded on the balafré shows the scar alone and the verdict « faux ».
- Citrouille: the vertical between the eyes is refused; the fold shows the smile alone.
- Valet: no line is validated as an axis, including its two card axes; the calque half-turn around `c` is validated, elements included.
- Blood: `m-citrouille.blood` is `'aucun'`, never absent; a trial figure without `blood` keeps it absent in `ALL`. The drops themselves are tested by coupe-sabre.
- Kawaii: no monster in Idol Stage, the Atelier chips or « Toutes », including after leaving the Atelier on the `Monstres` chip in rock and switching theme.
- Cahier: over many drafts in rock, no `monstres` figure.
- No element of any monster is a blood drop or a blood stain.

## Dependencies

- Depends on: figures-details (elements, palette, symmetry with elements, fold and calque with elements, sheet drawing of elements); famille-fruits, delivered first (`fill` and its rendering, `FAMILY_SKIN`, `CAHIER_FAMILIES`, theme rule of `pool(app)`).
- Shared with famille-peluches: `FAMILY_LOOKS`, created here; a family that needs its own outline or glow adds its key.
- Blocks: coupe-sabre (reads `blood`), progression-familles (reads the ids and locks the `Monstres` chip).
