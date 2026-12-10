---
lastUpdate: '2026-12-10'
feature: lance-centre
infix: LANCECENTRE
status: ACTIVE
reintegration: '2026-12-10'
---

# Story : La lance remplace la punaise en rock

## Story

En tant qu'élève de 5e en thème rock, je veux planter une lance au centre de la figure au lieu d'une punaise afin que la recherche du centre de symétrie colle à l'univers de la scène.

## Contexte & objectif

Source : H-001 §E, planche `Lance.dc.html`, dessin `assets/lance-centre.svg`. Aujourd'hui, le papier calque de l'Atelier (étape 2) et le choix du centre d'Idol Stage utilisent une punaise dans les deux thèmes.

En rock, la punaise devient une lance. Seul le rendu et les textes changent : le geste, la tolérance du demi-tour (≈ 180° ± 17°) et la logique des modes restent ceux d'aujourd'hui. Story indépendante des familles de figures.

- Atelier (étape 2) : la lance remplace la punaise en rock ; en kawaii la punaise reste, sans le badge de rotation (rock seulement).
- Idol Stage : la lance est nouvelle et seulement en rock (elle se plante au point touché avant le verdict) ; aujourd'hui le jeu n'y pose qu'un point, et en kawaii ce point reste, sans punaise ajoutée.
- Le badge « Tourne : N° » est la pastille de degrés existante (`.deg`) avec le texte rock, sans nouvel élément ; en kawaii elle reste identique.
- Passer de rock à kawaii pendant l'étape 2 recrée la marque au même point avec le style du thème (la lance devient punaise), sans repartir de zéro.

## Textes rock

Les textes de punaise ont une variante rock avec « lance ». Chacun est traduit en anglais et en espagnol dans `src/i18n/en.json` et `src/i18n/es.json`.

- Badge de rotation : « Tourne : {deg}° » — en : « Turn: {deg}° » — es : « Gira: {deg}° »
- Consigne de l'étape 2 : « Plante la lance au centre, puis fais tourner la figure d'un demi-tour. » — en : « Plant the spear in the center, then turn the figure a half-turn. » — es : « Clava la lanza en el centro y gira la figura media vuelta. »
- Bouton « Enlever la lance » — en : « Remove the spear » — es : « Quitar la lanza »
- Les autres phrases qui nomment la punaise (consigne de départ, « lance plantée », centre raté) reçoivent la même variante, traduite de la même façon.

## Acceptance Criteria

- AC-LANCECENTRE-1 : Given le thème rock et l'étape 2 de l'Atelier, When l'élève touche la figure, Then une lance à hampe de bois se plante à cet endroit avec une ombre au point d'impact, et un point jaune marque le centre de rotation
- AC-LANCECENTRE-2 : Given une lance plantée dans l'Atelier rock, When l'élève fait tourner le calque au doigt, Then le calque pivote autour de la lance comme il le fait aujourd'hui autour de la punaise, et la pastille de degrés existante affiche « Tourne : N° » en direct
- AC-LANCECENTRE-3 : Given une rotation du calque en rock, When l'angle atteint ≈ 180° ± 17° sur un vrai centre, Then le demi-tour est validé comme aujourd'hui et la lance reste plantée sur le vrai centre ; sur un mauvais centre il est refusé comme aujourd'hui
- AC-LANCECENTRE-4 : Given Idol Stage en thème rock, When l'élève touche la figure pour désigner le centre, Then la lance se plante au point touché en 300 ms avant l'annonce du verdict, et le verdict est inchangé
- AC-LANCECENTRE-5 : Given le thème kawaii, When l'élève cherche le centre dans l'Atelier ou dans Idol Stage, Then l'Atelier affiche la punaise et Idol Stage garde son point actuel, sans lance, sans punaise ajoutée ni badge nouveau, et le fonctionnement est identique à aujourd'hui
- AC-LANCECENTRE-6 : Given le thème rock, When un texte de l'étape du centre s'affiche en français, en anglais ou en espagnol, Then il parle de lance (et non de punaise) dans la langue de la page, sans phrase française à l'écran sur les pages en et es, et sans débordement des boutons sur iPhone SE, y compris « Enlever la lance » en espagnol
- AC-LANCECENTRE-7 : Given les cas limites, When ils sont rejoués, Then le bouton « Enlever la lance » retire la lance et permet d'en replanter une ; « Pas de centre » reste possible ; une lance plantée loin du centre est refusée par le demi-tour ; une lance glissée vers un autre point suit le doigt et le calque se recentre ; en Idol Stage rock sur une figure sans centre, toucher la figure plante la lance puis le verdict « raté » s'affiche ; quitter l'étape 2 puis y revenir ne laisse aucune lance fantôme ; un changement de thème rock → kawaii après coup remet la punaise au même point ; « C'est tout ! » touché pendant l'animation de plantage reste mis en file (`S.pendingClaim`)

## Boundaries

Aucune API entre apps ou modules n'est touchée : tout se passe dans l'app unique `symetries` (`src/`).

## Documentation updates

- change la description de l'Atelier pliage (étape 2) et d'Idol Stage dans `CLAUDE.md` — why: la punaise y devient une lance en rock
