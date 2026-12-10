---
lastUpdate: '2026-12-10'
feature: coupe-sabre
infix: COUPESABRE
status: ACTIVE
dependsOn: famille-monstres
---

# Story : Coupe au sabre en thème rock

## Story

En tant qu'élève de 5e en thème rock, je veux que mon glissé de doigt tranche la figure au sabre, avec un sang cartoon, afin que chercher un axe soit plus spectaculaire sans changer ce que je dois trouver.

## Contexte & objectif

En rock, la tranche actuelle est sobre. H-001 §D (planches `Sabre.dc.html` et `IdolRock.dc.html`, dessins `sabre-1..4.svg`) la remplace par une coupe au sabre : seul le rendu change, jamais le geste ni la tolérance.

Le sang prend la couleur du monstre coupé, définie par `famille-monstres` (violet, rouge pour les têtes de cartes). Il reste un aplat cartoon : pas de gore réaliste, rien en kawaii.

Dans l'Atelier, le sabre passe à la validation seulement : le tracé libre reste un trait, car l'élève y trace plusieurs axes avant de juger.

## Acceptance Criteria

- AC-COUPESABRE-1 : Given Idol Stage en thème rock, scène 2 ou 3, When je glisse le doigt sur un vrai axe, Then une lame suit le doigt avec une traînée jaune, les deux moitiés s'écartent puis se rejoignent et se replient, et la séquence entière dure 1500 ms à 100 ms près, axe validé en contour jaune.
- AC-COUPESABRE-2 : Given le même contexte, When je glisse sur une ligne qui n'est pas un axe, Then les morceaux glissent le long de la coupe, une croix rouge apparaît, une vie est perdue, et la figure se recolle, le tout en 1100 ms environ.
- AC-COUPESABRE-3 : Given une coupe, bonne ou ratée, When le sang apparaît, Then il perle sur la tranche et tombe en gouttes, dans la couleur de sang du monstre coupé, en aplat cartoon, et plus aucune goutte n'est visible 1200 ms après le verdict.
- AC-COUPESABRE-4 : Given le thème kawaii, ou la scène 1 en rock, When je glisse le doigt, Then la tranche actuelle est conservée : ni sabre, ni sang.
- AC-COUPESABRE-5 : Given l'Atelier en thème rock avec la famille des monstres débloquée, When je valide mes axes, Then la coupe au sabre habille la validation de chaque axe tracé ; le tracé libre et le curseur de pliage ne changent pas.
- AC-COUPESABRE-6 : Given une coupe en cours, When je touche « C'est tout ! », Then l'appui est mis en file et pris en compte à la fin de la séquence, comme aujourd'hui (`S.pendingClaim`).
- AC-COUPESABRE-7 : Given les cas limites, When ils sont rejoués, Then le glissé reste jugé avec la même tolérance (9° / 0,13 unité) ; un glissé pendant une séquence n'ouvre pas une deuxième coupe ; la figure suivante arrive sans goutte résiduelle ; un monstre sans couleur de sang définie reçoit le violet.

## Boundaries

Aucune API entre apps ou modules touchée : le changement reste dans l'app `symetries` (rendu et animation d'Idol Stage et de l'Atelier).

## Documentation updates

- change la description d'Idol Stage et de l'Atelier dans `CLAUDE.md` — why: la tranche devient une coupe au sabre en rock.

## Dependencies

- Dep 1: `famille-monstres` (monstres rock et couleur du sang par monstre).
