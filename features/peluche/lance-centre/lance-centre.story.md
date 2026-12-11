---
feature: lance-centre
infix: LANCECENTRE
status: SUBMITTED
statusDate: '2026-12-11'
commit: 'a451ea4'
resolved: '2026-12-10'
---

# Story : La lance remplace la punaise en rock

## Story

En tant qu'élève de 5e en thème rock, je veux planter une lance au centre de la figure au lieu d'une punaise afin que la recherche du centre de symétrie colle à l'univers de la scène.

## Contexte & objectif

En rock, la punaise du papier calque (Atelier, étape 2) et du choix du centre d'Idol Stage devient une lance, traduite en anglais et en espagnol. Seuls le rendu et les textes changent : le geste, la tolérance du demi-tour et la logique des modes restent ceux d'avant. Le kawaii garde sa punaise.

## Livré

### Requirements

- R-LANCECENTRE-01 : `SKINS.rock.stage` carries `pinStyle: 'spear'` and a `shaft` colour; `SKINS.kawaii.stage` and the default palette of `Stage` carry `pinStyle: 'pin'`.
- R-LANCECENTRE-02 : in spear style, `addMark(pt, 'pin')` draws a wooden shaft, a metal tip, a shadow at the impact point and a yellow dot (`pal.ok`) on the rotation centre.
- R-LANCECENTRE-03 : the spear plants in 300 ms; `plantPin` resolves at the end of that animation, or at once when `setFigure` runs meanwhile.
- R-LANCECENTRE-04 : `setPalette` rebuilds each `pin` mark in the new style at the same point, keeping the same `Mark` object. The theme switch exists only on the home screen, which ends step 2: the re-skin is reached through `app.applySkin` (`window.__app.applySkin` in tests), and no theme switch is added to the game screen.
- R-LANCECENTRE-05 : in pin style, the mark, its animation and its colours are identical to today.
- R-LANCECENTRE-21 : `atelierPlay` keeps `addMark(pt, 'pin')`, drag radius 0.16, rotation, tolerance 0.3 rad around π, centre radius 0.13 and the snap of the mark on `f.c`: the spear follows them unchanged.
- R-LANCECENTRE-22 : during a rotation, the `.deg` pill shows `Tourne : N°` in rock and `N°` in kawaii; no new element.
- R-LANCECENTRE-23 : the five pin texts of step 2 show their rock variant when `app.skin` is `rock`.
- R-LANCECENTRE-41 : in rock, a tap in the centre phase awaits `st.plantPin(pt)` before any verdict; the verdict branches, scores, lives and marks that follow are unchanged.
- R-LANCECENTRE-42 : in kawaii, `idolMode` adds no mark and no delay to today's centre tap.
- R-LANCECENTRE-43 : the flow checks `app.alive(mt)` right after the plant; a back press during the plant shows no verdict and leaves no spear on the next figure.
- R-LANCECENTRE-44 : during the plant, no button exists and no second tap is taken (`ui.actions([])` and `S.busy` set at the tap, as today); the `S.pendingClaim` queue of « C'est tout ! » keeps working unchanged in the axes phase.
- R-LANCECENTRE-61 : each rock key has its English and Spanish entry in `src/i18n/en.json` and `src/i18n/es.json`, as listed in Boundaries.

### Acceptance Criteria

- AC-LANCECENTRE-1 : Given le thème rock et l'étape 2 de l'Atelier, When l'élève touche la figure, Then une lance à hampe de bois se plante à cet endroit avec une ombre au point d'impact, et un point jaune marque le centre de rotation
- AC-LANCECENTRE-2 : Given une lance plantée dans l'Atelier rock, When l'élève fait tourner le calque au doigt, Then le calque pivote autour de la lance comme il le fait aujourd'hui autour de la punaise, et la pastille de degrés existante affiche « Tourne : N° » en direct
- AC-LANCECENTRE-3 : Given une rotation du calque en rock, When l'angle atteint ≈ 180° ± 17° sur un vrai centre, Then le demi-tour est validé comme aujourd'hui et la lance reste plantée sur le vrai centre ; sur un mauvais centre il est refusé comme aujourd'hui
- AC-LANCECENTRE-4 : Given Idol Stage en thème rock, When l'élève touche la figure pour désigner le centre, Then la lance se plante au point touché en 300 ms avant l'annonce du verdict, et le verdict est inchangé
- AC-LANCECENTRE-5 : Given le thème kawaii, When l'élève cherche le centre dans l'Atelier ou dans Idol Stage, Then l'Atelier affiche la punaise et Idol Stage garde son point actuel, sans lance, sans punaise ajoutée ni badge nouveau, et le fonctionnement est identique à aujourd'hui
- AC-LANCECENTRE-6 : Given le thème rock, When un texte de l'étape du centre s'affiche en français, en anglais ou en espagnol, Then il parle de lance (et non de punaise) dans la langue de la page, sans phrase française à l'écran sur les pages en et es, et sans débordement des boutons sur iPhone SE, y compris « Enlever la lance » en espagnol
- AC-LANCECENTRE-7 : Given les cas limites, When ils sont rejoués, Then le bouton « Enlever la lance » retire la lance et permet d'en replanter une ; « Pas de centre » reste possible ; une lance plantée loin du centre est refusée par le demi-tour ; une lance glissée vers un autre point suit le doigt et le calque se recentre ; en Idol Stage rock sur une figure sans centre, toucher la figure plante la lance puis le verdict « raté » s'affiche ; quitter l'étape 2 puis y revenir ne laisse aucune lance fantôme ; un changement de thème rock → kawaii après coup remet la punaise au même point ; « C'est tout ! » touché pendant l'animation de plantage reste mis en file (`S.pendingClaim`)

## Boundaries

Aucune API entre apps ou modules n'est touchée : tout se passe dans l'app unique `symetries` (`src/`).

## Décisions

- 2026-12-11 — Soumise avec l'implémentation a451ea4 et la correction 1183408 (FIX-PELUCHES-1). Pourquoi : suite complète verte, revue sans objection.

## Documentation updates

- changé la description de l'Atelier pliage (étape 2) et d'Idol Stage dans `CLAUDE.md`
