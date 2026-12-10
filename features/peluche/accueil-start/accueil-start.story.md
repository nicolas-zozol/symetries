---
lastUpdate: '2026-12-10'
feature: accueil-start
infix: ACCUEILSTART
status: ACTIVE
resolved: '2026-12-10'
---

# Story : Accueil qui ne se ferme jamais seul

## Story

En tant qu'élève de 5e, je veux un écran d'accueil qui reste là jusqu'à ce que je touche « C'est parti ! », où je choisis ma famille (Kawaii ou Rock), afin d'entrer dans l'appli quand je suis prête, dans le thème que j'aime.

## Context & goal

- Aujourd'hui le splash (`src/splash.js`, `src/splash.css`) passe tout seul à l'appli une fois chargé, avec un choix de thème en petit et une barre de chargement. Source : H-001 §G, planches `SplashKawaii.dc.html` et `SplashRock.dc.html`, note « Accueil » de `canvas.json`.
- Nouveau parcours, de haut en bas : logo, mascotte, « Choisis ta famille » avec deux grosses tuiles Kawaii et Rock, bouton principal (jauge puis « C'est parti ! »), puis une ligne « Installer l'appli » et bouton musique.
- Le bouton « Installer l'appli » ouvre le panneau de la story `tuto-installation` ; tant qu'elle n'est pas livrée, il garde la fiche actuelle.
- Indépendante des familles de figures (aucune dépendance). Le fichier reste unique et autonome, sans ressource externe ; l'accueil kawaii en 3 têtes de velours n'est pas dessiné : H-002 (En attente) demande de garder l'image actuelle du dépôt, hors story.
- La jauge repose sur des étapes réelles pondérées (page peinte, bundle lancé, préchauffage terminé), monotone, jamais inventée au temps. Après un plafond de 15 s le bouton passe à « C'est parti ! » et l'appli s'ouvre sans préchauffage : l'élève n'est jamais enfermée sur un appareil lent.
- Le toucher de « C'est parti ! » est le premier geste audio : la musique du thème se prolonge dans l'appli selon l'état coupé ou non. L'événement `splashdone` est émis à ce toucher.
- Les textes nouveaux sont traduits en anglais et en espagnol dans cette story (dictionnaires `src/i18n/*.json`). Ne pas reprendre les données d'exemple du canvas.

## Acceptance Criteria

- AC-ACCUEILSTART-1 : Given l'appli entièrement chargée, When je ne touche rien pendant au moins 60 s, Then l'accueil est toujours affiché et aucune scène ne s'ouvre.
- AC-ACCUEILSTART-2 : Given le chargement en cours, When je regarde le bouton principal, Then il affiche « Chargement · N % », rempli à N %, N ne recule jamais, et le toucher ne fait rien.
- AC-ACCUEILSTART-3 : Given le chargement terminé, When le bouton principal change, Then il affiche « C'est parti ! », actif (aussi après 15 s si le chargement n'aboutit pas), et le toucher m'amène une seule fois, même doublé, à l'accueil des modes dans le thème choisi, avec la musique du thème si elle n'est pas coupée.
- AC-ACCUEILSTART-4 : Given l'accueil, When je touche la tuile Kawaii ou la tuile Rock, Then le thème de l'écran (couleurs, mascotte, et musique du thème si elle joue) change immédiatement, sans attendre la fin du chargement.
- AC-ACCUEILSTART-5 : Given un choix de famille déjà fait, When je relance l'appli, Then la tuile choisie est pré-sélectionnée, et au tout premier lancement c'est Kawaii.
- AC-ACCUEILSTART-6 : Given l'appli non installée, When je touche « Installer l'appli », Then le panneau d'installation s'ouvre par-dessus l'accueil, et le bouton est absent quand l'appli tourne déjà installée.
- AC-ACCUEILSTART-7 : Given les cas limites, When ils sont rejoués, Then un thème choisi pendant la jauge se retrouve sur « C'est parti ! » sans remise à zéro de la progression ; ouvrir ou fermer le panneau d'installation ne lance ni ne ferme l'accueil ; l'accueil s'affiche aussi quand l'appli est installée, et ne revient pas après un retour de l'arrière-plan ; couper la musique est conservé au prochain lancement ; les textes anglais et espagnol, sans phrase française à l'écran, tiennent sans débordement sur iPhone SE dans les deux thèmes.

## Boundaries

Aucune API entre apps ou modules n'est créée ni modifiée : tout reste dans l'app `symetries` (`src/splash.*`, `src/i18n/`).

## Documentation updates

- change la section « Chargement (splash) et PWA » dans `CLAUDE.md` — why : le splash ne se ferme plus seul, le choix de famille et la jauge remplacent la barre et la durée minimale.
- change la description des parcours `splash.cjs` et `i18n.cjs` dans `CLAUDE.md` (section Tests) — why : ils vérifient maintenant le bouton « C'est parti ! » et les textes en anglais et espagnol.
