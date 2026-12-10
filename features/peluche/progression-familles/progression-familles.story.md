---
lastUpdate: '2026-12-10'
feature: progression-familles
infix: PROGRESSION
status: ACTIVE
dependsOn: famille-fruits, famille-monstres, famille-peluches
reintegration: '2026-12-10'
---

# Story : Les nouvelles familles se méritent, scène après scène

## Story

En tant qu'élève de 5e, je veux que les fruits, les peluches et les monstres arrivent petit à petit, avec une annonce « Nouvelle famille », afin d'avoir une raison de continuer à jouer et de ne pas tomber d'un coup sur les figures les plus pièges.

## Contexte & objectif

Les trois familles de l'epic existent une fois leurs stories livrées, mais rien ne règle quand elles apparaissent. Source : H-001 §F, planches `Progression.dc.html` et `IdolKawaii.dc.html`. H-002 remplace seulement la liste des peluches (8 figures, niveaux 1 à 3, dont 2 pièges de niveau 3) : la progression de H-001 §F reste valable, « 3 figures sur 6 » désigne les 6 figures d'une scène, pas la taille de la famille.

Le Cahier d'exos ne change pas : aucune des trois familles n'y entre.

## Déblocage

Clés de famille : `fruits`, `monstres` (rock seulement), `peluche`.

- Kawaii, Idol Stage : scène 1 inchangée ; scène 2 + fruits (2 figures sur 6, toujours les deux mêmes, les premiers de la famille par niveau croissant) ; scène 3 + peluches (3 figures sur 6, tirées dans la famille avec au moins un piège d'yeux), les deux mêmes fruits de la scène 2 restant en scène 3.
- Rock, Idol Stage : scène 1 inchangée ; scène 2 + `m-bat` et `m-citrouille` ; scène 3 : les 6 figures sont des monstres, les quatre premières mélangées, puis `m-valet`, puis `m-cerveau`.
- Atelier kawaii : « Fruits » dès 6 étoiles, « Peluches » dès 12 étoiles. Atelier rock : « Monstres » dès 12 étoiles.
- Seuils de l'Atelier : le total des étoiles d'Atelier des figures visibles dans le thème en cours ; un thème ne débloque pas l'autre. Les deux déblocages (Idol Stage, Atelier) sont indépendants.
- Bandeau « Nouvelle famille » : une seule fois par famille et par appareil, à l'arrivée de sa première figure en Idol Stage ; mémoire `symstars:familySeen`, une entrée par famille.
- Famille verrouillée de l'Atelier : cadenas et nombre d'étoiles manquantes, comme les scènes verrouillées de la setlist.
- Cahier d'exos : tire seulement dans les familles qu'il liste aujourd'hui, exactement ses figures actuelles (décision de l'epic).

## Textes à traduire

- Bandeau : « Nouvelle famille » / New family / Nueva familia.
- Fruits : « Les fruits arrivent sur scène ! » / Fruits are coming on stage! / ¡Las frutas salen al escenario!
- Peluches : « Les peluches arrivent sur scène ! » / Plush toys are coming on stage! / ¡Los peluches salen al escenario!
- Monstres : « Les monstres arrivent sur scène ! » / Monsters are coming on stage! / ¡Los monstruos salen al escenario!
- Cadenas : « Encore {n} étoile(s) » / {n} more star(s) / Faltan {n} estrella(s), avec le pluriel de chaque langue.

## Acceptance Criteria

- AC-PROGRESSION-1 : Given une partie fraîche (stockage vidé), When l'élève joue la scène 1 en kawaii puis en rock, plusieurs fois de suite, Then aucun fruit, aucune peluche et aucun monstre n'apparaît et la scène est identique à celle d'aujourd'hui
- AC-PROGRESSION-2 : Given le thème kawaii, When l'élève joue les scènes 2 et 3, Then la scène 2 contient 2 fruits sur 6 figures et aucune peluche, et la scène 3 contient 3 peluches sur 6 figures, dont au moins une à piège d'yeux, avec les deux mêmes fruits que la scène 2
- AC-PROGRESSION-3 : Given le thème rock, When l'élève joue les scènes 2 et 3, Then la scène 2 contient `m-bat` et `m-citrouille` et aucun autre monstre, et les 6 figures de la scène 3 sont des monstres, `m-valet` en avant-dernière et `m-cerveau` en dernière
- AC-PROGRESSION-4 : Given une famille qui apparaît pour la première fois sur cet appareil, When sa première figure arrive, Then une carte blanche s'affiche en haut de la scène avec la vignette de la famille, « Nouvelle famille » en rose et le titre de la famille, entre en 250 ms, reste jusqu'à 2500 ms au total, sort en 250 ms, et le jeu reste jouable pendant ce temps
- AC-PROGRESSION-5 : Given un bandeau déjà vu pour une famille, When l'élève rejoue la scène, quitte la scène pendant le bandeau et revient, change de thème et revient, ou relance l'appli, Then ce bandeau ne s'affiche plus sur cet appareil
- AC-PROGRESSION-6 : Given l'Atelier, When le total des étoiles d'Atelier des figures visibles dans le thème en cours est inférieur à 6 (fruits) ou à 12 (peluches, monstres), Then la famille est verrouillée avec un cadenas et le nombre d'étoiles qui manquent, un toucher ne l'ouvre pas, ses figures ne sont pas dans « Toutes », et une famille verrouillée mémorisée comme filtre retombe sur « Toutes » ; au seuil atteint elle s'ouvre à l'ouverture suivante de la galerie, sans bandeau, et reste ouverte
- AC-PROGRESSION-7 : Given les cas limites, When ils sont rejoués, Then un joueur qui a déjà des étoiles ou des scènes terminées avant la mise à jour voit chaque bandeau à l'arrivée de la première figure de sa famille (fruits et peluches, chacun à son tour, si la scène 3 est jouée d'emblée) et les familles ouvertes si son total passe le seuil ; deux bandeaux qui se suivent s'affichent l'un après l'autre ; une famille kawaii n'apparaît jamais en rock et inversement ; le Cahier d'exos ne tire que ses figures actuelles ; un stockage indisponible ne bloque ni la partie ni l'Atelier (bandeaux revus, étoiles lues à zéro) ; les pages en et es n'affichent aucune phrase française et les libellés tiennent sur iPhone SE

## Boundaries

Aucune API entre apps ou modules n'est touchée : tout reste dans l'app unique `symetries` (`src/`).

## Documentation updates

- change la liste des modes et la progression dans `CLAUDE.md` (Les trois modes, Architecture) — why: les familles ne sont plus toutes visibles dès le départ
- change la liste des parcours dans `CLAUDE.md` (Tests) — why: le déblocage et le bandeau sont testés
- change l'entrée de la progression dans `handoff/symetries/JOURNAL.md` — why: suivre ce que le code a porté de H-001 §F

## Dependencies

- famille-fruits : les figures et la famille Fruits, clé `fruits`.
- famille-monstres : les figures de la famille Monstres, dont `m-valet` et `m-cerveau`, clé `monstres` (rock seulement).
- famille-peluches : les 8 figures de H-002, clé de famille `peluche`.
