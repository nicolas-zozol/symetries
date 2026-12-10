---
lastUpdate: '2026-12-10'
feature: famille-fruits
infix: FRUITS
status: ACTIVE
dependsOn: figures-details
reintegration: '2026-12-10'
---

# Story : Famille kawaii Fruits

## Story

En tant qu'élève de 5e, je veux de nouvelles figures en forme de fruits brillants dans le thème kawaii afin de chercher des axes et un centre de symétrie sur des figures plus variées, avec quelques pièges (la banane, la pastèque).

## Contexte & objectif

- Source : H-001 §B, planche `handoff/symetries/canvas/Fruits.dc.html`. Les dessins `canvas/assets/fruit-*.svg` sont la référence visuelle (formes, couleurs), jamais les figures du jeu : chaque fruit est redéfini avec une géométrie exactement symétrique. H-002 ne touche pas aux fruits.
- Les graines comptent pour la symétrie, comme les yeux des autres familles : elles viennent de `figures-details`, qui doit être livrée avant.
- Les fruits forment une famille `fruits` à part, visible dans les seuls thèmes kawaii : le filtre « kawaii seulement » du tirage et des onglets de l'Atelier devient un ensemble de familles kawaii (partagé avec la story des peluches), sinon la famille apparaîtrait dans le thème rock.
- Hors de cette story : le déblocage des fruits par scène et par étoiles et le bandeau « Nouvelle famille » (`progression-familles`), le Cahier d'exos (aucune famille n'y entre).

## Les six fruits

- Fraise : 1 axe (vertical), pas de centre, niveau 1. Graines en miroir de part et d'autre de l'axe.
- Cerises : 1 axe, pas de centre, niveau 1. Deux cerises, deux queues qui se rejoignent : l'axe passe par le point d'attache.
- Pastèque (demi-tranche) : 1 axe (vertical), pas de centre, niveau 1.
- Kiwi (tranche) : 2 axes (horizontal et vertical), 1 centre, niveau 2.
- Banane : 0 axe, pas de centre, niveau 2. Piège : elle a l'air régulière, aucun pliage ne marche.
- Tranche d'orange, 10 quartiers : 10 axes, 1 centre (10 est pair), niveau 3.

## Textes à traduire

Famille : Fruits / Fruits / Frutas. Noms, puis notes de correction (fr / en / es) :

- Fraise / Strawberry / Fresa
- Cerises / Cherries / Cerezas
- Pastèque (demi-tranche) / Watermelon (half slice) / Sandía (media rodaja)
- Kiwi (tranche) / Kiwi (slice) / Kiwi (rodaja)
- Tranche d'orange / Orange slice / Rodaja de naranja
- Banane / Banana / Plátano
- Fraise : « Les graines sont en miroir de part et d'autre de l'axe vertical. » / "The seeds mirror each other across the vertical axis." / «Las semillas son un espejo a cada lado del eje vertical.»
- Cerises : « Deux cerises, deux queues qui se rejoignent : l'axe passe par le point d'attache. » / "Two cherries, two stems that meet: the axis goes through the joint." / «Dos cerezas, dos rabillos que se juntan: el eje pasa por el punto de unión.»
- Pastèque : « Une demi-tranche : l'axe vertical seulement. Pas de centre, la tranche à l'envers n'est plus la même. » / "A half slice: the vertical axis only. No centre, the upside-down slice is not the same." / «Media rodaja: solo el eje vertical. Sin centro, la rodaja al revés ya no es la misma.»
- Kiwi : « Comme un ovale : un axe horizontal, un vertical, et le centre au cœur du fruit. » / "Like an oval: one horizontal axis, one vertical, and the centre in the heart of the fruit." / «Como un óvalo: un eje horizontal, uno vertical y el centro en el corazón de la fruta.»
- Orange : « 10 quartiers : 10 axes, et un centre car 10 est pair. » / "10 segments: 10 axes, and a centre because 10 is even." / «10 gajos: 10 ejes y un centro porque 10 es par.»
- Banane : « Piège : elle a l'air régulière, mais aucun pliage ne marche. » / "Trap: it looks regular, but no fold works." / «Trampa: parece regular, pero ningún pliegue funciona.»

## Acceptance Criteria

- AC-FRUITS-1 : Given les six fruits, When on lance le calcul des figures et la planche de contrôle, Then chaque fruit affiche exactement le nombre d'axes et le centre des six lignes ci-dessus, axes en pointillés rouges et centre en bleu.
- AC-FRUITS-2 : Given un fruit brillant, When on regarde son reflet blanc, Then il est posé sur un axe du fruit (ou centré s'il a un centre) et reste symétrique par rapport à chaque axe annoncé ; sur la banane, il ne fait apparaître aucun axe.
- AC-FRUITS-3 : Given la fraise, le kiwi, la pastèque ou les cerises, When l'élève plie la figure sur un vrai axe, Then les graines (ou les queues) se superposent, le verdict est « bon » et la figure se replie sans écart visible.
- AC-FRUITS-4 : Given le kiwi ou la tranche d'orange, When l'élève plie sur une droite qui n'est pas un axe (une diagonale du kiwi, une droite entre deux axes de l'orange, une droite par le milieu d'une cerise), Then le dépassement se voit et le verdict est « faux ».
- AC-FRUITS-5 : Given la tranche d'orange, When l'élève glisse le doigt (Idol Stage) ou trace une droite (Atelier) sur un de ses 10 axes, Then l'axe est validé ; une droite par le centre à 9° d'un axe est refusée et coûte une vie en Idol Stage : la tranche d'orange a sa propre tolérance angulaire (environ 4°), dans les deux modes ; les autres figures gardent leurs tolérances actuelles. Quand les 10 axes sont trouvés, le jeu ne passe pas seul à la suite : « C'est tout ! » reste le choix de l'élève.
- AC-FRUITS-6 : Given l'appli en français, en anglais ou en espagnol, When un fruit est affiché ou corrigé, Then son nom, sa famille et sa note sont dans la langue de la page, le build n'a aucune phrase manquante et aucune phrase française n'apparaît sur les pages `en/` et `es/`.
- AC-FRUITS-7 : Given les cas limites, When ils sont rejoués, Then banane : aucun pliage ne marche, ni de face ni à l'envers, et répondre « Aucun axe ! » puis « Pas de centre » est correct, la correction explique le piège ; pastèque : pas de centre, le demi-tour sur le calque est refusé, et le bord plat (la droite horizontale) n'est pas un axe ; cerises : l'axe passe par le point d'attache des queues et pas par le milieu entre les deux fruits ; kiwi : les deux axes sont valides, pas ses diagonales, et les graines n'ajoutent aucun axe ni centre ; aucun fruit dans le thème rock, ni en Idol Stage ni dans la galerie de l'Atelier.

## Boundaries

Aucune API entre apps, modules ou packages n'est créée, modifiée ou supprimée : tout se passe dans l'app unique `symetries` (figures, dictionnaires `src/i18n/*.json`).

## Documentation updates

- change la liste des familles et des figures (44 figures, familles `poly`, `lettre`, `kawaii`, `rock`, `rosace`) dans `CLAUDE.md` — why: la famille Fruits et ses 6 figures s'y ajoutent.
- change les tests de parcours si une figure de fruit y est jouée, dans `tests/` — why: les nombres d'axes des fruits sont des attendus.

## Dependencies

- Dep 1: `figures-details` SUBMITTED (graines et éléments dessinés comptés pour axes, centre, pliage et planche).
