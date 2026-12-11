---
lastUpdate: '2026-12-11'
epic: peluche
infix: PELUCHES
version: V2
---

# Epic : Peluche, nouvelles familles de figures, rendu rock et accueil

## Epic

En tant qu'élève de 5e, je veux de nouvelles familles de figures (peluches et fruits en kawaii, monstres en rock), un rendu rock plus spectaculaire (sabre, lance) et un accueil qui ne démarre pas tout seul, afin de rester motivée pour chercher des axes et des centres de symétrie, et d'installer l'appli facilement.

## Contexte & architecture cible

- Cette itération porte dans le code le travail du canvas de design, jamais implémenté : handoff H-001 (émis le 2026-12-04, statut `issued`), planches A à H. Dernier commit avant l'epic : `bfd11d1`. Aucune peluche, aucun fruit, aucun monstre dans `src/figures.js`.
- H-001 : `handoff/symetries/H-001-peluches-monstres-accueil-2026-12-04.md`, journal `handoff/symetries/JOURNAL.md`, planches et SVG de référence dans `handoff/symetries/canvas/`.
- Deux planches ajoutées au canvas après H-001 n'ont aucun handoff : « 5 styles de peluches » et « Kit velours brodé » (marquée « style retenu »). Le kit contredit H-001 §A : velours brodé au lieu du poil, autre liste de peluches (bubble tea, mochi, chat blanc, panda, nounours, dumpling), reflets des yeux centrés. Un handoff H-002 reste à émettre depuis le canvas (skill design-handoff, côté canvas).
- Contraintes du projet : un seul fichier HTML sans ressource externe (rendu généré par le code), figures exactement symétriques (axes sur des multiples de 0,5°, `npm run figures` obligatoire), thèmes `kawaii` et `rock`, textes en français traduits en anglais et espagnol (le build échoue sur une phrase manquante).
- Les figures sont des `parts:[{outer, holes}]`. Yeux, larmes, étoiles et graines doivent compter pour la symétrie : le calcul de `tools/compute.mjs` et le rendu du pliage doivent les prendre en compte, pas seulement le contour.

## Boundaries

L'epic ne crée ni ne modifie aucune API entre apps ou modules : tout se passe à l'intérieur de l'app unique `symetries` (`src/`, `tools/`).

## Done

- [figures-details](figures-details/figures-details.story.md) — Les éléments dessinés (yeux, larmes, graines, étoiles) comptent pour axes, centre, pliage et planche de contrôle — submitted
- [famille-fruits](famille-fruits/famille-fruits.story.md) — Famille kawaii Fruits : 6 figures, reflet toujours sur un axe, graines comptées — submitted
- [famille-monstres](famille-monstres/famille-monstres.story.md) — Famille rock Monstres : 6 figures cernées de noir, sang violet ou rouge sans effet — submitted
- [famille-peluches](famille-peluches/famille-peluches.story.md) — Famille kawaii Peluches en velours brodé, selon H-002 : 8 figures dont 2 pièges — submitted

## To do

- [coupe-sabre](coupe-sabre/coupe-sabre.story.md) — Rock, scène 2 et Atelier débloqué : coupe au sabre, sang cartoon, séquence de 1500 ms — design-file
- [lance-centre](lance-centre/lance-centre.story.md) — Rock : la lance remplace la punaise du calque et du centre, Atelier et Idol Stage — design-file
- [progression-familles](progression-familles/progression-familles.story.md) — Déblocage des familles par scène et par étoiles, bandeau « Nouvelle famille », cadenas de l'Atelier — design-file
- [accueil-start](accueil-start/accueil-start.story.md) — Accueil qui ne se ferme jamais seul : choix de famille, jauge puis « C'est parti ! » — design-file
- [tuto-installation](tuto-installation/tuto-installation.story.md) — Panneau d'installation de la PWA par plateforme, ouvert depuis « Installer l'appli » — design-file

## Décisions structurantes

- 2026-12-10 — L'itération s'appelle peluche et porte H-001 (planches A à H) ainsi que, après H-002, le style retenu du canvas pour les peluches. Pourquoi : demande de Nicolas ; le canvas n'a jamais été implémenté.
- 2026-12-10 — Les traductions en anglais et en espagnol sont faites dans chaque story, avec les mêmes dictionnaires `src/i18n/*.json`. Pourquoi : le build échoue sur une phrase manquante ; une story ne peut pas être livrée sans.
- 2026-12-10 — `figures-details` est une story à part, avant toute famille. Pourquoi : les trois familles dépendent du même calcul de symétrie des éléments dessinés, et c'est le point technique le plus risqué.
- 2026-12-10 — Les SVG de `handoff/symetries/canvas/assets/` sont la référence visuelle, jamais les figures du jeu ; chaque figure est redéfinie dans `src/figures.js` avec une géométrie exactement symétrique. Pourquoi : règle de H-001 et contrainte de `tools/compute.mjs`.
- 2026-12-10 — Le Cahier d'exos ne change pas, et les données d'exemple du canvas (chrono, scores, combo, pourcentage) ne sont pas reprises. Pourquoi : « Ne pas faire » de H-001.
- 2026-12-10 — Ordre d'exécution : fondation, familles sans dépendance externe (fruits, monstres), peluches une fois H-002 émis, rendu rock, progression, puis accueil et tuto. Pourquoi : la story des peluches est la seule bloquée par un document externe ; le reste avance sans l'attendre.
- 2026-12-10 — `famille-peluches` suit H-002 (`handoff/symetries/H-002-peluches-velours-brode-2026-12-06.md`), qui remplace H-001 §A : velours brodé, liste et critères du kit. Le poil et les six peluches de H-001 ne sont pas faits. Pourquoi : le kit est le style retenu du canvas, plus récent que H-001. Réf : Gap-PELUCHES-1
- 2026-12-10 — H-002 est déposé : `famille-peluches` n'attend plus que `figures-details`. Pourquoi : le handoff fournit la référence visuelle et la liste des figures. Réf : Gap-PELUCHES-2
- 2026-12-10 — Tout H-001 (A à H) est dans cette itération, sans découpage : sabre, lance et tuto restent dans l'epic. Pourquoi : décision de Nicolas. Réf : OQ-PELUCHES-3
- 2026-12-10 — Les propositions « En attente » de H-001 sont adoptées dans `tuto-installation` : onglet Ordinateur (Chrome/Edge, Safari Mac) et panneau à une ligne avec Copier le lien dans l'artefact claude.ai. Pourquoi : elles couvrent l'ordinateur et l'artefact où rien ne s'installe. Réf : OQ-PELUCHES-4
- 2026-12-10 — La couleur du sang d'un monstre est un champ `blood` : `violet`, `rouge` ou `aucun` explicite (citrouille) ; une valeur absente se lit violet. Porté par `famille-monstres` et `coupe-sabre`. Pourquoi : arbitrage boss atw (Gap-COUPESABRE-3), sans effet sur les axes. Réf : OQ-MONSTRES-3

## Hors scope

- Le Cahier d'exos (aucune des familles n'y entre).
- Le cercle (infinité d'axes), absent des exercices.
- Les personnages existants : pas de créature de Frankenstein des films, pas de personnages de la famille Addams.
- Sang en thème kawaii, gore réaliste.
- Test sur un vrai téléphone et publication de la version artefact claude.ai : hors de l'epic, à faire à la fin.
