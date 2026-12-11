---
feature: coupe-sabre
infix: COUPESABRE
status: IMPLEMENTED
statusDate: '2026-12-11'
commit: 'a4240d6'
sources: '[story](coupe-sabre.story.md), [brainstorm](coupe-sabre.brainstorm.md), [epic](../peluche.epic.md), H-001 §D (../../../handoff/symetries/H-001-peluches-monstres-accueil-2026-12-04.md)'
---

# Design: Sabre cut in the rock theme

Status note: validated by boss atw

## Goal

In rock, a cut becomes one timed sequence of the `Stage` (blade, split or slide, blood, refold or mend) played by Idol Stage scenes 2 and 3 on each drag, and by the Atelier on each validated line. Judgement (`matchAxis`, 9° / 0.13 unit), lives, score and the bilan replay stay as they are. Why: [story](coupe-sabre.story.md).

## Boundaries

No API between apps or modules: everything stays in app `symetries`, package `src`. The contracts below are between files of `src`, written in the boundaries notation; no figure (one package).

- library API of `Stage` in `src/stage.js` — modified

Types:

```ts
type Line; // geom.js, unchanged: { p, u, k? }
type Slash = 'line' | 'sabre';          // how a drag is drawn while the finger moves
type StageSettings = {                  // fields client code sets, as `input` today
  input: 'none' | 'draw' | 'custom';    // unchanged
  slash: Slash;                         // new, 'line' by default
  onSabre?: () => void;                 // new hook, fired when a sabre sequence starts (sound)
};
type SabreOptions = {
  verdict: 'ok' | 'wrong';
  blood: string | null;     // hex colour, null = the figure does not bleed
  swipe?: Line;             // path of the blade, the finger's line; defaults to the cut line
  onVerdict?: () => void;   // called once at 180 ms, never if the sequence is cancelled
};
type SabreState = {
  phase: 'blow' | 'split' | 'rejoin' | 'fold' | 'slide' | 'mend';
  verdict: 'ok' | 'wrong';
  startedAt: number;        // performance.now() of the release
  drops: number;            // blood drops visible on screen
};
```

Interfaces:

```ts
interface Stage {
  /** Plays the whole sequence on `cut` (true axis on 'ok', finger's line on 'wrong').
   *  Resolves at 1500 ms ('ok') or 1100 ms ('wrong'), with no drop left on screen;
   *  resolves early, objects disposed, if setFigure or abort runs meanwhile. */
  sabreAnim(cut: Line, opts: SabreOptions): Promise<void>;
  /** Cancels any running sequence (fold, half-turn, sabre): gen++, tweens finished,
   *  every temp disposed. The figure stays. setFigure starts with the same cancel. */
  abort(): void;
  /** The running sabre sequence, null outside one. Read by tests. */
  sabreState(): SabreState | null;
  // foldAnim, verdictFold, makeFold, halfTurnAnim: unchanged
}
```

Guarantees:

- While a sabre sequence runs, a drag in `'draw'` draws no blade and calls neither `onLine` nor `onTap`.
- Before `onVerdict`, nothing differs between 'ok' and 'wrong': same blade, same trail, along `swipe`.
- Blade, trail, halves, cross and drops are temps in `stage.temps`; the sequence checks `stage.gen` after each await, like `foldAnim`.

Client code, in `src/modes.js` (Idol Stage, `onLine`, good cut):

```ts
import { bloodColor } from './skins.js';

S.busy = true;
await st.sabreAnim(axisLine(f, k), {
  verdict: 'ok', blood: bloodColor(f), swipe: l,
  onVerdict: () => { S.found.add(k); /* score, sfx, burst, addLine 'ok', hud */ },
});
S.busy = false;
if (S.pendingClaim && app.alive(mt)) { S.pendingClaim = false; claim(false); }
```

- library API of `src/skins.js` — modified

```ts
type Blood = 'violet' | 'rouge' | 'aucun';  // field `blood` of a Figure, added by famille-monstres
type Figure;                                // figures.js + figdata.json via geom.ALL, gains `blood?: Blood`

interface Skins {
  /** 'violet' and absent → '#9b30ff', 'rouge' → '#e0102a', 'aucun' → null */
  bloodColor(f: Figure): string | null;
}
```

The two hex values live in `SKINS.rock.blood`. `geom.ALL` spreads every field of a figure, so `blood` reaches the modes with no change to `geom.js`.

- library API of `sfx` in `src/audio.js` — modified: new effect name `'shing'`, synthesized like `'fold'`; `setupStage` wires `st.onSabre = () => sfx('shing')`.

- `app.goHome` and `applySkin` in `src/main.js` — modified: both call `app.stage?.abort()` first. The theme switch sits on the home screen only, so a theme change during a cut always goes through `goHome`.

## Technical Constraints

- One self-contained HTML file: blade, trail, cross and drops are geometry built in code (Three.js 0.170 shapes, `MeshBasicMaterial` flat colours). The `sabre-1..4.svg` files are a visual reference, never imported.
- A sequence is one `Stage.tween` of 1500 ms or 1100 ms whose callback computes the phase from `t`, never a chain of awaited tweens: each awaited tween ends on the next frame, and under SwiftShader the frames add up to more than the ±100 ms tolerance.
- Moving halves are clipped meshes: their planes go through `this.clips` and are recomputed in world space each frame, as for `makeFold`.
- Pixel sizes of H-001 (26 px, 14 px) are converted to figure units at the start of the sequence from the current screen scale (`toScreen`), so the gap reads the same on iPhone SE and iPhone 13.
- No new phrase: the build's translation check is unaffected.

## Requirements

Where the sabre plays:

- R-COUPESABRE-01: Idol Stage plays the sabre when `app.skin === 'rock'` and the scene is 2 or 3 (`S.t >= 1`), read at each figure (`st.slash`) and at each cut; otherwise `onLine` keeps `foldAnim` as today.
- R-COUPESABRE-02: The Atelier plays the sabre in `validate()`, on every non-locked line, when `app.skin === 'rock'` and the monsters family is open in the Atelier. Until progression-familles lands, that check returns true; then it becomes `missingStars(pool(app), gate('monstres'), atelierStars) === 0` from `src/progression.js`, its only change.
- R-COUPESABRE-03: In the Atelier, `st.slash` stays `'line'`: free drawing, selection, the fold slider and « Montre-moi » are unchanged. The blade of a validation sweeps along the line the student drew (`L.line`).
- R-COUPESABRE-04: The bilan replay (`claim`, fold per found axis), the reveal of missing axes and the Cahier keep `foldAnim`: no sabre, no blood.

The sequence:

- R-COUPESABRE-21: Release of the drag = 0 ms. Blow, 0 → 180 ms, same for both outcomes: in `'sabre'` slash the blade follows the finger during the drag and finishes its sweep along `swipe`; the yellow trail (`pal.trail`, `#ffd23f`) fades in 180 ms; `onSabre` fires.
- R-COUPESABRE-22: Verdict at 180 ms, end of the blow, for both outcomes: `onVerdict` runs, the yellow outline (good cut) or the red cross (missed cut) appears, blood starts. Score, combo, sounds, vibration, burst, prompt, lost life and axis line all move into `onVerdict`, so nothing reveals the outcome before it.
- R-COUPESABRE-23: Good cut: split 180 → 700 ms (halves move apart 26 px each and tilt 6° outward, ease-out), rejoin 700 → 1000 ms (ease-in-out), fold 1000 → 1500 ms (the right half folds onto the left as `makeFold` does, then unfolds). From the verdict to the end, both halves are outlined in `pal.ok` (yellow in rock); afterwards the found axis stays drawn with `addLine(line, 'ok')`.
- R-COUPESABRE-24: Missed cut: slide 180 → 700 ms (pieces slide 14 px along the cut, a red cross in `pal.wrong` at the middle of the cut), mend 700 → 1100 ms (pieces back in place, cross gone).

Blood:

- R-COUPESABRE-41: The blood colour is `bloodColor(f)`; `null` draws no drop at all. It applies to every rock figure: a figure with no `blood` field bleeds violet.
- R-COUPESABRE-42: At the verdict, blood beads along the part of the cut inside the figure and 3 drops fall (good cut) or spatter outward (missed cut): flat discs in the blood colour, outlined in `#0b0b10`, no texture or gradient.
- R-COUPESABRE-43: Every drop is gone 900 ms after the verdict (1080 ms after release), so each sequence ends with no drop on screen.

Game flow:

- R-COUPESABRE-61: Idol Stage sets `S.busy` from the release to the end of the sequence: the chrono is paused by the existing `onFrame` guard, a « C'est tout ! » press is queued in `S.pendingClaim` and run once after the sequence, a second drag is ignored, a drag on an already found axis shows « Déjà trouvé ! » with no cut.
- R-COUPESABRE-62: A missed cut that takes the last life calls `gameOver()` only after `sabreAnim` resolves. Time cannot run out during a cut (chrono paused); a cut started with less than 1.5 s left shows its full result, then the time-out of today (« Temps écoulé ! » and the reveal).
- R-COUPESABRE-63: `app.goHome` and `applySkin` call `stage.abort()`; `setFigure` cancels the same way. No drop, blade or cross survives a screen change, a theme change or the next figure.

## Acceptance Criteria

- AC-COUPESABRE-1: Given Idol Stage en thème rock, scène 2 ou 3, When je glisse le doigt sur un vrai axe, Then une lame suit le doigt avec une traînée jaune, les deux moitiés s'écartent puis se rejoignent et se replient, la séquence entière dure 1500 ms à 100 ms près, l'axe est validé en contour jaune, et le chrono est en pause pendant toute la séquence.
- AC-COUPESABRE-2: Given le même contexte, When je glisse sur une ligne qui n'est pas un axe, Then les morceaux glissent le long de la coupe, une croix rouge apparaît, une vie est perdue, et la figure se recolle, le tout en 1100 ms à 100 ms près, chrono en pause.
- AC-COUPESABRE-3: Given une coupe, bonne ou ratée, When le verdict apparaît (contour jaune ou croix rouge), Then le sang perle sur la tranche et tombe en gouttes, dans la couleur de sang de la figure coupée, en aplat cartoon, et plus aucune goutte n'est visible 1200 ms après ce verdict ; une figure dont le sang est « aucun » (la citrouille tordue) ne saigne pas ; seule une figure sans aucune valeur de sang reçoit le violet.
- AC-COUPESABRE-4: Given le thème kawaii, ou la scène 1 en rock, When je glisse le doigt, Then la tranche actuelle est conservée : ni sabre, ni sang.
- AC-COUPESABRE-5: Given l'Atelier en thème rock avec la famille des monstres débloquée, When je valide mes axes, Then la coupe au sabre habille la validation de chaque axe tracé, sur toutes les figures du thème rock, avec le sang de la figure (violet si elle n'en a aucune valeur) ; le tracé libre et le curseur de pliage ne changent pas.
- AC-COUPESABRE-6: Given une coupe en cours, When je touche « C'est tout ! », Then l'appui est mis en file et pris en compte une seule fois, à la fin de la séquence, comme aujourd'hui (`S.pendingClaim`).
- AC-COUPESABRE-7: Given les cas limites métier, When ils sont rejoués, Then une coupe ratée qui fait perdre la dernière vie finit sa séquence (croix, gouttes) avant l'écran de fin de scène ; le temps qui expire pendant une coupe laisse d'abord voir le résultat de la coupe, puis la fin de scène ; un glissé pendant une séquence, ou sur un axe déjà validé, n'ouvre pas de deuxième coupe ; un changement de thème rock vers kawaii pendant une coupe annule la séquence sans goutte à l'écran ; la figure suivante arrive sans goutte résiduelle ; le rejeu du bilan de scène n'affiche ni sabre ni sang.

Edge cases to test:

- Missed cut on the last life: cross and drops play out, then the « Plus de jus ! » sheet.
- Cut started with under 1.5 s on the chrono: the cut result shows in full, then « Temps écoulé ! ».
- « C'est tout ! » pressed during a good cut that completes the figure: one claim only.
- Drag during a sequence, drag on an already found axis: no second sequence.
- Leaving the game mid-cut, switching to kawaii, coming back: no drop, no blade on screen.
- Citrouille tordue (`blood: 'aucun'`): no drop; a polygon or a letter (no `blood`): violet drops; `m-valet`: red drops.
- Atelier rock, two good lines and one wrong: two sabre sequences kept in yellow, one cut with a cross, line erased.
- Bilan replay after « C'est tout ! » in rock scene 2: folds only, no sabre, no blood.

## Dependencies

- Depends on: famille-monstres, the `blood` field of a figure (`'violet' | 'rouge' | 'aucun'`, absent allowed, values checked by `npm run figures`).
- Related: progression-familles, implemented after, swaps the monsters-family check of R-COUPESABRE-02 for `missingStars`. lance-centre also edits `src/stage.js`, `idolMode` and the rock palette of `src/skins.js`: whichever lands second rebases on the first.
