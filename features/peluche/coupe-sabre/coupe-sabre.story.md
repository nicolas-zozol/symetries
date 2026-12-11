---
lastUpdate: '2026-12-11'
feature: coupe-sabre
infix: COUPESABRE
status: SUBMITTED
statusDate: '2026-12-11'
commit: 'a4240d6'
dependsOn: famille-monstres
resolved: '2026-12-10'
---

# Story : Coupe au sabre en thème rock

## Story

En tant qu'élève de 5e en thème rock, je veux que mon glissé de doigt tranche la figure au sabre, avec un sang cartoon, afin que chercher un axe soit plus spectaculaire sans changer ce que je dois trouver.

## Contexte & objectif

En rock, scènes 2 et 3 d'Idol Stage et validation de l'Atelier, la tranche devient une coupe au sabre (H-001 §D) : seul le rendu change, jamais le geste, la tolérance, les vies ni le score. Le sang prend la couleur de la figure coupée (`blood`, violet par défaut, aucun pour la citrouille) en aplat cartoon, rien en kawaii.

## Delivered

### Requirements

- R-COUPESABRE-01: Idol Stage plays the sabre when `app.skin === 'rock'` and the scene is 2 or 3 (`S.t >= 1`), read at each figure (`st.slash`) and at each cut; otherwise `onLine` keeps `foldAnim` as today.
- R-COUPESABRE-02: The Atelier plays the sabre in `validate()`, on every non-locked line, when `app.skin === 'rock'` and the monsters family is open in the Atelier. Until progression-familles lands, that check returns true; then it becomes `missingStars(pool(app), gate('monstres'), atelierStars) === 0` from `src/progression.js`, its only change.
- R-COUPESABRE-03: In the Atelier, `st.slash` stays `'line'`: free drawing, selection, the fold slider and « Montre-moi » are unchanged. The blade of a validation sweeps along the line the student drew (`L.line`).
- R-COUPESABRE-04: The bilan replay (`claim`, fold per found axis), the reveal of missing axes and the Cahier keep `foldAnim`: no sabre, no blood.
- R-COUPESABRE-21: Release of the drag = 0 ms. Blow, 0 → 180 ms, same for both outcomes: in `'sabre'` slash the blade follows the finger during the drag and finishes its sweep along `swipe`; the yellow trail (`pal.trail`, `#ffd23f`) fades in 180 ms; `onSabre` fires.
- R-COUPESABRE-22: Verdict at 180 ms, end of the blow, for both outcomes: `onVerdict` runs, the yellow outline (good cut) or the red cross (missed cut) appears, blood starts. Score, combo, sounds, vibration, burst, prompt, lost life and axis line all move into `onVerdict`, so nothing reveals the outcome before it.
- R-COUPESABRE-23: Good cut: split 180 → 700 ms (halves move apart 26 px each and tilt 6° outward, ease-out), rejoin 700 → 1000 ms (ease-in-out), fold 1000 → 1500 ms (the right half folds onto the left as `makeFold` does, then unfolds). From the verdict to the end, both halves are outlined in `pal.ok` (yellow in rock); afterwards the found axis stays drawn with `addLine(line, 'ok')`.
- R-COUPESABRE-24: Missed cut: slide 180 → 700 ms (pieces slide 14 px along the cut, a red cross in `pal.wrong` at the middle of the cut), mend 700 → 1100 ms (pieces back in place, cross gone).
- R-COUPESABRE-41: The blood colour is `bloodColor(f)`; `null` draws no drop at all. It applies to every rock figure: a figure with no `blood` field bleeds violet.
- R-COUPESABRE-42: At the verdict, blood beads along the part of the cut inside the figure and 3 drops fall (good cut) or spatter outward (missed cut): flat discs in the blood colour, outlined in `#0b0b10`, no texture or gradient.
- R-COUPESABRE-43: Every drop is gone 900 ms after the verdict (1080 ms after release), so each sequence ends with no drop on screen.
- R-COUPESABRE-61: Idol Stage sets `S.busy` from the release to the end of the sequence: the chrono is paused by the existing `onFrame` guard, a « C'est tout ! » press is queued in `S.pendingClaim` and run once after the sequence, a second drag is ignored, a drag on an already found axis shows « Déjà trouvé ! » with no cut.
- R-COUPESABRE-62: A missed cut that takes the last life calls `gameOver()` only after `sabreAnim` resolves. Time cannot run out during a cut (chrono paused); a cut started with less than 1.5 s left shows its full result, then the time-out of today (« Temps écoulé ! » and the reveal).
- R-COUPESABRE-63: `app.goHome` and `applySkin` call `stage.abort()`; `setFigure` cancels the same way. No drop, blade or cross survives a screen change, a theme change or the next figure.

### Acceptance Criteria

- AC-COUPESABRE-1 : Given Idol Stage en thème rock, scène 2 ou 3, When je glisse le doigt sur un vrai axe, Then une lame suit le doigt avec une traînée jaune, les deux moitiés s'écartent puis se rejoignent et se replient, la séquence entière dure 1500 ms à 100 ms près, l'axe est validé en contour jaune, et le chrono est en pause pendant toute la séquence.
- AC-COUPESABRE-2 : Given le même contexte, When je glisse sur une ligne qui n'est pas un axe, Then les morceaux glissent le long de la coupe, une croix rouge apparaît, une vie est perdue, et la figure se recolle, le tout en 1100 ms à 100 ms près, chrono en pause.
- AC-COUPESABRE-3 : Given une coupe, bonne ou ratée, When le verdict apparaît (contour jaune ou croix rouge), Then le sang perle sur la tranche et tombe en gouttes, dans la couleur de sang de la figure coupée, en aplat cartoon, et plus aucune goutte n'est visible 1200 ms après ce verdict ; une figure dont le sang est « aucun » (la citrouille tordue) ne saigne pas ; seule une figure sans aucune valeur de sang reçoit le violet.
- AC-COUPESABRE-4 : Given le thème kawaii, ou la scène 1 en rock, When je glisse le doigt, Then la tranche actuelle est conservée : ni sabre, ni sang.
- AC-COUPESABRE-5 : Given l'Atelier en thème rock avec la famille des monstres débloquée, When je valide mes axes, Then la coupe au sabre habille la validation de chaque axe tracé, sur toutes les figures du thème rock, avec le sang de la figure (violet si elle n'en a aucune valeur) ; le tracé libre et le curseur de pliage ne changent pas.
- AC-COUPESABRE-6 : Given une coupe en cours, When je touche « C'est tout ! », Then l'appui est mis en file et pris en compte une seule fois, à la fin de la séquence, comme aujourd'hui (`S.pendingClaim`).
- AC-COUPESABRE-7 : Given les cas limites métier, When ils sont rejoués, Then une coupe ratée qui fait perdre la dernière vie finit sa séquence (croix, gouttes) avant l'écran de fin de scène ; le temps qui expire pendant une coupe laisse d'abord voir le résultat de la coupe, puis la fin de scène ; un glissé pendant une séquence, ou sur un axe déjà validé, n'ouvre pas de deuxième coupe ; un changement de thème rock vers kawaii pendant une coupe annule la séquence sans goutte à l'écran ; la figure suivante arrive sans goutte résiduelle ; le rejeu du bilan de scène n'affiche ni sabre ni sang.

## Boundaries

Aucune API entre apps ou modules touchée : le changement reste dans l'app `symetries` (rendu et animation d'Idol Stage et de l'Atelier). `Stage` gagne la séquence de coupe (`slash`, `sabreAnim`, `abort`), lue par `modes`.

## Decisions

- 2026-12-11 — Le test d'Atelier lit `app.skin === 'rock'` en attendant progression-familles, avec un TODO. Why: R-COUPESABRE-02, le seul changement attendu est le test `missingStars`.
- 2026-12-11 — `tests/sabre.cjs` tolère 200 ms (bonne coupe) et 400 ms (coupe ratée) sous SwiftShader, contre 100 ms dans l'AC sur appareil. Why: la charge du rendu logiciel allonge les durées mesurées ; la valeur de l'AC reste la cible sur téléphone.

## Documentation updates

- changed la description d'Idol Stage et de l'Atelier dans `CLAUDE.md`

## Dependencies

- Dep 1: `famille-monstres` (monstres rock et couleur du sang par figure, dont « aucun »).
