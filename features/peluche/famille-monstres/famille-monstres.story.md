---
lastUpdate: '2026-12-10'
feature: famille-monstres
infix: MONSTRES
status: ACTIVE
dependsOn: figures-details
---

# Story : Famille rock Monstres

## Story

En tant qu'élève de 5e en thème rock, je veux de nouvelles figures de monstres, drôles et jamais glauques, afin de chercher des axes et un centre sur des personnages qui me motivent, avec des pièges où l'œil ou la balafre cassent la symétrie.

## Contexte & objectif

Le thème rock n'a que des figures géométriques, des lettres et des rosaces. H-001 §C ajoute 6 monstres originaux, cernés de noir, avec une lueur rouge. Les dessins de `handoff/symetries/canvas/assets/monstre-*.svg` et la planche `canvas/Monstres.dc.html` sont la référence visuelle, pas les figures du jeu.

Cette story livre les figures, leurs notes de correction et leurs traductions. Elle suppose que les éléments dessinés (yeux, coutures, balafre, crocs) comptent déjà pour les axes, le centre et le pliage (story figures-details). Le sang animé à la coupe relève de coupe-sabre, le déblocage par scène et par étoiles de progression-familles.

## Les six monstres

- Chauve-souris : 1 axe, pas de centre, niveau 1, sang violet.
- Citrouille tordue : 0 axe, pas de centre, niveau 2, aucun sang. Piège : les yeux sont symétriques, le sourire de travers non.
- Le rapiécé : 1 axe, pas de centre, niveau 2, sang violet. Tête ronde, coutures sur le front, deux antennes à étincelles jaunes, tout en miroir.
- Le rapiécé balafré : 0 axe, pas de centre, niveau 3, sang violet. Piège : une balafre sur une seule joue casse l'axe vertical.
- Valet de crocs : 0 axe, 1 centre, niveau 3, sang rouge. Tête en haut et tête en bas, comme une carte.
- Le cerveau : 1 axe, pas de centre, niveau 3, sang violet. Deux hémisphères en miroir, boss final.

## Acceptance Criteria

- AC-MONSTRES-1 : Given le thème rock, When l'élève joue avec les figures de la famille Monstres, Then elle rencontre les 6 monstres ci-dessus, chacun avec son nom, son niveau et le sang de sa couleur (violet, rouge, aucun) comme donnée de la figure.
- AC-MONSTRES-2 : Given les 6 monstres, When `npm run figures` est lancé, Then chacun a exactement le nombre d'axes et la présence de centre listés plus haut ; `npm run sheet` les montre avec leurs axes en pointillés rouges et leur centre en bleu, conformes à la planche.
- AC-MONSTRES-3 : Given le rapiécé balafré, When on le plie sur l'axe vertical du rapiécé, Then la balafre ne recouvre rien, le verdict est « faux » et la différence se voit ; de même pour le sourire de la citrouille tordue.
- AC-MONSTRES-4 : Given le valet de crocs, When l'élève cherche un axe, Then aucun trait n'est validé ; When elle cherche le centre, Then le demi-tour autour du centre est validé.
- AC-MONSTRES-5 : Given un monstre affiché, When on le regarde, Then il est cerné de noir (`#0b0b10`) avec une lueur rouge, et son dessin reprend la forme, les couleurs et la place des yeux de la planche sans être copié depuis le SVG.
- AC-MONSTRES-6 : Given l'anglais ou l'espagnol, When la page est construite et jouée, Then le nom et la note de correction de chaque monstre sont traduits dans `src/i18n/en.json` et `src/i18n/es.json`, le build passe et aucune phrase française n'apparaît à l'écran.
- AC-MONSTRES-7 : Given les cas limites, When ils sont rejoués, Then aucun monstre n'apparaît en thème kawaii ; aucun n'entre dans le Cahier d'exos ; aucun sang n'est dessiné sur la figure avant une coupe ; aucun monstre ne reprend un personnage existant (ni la créature de Frankenstein des films, tête plate et boulons au cou, ni la famille Addams).

## Boundaries

Aucune API entre apps ou modules touchée : tout reste dans l'app unique `symetries` (`src/`, `tools/`).

## Documentation updates

- change le nombre de figures et la liste des familles dans `CLAUDE.md` (Architecture, `figures.js`) — why: le total passe de 44 à 50 et une famille rock s'ajoute.

## Dependencies

- Dep 1: figures-details, les éléments dessinés comptent pour les axes, le centre et le pliage.
