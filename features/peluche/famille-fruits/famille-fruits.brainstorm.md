---
lastUpdate: '2026-12-10'
feature: famille-fruits
infix: FRUITS
---

# Brainstorm : Famille kawaii Fruits

Participants: bsman (autonomous)

> **Note:** All axes completed autonomously by bsman. Decisions are flagged with **Decision (autonomous):** for review.

Source: `features/peluche/famille-fruits/famille-fruits.story.md`, epic `peluche`.

---

## Acceptance Criteria challenge

- AC-FRUITS-1 (counts of axes and centre on the control sheet): testable, business language. Sufficient only if the sheet check also covers the seeds; that is the `figures-details` dependency, not this AC.
- AC-FRUITS-2 (white shine on an axis, none appears on the banana): testable by the sheet. "Reste symétrique par rapport à chaque axe annoncé" is checked by the computed axes, fine.
- AC-FRUITS-3 (seeds superpose when folding fraise, kiwi, pastèque): testable by E2E fold on a real axis. Cherries and orange are not listed but follow the same rule; acceptable.
- AC-FRUITS-4 (non-axis fold shows the overshoot, verdict "faux"): testable. Good trap choices (kiwi diagonal, line between two orange axes).
- AC-FRUITS-5 (orange: own tolerance of about 4 degrees): testable in Idol Stage. Silent on the Atelier, which uses 7 degrees: see Gap-FRUITS-1.
- AC-FRUITS-6 (three languages, no missing phrase): testable by the build and `tests/i18n.cjs`.
- AC-FRUITS-7 (edge cases): testable; it bundles five cases in one AC, so a failure will not say which. Splitting is storyman's call.

Business edge cases proposed to storyman:

- Given the half watermelon, When the student drags along its flat top edge (the horizontal line), Then the line is refused: the flat edge is not an axis.
- Given the kiwi with its ring of seeds, When the student folds on a diagonal, Then the seeds do not superpose (the seeds must not add a third or fourth axis, else the kiwi stops being a 2-axis figure).
- Given the orange slice in Idol Stage, When the student draws a line through the centre exactly between two axes (9 degrees off), Then it is refused and a life is lost.
- Given the orange slice, When all 10 axes are found, Then the game still never moves on by itself ("C'est tout !" stays the student's decision, 10 axes reveal nothing).
- Given the banana, When the student answers "Aucun axe !" then "Pas de centre", Then both are correct and the correction explains the trap.
- Given a student on the rock theme, When she browses the Atelier gallery or plays Idol Stage, Then no fruit is offered (covered by AC-FRUITS-7, to keep for every mode).

---

## 1. Product Role

Problem: six new figures for the kawaii theme, with deliberate traps.

Decision (autonomous): the family is six figures of data and geometry in the existing app; no new mode, no new mechanic.

Rationale: the story is a content addition on top of `figures-details`.

---

## 2. Target Audience

Decision (autonomous): the 5th-grade student on a phone, kawaii theme; the fruits are friendly and give the "regular-looking but no axis" (banana) and "half shape, no centre" (watermelon) lessons.

Rationale: matches the project's pedagogical traps list.

---

## 3. Core Problem

Problem: figures are too few and too poly-like; the student needs varied shapes, including seeds as part of the symmetry.

Decision (autonomous): six fruits across levels 1 to 3, one new trap per level.

Rationale: levels follow the story (3 at level 1, 2 at level 2, 1 at level 3).

---

## 4. Unique Value Proposition

Decision (autonomous): fruits whose drawing details (seeds, stems, shine) count for the verdict, so the fold looks right or wrong visibly.

Rationale: this is what separates them from plain polygons, and it relies on `figures-details`.

---

## 5. Functional Scope

In: six figures, one family "Fruits", names and notes in fr/en/es, kawaii-only visibility, tolerance for the orange.
Out: unlocking by scene and stars, the "Nouvelle famille" banner (`progression-familles`), the Cahier d'exos, the rock theme.

Decision (autonomous): scope as in the story.

Rationale: the epic already splits progression away.

---

## 6. Core Features

### Feature: Six symmetric fruit figures

Capability: strawberry, cherries, watermelon half slice (1 axe), kiwi (2 axes, centre), orange (10 axes, centre), banana (0 axe, 0 centre), each redefined from `src/figures.js` with exact geometry; `npm run figures` and `npm run sheet` confirm.

Acceptance Criteria: AC-FRUITS-1, AC-FRUITS-2, AC-FRUITS-7
- Proposed to storyman: Given the kiwi with its seeds ring, When the figures are computed, Then exactly 2 axes and 1 centre are found.

Test Approach: `npm run figures` output compared to the six expected rows, visual check of the sheet, a unit-level script comparing `figdata.json` to the story table.

---

### Feature: Folding and drawing on fruits

Capability: Idol Stage slice, Atelier fold and calque on the six fruits with seeds superposing on a good axis.

Acceptance Criteria: AC-FRUITS-3, AC-FRUITS-4
- Proposed to storyman: Given the cherries, When folded on the vertical line through the joint, Then the stems superpose; on a line through the middle of one cherry, Then the verdict is "faux".

Test Approach: Playwright E2E in emulated mobile, dragging on the computed axes via `window.__app.stage`, plus a wrong line; capture review in kawaii.

---

### Feature: Orange slice tolerance

Capability: a per-figure angular tolerance (about 4 degrees) so that 10 axes 18 degrees apart stay distinguishable.

Acceptance Criteria: AC-FRUITS-5
- Proposed to storyman: Given the orange, When the student draws 9 degrees off an axis, Then the line is refused.

Test Approach: E2E with a right axis, then a line at 9 degrees; the other figures keep 9 degrees / 0.13.

---

### Feature: Translations and kawaii-only visibility

Capability: names, notes, family label in three languages; fruits excluded in the rock theme.

Acceptance Criteria: AC-FRUITS-6, AC-FRUITS-7

Test Approach: build with the missing phrase check, `tests/i18n.cjs` on `en/` and `es/`, one rock-theme run asserting no fruit in Idol Stage pool and Atelier gallery.

---

## 7. Critical Edge Cases

See the AC challenge section. Main ones: banana (no fold in any orientation), watermelon flat edge, orange dead zone between axes, kiwi seeds adding symmetry, cherries axis through the joint not between the fruits.

Decision (autonomous): propose them to storyman as above; none is blocking.

Rationale: all are verifiable business situations of the domain.

---

## 8. Non-Functional Constraints

- Single HTML file: about six more figures, a few kilobytes, no external image; fruits are drawn by code (outer and holes), the SVGs of the canvas are visual references only.
- Exact symmetry: axes on multiples of 0.5 degrees (orange 18 degrees, ok); symmetric sampling of curves.
- Short labels in Spanish ("Pastèque (demi-tranche)" is the longest): check `tests/out/i18n-*` captures.

Decision (autonomous): apply the project's existing constraints, no new one.

Rationale: CLAUDE.md already states them.

---

## 9. External Dependencies

Decision (autonomous): only the internal story `figures-details` (SUBMITTED first). No external API; the canvas SVGs are references.

Rationale: matches the story's Dep 1.

---

## 10. Major Risks

- Exact symmetry of the orange with 10 segments and the kiwi seeds ring: the computation tolerance is 1e-6, any hand-placed point breaks it. Mitigation: generate by polar loops.
- Orange tolerance of 4 degrees on a phone finger: possible frustration; story decision, to observe on a real phone (epic out of scope).
- Family visibility: the existing pool filter excludes only `kawaii` or `rock` families, a new family would leak into the rock theme: see OQ-FRUITS-2.

Decision (autonomous): accept, mitigate by generation and tests.

Rationale: the risks are known and testable.

---

## 11. Boundaries

No API between apps, modules or packages is created, modified or deleted: the work stays inside the single app `symetries` (`src/figures.js`, `src/geom.js`, `src/modes.js`, `src/i18n/*.json`, `tools/compute.mjs`), in line with the story.

Decision (autonomous): no figure, no definition.

Rationale: one app, internal data and a per-figure tolerance field.

---

## Open Questions & Gaps

---

## Next Steps

- Run `rbc:storyman update famille-fruits with brainstorm` to take the edge cases above (kiwi seeds ring, watermelon flat edge, orange dead zone, banana answers) and Gap-FRUITS-1 into the AC.
- Check that `figures-details` is SUBMITTED before design.
- Then `rbc:designman famille-fruits`.
