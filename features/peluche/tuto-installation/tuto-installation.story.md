---
lastUpdate: '2026-12-10'
feature: tuto-installation
infix: TUTOINSTALL
status: ACTIVE
dependsOn: accueil-start
reintegration: '2026-12-10'
---

# Story : Panneau d'installation de l'appli par plateforme

## Story

En tant qu'élève de 5e, je veux un panneau qui m'explique comment installer l'appli sur mon téléphone ou mon ordinateur afin de la retrouver en plein écran, même sans réseau.

## Contexte & objectif

Aujourd'hui « Installer l'appli » ouvre l'invite native (Chrome Android) ou une fiche générique, ou renvoie vers l'adresse de la PWA hors https. Il n'y a ni étapes illustrées, ni choix par plateforme. H-001 §H dessine un panneau qui monte du bas, par-dessus l'accueil assombri, avec des onglets iPhone / Android / Ordinateur, ouvert sur l'appareil détecté.

Le panneau s'ouvre depuis le bouton « Installer l'appli » de l'accueil de `accueil-start`, et remplace la fiche actuelle. Les propositions « En attente » de H-001 sont adoptées (OQ-PELUCHES-4 de l'epic) : onglet Ordinateur et version artefact claude.ai. Références : `handoff/symetries/H-001-peluches-monstres-accueil-2026-12-04.md` §H, planches `canvas/InstallIOS.dc.html` et `canvas/InstallAndroid.dc.html`.

## Contenu du panneau

- En-tête : « Installer Symétrie Stars » et « Elle s'ouvrira comme une vraie appli, en plein écran, même sans réseau. »
- Onglets iPhone, Android, Ordinateur ; en bas, le bouton « Plus tard ».
- iPhone : « Partager » (bas de Safari, ou menu ⋯), « Sur l'écran d'accueil », « Ajouter », une flèche pointant vers le bas, une note pour Chrome sur iPhone.
- Android : bouton « Installer maintenant » si le navigateur propose l'installation directe, puis « Le bouton ne marche pas ? » et les étapes à la main (menu ⋮, « Installer l'application » ou « Ajouter à l'écran d'accueil »), une note pour Samsung Internet.
- Ordinateur : Chrome et Edge, l'icône d'installation à droite de la barre d'adresse ; Safari sur Mac, Fichier puis « Ajouter au Dock ». Même mise en forme que les autres onglets.
- Version artefact claude.ai (rien ne s'installe) : le panneau n'a qu'une ligne, « Ouvre www.robusta.build/math/symetries pour l'installer », et un bouton « Copier le lien ».

## Textes et traductions

Les textes sont écrits en français puis traduits dans `src/i18n/en.json` et `src/i18n/es.json` ; le build échoue sinon. Textes repris du canvas, plus les textes nouveaux (Ordinateur, artefact).

- Installer Symétrie Stars : Install Symétrie Stars ; Instalar Symétrie Stars
- Elle s'ouvrira comme une vraie appli, en plein écran, même sans réseau. : It will open like a real app, full screen, even offline. ; Se abrirá como una app de verdad, a pantalla completa, incluso sin conexión.
- Ordinateur : Computer ; Ordenador (iPhone et Android restent tels quels)
- 1. Touche « Partager » : 1. Tap "Share" ; 1. Toca «Compartir»
- En bas de Safari, le carré avec une flèche. S'il n'y est pas, ouvre d'abord le menu ⋯. : At the bottom of Safari, the square with an arrow. If it is missing, open the ⋯ menu first. ; Abajo en Safari, el cuadrado con una flecha. Si no está, abre antes el menú ⋯.
- 2. « Sur l'écran d'accueil » : 2. "Add to Home Screen" ; 2. «Añadir a pantalla de inicio»
- Fais défiler la liste vers le bas et choisis cette ligne. : Scroll down the list and pick this line. ; Baja por la lista y elige esa línea.
- 3. Touche « Ajouter » : 3. Tap "Add" ; 3. Toca «Añadir»
- L'étoile apparaît sur ton écran d'accueil : ouvre l'appli depuis là. : The star appears on your home screen: open the app from there. ; La estrella aparece en tu pantalla de inicio: abre la app desde ahí.
- Dans Chrome sur iPhone : bouton Partager en haut à droite, puis les mêmes étapes. : In Chrome on iPhone: Share button at the top right, then the same steps. ; En Chrome en iPhone: botón Compartir arriba a la derecha y los mismos pasos.
- Installer maintenant : Install now ; Instalar ahora
- Le téléphone te demande de confirmer : touche « Installer ». : Your phone asks you to confirm: tap "Install". ; El teléfono te pide confirmar: toca «Instalar».
- Le bouton ne marche pas ? : Button not working? ; ¿No funciona el botón?
- 1. Ouvre le menu ⋮ : 1. Open the ⋮ menu ; 1. Abre el menú ⋮
- En haut à droite de Chrome. : Top right of Chrome. ; Arriba a la derecha de Chrome.
- 2. « Installer l'application » : 2. "Install app" ; 2. «Instalar aplicación»
- Ou « Ajouter à l'écran d'accueil », selon la version. : Or "Add to Home screen", depending on the version. ; O «Añadir a la pantalla de inicio», según la versión.
- Sur Samsung Internet : menu ☰ en bas, puis « Ajouter la page à » → « Écran d'accueil ». : On Samsung Internet: ☰ menu at the bottom, then "Add page to" → "Home screen". ; En Samsung Internet: menú ☰ abajo, luego «Añadir página a» → «Pantalla de inicio».
- Dans Chrome ou Edge : clique sur l'icône d'installation à droite de la barre d'adresse. : In Chrome or Edge: click the install icon at the right of the address bar. ; En Chrome o Edge: haz clic en el icono de instalación a la derecha de la barra de direcciones.
- Dans Safari sur Mac : menu Fichier, puis « Ajouter au Dock ». : In Safari on Mac: File menu, then "Add to Dock". ; En Safari en Mac: menú Archivo y luego «Añadir al Dock».
- Firefox n'installe pas les applis : ouvre cette page dans Chrome, Edge ou Safari. : Firefox cannot install apps: open this page in Chrome, Edge or Safari. ; Firefox no instala apps: abre esta página en Chrome, Edge o Safari.
- Ouvre cette page dans Safari ou Chrome pour l'installer. : Open this page in Safari or Chrome to install it. ; Abre esta página en Safari o Chrome para instalarla.
- Ouvre www.robusta.build/math/symetries pour l'installer : Open www.robusta.build/math/symetries to install it ; Abre www.robusta.build/math/symetries para instalarla
- Copier le lien : Copy link ; Copiar enlace
- Lien copié : Link copied ; Enlace copiado
- Plus tard : Later ; Más tarde

## Acceptance Criteria

- AC-TUTOINSTALL-1 : Given l'accueil affiche « Installer l'appli », When l'élève le touche, Then le panneau monte du bas par-dessus l'accueil assombri, avec le titre, la phrase d'explication, les trois onglets et « Plus tard ».
- AC-TUTOINSTALL-2 : Given le panneau s'ouvre, When l'appareil est un iPhone ou un iPad (Safari), un téléphone Android ou un ordinateur, Then l'onglet correspondant est ouvert par défaut (iPhone pour un iPad, les étapes sont les mêmes) et l'élève peut passer à un autre onglet.
- AC-TUTOINSTALL-3 : Given l'onglet iPhone, When il est affiché, Then il montre les trois étapes illustrées (Partager, Sur l'écran d'accueil, Ajouter), la flèche vers le bas et la note pour Chrome sur iPhone.
- AC-TUTOINSTALL-4 : Given l'onglet Android sur Chrome qui propose l'installation directe, When l'élève touche « Installer maintenant », Then la fenêtre d'installation du système s'ouvre ; installation réussie, le panneau se ferme ; fenêtre refusée, le panneau reste ouvert et les étapes à la main restent lisibles sous « Le bouton ne marche pas ? ».
- AC-TUTOINSTALL-5 : Given l'onglet Ordinateur, When il est affiché, Then il donne l'icône d'installation à droite de la barre d'adresse pour Chrome et Edge, et Fichier puis « Ajouter au Dock » pour Safari sur Mac ; sur Firefox, il dit qu'il faut ouvrir la page dans Chrome, Edge ou Safari au lieu d'une étape qui n'existe pas.
- AC-TUTOINSTALL-6 : Given la version artefact claude.ai, When l'élève touche « Installer l'appli », Then le panneau n'affiche que la ligne « Ouvre www.robusta.build/math/symetries pour l'installer » et « Copier le lien », qui copie l'adresse de la page de la langue courante et le confirme ; une copie refusée par le navigateur laisse l'adresse visible et sélectionnable.
- AC-TUTOINSTALL-7 : Given les cas limites, When ils sont rejoués, Then l'installation directe indisponible (Safari, Firefox, hors https) cache « Installer maintenant » et ne laisse que les étapes ; dans le navigateur intégré de WhatsApp ou d'Instagram, le panneau dit d'ouvrir la page dans Safari ou Chrome, sans étapes trompeuses ; « Plus tard », le fond assombri ou une installation réussie ferment le panneau sans rien changer à l'accueil ; l'appli déjà installée garde « Installer l'appli » caché, donc le panneau ne se rouvre pas ; un changement de langue ou une rotation du téléphone garde l'onglet ouvert sans débordement ; en anglais et en espagnol, aucune phrase française n'apparaît et les libellés ne débordent pas sur iPhone SE.

## Boundaries

Aucune API entre apps ou modules n'est créée ni modifiée : le panneau reste dans l'app unique `symetries`, derrière le bouton « Installer l'appli » de l'accueil. Son code vit dans le script du splash (`src/splash.js`, préfixe `sp-`), qui capte déjà `beforeinstallprompt`, le bouton et la détection de l'artefact.

## Documentation updates

- change la section « Chargement (splash) et PWA », bouton « Installer l'appli » (panneau par plateforme, onglet Ordinateur, version artefact) in CLAUDE.md — why: la fiche générique est remplacée.
- change les textes du panneau (en, es) in src/i18n/en.json et src/i18n/es.json — why: le build échoue sur une phrase manquante.
- change la liste des parcours de tests in CLAUDE.md §Tests — why: le panneau a son propre parcours (`splash.cjs` ou nouveau).

## Dependencies

- Dep 1: accueil-start — le panneau s'ouvre depuis son bouton « Installer l'appli ».
