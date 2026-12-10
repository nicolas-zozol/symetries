---
lastUpdate: '2026-12-10'
feature: tuto-installation
infix: TUTOINSTALL
---

# Brainstorm : Panneau d'installation par plateforme

Participants: bsman (autonomous)

> **Note:** All axes completed autonomously by bsman. Decisions are flagged with **Décision (autonome):** for review.

Source: `features/peluche/tuto-installation/tuto-installation.story.md`.

---

## Acceptance Criteria challenge

- AC-TUTOINSTALL-1: testable (panel, dim background, title, sentence, three tabs, "Plus tard"). Sufficient. Business language.
- AC-TUTOINSTALL-2: testable by emulating iPhone, Android and desktop user agents. Gap in coverage: iPad, Android tablet, Firefox desktop and in-app browsers are not named (see proposals).
- AC-TUTOINSTALL-3: testable by screenshot and text. "Illustrées" is visual, so the check is a capture reviewed by eye, as CLAUDE.md §Tests already requires.
- AC-TUTOINSTALL-4: testable on Chrome Android only, with a real or simulated `beforeinstallprompt`. Sufficient for the sunny path; the refused prompt is missing.
- AC-TUTOINSTALL-5: testable by text. No direct-install button on desktop is implied; fine.
- AC-TUTOINSTALL-6: testable. "Copie l'adresse de la page de la langue courante" is precise. Business language is acceptable.
- AC-TUTOINSTALL-7: a bundle of seven cases in one AC. Testable but too coarse: one failure hides the others. Proposal to storyman: split it into one AC per behaviour (direct install hidden, closing, installed app, refused copy, translations and overflow).

Missing business edge cases, proposed to storyman:

- Given Android Chrome with direct install available, When the élève touches "Installer maintenant" then dismisses the system dialog, Then the panel stays open and the manual steps remain readable.
- Given an iPad (Safari reports a Mac), When the panel opens, Then the iPhone tab is open, since the steps are the same.
- Given Firefox on a computer (no install), When the panel opens, Then the Ordinateur tab says that Chrome, Edge or Safari are needed, instead of showing a step that does not exist.
- Given the app opened inside the WhatsApp or Instagram browser, When the panel opens, Then it tells to open the page in Safari or Chrome first.
- Given the panel is open, When the élève changes language (Share sheet, redirect) or rotates the phone, Then the panel keeps its tab and does not overflow.
- Given the élève opens the panel twice, When the first install succeeded in between, Then the button is gone and the panel cannot be reopened.

---

## 1. Product Role

Problem: the current "Installer l'appli" gives one generic sheet (splash.js) that does not show the actual gesture on each platform.

Decision (autonomous) — Décision (autonome): a help panel that explains the install gesture per platform, plus the native prompt when the browser allows it. It is NOT an installer, not a PWA manifest change, not a promotion banner.

Rationale: installation is done by the browser; the app can only guide.

---

## 2. Target Audience

Décision (autonome): a 5e élève on her own phone (iPhone Safari first, Android Chrome second), and a parent or teacher on a computer. Reads French, English or Spanish; low patience, short steps.

Rationale: matches the three tabs and the three languages already built.

---

## 3. Core Problem

Problem: the install flow is invisible on iPhone (no prompt exists) and fragile elsewhere, so the offline, full-screen benefit is lost.

Décision (autonome): show the exact taps, in order, with an icon per step.

Rationale: iPhone has no API; only instructions work there.

---

## 4. Unique Value Proposition

Décision (autonome): the same panel works inside the single HTML file, offline and in the claude.ai artefact, with no network image and no external lib.

Rationale: CLAUDE.md constraint no. 1; alternatives (video, CDN images) break under the artefact CSP.

---

## 5. Functional Scope

In: panel opening from the home button, three tabs, default tab by detection, "Installer maintenant" when available, manual steps, artefact one-line version with "Copier le lien", "Plus tard", i18n fr/en/es.

Out: install analytics, remembering a refusal, reminder banners, any change to the manifest or service worker, a language switch.

Décision (autonome): keep the scope as the story states it.

Rationale: simplest panel that covers every platform.

---

## 6. Core Features

### Feature: Panel and tabs

Capability: bottom sheet over the dimmed home, three tabs, default tab from the detected device.

Acceptance Criteria: AC-TUTOINSTALL-1, AC-TUTOINSTALL-2
- Proposed to storyman: Given an iPad, When the panel opens, Then the iPhone tab is open.

Test Approach: Playwright, iPhone 13, iPhone SE, an Android profile and a desktop profile; assert the active tab by `waitForFunction` on the DOM, capture in both skins.

---

### Feature: iPhone and Android steps

Capability: illustrated steps with inline SVG icons, the Chrome-on-iPhone note, "Installer maintenant" and manual steps.

Acceptance Criteria: AC-TUTOINSTALL-3, AC-TUTOINSTALL-4
- Proposed to storyman: Given a dismissed system dialog, When the élève comes back, Then the panel stays open.

Test Approach: Playwright with a synthetic `beforeinstallprompt` event whose `prompt()` resolves accepted or dismissed; captures reviewed by eye.

---

### Feature: Ordinateur tab

Capability: Chrome/Edge install icon, Safari on Mac "Ajouter au Dock", same layout.

Acceptance Criteria: AC-TUTOINSTALL-5
- Proposed to storyman: Given Firefox on a computer, When the tab shows, Then it says another browser is needed.

Test Approach: Playwright desktop profile, text assertions in three languages.

---

### Feature: Artefact version and copy

Capability: one line plus "Copier le lien" copying the address of the current language page.

Acceptance Criteria: AC-TUTOINSTALL-6, AC-TUTOINSTALL-7
- Proposed to storyman: Given a refused clipboard, When the élève touches the button, Then the address stays visible and selectable.

Test Approach: Playwright with the artefact condition forced (iframe origin stubbed), clipboard granted then denied.

---

## 7. Critical Edge Cases

Decision: see the Acceptance Criteria challenge; the six proposals go to storyman.

Décision (autonome): the in-app browser case shows only a "open in Safari or Chrome" line.

Rationale: no install is possible there, steps would mislead.

---

## 8. Non-Functional Constraints

- Single file: icons inline SVG, no image file, no audio, no network call.
- Mobile: targets at least 44 px, `100dvh`, safe areas, `touch-action` correct for the sheet drag if any; labels short, Spanish is the longest.
- No `alert`, no `window.open`: the panel is DOM only, copy through `navigator.clipboard` inside a `try/catch`.
- Layout stability: fixed minimum height per tab so the sheet does not jump when switching.

Décision (autonome): sheet height fixed to the tallest tab.

Rationale: CLAUDE.md "Stabilité de la mise en page".

---

## 9. External Dependencies

- Browser `beforeinstallprompt` and `appinstalled` events (Chromium only).
- `navigator.standalone` and `display-mode: standalone` for the installed check.
- `navigator.clipboard`.
- Documentation of browser menus, which change wording between versions; the texts are therefore generic ("selon la version").

Décision (autonome): no dependency on a library.

---

## 10. Major Risks

- Browser menus change; the steps age. Mitigation: wording by role, not by exact label, as in the story.
- The deferred prompt event fires once and may fire before the panel exists. Mitigation: keep it captured where it is today.
- iPhone steps untested on a real device (CLAUDE.md "Limites connues").
- Spanish labels overflow on iPhone SE (covered by AC-TUTOINSTALL-7).

---

## 11. Boundaries

The install button, the `beforeinstallprompt` capture and the current sheet live in `src/splash.js`, a plain script outside the bundle; the app (`src/main.js`) exposes `app.applySkin`, `app.setMuted`, `app.prewarm` to it. No app or module API is created. The only seam is the one between the splash script and the bundle, and `accueil-start` will move the button to the new home.

```likec4
specification {
  element app
  element package
  tag modified
}
model {
  symetries = app {
    #modified
  }
  splash = package 'src/splash.js'
  installPanel = package 'install panel' {
    #new
  }
  splash -> installPanel 'library'
}
```

- library API of package `install panel` in app `symetries` — new

```ts
type Platform, InstallState

interface InstallPanel {
  /** opens on the tab of the detected device */
  open(): void;
  close(): void;
}

interface InstallSource {
  /** true when the browser offered direct install and it is not used yet */
  canPromptNow(): boolean;
  /** asks the system dialog; resolves accepted or dismissed */
  promptNow(): Promise<InstallState>;
}
```

Direction: the home button calls `InstallPanel`; the panel reads `InstallSource`, which wraps the event captured today in `src/splash.js`. Nothing in the panel depends on the stage or the modes. Real names to check at design time: the `#spInstall` button, the `sp-` classes, `app.prewarm`. The final location (splash script or bundle) is `decide` below.

---

## Open Questions & Gaps

---

## Next Steps

- Run `rbc:storyman update tuto-installation with brainstorm`: split AC-TUTOINSTALL-7 and add the six proposed edge cases.
- Design: confirm in `accueil-start` whether the home button stays in the splash or moves into the bundle (it fixes OQ-TUTOINSTALL-1's consequences).
- Design: choose icon drawings and the tab detection rules (iPad, in-app browsers, Firefox).
