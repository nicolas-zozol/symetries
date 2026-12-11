---
feature: tuto-installation
infix: TUTOINSTALL
status: IMPLEMENTED
statusDate: '2026-12-11'
commit: '9dda810'
sources: '[story](tuto-installation.story.md), [brainstorm](tuto-installation.brainstorm.md), [epic](../peluche.epic.md)'
---

# Design: Install panel by platform

Status note: validated by boss atw

## Goal

Replace the help sheet of the splash (`#spSheet`, `help()` in `src/splash.js`) by a bottom panel with three tabs (iPhone, Android, Ordinateur), opened on the detected device, with direct install where Chromium offers it, a one-line version in the claude.ai artefact and in in-app browsers. Everything stays in the splash script and its markup: static texts in `src/index.html`, no build change. Why: [story](tuto-installation.story.md).

## Boundaries

No API between apps or modules is created or modified. At package zoom, the only API that changes is `window.__splash`, read by the tests.

```likec4
specification {
  element package
  tag new
  tag modified
}
model {
  src = package 'src' {
    #modified
  }
  tests = package 'tests' {
    #modified
  }
  tests -> src 'library'
}
```

- library API `window.__splash` of package `src` (set by `src/splash.js`) — modified

Client code: `tests/install.cjs`, a new test run by `npm test` (`test:install`).

Types:

```ts
type InstallTab = 'iphone' | 'android' | 'desktop';
type InstallPlace = 'browser' | 'artifact' | 'inapp';
```

Interfaces:

```ts
interface SplashProbe {
  music(): boolean; // unchanged; loads, hosted, standalone unchanged
  /** where the page runs, read once at script start */
  installPlace(): InstallPlace;
  /** tab shown in the open panel; null when closed or when the place has no tabs */
  installTab(): InstallTab | null;
}
```

Client code, in `tests/install.cjs`:

```js
await p.click('#spInstall');
await p.waitForFunction(() => window.__splash.installTab() === 'android');
check(await p.evaluate(() => window.__splash.installPlace()) === 'browser', 'top-level page');
```

Internal contract inside `src/splash.js` (internal code of package `src`, written here so that `accueil-start` and this story wire the same names). Client code: the accueil section of the same script, owned by `accueil-start`.

```ts
type InstallContext = {
  place: InstallPlace;
  tab: InstallTab;          // default tab
  firefoxDesktop: boolean;
};
type PromptOutcome = 'accepted' | 'dismissed' | 'unavailable';

interface InstallSource {
  /** true while a deferred beforeinstallprompt event is held and unused */
  canPromptNow(): boolean;
  /** opens the system dialog once; never rejects: 'unavailable' when no event is held or prompt() throws */
  promptNow(): Promise<PromptOutcome>;
  /** called at most once, on an accepted prompt or on appinstalled */
  onInstalled(cb: () => void): void;
  /** stops capturing the event; called when the accueil closes */
  stop(): void;
}

interface InstallPanel {
  /** shows the panel on the session tab, else ctx.tab, or the one-line version; no-op when open */
  open(): void;
  /** hides it; the accueil is unchanged */
  close(): void;
  isOpen(): boolean;
}

interface InstallSetup {
  /** user agent, frame and platform, read once */
  detectInstall(): InstallContext;
  /** registers the beforeinstallprompt and appinstalled listeners; never called in standalone */
  installSource(): InstallSource;
  /** wires the panel markup, opens nothing */
  installPanel(root: HTMLElement, ctx: InstallContext, source: InstallSource): InstallPanel;
}
```

Client code, in the accueil section of `src/splash.js`:

```js
const source = installSource();
const panel = installPanel($('#spSheet'), detectInstall(), source);
source.onInstalled(() => inst.remove());
inst.addEventListener('click', () => panel.open());
// on « C'est parti ! », before the splash is removed
source.stop();
```

Detection rules of `detectInstall()`:

- place: `artifact` when the page is framed (`window.top !== window`, or reading it throws); `inapp` when the user agent contains `WhatsApp` or `Instagram`; `browser` otherwise, `file://` and `http://` included.
- tab: `iphone` for the existing `ios` rule (iPhone, iPod, iPad, and iPadOS reporting `MacIntel` with touch points); `android` when the user agent contains `Android`; `desktop` otherwise.
- firefoxDesktop: user agent contains `Firefox/` and neither `Android` nor `Mobile`.

Session tab: a tap on a tab writes its `InstallTab` under `symstars:installTab` in `sessionStorage`; `open()` reads it and falls back to `ctx.tab` when it is absent, unreadable or not a tab of the place. Read and write inside `try/catch`.

DOM hooks, in `src/index.html` inside `#splash`: the panel keeps the container `#spSheet` (`role="dialog"`, `aria-modal`), its card `.sp-card`; tabs `[role=tab][data-sp-tab=iphone|android|desktop]` with `aria-selected`; panes `[role=tabpanel][data-sp-pane=…]`; `#spInstallNow`, `#spLater`, `#spCopy`. `#spSheetOk` and the generated `#spSheetBody` disappear.

## Technical Constraints

- `beforeinstallprompt` and `appinstalled` exist only in Chromium browsers (Chrome, Edge, Samsung Internet), on a secure origin with a valid manifest. `prompt()` works once per event; the event can fire before the first tap, so the capture starts at script start, as today. In `file://` tests it never fires: the test dispatches a synthetic event carrying `prompt()` and `userChoice`.
- iOS has no install API: the iPhone tab is instructions only.
- In-app detection is best effort. WhatsApp often opens links in Chrome Custom Tabs (Android) or SFSafariViewController (iOS), whose user agent has no `WhatsApp` token: the page then gets the platform tab like a regular browser.
- In the claude.ai frame, the Permissions-Policy can refuse `navigator.clipboard.writeText`. Fallback: `document.execCommand('copy')` on a hidden textarea, inside the same tap, as `copyText` in `src/main.js`. `src/splash.js` cannot import it: plain script, no import, minified by an esbuild `transform` with `target: es2020, safari15`.
- `tools/build.mjs` replaces `[[…]]` sentences of `src/index.html` with `esc()` (escapes `&` and `"`); a sentence stays on one line and contains no `]]`. Script texts reach the splash dictionary only as `tr('…')` literals of `src/splash.js` (`splashKeys`).
- The artefact case is reproduced in a test by framing the page; the detection reads only `window.top`.
- `sessionStorage` is scoped to one origin and one browser tab, and survives navigation: the French, English and Spanish pages share one origin (`/math/symetries/`, `en/`, `es/`), so a tab chosen on one is read on the others in the same browser tab. It throws in some framed or private contexts, hence the `try/catch`.

## Requirements

Panel and tabs:

- R-TUTOINSTALL-01: A tap on the install button of the accueil always opens the panel, whatever the place; the tap no longer calls the system dialog directly.
- R-TUTOINSTALL-02: The panel rises from the bottom over the dimmed accueil (`.sp-sheet` backdrop, `.sp-card` with `spUp`), inside `#splash`, and replaces the help sheet.
- R-TUTOINSTALL-03: In place `browser`, the panel shows the title, the explanation sentence, the tabs iPhone, Android, Ordinateur and « Plus tard »; each opening starts on the session tab, else on the detected tab; a tap on another tab switches.
- R-TUTOINSTALL-06: The tab chosen by a tap is remembered for the session: reopening the panel, or opening it on the page of another language in the same browser tab, starts on it; a rotation keeps the open panel on its tab. Storage refused: the detected tab, no error.
- R-TUTOINSTALL-04: « Plus tard », a tap on the backdrop and an accepted install close the panel; closing neither finishes the accueil, nor changes theme or music; focus returns to the install button when it still exists.
- R-TUTOINSTALL-05: The card height is that of the tallest pane: switching tabs does not move the card. In landscape the card keeps `max-height: 92dvh` and scrolls inside.

Platform contents:

- R-TUTOINSTALL-21: The iPhone pane shows the three numbered steps of the story with their sub-lines, a down arrow towards the Safari toolbar, and the Chrome-on-iPhone note.
- R-TUTOINSTALL-22: The Android pane shows « Installer maintenant », its confirmation line and « Le bouton ne marche pas ? » only when `canPromptNow()` is true at opening; then the two manual steps and the Samsung Internet note.
- R-TUTOINSTALL-23: The Ordinateur pane shows the Chrome/Edge line and the Safari-on-Mac line in the step layout; with `firefoxDesktop`, the Firefox line replaces both.
- R-TUTOINSTALL-24: The Ordinateur pane also shows « Installer maintenant » when `canPromptNow()` is true, with the rules of the Android pane (R-TUTOINSTALL-43); its two lines stay below.
- R-TUTOINSTALL-25: Each step has an inline SVG icon in a square filled with the skin accent (pink in kawaii); no image file, no network call.

Direct install:

- R-TUTOINSTALL-41: `installSource()` holds the last `beforeinstallprompt` event (`preventDefault()` kept); `promptNow()` consumes it.
- R-TUTOINSTALL-42: Outcome `accepted`, or the `appinstalled` event: the `onInstalled` callbacks run once, the panel closes, the accueil removes its install button, so the panel cannot reopen.
- R-TUTOINSTALL-43: Outcome `dismissed` or `unavailable`: the panel stays open, « Installer maintenant » is hidden, « Le bouton ne marche pas ? » and the manual steps stay until the panel closes.
- R-TUTOINSTALL-44: `stop()` removes the `beforeinstallprompt` listener when the accueil closes, as the splash does today when it finishes.

Artefact, in-app browsers, no https:

- R-TUTOINSTALL-61: Place `artifact`: the panel shows only the line « Ouvre www.robusta.build/math/symetries pour l'installer » and « Copier le lien »; it closes on the backdrop.
- R-TUTOINSTALL-62: « Copier le lien » copies `PWA_URL`, the page of the current language (`urlOf(code)`, already injected as `__PWA_URL__`); success changes the button label to « Lien copié ! »; when clipboard and fallback both fail, the full address appears in a selectable line (`user-select: all`).
- R-TUTOINSTALL-63: Place `inapp`: the panel shows the title, the line « Ouvre cette page dans Safari ou Chrome pour l'installer. » and « Plus tard »; no tab, no step, no direct install.
- R-TUTOINSTALL-64: A top-level page outside https (`file://`, `http://`) is place `browser`: tabs and steps, no « Installer maintenant », since no event fires there.

Texts, layout, test seam:

- R-TUTOINSTALL-81: Every static text of the panel is a French `[[…]]` sentence in `src/index.html`; the only script text is the copy confirmation, `tr('Lien copié !')` in `src/splash.js`. Each one is translated in `src/i18n/en.json` and `src/i18n/es.json` with the story's translations, except « Copier le lien » and « Lien copié ! », which reuse the sentences and translations of the share sheet (`src/main.js`), unchanged. `tools/build.mjs` does not change.
- R-TUTOINSTALL-82: The sentences of the old help sheet that no other file uses are removed from both dictionaries: the five iPhone and Android step sentences, « Ici, l'appli ne peut pas s'installer… », « Ouvrir la version à installer », « Copier », « Copié ! », « Puis, là-bas : ». « Copie impossible » stays, `src/main.js` uses it.
- R-TUTOINSTALL-83: DOM only: no `alert`, `confirm`, `window.open`; clipboard calls in `try/catch`; targets of at least 44 px; tab labels and buttons `white-space: nowrap`; tabs with `role=tablist`, `tab`, `tabpanel` and `aria-selected`.
- R-TUTOINSTALL-84: Styles in `src/splash.css`, classes prefixed `sp-`, both skins; no `data-icon`, `.sound-btn` or `.skin-switch` in the panel.
- R-TUTOINSTALL-85: `window.__splash` gains `installPlace()` and `installTab()`; the help-sheet checks of `tests/splash.cjs` move to `tests/install.cjs`, run by `npm test` (`test:install`).

## Acceptance Criteria

- AC-TUTOINSTALL-1 : Given l'accueil affiche « Installer l'appli », When l'élève le touche, Then le panneau monte du bas par-dessus l'accueil assombri, avec le titre, la phrase d'explication, les trois onglets et « Plus tard ».
- AC-TUTOINSTALL-2 : Given le panneau s'ouvre, When l'appareil est un iPhone ou un iPad (Safari), un téléphone Android ou un ordinateur, Then l'onglet correspondant est ouvert par défaut (iPhone pour un iPad, les étapes sont les mêmes) et l'élève peut passer à un autre onglet.
- AC-TUTOINSTALL-3 : Given l'onglet iPhone, When il est affiché, Then il montre les trois étapes illustrées (Partager, Sur l'écran d'accueil, Ajouter), la flèche vers le bas et la note pour Chrome sur iPhone.
- AC-TUTOINSTALL-4 : Given l'onglet Android sur Chrome qui propose l'installation directe, When l'élève touche « Installer maintenant », Then la fenêtre d'installation du système s'ouvre ; installation réussie, le panneau se ferme ; fenêtre refusée, le panneau reste ouvert et les étapes à la main restent lisibles sous « Le bouton ne marche pas ? ».
- AC-TUTOINSTALL-5 : Given l'onglet Ordinateur, When il est affiché, Then il donne l'icône d'installation à droite de la barre d'adresse pour Chrome et Edge, et Fichier puis « Ajouter au Dock » pour Safari sur Mac ; sur Firefox, il dit qu'il faut ouvrir la page dans Chrome, Edge ou Safari au lieu d'une étape qui n'existe pas.
- AC-TUTOINSTALL-6 : Given la version artefact claude.ai, When l'élève touche « Installer l'appli », Then le panneau n'affiche que la ligne « Ouvre www.robusta.build/math/symetries pour l'installer » et « Copier le lien », qui copie l'adresse de la page de la langue courante et le confirme ; une copie refusée par le navigateur laisse l'adresse visible et sélectionnable.
- AC-TUTOINSTALL-7 : Given les cas limites, When ils sont rejoués, Then l'installation directe indisponible (Safari, Firefox, hors https) cache « Installer maintenant » et ne laisse que les étapes ; dans le navigateur intégré de WhatsApp ou d'Instagram, le panneau dit d'ouvrir la page dans Safari ou Chrome, sans étapes trompeuses ; « Plus tard », le fond assombri ou une installation réussie ferment le panneau sans rien changer à l'accueil ; l'appli déjà installée garde « Installer l'appli » caché, donc le panneau ne se rouvre pas ; un changement de langue ou une rotation du téléphone garde l'onglet ouvert sans débordement ; en anglais et en espagnol, aucune phrase française n'apparaît et les libellés ne débordent pas sur iPhone SE.

Edge cases to test:

- An iPad reporting a Mac (MacIntel with touch points) opens on the iPhone tab.
- Chrome on iPhone opens on the iPhone tab, the Chrome note visible.
- Firefox on a computer: the Ordinateur tab shows only the Firefox line.
- System dialog refused: the panel stays open, « Installer maintenant » hidden, the manual steps readable.
- Install accepted: the panel closes, the install button is gone, the panel cannot be reopened.
- Instagram or WhatsApp user agent: only the « open in Safari or Chrome » line, no tab.
- Artefact (framed page): clipboard granted shows the confirmation; clipboard refused shows the full address of the current language, selectable.
- Rotation to landscape with the Android tab open: same tab, no horizontal overflow.
- Ordinateur tab chosen on the French page, then the English page opened in the same browser tab: the panel opens on Ordinateur.
- Storage refused (framed page or private mode): the panel opens on the detected tab, no error.
- Spanish on iPhone SE, every tab, kawaii and rock: no overflow, no French sentence.
- Opening then closing the panel leaves the accueil on screen, theme and music unchanged.

## Dependencies

- Depends on: [accueil-start](../accueil-start/accueil-start.story.md) — owns the install button of the accueil (`#spInstall` today), its absence in standalone, its sparkle, and the closing of the accueil that calls `source.stop()`. Its design is written in parallel; the internal contract of §Boundaries is the seam both use.
