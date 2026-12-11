---
feature: accueil-start
infix: ACCUEILSTART
status: IMPLEMENTED
statusDate: '2026-12-11'
commit: '50fc4d2'
sources: '[story](accueil-start.story.md), [brainstorm](accueil-start.brainstorm.md), [epic](../peluche.epic.md)'
---

# Design: Accueil qui ne se ferme jamais seul

Status note: validated by boss atw

## Goal

Le splash (`src/splash.js`, `src/splash.css`, markup `#splash` de `src/index.html`) devient l'accueil : il ne se ferme plus qu'au toucher de « C'est parti ! ». La barre et les messages de chargement sont remplacés par un bouton-jauge alimenté par des étapes réelles ; la musique du thème passe à l'appli au moment de l'entrée. Le pourquoi est dans la [story](accueil-start.story.md).

## Boundaries

Aucun app, module ni package n'est créé : tout reste dans l'app `symetries`. Les frontières touchées sont les globales de `window` entre deux scripts construits à part (le splash, minifié seul, et le bundle esbuild de `src/main.js`), et les helpers de `tests/lib.cjs`. Pas de figure : aucun élément app, module ou package ne change.

Direction inchangée : le splash appelle l'appli, l'appli n'importe rien du splash ; elle ne manipule la boucle qu'à travers `ThemeLoop`, déclaré de son côté.

- library API `window.__app` du fichier `src/main.js` — modified

Client code : `src/splash.js`.

Types :

```ts
type Skin = 'kawaii' | 'rock'; // already known
```

Interfaces :

```ts
/** The splash's synthesized loop, handed to the app at "C'est parti !". */
interface ThemeLoop {
  /** no-op if already playing or if `symstars:muted` is true */
  start(): void;
  /** fade-out in seconds (0.08 by default) */
  stop(fadeSec?: number): void;
  /** plays the other theme's loop from now on; restarts it if playing */
  setSkin(skin: Skin): void;
  isOn(): boolean;
}

interface App {
  applySkin(skin: Skin): void;      // unchanged signature; also calls loop.setSkin once a loop is adopted
  setMuted(muted: boolean): void;   // unchanged signature; also loop.stop() / loop.start() while the loop is adopted
  prewarm(): Promise<void> | void;  // unchanged; its end (resolved or rejected) is the last gauge step
  /** Takes the loop over on the modes home; the first app.go stops it (1.4 s fade) and drops it. */
  adoptMusic(loop: ThemeLoop): void;
}
```

Règles :

- `adoptMusic` : un seul appel utile, un second est ignoré. La boucle est adoptée même arrêtée (son coupé) : réactiver le son sur l'accueil des modes la lance.
- Après le premier `app.go` (mode, photocards, bonus), la boucle est abandonnée : `setMuted(false)` et `applySkin` ne la relancent plus de la session. Décision du 2026-12-10 : en jeu, une boucle couvrirait les effets et les jingles de victoire.
- Le bouton son de l'appli (`.sound-btn`, branché dans `boot`) suit le même chemin que `setMuted`.
- Avant l'entrée, aucune boucle n'est adoptée : `applySkin` appelé par une tuile ne relance rien côté appli, le splash relance sa propre boucle.

Client code, dans `src/splash.js`, au toucher de « C'est parti ! » :

```ts
if (entered) return; entered = true;
try { W.__app?.adoptMusic?.(music); } catch (e) { /* app not booted */ }
W.__splashDone = true; W.dispatchEvent(new Event('splashdone'));
```

- globales et DOM de `src/splash.js` — modified

Client code : les parcours Playwright, par `tests/lib.cjs`.

```ts
window.__splash: { music(): boolean; loads: number; hosted: boolean; standalone: boolean } // unchanged
window.__splashDone: boolean   // true from the "C'est parti !" tap (was: after the fade)
event 'splashdone' on window   // once, at the tap (was: after the 800 ms fade)
window.__splashMinMs           // deleted: no minimum duration
window.__splashDoneAt          // deleted
```

DOM lu par les tests : `#spGo` (bouton principal, nouveau), `[data-sp-skin]` (tuiles), `#spInstall`, `#spSound`, `#spSheet`, `#spSheetOk` gardés ; `.sp-bar` et `#spMsg` supprimés.

- library API de `tests/lib.cjs` — modified

Client code : les 8 parcours `tests/*.cjs`.

```ts
interface TestLib {
  /** waits for "C'est parti !" active, taps it, waits for the modes home (splash removed, #hero filled) */
  enterApp(page: Page): Promise<void>;
  // fastSplash(page) — deleted: no minimum duration to shorten
  // splashGone(page) — deleted: replaced by enterApp
}
```

```ts
const { enterApp } = require('./lib.cjs');

await page.goto(PAGE);
await enterApp(page);
await page.click('[data-go=idol]');
```

## Technical Constraints

- `src/splash.js` reste un script sans import, minifié à part par `tools/build.mjs`. Il n'a accès ni à `i18n.js` ni à `fx.js` : le bundle n'existe pas au premier affichage. Ses chaînes passent par `tr('…')` littéral (sinon le build ne les voit pas) ; une variable est substituée à la main, comme `{browser}` aujourd'hui.
- L'exécution du bundle bloque le fil principal : la jauge ne peut pas bouger pendant. Remplissage et fondu animés en `transform` / `opacity`, gérés par le compositeur.
- Autoplay : l'`AudioContext` n'est créé ou repris que dans un geste. Il est partagé (`window.__symAudioCtx`), mais la boucle sort sur son propre gain vers `destination`, hors du `master` d'`audio.js` : couper le son de l'appli doit passer par `ThemeLoop.stop`, `A.setMuted` ne la touche pas.
- Un `button[disabled]` ne reçoit pas `click` dans Chromium ni WebKit, l'écouteur de capture qui lance la musique non plus : conforme à « le toucher ne fait rien » pendant la jauge.
- Sans `renderer.compileAsync`, `prewarm` compile en synchrone et renvoie `undefined` : l'étape finit tout de suite.
- Playwright 1.63 : `page.clock` (installé avant `goto`) pilote `setTimeout` et `performance.now` du splash ; l'attente de 60 s se simule.
- `localStorage` toujours dans des `try/catch` (helpers `get` / `set` existants).

## Requirements

Écran

- R-ACCUEILSTART-01 : l'accueil ne se ferme que par le toucher de « C'est parti ! ». La durée minimale de 3 s, le délai après un toucher, l'attente des polices et la fermeture forcée à 15 s sont supprimés (`MIN`, `HOLD`, `FONT_CAP`, `maybeFinish`).
- R-ACCUEILSTART-02 : de haut en bas : logo, image `.sp-fold` (le cœur Kawaii ou l'étoile Rock qui se plie, déjà dans le splash, qui change avec la tuile ; pas les mascottes, dessinées par le bundle absent au premier affichage), « Choisis ta famille », tuiles Kawaii et Rock (`[data-sp-skin]`, `role=radio`), bouton principal `#spGo`, puis une ligne `#spInstall` et `#spSound`. Barre `.sp-bar` et messages `#spMsg` supprimés.
- R-ACCUEILSTART-03 : cibles ≥ 44 px, libellés sur une ligne ; tout tient sur iPhone SE dans les deux thèmes et les trois langues.
- R-ACCUEILSTART-04 : l'accueil s'affiche aussi en mode installé. Il n'existe qu'au chargement de la page : un retour de l'arrière-plan (bfcache, `visibilitychange`) ne le recrée pas.

Jauge

- R-ACCUEILSTART-21 : N progresse par étapes réelles pondérées : page peinte 10, bundle exécuté (`window.__app` présent) 70, `prewarm` terminé, résolu ou rejeté, 100. Rien n'avance au temps entre deux étapes.
- R-ACCUEILSTART-22 : N ne recule jamais : une étape ne fait que l'augmenter ; un changement de thème ou l'ouverture de la fiche ne le touchent pas.
- R-ACCUEILSTART-23 : pendant la jauge, `#spGo` affiche « Chargement · N % » (clé `Chargement · {n} %`), rempli à N % par `scaleX(N/100)`, inactif ; un lecteur d'écran lit N (`role=progressbar`, `aria-valuenow`).
- R-ACCUEILSTART-24 : à N = 100, ou 15 s après le début du script du splash si le chargement n'a pas abouti, le bouton devient « C'est parti ! », actif. Après le plafond, le préchauffage continue en arrière-plan sans être attendu.
- R-ACCUEILSTART-25 : la course de 2,5 s sur `prewarm` est supprimée : seul le plafond de 15 s borne l'attente.

Entrée et musique

- R-ACCUEILSTART-41 : le toucher de « C'est parti ! » entre une seule fois (drapeau), émet `splashdone` et pose `__splashDone` à l'instant, puis fond le splash et le retire du DOM. Pendant le fondu, le splash absorbe encore les touchers : un second toucher n'ouvre rien sur l'accueil des modes.
- R-ACCUEILSTART-42 : ce toucher est un geste audio : la boucle du thème démarre si elle ne jouait pas et que le son n'est pas coupé, puis passe à l'appli par `app.adoptMusic`. Le `music.stop(1.4)` de la sortie est supprimé.
- R-ACCUEILSTART-43 : sur l'accueil des modes, la boucle suit le thème (`.skin-switch`) et le bouton son ; le premier `app.go` l'arrête en fondu de 1,4 s, sans retour dans la session.
- R-ACCUEILSTART-44 : après l'entrée, le splash ne capte plus `beforeinstallprompt` (comportement actuel).

Thème, installation, mémoire

- R-ACCUEILSTART-61 : toucher une tuile change tout de suite `body[data-skin]`, `meta[name=theme-color]`, l'image et la boucle si elle joue, sans attendre la jauge ; `app.applySkin` est appelé si le bundle a tourné.
- R-ACCUEILSTART-62 : `symstars:skin` mémorise la tuile, Kawaii si la clé est absente ou invalide ; `symstars:muted` garde l'état du son d'un lancement à l'autre.
- R-ACCUEILSTART-63 : `#spInstall` garde son comportement (invite native, sinon fiche `#spSheet`) jusqu'à la livraison de `tuto-installation`, et reste absent en mode installé. Ouvrir ou fermer la fiche n'entre pas et ne ferme pas l'accueil.

Textes et tests

- R-ACCUEILSTART-81 : chaque phrase nouvelle (« Choisis ta famille », « Chargement · {n} % ») est écrite en français et traduite dans `src/i18n/en.json` et `src/i18n/es.json` ; les phrases retirées (messages de chargement, « Choisis ton style ») sont supprimées des dictionnaires.
- R-ACCUEILSTART-82 : `tests/lib.cjs` expose `enterApp(page)` ; `fastSplash`, `splashGone` et `__splashMinMs` disparaissent ; chaque parcours entre par « C'est parti ! ».
- R-ACCUEILSTART-83 : `splash.cjs` vérifie l'accueil toujours affiché après 60 s d'horloge simulée, sans attente réelle.

## Acceptance Criteria

- AC-ACCUEILSTART-1 : Given l'appli entièrement chargée, When je ne touche rien pendant au moins 60 s, Then l'accueil est toujours affiché et aucune scène ne s'ouvre.
- AC-ACCUEILSTART-2 : Given le chargement en cours, When je regarde le bouton principal, Then il affiche « Chargement · N % », rempli à N %, N ne recule jamais, et le toucher ne fait rien.
- AC-ACCUEILSTART-3 : Given le chargement terminé, When le bouton principal change, Then il affiche « C'est parti ! », actif (aussi après 15 s si le chargement n'aboutit pas), et le toucher m'amène une seule fois, même doublé, à l'accueil des modes dans le thème choisi, avec la musique du thème si elle n'est pas coupée.
- AC-ACCUEILSTART-4 : Given l'accueil, When je touche la tuile Kawaii ou la tuile Rock, Then le thème de l'écran (couleurs, mascotte, et musique du thème si elle joue) change immédiatement, sans attendre la fin du chargement.
- AC-ACCUEILSTART-5 : Given un choix de famille déjà fait, When je relance l'appli, Then la tuile choisie est pré-sélectionnée, et au tout premier lancement c'est Kawaii.
- AC-ACCUEILSTART-6 : Given l'appli non installée, When je touche « Installer l'appli », Then le panneau d'installation s'ouvre par-dessus l'accueil, et le bouton est absent quand l'appli tourne déjà installée.
- AC-ACCUEILSTART-7 : Given les cas limites, When ils sont rejoués, Then un thème choisi pendant la jauge se retrouve sur « C'est parti ! » sans remise à zéro de la progression ; ouvrir ou fermer le panneau d'installation ne lance ni ne ferme l'accueil ; l'accueil s'affiche aussi quand l'appli est installée, et ne revient pas après un retour de l'arrière-plan ; couper la musique est conservé au prochain lancement ; les textes anglais et espagnol, sans phrase française à l'écran, tiennent sans débordement sur iPhone SE dans les deux thèmes.

Edge cases to test:

- Préchauffage qui n'aboutit jamais : « C'est parti ! » à 15 s, l'entrée mène à l'accueil des modes.
- Double toucher de « C'est parti ! » : une seule entrée, aucun mode ouvert par le second toucher.
- Thème changé pendant la jauge : N inchangé, « C'est parti ! » et la musique dans le thème choisi.
- Son coupé avant l'entrée : accueil des modes sans musique, son toujours coupé au relancement.
- Fiche d'installation ouverte puis fermée pendant la jauge, puis après « C'est parti ! » affiché : ni entrée ni fermeture.

## Dependencies

- Blocks : `tuto-installation`, dont le panneau s'ouvre par `#spInstall` et remplace la fiche `#spSheet`.
