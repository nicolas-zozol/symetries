---
lastUpdate: '2026-12-11'
feature: tuto-installation
infix: TUTOINSTALL
status: SUBMITTED
statusDate: '2026-12-11'
commit: '9dda810'
dependsOn: accueil-start
resolved: '2026-12-10'
---

# Story : Panneau d'installation de l'appli par plateforme

## Story

En tant qu'élève de 5e, je veux un panneau qui m'explique comment installer l'appli sur mon téléphone ou mon ordinateur afin de la retrouver en plein écran, même sans réseau.

## Contexte & objectif

« Installer l'appli » ouvre un panneau qui monte du bas, avec les onglets iPhone, Android et Ordinateur, ouvert sur l'appareil détecté (H-001 §H). Il remplace la fiche générique de l'accueil ; l'onglet Ordinateur et la version artefact claude.ai à une ligne viennent des propositions adoptées d'OQ-PELUCHES-4.

## Livré

### Requirements

- R-TUTOINSTALL-01 : A tap on the install button of the accueil always opens the panel, whatever the place; the tap no longer calls the system dialog directly.
- R-TUTOINSTALL-02 : The panel rises from the bottom over the dimmed accueil (`.sp-sheet` backdrop, `.sp-card` with `spUp`), inside `#splash`, and replaces the help sheet.
- R-TUTOINSTALL-03 : In place `browser`, the panel shows the title, the explanation sentence, the tabs iPhone, Android, Ordinateur and « Plus tard »; each opening starts on the session tab, else on the detected tab; a tap on another tab switches.
- R-TUTOINSTALL-06 : The tab chosen by a tap is remembered for the session: reopening the panel, or opening it on the page of another language in the same browser tab, starts on it; a rotation keeps the open panel on its tab. Storage refused: the detected tab, no error.
- R-TUTOINSTALL-04 : « Plus tard », a tap on the backdrop and an accepted install close the panel; closing neither finishes the accueil, nor changes theme or music; focus returns to the install button when it still exists.
- R-TUTOINSTALL-05 : The card height is that of the tallest pane: switching tabs does not move the card. In landscape the card keeps `max-height: 92dvh` and scrolls inside.
- R-TUTOINSTALL-21 : The iPhone pane shows the three numbered steps of the story with their sub-lines, a down arrow towards the Safari toolbar, and the Chrome-on-iPhone note.
- R-TUTOINSTALL-22 : The Android pane shows « Installer maintenant », its confirmation line and « Le bouton ne marche pas ? » only when `canPromptNow()` is true at opening; then the two manual steps and the Samsung Internet note.
- R-TUTOINSTALL-23 : The Ordinateur pane shows the Chrome/Edge line and the Safari-on-Mac line in the step layout; with `firefoxDesktop`, the Firefox line replaces both.
- R-TUTOINSTALL-24 : The Ordinateur pane also shows « Installer maintenant » when `canPromptNow()` is true, with the rules of the Android pane (R-TUTOINSTALL-43); its two lines stay below.
- R-TUTOINSTALL-25 : Each step has an inline SVG icon in a square filled with the skin accent (pink in kawaii); no image file, no network call.
- R-TUTOINSTALL-41 : `installSource()` holds the last `beforeinstallprompt` event (`preventDefault()` kept); `promptNow()` consumes it.
- R-TUTOINSTALL-42 : Outcome `accepted`, or the `appinstalled` event: the `onInstalled` callbacks run once, the panel closes, the accueil removes its install button, so the panel cannot reopen.
- R-TUTOINSTALL-43 : Outcome `dismissed` or `unavailable`: the panel stays open, « Installer maintenant » is hidden, « Le bouton ne marche pas ? » and the manual steps stay until the panel closes.
- R-TUTOINSTALL-44 : `stop()` removes the `beforeinstallprompt` listener when the accueil closes, as the splash does today when it finishes.
- R-TUTOINSTALL-61 : Place `artifact`: the panel shows only the line « Ouvre www.robusta.build/math/symetries pour l'installer » and « Copier le lien »; it closes on the backdrop.
- R-TUTOINSTALL-62 : « Copier le lien » copies `PWA_URL`, the page of the current language (`urlOf(code)`, already injected as `__PWA_URL__`); success changes the button label to « Lien copié ! »; when clipboard and fallback both fail, the full address appears in a selectable line (`user-select: all`).
- R-TUTOINSTALL-63 : Place `inapp`: the panel shows the title, the line « Ouvre cette page dans Safari ou Chrome pour l'installer. » and « Plus tard »; no tab, no step, no direct install.
- R-TUTOINSTALL-64 : A top-level page outside https (`file://`, `http://`) is place `browser`: tabs and steps, no « Installer maintenant », since no event fires there.
- R-TUTOINSTALL-81 : Every static text of the panel is a French `[[…]]` sentence in `src/index.html`; the only script text is the copy confirmation, `tr('Lien copié !')` in `src/splash.js`. Each one is translated in `src/i18n/en.json` and `src/i18n/es.json` with the story's translations, except « Copier le lien » and « Lien copié ! », which reuse the sentences and translations of the share sheet (`src/main.js`), unchanged. `tools/build.mjs` does not change.
- R-TUTOINSTALL-82 : The sentences of the old help sheet that no other file uses are removed from both dictionaries: the five iPhone and Android step sentences, « Ici, l'appli ne peut pas s'installer… », « Ouvrir la version à installer », « Copier », « Copié ! », « Puis, là-bas : ». « Copie impossible » stays, `src/main.js` uses it.
- R-TUTOINSTALL-83 : DOM only: no `alert`, `confirm`, `window.open`; clipboard calls in `try/catch`; targets of at least 44 px; tab labels and buttons `white-space: nowrap`; tabs with `role=tablist`, `tab`, `tabpanel` and `aria-selected`.
- R-TUTOINSTALL-84 : Styles in `src/splash.css`, classes prefixed `sp-`, both skins; no `data-icon`, `.sound-btn` or `.skin-switch` in the panel.
- R-TUTOINSTALL-85 : `window.__splash` gains `installPlace()` and `installTab()`; the help-sheet checks of `tests/splash.cjs` move to `tests/install.cjs`, run by `npm test` (`test:install`).

### Acceptance Criteria

- AC-TUTOINSTALL-1 : Given l'accueil affiche « Installer l'appli », When l'élève le touche, Then le panneau monte du bas par-dessus l'accueil assombri, avec le titre, la phrase d'explication, les trois onglets et « Plus tard ».
- AC-TUTOINSTALL-2 : Given le panneau s'ouvre, When l'appareil est un iPhone ou un iPad (Safari), un téléphone Android ou un ordinateur, Then l'onglet correspondant est ouvert par défaut (iPhone pour un iPad, les étapes sont les mêmes) et l'élève peut passer à un autre onglet.
- AC-TUTOINSTALL-3 : Given l'onglet iPhone, When il est affiché, Then il montre les trois étapes illustrées (Partager, Sur l'écran d'accueil, Ajouter), la flèche vers le bas et la note pour Chrome sur iPhone.
- AC-TUTOINSTALL-4 : Given l'onglet Android sur Chrome qui propose l'installation directe, When l'élève touche « Installer maintenant », Then la fenêtre d'installation du système s'ouvre ; installation réussie, le panneau se ferme ; fenêtre refusée, le panneau reste ouvert et les étapes à la main restent lisibles sous « Le bouton ne marche pas ? ».
- AC-TUTOINSTALL-5 : Given l'onglet Ordinateur, When il est affiché, Then il donne l'icône d'installation à droite de la barre d'adresse pour Chrome et Edge, et Fichier puis « Ajouter au Dock » pour Safari sur Mac ; sur Firefox, il dit qu'il faut ouvrir la page dans Chrome, Edge ou Safari au lieu d'une étape qui n'existe pas.
- AC-TUTOINSTALL-6 : Given la version artefact claude.ai, When l'élève touche « Installer l'appli », Then le panneau n'affiche que la ligne « Ouvre www.robusta.build/math/symetries pour l'installer » et « Copier le lien », qui copie l'adresse de la page de la langue courante et le confirme ; une copie refusée par le navigateur laisse l'adresse visible et sélectionnable.
- AC-TUTOINSTALL-7 : Given les cas limites, When ils sont rejoués, Then l'installation directe indisponible (Safari, Firefox, hors https) cache « Installer maintenant » et ne laisse que les étapes ; dans le navigateur intégré de WhatsApp ou d'Instagram, le panneau dit d'ouvrir la page dans Safari ou Chrome, sans étapes trompeuses ; « Plus tard », le fond assombri ou une installation réussie ferment le panneau sans rien changer à l'accueil ; l'appli déjà installée garde « Installer l'appli » caché, donc le panneau ne se rouvre pas ; un changement de langue ou une rotation du téléphone garde l'onglet ouvert sans débordement ; en anglais et en espagnol, aucune phrase française n'apparaît et les libellés ne débordent pas sur iPhone SE.

## Boundaries

Aucune API entre apps ou modules n'est créée ni modifiée : le panneau reste dans l'app unique `symetries`, derrière le bouton « Installer l'appli » de l'accueil. Son code vit dans le script du splash (`src/splash.js`, préfixe `sp-`) ; `window.__splash` gagne `installPlace()` et `installTab()`, lus par les tests.

## Décisions

- 2026-12-11 — Le panneau remplace la fiche `#spSheet` ; l'onglet choisi est gardé pour la session (`symstars:installTab`). Why: rouvrir ou changer de langue ne doit pas faire perdre l'onglet.

## Documentation updates

- changed la section « Chargement (splash) et PWA », bouton « Installer l'appli » in CLAUDE.md
- changed la liste des parcours de tests in CLAUDE.md §Tests (`tests/install.cjs`)
- changed les textes du panneau (en, es) in src/i18n/en.json et src/i18n/es.json (livré avec le code)

## Dependencies

- Dep 1: accueil-start — le panneau s'ouvre depuis son bouton « Installer l'appli » (livré).
