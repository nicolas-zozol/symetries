---
lastUpdate: '2026-12-10'
feature: famille-peluches
infix: VELOURS
status: ACTIVE
dependsOn: figures-details
reintegration: '2026-12-10'
---

# Story : Famille kawaii Peluches en velours brodé

## Story

En tant qu'élève de 5e en thème kawaii, je veux une famille de peluches en velours brodé, dont deux pièges, afin de chercher des axes et des centres de symétrie sur des figures qui me plaisent.

## Contexte & objectif

La famille Peluches est la seule du thème kawaii qui reprend le style retenu du canvas : velours brodé, reflet satiné en miroir, yeux, nez et bouches pris dans un kit de pièces. La source est H-002 (`handoff/symetries/H-002-peluches-velours-brode-2026-12-06.md`), qui remplace H-001 §A en entier : rendu, liste et critères. Le poil et les six peluches de H-001 ne sont pas faits. Réf : Gap-PELUCHES-1, Gap-PELUCHES-2.

Références visuelles : `canvas/KitVelours.dc.html`, `canvas/assets/velours-*.svg`, `kit-oeil-*`, `kit-nez-*`, `kit-bouche-*`. Ce sont des dessins, pas les figures du jeu : chaque figure est redéfinie avec une géométrie exactement symétrique. `StylesPeluches.dc.html` est du contexte : seul le style 1 est retenu, rien des styles 2 à 5. Tout est fait dans cette itération, sans découpage. Réf : OQ-PELUCHES-3.

La story attend `figures-details` : yeux, nez, bouche, joues et taches comptent pour les axes, le centre et le pliage. Le déblocage des peluches par scène et par étoiles relève de `progression-familles` ; l'accueil kawaii à 3 têtes en velours n'est pas dessiné (H-002, En attente), l'accueil actuel reste.

La famille a sa propre clé `peluche`, distincte de `kawaii` : une pastille dans la galerie de l'Atelier en thème kawaii, masquée en thème rock, absente du Cahier d'exos. Le Cahier ne pioche que dans les familles qu'il liste déjà, exactement ses figures actuelles : aucune nouvelle famille n'y entre. Réf : OQ-VELOURS-1.

## Liste des figures

- Symétriques, 1 axe vertical, pas de centre : bubble tea (niveau 1, 6 perles par paires, paille centrée), nounours (1), chat blanc (1, collier et grelot centrés), panda (2), mochi en dôme (2), dumpling avec chignon (2).
- Piège chat tricolore (niveau 3, 0 axe, pas de centre) : le chat blanc avec une oreille et une tache orange à gauche, une oreille et une tache grise à droite.
- Piège mochi clin d'œil (niveau 3, 0 axe, pas de centre) : le mochi avec un œil perle et un œil étoile.
- Combinaisons yeux / nez / bouche : voir le tableau de H-002 §C, repris tel quel.
- Kit : 6 yeux (brodé, perle, étoile, rieur, chevron, panda), 5 nez (truffe, chat, ours, point, bec), 6 bouches (fil, ouverte, w, ours, oméga, o). Chevron, point, bec et o ne servent à aucune des 8 figures et existent quand même.

## Acceptance Criteria

- AC-VELOURS-1 : Étant donné le thème kawaii, Quand l'élève ouvre la famille Peluches, Alors elle voit les 8 figures de la liste, aux niveaux 1, 1, 1, 2, 2, 2, 3, 3, avec leurs noms et leurs notes de correction.
- AC-VELOURS-2 : Étant donné une peluche symétrique, Quand l'élève cherche ses axes et son centre, Alors elle en trouve exactement un, vertical, et pas de centre ; yeux, nez, bouche, joues et taches comptent dans ce calcul, les coutures pointillées, étincelles et reflets décoratifs non.
- AC-VELOURS-3 : Étant donné une peluche, Quand elle est affichée, Alors le corps est en velours brodé au contour net, sans poil qui dépasse, avec deux reflets satinés en miroir en haut, et retourner la figure en miroir sur son axe vertical ne change pas le rendu, à une petite tolérance près qui absorbe le crénelage et le grain (pièges exceptés). Réf : OQ-VELOURS-2.
- AC-VELOURS-4 : Étant donné le kit de 17 pièces, Quand chaque pièce est posée tour à tour sur une figure d'essai hors du jeu, Alors la figure prend la pièce sans autre modification et garde 1 axe, nez et bouche restent centrés sur l'axe, et chaque paire d'yeux en miroir sur un corps symétrique garde 1 axe ; les pièces qu'aucune des 8 figures n'emploie sont couvertes de la même façon.
- AC-VELOURS-5 : Étant donné un piège, Quand l'élève plie la figure sur l'axe vertical, Alors le pliage montre ce qui ne se recouvre pas (œil étoile sur œil perle, oreille orange sur oreille grise) et le verdict est « faux » ; en Idol Stage, « Aucun axe ! » est la bonne réponse et ne coûte aucune vie.
- AC-VELOURS-6 : Étant donné la langue anglaise ou espagnole, Quand l'élève ouvre les peluches, Alors noms, notes de correction et nom de famille sont traduits, les notes nomment ce qui donne ou casse l'axe (oreilles de deux couleurs, deux yeux différents), tiennent sur un téléphone, et le build ne signale aucune phrase manquante.
- AC-VELOURS-7 : Étant donné les cas limites, Quand ils sont rejoués, Alors aucune peluche n'apparaît en thème rock, y compris quand l'élève quitte l'Atelier sur la pastille Peluches en kawaii puis passe en rock (la galerie montre toutes les figures, sans peluche) ; le Cahier d'exos ne contient aucune peluche ; aucune peluche n'est atteignable avant la scène 3, pièges compris ; aucun reflet n'existe d'un seul côté, ni dans les yeux ni sur le corps ; les deux pièges donnent 0 axe ; sur une peluche symétrique, un tracé diagonal ou horizontal échoue visiblement (yeux, nez et bouche ne coïncident pas, même si la silhouette coïncide, comme le dôme du mochi plié à l'horizontale).

## Boundaries

Aucune API entre apps ou modules créée, modifiée ou supprimée : tout reste dans l'app unique `symetries` (`src/`, `tools/`). Le rendu est généré par le code, sans image ni fichier externe.

## Documentation updates

- change le nombre de figures et la liste des familles dans CLAUDE.md — why: la famille Peluches et le kit de pièces s'ajoutent aux 44 figures.
- change le rendu des peluches dans handoff/symetries/JOURNAL.md — why: H-002 est porté dans le code, à noter dans « Changements venus du code ».

## Dependencies

- Dep 1: figures-details (calcul de symétrie et pliage des éléments dessinés).
- Dep 2: progression-familles gère le déblocage par scène et par étoiles, hors de cette story.
