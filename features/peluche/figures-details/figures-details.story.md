---
lastUpdate: '2026-12-10'
feature: figures-details
infix: FIGDETAILS
status: ACTIVE
---

# Story : Les éléments dessinés comptent pour la symétrie

## Story

En tant qu'élève de 5e, je veux que les yeux, larmes, graines, étoiles, masques, taches et oreilles de couleur d'une figure comptent pour ses axes et son centre afin que le verdict de pliage et la correction soient justes même quand le contour seul est symétrique.

## Contexte & objectif

Aujourd'hui seul le contour (`outer`, `holes`) décide du nombre d'axes, du centre et du résultat du pliage. Les familles fruits, monstres et peluches posent des éléments à l'intérieur de la figure : un mochi au contour ovale mais aux yeux de deux types différents n'a plus aucun axe, une peluche avec une seule larme non plus.

Cette story est la fondation commune de ces trois familles. Elle est livrable seule : aucune figure du jeu n'est ajoutée. Elle se vérifie sur des figures d'essai hors jeu, et les 44 figures actuelles gardent leurs résultats.

Sources : H-001 §A (Comportement, critères) et §B (graines), H-002 (règles du kit et pièges). La couleur d'un élément fait partie de ce qui doit coïncider : une oreille ou une tache d'une autre couleur casse la symétrie.

## Acceptance Criteria

- AC-FIGDETAILS-1 : Given une figure dont le contour a un axe mais dont un élément intérieur n'a pas son image miroir de l'autre côté (œil d'un autre type, une seule larme, étoile d'un seul côté), When le nombre d'axes est calculé, Then cet axe n'est pas compté ; un élément posé sur l'axe et symétrique en lui-même, ou deux éléments en miroir, ne retirent aucun axe
- AC-FIGDETAILS-2 : Given une figure dont le contour a un centre de symétrie, When un élément intérieur n'a pas son image par demi-tour, Then la figure n'a pas de centre ; inversement un élément qui coïncide avec son image par demi-tour garde le centre
- AC-FIGDETAILS-3 : Given deux éléments de même forme placés en miroir mais de couleurs différentes (oreille ou tache orange d'un côté, grise de l'autre), When les axes sont calculés, Then l'axe n'est pas compté ; de même couleur, il l'est
- AC-FIGDETAILS-4 : Given une figure dont le contour coïncide au pliage mais dont un élément intérieur ne coïncide pas (mochi plié à l'horizontale : contour qui coïncide, yeux qui non), When l'élève plie sur cette ligne, Then le décalage des éléments est visible dans le pliage et le verdict est « faux » ; quand tout coïncide, le verdict est « bon » et la figure se replie sur la moitié fixe sans élément en trop
- AC-FIGDETAILS-5 : Given une figure avec éléments intérieurs, When l'élève trace une ligne en Idol Stage, dans l'Atelier ou le Cahier, Then la ligne n'est validée comme axe que si elle est un axe au sens de AC-FIGDETAILS-1 et AC-FIGDETAILS-3, et le centre attendu est celui de AC-FIGDETAILS-2
- AC-FIGDETAILS-6 : Given la planche de contrôle (`npm run sheet`), When elle est générée, Then chaque figure y montre ses éléments intérieurs avec leurs couleurs, ses axes en pointillés rouges et son centre en bleu, tels que calculés avec les éléments
- AC-FIGDETAILS-7 : Given les 44 figures actuelles et les deux thèmes, When la fondation est livrée, Then chacune garde exactement ses axes, son centre, son pliage et son aspect, aucune nouvelle famille n'apparaît, et le build et les parcours existants passent

## Boundaries

Aucune API entre apps ou modules n'est créée ni modifiée : tout reste à l'intérieur de l'app `symetries` (`src/`, `tools/`).

## Documentation updates

- change la description de `figures.js`, `figdata.json`, `tools/compute.mjs` et du pliage dans `CLAUDE.md` (Architecture, Mécanismes) — why : le contour n'est plus seul à décider de la symétrie
- change la règle « nouvelle figure exactement symétrique » dans `CLAUDE.md` — why : elle vaut aussi pour les éléments intérieurs et leurs couleurs
