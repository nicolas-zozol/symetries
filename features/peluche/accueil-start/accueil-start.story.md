---
lastUpdate: '2026-12-10'
feature: accueil-start
infix: ACCUEILSTART
status: SUBMITTED
statusDate: '2026-12-11'
commit: '50fc4d2'
resolved: '2026-12-10'
---

# Story : Accueil qui ne se ferme jamais seul

## Story

En tant qu'élève de 5e, je veux un écran d'accueil qui reste là jusqu'à ce que je touche « C'est parti ! », où je choisis ma famille (Kawaii ou Rock), afin d'entrer dans l'appli quand je suis prête, dans le thème que j'aime.

## Context & goal

Le splash (`src/splash.js`, `src/splash.css`) est devenu l'accueil : il ne se ferme plus qu'au toucher de « C'est parti ! », après le choix de la famille Kawaii ou Rock et une jauge d'étapes réelles, plafonnée à 15 s. La musique du thème se prolonge dans l'appli. Le fichier reste unique et autonome ; les textes nouveaux sont traduits en anglais et en espagnol.

## Livré

### Requirements

- R-ACCUEILSTART-01 : l'accueil ne se ferme que par le toucher de « C'est parti ! ». La durée minimale de 3 s, le délai après un toucher, l'attente des polices et la fermeture forcée à 15 s sont supprimés (`MIN`, `HOLD`, `FONT_CAP`, `maybeFinish`).
- R-ACCUEILSTART-02 : de haut en bas : logo, image `.sp-fold` (le cœur Kawaii ou l'étoile Rock qui se plie, déjà dans le splash, qui change avec la tuile ; pas les mascottes, dessinées par le bundle absent au premier affichage), « Choisis ta famille », tuiles Kawaii et Rock (`[data-sp-skin]`, `role=radio`), bouton principal `#spGo`, puis une ligne `#spInstall` et `#spSound`. Barre `.sp-bar` et messages `#spMsg` supprimés.
- R-ACCUEILSTART-03 : cibles ≥ 44 px, libellés sur une ligne ; tout tient sur iPhone SE dans les deux thèmes et les trois langues.
- R-ACCUEILSTART-04 : l'accueil s'affiche aussi en mode installé. Il n'existe qu'au chargement de la page : un retour de l'arrière-plan (bfcache, `visibilitychange`) ne le recrée pas.
- R-ACCUEILSTART-21 : N progresse par étapes réelles pondérées : page peinte 10, bundle exécuté (`window.__app` présent) 70, `prewarm` terminé, résolu ou rejeté, 100. Rien n'avance au temps entre deux étapes.
- R-ACCUEILSTART-22 : N ne recule jamais : une étape ne fait que l'augmenter ; un changement de thème ou l'ouverture de la fiche ne le touchent pas.
- R-ACCUEILSTART-23 : pendant la jauge, `#spGo` affiche « Chargement · N % » (clé `Chargement · {n} %`), rempli à N % par `scaleX(N/100)`, inactif ; un lecteur d'écran lit N (`role=progressbar`, `aria-valuenow`).
- R-ACCUEILSTART-24 : à N = 100, ou 15 s après le début du script du splash si le chargement n'a pas abouti, le bouton devient « C'est parti ! », actif. Après le plafond, le préchauffage continue en arrière-plan sans être attendu.
- R-ACCUEILSTART-25 : la course de 2,5 s sur `prewarm` est supprimée : seul le plafond de 15 s borne l'attente.
- R-ACCUEILSTART-41 : le toucher de « C'est parti ! » entre une seule fois (drapeau), émet `splashdone` et pose `__splashDone` à l'instant, puis fond le splash et le retire du DOM. Pendant le fondu, le splash absorbe encore les touchers : un second toucher n'ouvre rien sur l'accueil des modes.
- R-ACCUEILSTART-42 : ce toucher est un geste audio : la boucle du thème démarre si elle ne jouait pas et que le son n'est pas coupé, puis passe à l'appli par `app.adoptMusic`. Le `music.stop(1.4)` de la sortie est supprimé.
- R-ACCUEILSTART-43 : sur l'accueil des modes, la boucle suit le thème (`.skin-switch`) et le bouton son ; le premier `app.go` l'arrête en fondu de 1,4 s, sans retour dans la session.
- R-ACCUEILSTART-44 : après l'entrée, le splash ne capte plus `beforeinstallprompt` (comportement actuel).
- R-ACCUEILSTART-61 : toucher une tuile change tout de suite `body[data-skin]`, `meta[name=theme-color]`, l'image et la boucle si elle joue, sans attendre la jauge ; `app.applySkin` est appelé si le bundle a tourné.
- R-ACCUEILSTART-62 : `symstars:skin` mémorise la tuile, Kawaii si la clé est absente ou invalide ; `symstars:muted` garde l'état du son d'un lancement à l'autre.
- R-ACCUEILSTART-63 : `#spInstall` garde son comportement (invite native, sinon fiche `#spSheet`) jusqu'à la livraison de `tuto-installation`, et reste absent en mode installé. Ouvrir ou fermer la fiche n'entre pas et ne ferme pas l'accueil.
- R-ACCUEILSTART-81 : chaque phrase nouvelle (« Choisis ta famille », « Chargement · {n} % ») est écrite en français et traduite dans `src/i18n/en.json` et `src/i18n/es.json` ; les phrases retirées (messages de chargement, « Choisis ton style ») sont supprimées des dictionnaires.
- R-ACCUEILSTART-82 : `tests/lib.cjs` expose `enterApp(page)` ; `fastSplash`, `splashGone` et `__splashMinMs` disparaissent ; chaque parcours entre par « C'est parti ! ».
- R-ACCUEILSTART-83 : `splash.cjs` vérifie l'accueil toujours affiché après 60 s d'horloge simulée, sans attente réelle.

### Acceptance Criteria

- AC-ACCUEILSTART-1 : Given l'appli entièrement chargée, When je ne touche rien pendant au moins 60 s, Then l'accueil est toujours affiché et aucune scène ne s'ouvre.
- AC-ACCUEILSTART-2 : Given le chargement en cours, When je regarde le bouton principal, Then il affiche « Chargement · N % », rempli à N %, N ne recule jamais, et le toucher ne fait rien.
- AC-ACCUEILSTART-3 : Given le chargement terminé, When le bouton principal change, Then il affiche « C'est parti ! », actif (aussi après 15 s si le chargement n'aboutit pas), et le toucher m'amène une seule fois, même doublé, à l'accueil des modes dans le thème choisi, avec la musique du thème si elle n'est pas coupée.
- AC-ACCUEILSTART-4 : Given l'accueil, When je touche la tuile Kawaii ou la tuile Rock, Then le thème de l'écran (couleurs, mascotte, et musique du thème si elle joue) change immédiatement, sans attendre la fin du chargement.
- AC-ACCUEILSTART-5 : Given un choix de famille déjà fait, When je relance l'appli, Then la tuile choisie est pré-sélectionnée, et au tout premier lancement c'est Kawaii.
- AC-ACCUEILSTART-6 : Given l'appli non installée, When je touche « Installer l'appli », Then le panneau d'installation s'ouvre par-dessus l'accueil, et le bouton est absent quand l'appli tourne déjà installée.
- AC-ACCUEILSTART-7 : Given les cas limites, When ils sont rejoués, Then un thème choisi pendant la jauge se retrouve sur « C'est parti ! » sans remise à zéro de la progression ; ouvrir ou fermer le panneau d'installation ne lance ni ne ferme l'accueil ; l'accueil s'affiche aussi quand l'appli est installée, et ne revient pas après un retour de l'arrière-plan ; couper la musique est conservé au prochain lancement ; les textes anglais et espagnol, sans phrase française à l'écran, tiennent sans débordement sur iPhone SE dans les deux thèmes.

## Boundaries

Aucune API entre apps ou modules n'est créée ni modifiée : tout reste dans l'app `symetries` (`src/splash.*`, `src/i18n/`). Les globales de `window` entre le splash et le bundle (`window.__app`) portent le contrat splash vers appli.

## Décisions

- 2026-12-11 — Soumise avec l'implémentation 50fc4d2 (code en 837d2c8). Pourquoi : suite complète verte (17/17), revue sans objection.

## Documentation updates

- changé la section « Chargement (splash) et PWA » dans `CLAUDE.md` : le splash ne se ferme plus seul, le choix de famille et la jauge remplacent la barre et la durée minimale ; `app.adoptMusic` ajouté au contrat
- changé la description des parcours `splash.cjs` et `i18n.cjs` et de `tests/lib.cjs` (`enterApp`) dans `CLAUDE.md` (section Tests)
