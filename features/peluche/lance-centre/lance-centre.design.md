---
feature: lance-centre
infix: LANCECENTRE
status: IMPLEMENTED
statusDate: '2026-12-11'
commit: 'a451ea4'
sources: '[story](lance-centre.story.md), [brainstorm](lance-centre.brainstorm.md), [epic](../peluche.epic.md)'
---

# Design: the spear replaces the pin in rock

Status note: validated by boss atw

## Goal

In the rock theme, the centre mark of the tracing paper (Atelier step 2) is drawn as a spear instead of a pin, and Idol Stage plants a spear at the touched point for 300 ms before its centre verdict. Only rendering and texts change: gesture, half-turn tolerance and mode state machines stay as they are. Why: [story](lance-centre.story.md).

## Boundaries

No API between apps, modules or packages is touched: everything is internal code of the single package `src` of app `symetries`. The contracts below are the ones crossed between files of `src` (`stage.js` used by `modes.js` and `main.js`); tddman and codebot implement them.

Types, `src/skins.js` and the default palette of `src/stage.js`:

```ts
type Pt = [number, number]; // figure coordinates, y up
type Mark = THREE.Group;    // already known: one entry of stage.marks

type StagePalette = {
  pin: string;                  // already known: head of the pin, tip of the spear
  pinStyle: 'pin' | 'spear';    // new: kawaii 'pin', rock 'spear'
  shaft: string;                // new: wood colour of the spear shaft
  ok: string;                   // already known: rock '#ffd23f', the yellow dot of the spear
  // …
};
```

Class `Stage`, `src/stage.js`:

```ts
interface Stage {
  /** modified: kind 'pin' draws a pin or a spear per pal.pinStyle; a spear plays its 300 ms plant animation, a pin keeps today's 350 ms pop */
  addMark(pt: Pt, kind?: 'dot' | 'pin', color?: string): Mark;
  /** new: addMark(pt, 'pin'), resolves when its plant or pop animation ends; resolves at once if setFigure runs meanwhile */
  plantPin(pt: Pt): Promise<Mark>;
  /** modified: also rebuilds every 'pin' mark in the style of the new palette, same Mark object, same point */
  setPalette(p: Partial<StagePalette>): void;
  removeMark(g: Mark): void;   // unchanged, disposes the spear's geometries and materials
  clearMarks(): void;          // unchanged
}
```

Rules of the contract:

- A `Mark` keeps its identity for its whole life: the plant animation and a re-skin change its children only. Client code moves it with `mark.position.set(x, y, 0.03)`, as `atelierPlay` does today.
- The impact point of the spear and its yellow dot sit on the mark origin, which is the rotation centre of the calque.
- A spear owns its geometries and materials, so `removeMark`, `clearMarks` and `setFigure` leave nothing behind.

Client code, `src/modes.js`, `idolMode` `onTap`, after `S.busy = true` and `ui.actions([])`:

```js
if (app.skin === 'rock') { await st.plantPin(pt); if (!app.alive(mt)) return; }
// existing verdict branches, unchanged
```

Texts, `src/modes.js` and `src/i18n/{en,es}.json`. Each rock variant is its own literal `tr(...)` key, chosen by `app.skin` when the text is shown; the kawaii key stays as it is.

- `.deg` pill: kawaii `${deg}°`; rock `tr('Tourne : {deg}°', { deg })` — en « Turn: {deg}° », es « Gira: {deg}° »
- Step 2 instruction (`centrePhase`): « Plante la lance au centre, puis fais tourner la figure d'un demi-tour. » — en « Plant the spear in the center, then turn the figure a half-turn. » — es « Clava la lanza en el centro y gira la figura media vuelta. »
- « Lance plantée. Maintenant, fais tourner le calque avec ton doigt (pose-le loin de la lance). » — en « Spear in place. Now turn the tracing paper with your finger (start far from the spear). » — es « Lanza clavada. Ahora gira el papel de calco con el dedo (empieza lejos de la lanza). »
- Button « Enlever la lance » — en « Remove the spear » — es « Quitar la lanza ». It keeps the `I.pin` icon, in both themes.
- After removal (`unpin`): « Touche pour planter la lance sur le centre de symétrie. » — en « Tap to plant the spear on the center of symmetry. » — es « Toca para clavar la lanza en el centro de simetría. »
- Wrong centre (`checkTurn`): « Ça ne se superpose pas : la lance n'est pas au centre. Déplace-la (glisse-la) et réessaie. » — en « It doesn't match: the spear isn't at the center. Move it (drag it) and try again. » — es « No coincide: la lanza no está en el centro. Muévela (deslízala) y vuelve a intentarlo. »

## Technical Constraints

- Single HTML file, no external asset: the spear is built from Three.js 0.170 primitives (shaft, tip, shadow, dot). `assets/lance-centre.svg` is a visual reference only.
- The camera looks at the figure from the front (`PerspectiveCamera` fov 32, axis −z): a spear along z would be seen end-on. It leans, shaft towards the upper right as in the reference drawing, and stays inside the frame `stage.R`.
- The calque rises to z ≈ 0.25 at mid-turn (`makeCalque.set`), transparent, `depthWrite: false`, `renderOrder` 15. The spear (mark `renderOrder` 20) stays readable over it during the whole rotation.
- Physical light intensities (Three ≥ r155): shaft and tip use `MeshStandardMaterial` like the pin head; colours come from the palette, never hard-coded in `stage.js`.
- `setFigure` flushes the running tweens by calling them at t = 1: the plant tween must stay harmless on a mark already removed.
- `tr` keys are string literals, or the build does not see them; a missing translation fails the build.
- The Atelier chip line (`.chipline`, `.deg` min-width 4.5em, `white-space: nowrap`) must not wrap with « Tourne : 180° » on iPhone SE, or the stage resizes under the finger.

## Requirements

Stage rendering:

- R-LANCECENTRE-01: `SKINS.rock.stage` carries `pinStyle: 'spear'` and a `shaft` colour; `SKINS.kawaii.stage` and the default palette of `Stage` carry `pinStyle: 'pin'`.
- R-LANCECENTRE-02: in spear style, `addMark(pt, 'pin')` draws a wooden shaft, a metal tip, a shadow at the impact point and a yellow dot (`pal.ok`) on the rotation centre.
- R-LANCECENTRE-03: the spear plants in 300 ms; `plantPin` resolves at the end of that animation, or at once when `setFigure` runs meanwhile.
- R-LANCECENTRE-04: `setPalette` rebuilds each `pin` mark in the new style at the same point, keeping the same `Mark` object. The theme switch exists only on the home screen, which ends step 2: the re-skin is reached through `app.applySkin` (`window.__app.applySkin` in tests), and no theme switch is added to the game screen.
- R-LANCECENTRE-05: in pin style, the mark, its animation and its colours are identical to today.

Atelier step 2:

- R-LANCECENTRE-21: `atelierPlay` keeps `addMark(pt, 'pin')`, drag radius 0.16, rotation, tolerance 0.3 rad around π, centre radius 0.13 and the snap of the mark on `f.c`: the spear follows them unchanged.
- R-LANCECENTRE-22: during a rotation, the `.deg` pill shows `Tourne : N°` in rock and `N°` in kawaii; no new element.
- R-LANCECENTRE-23: the five pin texts of step 2 show their rock variant when `app.skin` is `rock`.

Idol Stage:

- R-LANCECENTRE-41: in rock, a tap in the centre phase awaits `st.plantPin(pt)` before any verdict; the verdict branches, scores, lives and marks that follow are unchanged.
- R-LANCECENTRE-42: in kawaii, `idolMode` adds no mark and no delay to today's centre tap.
- R-LANCECENTRE-43: the flow checks `app.alive(mt)` right after the plant; a back press during the plant shows no verdict and leaves no spear on the next figure.
- R-LANCECENTRE-44: during the plant, no button exists and no second tap is taken (`ui.actions([])` and `S.busy` set at the tap, as today); the `S.pendingClaim` queue of « C'est tout ! » keeps working unchanged in the axes phase.

Texts:

- R-LANCECENTRE-61: each rock key has its English and Spanish entry in `src/i18n/en.json` and `src/i18n/es.json`, as listed in Boundaries.

## Acceptance Criteria

- AC-LANCECENTRE-1 : Given le thème rock et l'étape 2 de l'Atelier, When l'élève touche la figure, Then une lance à hampe de bois se plante à cet endroit avec une ombre au point d'impact, et un point jaune marque le centre de rotation
- AC-LANCECENTRE-2 : Given une lance plantée dans l'Atelier rock, When l'élève fait tourner le calque au doigt, Then le calque pivote autour de la lance comme il le fait aujourd'hui autour de la punaise, et la pastille de degrés existante affiche « Tourne : N° » en direct
- AC-LANCECENTRE-3 : Given une rotation du calque en rock, When l'angle atteint ≈ 180° ± 17° sur un vrai centre, Then le demi-tour est validé comme aujourd'hui et la lance reste plantée sur le vrai centre ; sur un mauvais centre il est refusé comme aujourd'hui
- AC-LANCECENTRE-4 : Given Idol Stage en thème rock, When l'élève touche la figure pour désigner le centre, Then la lance se plante au point touché en 300 ms avant l'annonce du verdict, et le verdict est inchangé
- AC-LANCECENTRE-5 : Given le thème kawaii, When l'élève cherche le centre dans l'Atelier ou dans Idol Stage, Then l'Atelier affiche la punaise et Idol Stage garde son point actuel, sans lance, sans punaise ajoutée ni badge nouveau, et le fonctionnement est identique à aujourd'hui
- AC-LANCECENTRE-6 : Given le thème rock, When un texte de l'étape du centre s'affiche en français, en anglais ou en espagnol, Then il parle de lance (et non de punaise) dans la langue de la page, sans phrase française à l'écran sur les pages en et es, et sans débordement des boutons sur iPhone SE, y compris « Enlever la lance » en espagnol
- AC-LANCECENTRE-7 : Given les cas limites, When ils sont rejoués, Then le bouton « Enlever la lance » retire la lance et permet d'en replanter une ; « Pas de centre » reste possible ; une lance plantée loin du centre est refusée par le demi-tour ; une lance glissée vers un autre point suit le doigt et le calque se recentre ; en Idol Stage rock sur une figure sans centre, toucher la figure plante la lance puis le verdict « raté » s'affiche ; quitter l'étape 2 puis y revenir ne laisse aucune lance fantôme ; un changement de thème rock → kawaii après coup remet la punaise au même point ; « C'est tout ! » touché pendant l'animation de plantage reste mis en file (`S.pendingClaim`)

Edge cases to test:

- Atelier rock: « Enlever la lance », then a new tap plants a new spear and a new calque.
- Atelier rock: « Pas de centre » with a spear planted, on a figure without centre: accepted, spear removed.
- Atelier rock: spear planted far from the centre, turned to 180°: refused, the spear stays where it is.
- Atelier rock: spear dragged to another point: it follows the finger and the calque pivots around the new point.
- Atelier rock: half-turn validated on the true centre: the spear sits on `f.c`.
- Idol Stage rock, figure without centre: the spear plants, then « raté » and the wrong half-turn.
- Idol Stage rock: no verdict text before the plant ends (read from the prompt, no fixed delay).
- Idol Stage rock: back press during the plant: no verdict, no spear on the next screen.
- Idol Stage rock, the « C'est tout ! » clause of AC-LANCECENTRE-7: during the plant no button is shown and a second tap is ignored; in the axes phase, « C'est tout ! » touched during a fold stays queued in `S.pendingClaim`.
- Atelier: leave step 2, come back to the same figure: no spear left over.
- Atelier step 2 with a spear, theme switched to kawaii through `window.__app.applySkin`: a pin at the same point.

## Dependencies

- Depends on: none. `coupe-sabre` also edits `idolMode` and the rock palette of `src/skins.js`: whichever lands second rebases on the first.
