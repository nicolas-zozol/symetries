---
lastUpdate: '2026-12-10'
feature: famille-monstres
infix: MONSTRES
status: ACTIVE
dependsOn: figures-details
reintegration: '2026-12-10'
---

# Story : Famille rock Monstres

## Story

En tant qu'élève de 5e en thème rock, je veux de nouvelles figures de monstres, drôles et jamais glauques, afin de chercher des axes et un centre sur des personnages qui me motivent, avec des pièges où l'œil ou la balafre cassent la symétrie.

## Contexte & objectif

Le thème rock n'a que des figures géométriques, des lettres et des rosaces. H-001 §C ajoute 6 monstres originaux, cernés de noir, avec une lueur rouge. Les dessins de `handoff/symetries/canvas/assets/monstre-*.svg` et la planche `canvas/Monstres.dc.html` sont la référence visuelle, pas les figures du jeu.

Les monstres forment leur propre famille `monstres`, visible en thème rock seulement (nouvelle pastille dans l'Atelier, déblocage par famille). Le Cahier d'exos ne tire que dans les familles qu'il liste aujourd'hui, exactement ses figures actuelles : `monstres` n'en fait pas partie.

Cette story livre les figures, leurs notes de correction et leurs traductions. Elle suppose que les éléments dessinés (yeux, coutures, balafre, crocs) comptent déjà pour les axes, le centre et le pliage (story figures-details). Le sang animé à la coupe relève de coupe-sabre, le déblocage par scène et par étoiles de progression-familles.

## Les six monstres

- Chauve-souris : 1 axe, pas de centre, niveau 1, sang violet.
- Citrouille tordue : 0 axe, pas de centre, niveau 2, aucun sang. Piège : les yeux sont symétriques, le sourire de travers non.
- Le rapiécé : 1 axe, pas de centre, niveau 2, sang violet. Tête ronde, coutures sur le front, deux antennes à étincelles jaunes, tout en miroir.
- Le rapiécé balafré : 0 axe, pas de centre, niveau 3, sang violet. Piège : une balafre sur une seule joue casse l'axe vertical.
- Valet de crocs : 0 axe, 1 centre, niveau 3, sang rouge. Tête en haut et tête en bas, comme une carte.
- Le cerveau : 1 axe, pas de centre, niveau 3, sang violet. Deux hémisphères en miroir, boss final.

## Acceptance Criteria

- AC-MONSTRES-1 : Given le thème rock, When l'élève joue avec la famille `monstres` (accessible selon le déblocage de progression-familles, pas forcément dès le départ), Then elle rencontre les 6 monstres ci-dessus, chacun avec son nom, son niveau et son sang comme donnée de la figure : `violet`, `rouge` ou `aucun`, `aucun` étant une valeur explicite, distincte d'une valeur absente
- AC-MONSTRES-2 : Given les 6 monstres, When `npm run figures` est lancé, Then chacun a exactement le nombre d'axes et la présence de centre listés plus haut ; `npm run sheet` les montre avec leurs axes en pointillés rouges et leur centre en bleu, conformes à la planche
- AC-MONSTRES-3 : Given le rapiécé balafré, When on le plie sur l'axe vertical du rapiécé, Then la balafre ne recouvre rien, le verdict est « faux » et la différence se voit ; de même pour le sourire de la citrouille tordue
- AC-MONSTRES-4 : Given le valet de crocs, When l'élève cherche un axe, Then aucun trait n'est validé ; When elle cherche le centre, Then le demi-tour autour du centre est validé
- AC-MONSTRES-5 : Given un monstre affiché en thème rock, When on le regarde sur la planche de contrôle et en capture, Then il est cerné de noir (`#0b0b10`) avec une lueur rouge, son dessin reprend la forme, les couleurs et la place des yeux de la planche sans être copié depuis le SVG, et une relecture humaine confirme qu'aucun ne reprend un personnage existant (ni la créature de Frankenstein des films, tête plate et boulons au cou, ni la famille Addams)
- AC-MONSTRES-6 : Given l'anglais ou l'espagnol, When la page est construite et jouée, Then le nom et la note de correction de chaque monstre sont traduits dans `src/i18n/en.json` et `src/i18n/es.json`, le build passe et aucune phrase française n'apparaît à l'écran
- AC-MONSTRES-7 : Given les cas limites, When ils sont rejoués, Then le cerveau refuse une ligne horizontale entre ses hémisphères (pliage raté, haut et bas ne se recouvrent pas) ; la chauve-souris valide l'axe vertical à 9° près et fait perdre une vie sur une ligne le long d'une aile ; le rapiécé valide l'axe vertical et le rapiécé balafré, de même silhouette, non ; la citrouille refuse l'axe vertical entre les yeux malgré des yeux symétriques ; la citrouille n'a aucune goutte à la coupe (sang `aucun`, jamais une couleur par défaut), alors qu'un monstre sans aucune valeur de sang prend le violet par défaut ; aucun monstre n'apparaît en thème kawaii ni dans le Cahier d'exos ; aucun sang n'est dessiné avant une coupe

## Boundaries

Aucune API entre apps ou modules touchée : tout reste dans l'app unique `symetries` (`src/`, `tools/`). L'API de bibliothèque du package `figures` s'étend : 6 figures de la famille `monstres`, chacune avec un champ `blood` (`'violet'`, `'rouge'` ou `'aucun'`). Une figure sans champ `blood` est un cas distinct, lu par coupe-sabre comme violet par défaut. `geom` et `modes` lisent `figures`, rien ne pointe vers lui depuis l'extérieur de l'app.

## Documentation updates

- change le nombre de figures et la liste des familles dans `CLAUDE.md` (Architecture, `figures.js`) — why: la famille rock `monstres` s'ajoute ; annoncer le total une fois les trois familles de l'epic livrées, pas 50, qui n'est vrai que si cette story est livrée seule.

## Dependencies

- Dep 1: figures-details, les éléments dessinés comptent pour les axes, le centre et le pliage.
