---
feature: progression-familles
infix: PROGRESSION
status: SUBMITTED
statusDate: '2026-12-11'
commit: '4cb476d'
dependsOn: famille-fruits, famille-monstres, famille-peluches
resolved: '2026-12-10'
---

# Story : Les nouvelles familles se méritent, scène après scène

## Story

En tant qu'élève de 5e, je veux que les fruits, les peluches et les monstres arrivent petit à petit, avec une annonce « Nouvelle famille », afin d'avoir une raison de continuer à jouer et de ne pas tomber d'un coup sur les figures les plus pièges.

## Contexte & objectif

Les familles Fruits, Peluches et Monstres apparaissent par scène en Idol Stage et par seuil d'étoiles dans l'Atelier. Un bandeau « Nouvelle famille » s'affiche une fois par famille et par appareil. Le Cahier d'exos ne change pas : aucune des trois familles n'y entre.

## Delivered

### Requirements

- R-PROGRESSION-01 : Every Idol Stage scene comes from `idolScene`; a figure of a gated family enters a scene only through its quota.
- R-PROGRESSION-02 : Scene 1, both themes, is today's draw on `basePool`, identical to today's scene 1.
- R-PROGRESSION-03 : Kawaii scene 2 holds 4 base figures and the 2 first fruits, always the same two; kawaii scene 3 holds 1 base figure, those 2 fruits and 3 peluches with at least one level-3 trap.
- R-PROGRESSION-04 : Rock scene 2 holds 4 base figures, `m-bat` and `m-citrouille`; rock scene 3 holds the 6 monsters, 4 shuffled, then `m-valet`, then `m-cerveau`.
- R-PROGRESSION-05 : A quota that the figure data cannot fill throws in `idolScene`.
- R-PROGRESSION-21 : When a figure of a gated family arrives and `firstSight` returns true, `nextFigure` calls `familyBanner` with the gate's vignette and title.
- R-PROGRESSION-22 : `firstSight` remembers each family in `symstars:familySeen` and in memory; the banner never shows twice on a device whose storage works.
- R-PROGRESSION-23 : The card is white, at the top of the stage, vignette, « Nouvelle famille » in pink and the family title; 250 ms in, 2500 ms in total, 250 ms out; the game stays playable under it.
- R-PROGRESSION-24 : Two banners queue one after the other; leaving the scene (setlist, home) removes the card and the queue.
- R-PROGRESSION-41 : A gated family opens in the Atelier when the stars of the theme's visible figures reach its threshold: 6 fruits, 12 peluches, 12 monstres; one theme never opens the other; Idol Stage and Atelier unlocks never read each other.
- R-PROGRESSION-42 : A locked family chip shows a padlock and the missing stars, a tap does nothing, its figures are out of « Toutes » and of the figure-to-figure order, and a remembered locked filter falls back to « Toutes ».
- R-PROGRESSION-43 : The lock is computed at each gallery opening, with no banner and no persisted unlock.
- R-PROGRESSION-61 : The Cahier keeps drawing from `CAHIER_FAMILIES` (family stories): no gated family, exactly its current figures; this story adds a test, no code.
- R-PROGRESSION-62 : An unavailable storage blocks neither the game nor the Atelier: stars read zero, banners show again at the next launch.
- R-PROGRESSION-63 : Banner and lock texts exist in fr, en, es, with each language's plural, and fit on iPhone SE in both themes.
- R-PROGRESSION-64 : `window.__app.progression` and `window.__app.pool()` let the tests draw scenes and read locks.

### Acceptance Criteria

- AC-PROGRESSION-1 : Given une partie fraîche (stockage vidé), When l'élève joue la scène 1 en kawaii puis en rock, plusieurs fois de suite, Then aucun fruit, aucune peluche et aucun monstre n'apparaît et la scène est identique à celle d'aujourd'hui
- AC-PROGRESSION-2 : Given le thème kawaii, When l'élève joue les scènes 2 et 3, Then la scène 2 contient 2 fruits sur 6 figures et aucune peluche, et la scène 3 contient 3 peluches sur 6 figures, dont au moins une à piège d'yeux, avec les deux mêmes fruits que la scène 2
- AC-PROGRESSION-3 : Given le thème rock, When l'élève joue les scènes 2 et 3, Then la scène 2 contient `m-bat` et `m-citrouille` et aucun autre monstre, et les 6 figures de la scène 3 sont des monstres, `m-valet` en avant-dernière et `m-cerveau` en dernière
- AC-PROGRESSION-4 : Given une famille qui apparaît pour la première fois sur cet appareil, When sa première figure arrive, Then une carte blanche s'affiche en haut de la scène avec la vignette de la famille, « Nouvelle famille » en rose et le titre de la famille, entre en 250 ms, reste jusqu'à 2500 ms au total, sort en 250 ms, et le jeu reste jouable pendant ce temps
- AC-PROGRESSION-5 : Given un bandeau déjà vu pour une famille, When l'élève rejoue la scène, quitte la scène pendant le bandeau et revient, change de thème et revient, ou relance l'appli, Then ce bandeau ne s'affiche plus sur cet appareil
- AC-PROGRESSION-6 : Given l'Atelier, When le total des étoiles d'Atelier des figures visibles dans le thème en cours est inférieur à 6 (fruits) ou à 12 (peluches, monstres), Then la famille est verrouillée avec un cadenas et le nombre d'étoiles qui manquent, un toucher ne l'ouvre pas, ses figures ne sont pas dans « Toutes », et une famille verrouillée mémorisée comme filtre retombe sur « Toutes » ; au seuil atteint elle s'ouvre à l'ouverture suivante de la galerie, sans bandeau, et reste ouverte
- AC-PROGRESSION-7 : Given les cas limites, When ils sont rejoués, Then un joueur qui a déjà des étoiles ou des scènes terminées avant la mise à jour voit chaque bandeau à l'arrivée de la première figure de sa famille (fruits et peluches, chacun à son tour, si la scène 3 est jouée d'emblée) et les familles ouvertes si son total passe le seuil ; deux bandeaux qui se suivent s'affichent l'un après l'autre ; une famille kawaii n'apparaît jamais en rock et inversement ; le Cahier d'exos ne tire que ses figures actuelles ; un stockage indisponible ne bloque ni la partie ni l'Atelier (bandeaux revus, étoiles lues à zéro) ; les pages en et es n'affichent aucune phrase française et les libellés tiennent sur iPhone SE

## Boundaries

Aucune API entre apps ou modules n'est touchée : tout reste dans l'app unique `symetries` (`src/`). Livré : `src/progression.js` (nouveau), `familyBanner` dans `src/fx.js`, appels dans `src/modes.js` et `src/main.js`.

## Decisions

- 2026-12-11 — Seuils de l'Atelier comptés sur le total d'étoiles du thème, pas par famille. Why: c'est ce que `missingStars` calcule et ce que le design fixe (R-PROGRESSION-41).
- 2026-12-11 — En Idol Stage, les peluches de la scène 3 arrivent sans condition d'étoiles ; les 12 étoiles ne gardent que la pastille de l'Atelier. Why: les deux déblocages sont indépendants.

## Documentation updates

- changed la liste des modes et la progression dans `CLAUDE.md` (Les trois modes, Architecture)
- changed la liste des parcours dans `CLAUDE.md` (Tests)
- changed `handoff/symetries/JOURNAL.md` : une ligne ajoutée au tableau des changements venus du code (pas d'entrée de progression existante)

## Dependencies

- famille-fruits : lifted
- famille-monstres : lifted
- famille-peluches : lifted
