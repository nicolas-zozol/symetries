---
lastUpdate: '2026-12-10'
feature: figures-details
infix: FIGDETAILS
---

# Brainstorm : figures-details, les éléments dessinés comptent pour la symétrie

Participants: bsman (autonomous)

> **Note:** All axes completed autonomously by bsman. Decisions are flagged with **Decision (autonomous):** for review.

Source: `features/peluche/figures-details/figures-details.story.md`. Code read: `tools/compute.mjs` (contour only: rings of `outer` and `holes`, centroid of the contour, 0.5 degree steps, error under 1e-6), `src/stage.js` (`makeFold` clones `fillGeo` and `strokeGeo`, both built from `parts`), `src/geom.js` (`matchAxis` reads `figdata.json`), `tools/sheet.mjs` (draws `outer` and `holes` only).

---

## Acceptance Criteria challenge

- AC-FIGDETAILS-1 (axis lost when an element has no mirror): testable, business language. Sufficient only with the next proposal: the rule says "image miroir" but not whether an element crossing the axis counts as one element or two.
- AC-FIGDETAILS-2 (centre lost when an element has no half-turn image): testable, symmetric to AC-1.
- AC-FIGDETAILS-3 (colour is part of the match): testable. The notion of "same colour" is not defined (exact value or visually close); this is a design choice, see OQ-FIGDETAILS-2.
- AC-FIGDETAILS-4 (fold shows the mismatch, verdict wrong / right): testable on a trial figure. "sans élément en trop" is observable only if the trial figure has an element on the folded half; the test figure must provide it.
- AC-FIGDETAILS-5 (the three modes use the same verdict): testable; it holds by construction if all modes read `figdata.json`, so the test is one parcours per mode on a trial figure.
- AC-FIGDETAILS-6 (control sheet): testable by looking at the sheet; the sheet must draw the trial figures too, which the story does not say (see OQ-FIGDETAILS-3).
- AC-FIGDETAILS-7 (44 figures unchanged): testable and strong. Verified by a byte-identical `figdata.json` after `npm run figures`, plus the existing parcours. "aspect" needs the existing captures compared before and after.

Business edge cases proposed to storyman:

- Given a figure whose only element sits on the axis and is itself not symmetric (a bean-shaped seed centred on the axis), When the axes are calculated, Then that axis is not counted.
- Given two elements in mirror position but one slightly larger, When the axes are calculated, Then the axis is not counted (no tolerance for "almost").
- Given an element that overlaps the outline or lies outside it, When the figure is defined, Then it is refused by the figure computation with a printed message (a decoration outside the figure is a drawing error, not a symmetry case).
- Given a figure with elements and a half-turn centre, When the student rotates the tracing paper (Atelier step 2), Then the paper carries the elements, otherwise the student cannot see why 180 degrees fails. Linked to OQ-FIGDETAILS-1.
- Given a trial figure used only by tests, When the game starts, Then it never appears in a gallery, an Idol Stage setlist or the Cahier.

A story without a gap on format: the story has AC, no `rbc:storyman update` needed beyond these proposals.

---

## 1. Product Role

Problem: the symmetry computation sees the outline only; coloured elements inside cannot change a verdict.

Decision (autonomous): the feature is an engine foundation: it makes `figures.js`, `compute.mjs`, the fold and the sheet understand elements. It is not a family, adds no figure to the game, and changes no screen for the 44 existing figures.

Rationale: the epic splits the foundation from the families so that the riskiest point is delivered and checked alone.

---

## 2. Target Audience

Problem: who reads the result?

Decision (autonomous): the 5e student sees a correct verdict and a visible mismatch in the fold; the author of figures (Nicolas, later an agent) gets a computation that tells the truth and a sheet to check it.

Rationale: the student never sees the engine, the author needs the sheet to trust the figures.

---

## 3. Core Problem

Problem: a mochi with two different eyes keeps an axis the student should not find; the game would validate a wrong line and fold it without mismatch.

Decision (autonomous): one rule for everything drawn inside the figure: an axis or a centre exists only if the outline and every element, colour included, coincide with their image.

Rationale: one rule serves the three families and the verdict, the fold and the correction.

---

## 4. Unique Value Proposition

Options considered:
- Option A: encode the answer by hand in each figure (`axes` written in the data). Simple but breaks the rule that axes are computed, and it drifts.
- Option B: compute axes from outline plus elements. One source of truth, checked by the sheet.

Decision (autonomous): Option B.

Rationale: the project already computes and checks; hand data would hide mistakes the sheet currently exposes.

---

## 5. Functional Scope

In: elements with a colour inside figures (eye, tear, seed, star, mask, spot, coloured ear); effect on axes, centre, fold and verdict, the control sheet; trial figures outside the game.

Out: new figures or families, new screens, the tracing paper display of elements (see OQ-FIGDETAILS-1), rendering polish of the elements (shapes, shine, velvet look: the family stories), tolerance for approximate symmetry.

Decision (autonomous): scope as above; the only visible effect for a player is on future figures.

Rationale: AC-FIGDETAILS-7 forbids any change on the 44 figures.

---

## 6. Core Features

### Feature: Elements and colours in the symmetry computation

Capability: the computation compares the outline and each element (shape and colour) with its mirror or half-turn image, so the axis list and the centre include them.

Acceptance Criteria: AC-FIGDETAILS-1, AC-FIGDETAILS-2, AC-FIGDETAILS-3. Verdict: sufficient with the edge cases above.

Test Approach: trial figures with a known answer (two eyes of different type: 0 axis; one tear: 0 axis; mirrored coloured ears of different colours: no axis; same colours: axis; central symmetric element: axis kept), checked by a script that prints the result and by `npm run figures` output. Plus: `figdata.json` identical for the 44 figures.

---

### Feature: Fold and verdict show elements

Capability: both halves of the fold draw the elements, so the elements that do not coincide stick out, and the verdict follows the computed axes.

Acceptance Criteria: AC-FIGDETAILS-4, AC-FIGDETAILS-5.
- Proposed to storyman: Given a trial figure with an element only on one side, When the student folds on the outline's axis, Then the element of the moving half is visible beside the fixed half and the verdict is wrong.

Test Approach: Playwright on a trial figure exposed through `window.__app.stage` (existing test approach: real axes via the stage); capture the fold in both themes and look at it; the existing 8 parcours must pass unchanged.

---

### Feature: Control sheet with elements

Capability: `npm run sheet` draws elements with their colours, axes dashed red, centre blue, for the 44 figures and the trial figures.

Acceptance Criteria: AC-FIGDETAILS-6.

Test Approach: generate the sheet and look at it; the 44 figures look as before.

---

### Feature: Non-regression of the 44 figures

Capability: nothing changes for what exists.

Acceptance Criteria: AC-FIGDETAILS-7.

Test Approach: `git diff` of `src/figdata.json` empty after `npm run figures`; `npm test`; before and after captures of the figures compared.

---

## 7. Critical Edge Cases

Decision (autonomous): the five proposals of the Acceptance Criteria challenge are the list: element on the axis but not symmetric, almost-equal elements, element outside the outline, tracing paper without elements, trial figure never reachable by the player.

Rationale: they are the situations where the verdict would be wrong or where the student would not understand it.

---

## 8. Non-Functional Constraints

- Single HTML file, no external resource, no audio file: elements are generated geometry, no image.
- Weight: the build is about 670 KB; elements for later families add geometry, the foundation itself adds a few KB at most.
- Computation: contour sampling is cheap; elements multiply the samples by a small factor; `npm run figures` stays a few seconds.
- Exactness: the 1e-6 error and the 0.5 degree step stay; elements must be as exactly symmetric as the outline, like the rule in CLAUDE.md.
- i18n: no new text in the foundation. If a message is shown in the app, it goes through the dictionaries.

Decision (autonomous): keep the exact comparison, no tolerance.

Rationale: a tolerance would let an almost-symmetric eye pass and teach the wrong thing.

---

## 9. External Dependencies

None. Three.js 0.170 and esbuild stay as they are; the colours of the elements come from the figure data, themes may restyle them later.

Decision (autonomous): no new dependency.

Rationale: nothing needed beyond vector maths already in `compute.mjs` and `stage.js`.

---

## 10. Major Risks

- Regression on the 44 figures: the centroid is the point every axis goes through. If elements joined the centroid, all existing results would not move (they have none) but future figures would shift their axes. Mitigation: the centroid stays the one of the outline (and its holes); an axis still passes through it. Decision below.
- Colour comparison: two colours chosen close by the designer would count as different. Mitigation: exact equality of the colour value, documented in CLAUDE.md.
- Fold rendering: a second clipped mesh set per element doubles the fold rig; on an entry-level phone the cost is unknown. CLAUDE.md already lists the performance on real phones as untested. Mitigation: elements share the clipping planes of the figure, nothing more.
- Elements and outline draw order: an element behind the fill disappears in the fold. Mitigation: z offset like `strokeGeo` (0.002).

Decision (autonomous): the centroid stays the one of the outline; elements only add constraints.

Rationale: it keeps the 44 results identical and keeps axes through a point defined by the figure shape.

---

## 11. Boundaries

The story and the epic state it: no API between apps or modules, everything is internal to the app `symetries` (`src/`, `tools/`). No figure, no definition.

Decision (autonomous): no boundary section content; the data file read by both the build tool and the app (`figures.js` to `figdata.json`) is an internal contract that designman writes in the design.

Rationale: `figdata.json` is generated by an internal tool for the same app, it is not an API consumed outside.

---

## Open Questions & Gaps

---

## Next Steps

- Run `rbc:storyman update figures-details with brainstorm`: add the five business edge cases to the Acceptance Criteria, resolve the entries above.
- designman: define the data format of an element (shape, colour), the computation of mirror and half-turn matches with colour, the fold rendering of elements, the sheet, the trial figures and their test, and the `CLAUDE.md` update.
- Before delivery: check `figdata.json` is identical for the 44 figures and compare the captures in both themes.
