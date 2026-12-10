---
lastUpdate: '2026-12-10'
feature: famille-peluches
infix: VELOURS
---

# Brainstorm : Famille kawaii Peluches en velours brodé

Participants: bsman (autonomous)

> **Note:** All axes completed autonomously by bsman. Decisions are flagged with **Decision (autonomous):** for review.

Sources read: the story, the epic, H-002, `src/figures.js`, `src/modes.js`, `tools/compute.mjs`, the stories `figures-details` and `progression-familles`.

---

## Acceptance Criteria challenge

Verdicts per AC of the story:

- AC-VELOURS-1 (8 figures, levels, names, notes): testable, sufficient, business language. Where the family is browsed is not stated; `progression-familles` settles the Idol Stage side (scene 3), the Atelier gallery chip is the entry point here.
- AC-VELOURS-2 (exactly one vertical axis, no centre, details count): testable through `npm run figures`. Sufficient for the 6 symmetric figures. The delegated rule (details and colours count) lives in `figures-details` AC-1 to AC-3.
- AC-VELOURS-3 (velvet, sharp outline, two mirrored satin highlights, mirror flip leaves the render unchanged): testable only if "unchanged" is bounded. The fine grain of the body is a pixel-level noise: a strict pixel comparison fails on anti-aliasing alone. Business wording is fine, the tolerance is a design matter (OQ-VELOURS-2).
- AC-VELOURS-4 (17 pieces, swap without other change, nose and mouth centred, eye pairs keep 1 axis): testable. Four pieces (chevron, point, bec, o) are used by no figure, so only a swap test on a throwaway figure proves them; the AC does not say so. Proposed to storyman: state that each of the 17 pieces is checked on a test figure outside the game.
- AC-VELOURS-5 (fold on the vertical axis shows the mismatch, verdict "faux"): testable for both traps. Sufficient for the vertical line; the wrong lines are covered by `figures-details` AC-4.
- AC-VELOURS-6 (en and es: names, notes, family name; build silent): testable, the build already fails on a missing phrase.
- AC-VELOURS-7 (edge cases): testable but it bundles five unrelated rules in one criterion (rock, one-sided highlight, decorative sparkles, traps at 0 axis, Cahier). A failure will not say which rule broke. Proposed to storyman: split it, or keep it and list the five as separate scenarios.

Business edge cases the AC miss, proposed to storyman:

- Given an élève who left the Atelier on the Peluches chip in kawaii, When she switches to the rock theme, Then the gallery shows all figures (the stored family is unknown in rock) and no peluche.
- Given a peluche with a dotted seam (boba lid, dumpling bun), When axes and centre are computed, Then the seam changes nothing, like sparkles and decorative highlights.
- Given a trap (`p-chat-tricolore`, `p-mochi-clin`) in Idol Stage, When the élève presses "Aucun axe !", Then she is right and no life is lost; When she draws the vertical line, Then the failed fold shows the orange ear on the grey ear (or the star eye on the pearl eye).
- Given a symmetric peluche, When the élève traces a diagonal or horizontal line, Then the fold fails visibly: the eyes, nose and mouth do not coincide even if the silhouette does (the mochi dome folded horizontally).
- Given a peluche in en or es, When the correction note is shown, Then it names what gives or breaks the axis (ears of two colours, two different eyes) without French text, and fits on a phone.
- Given the unlock by stars (`progression-familles`), When the élève has not reached scene 3, Then no peluche is reachable, trap included.

---

## 1. Product Role

**Problème:** What does the family add to the app.

**Decision (autonomous):** An eighth-figure family of kawaii objects with a single velvet material and a reusable kit of eyes, noses and mouths. It is not a generic character editor, not a new mode, not a theme.

**Rationale:** The kit exists to build the 8 figures consistently and to make the "two eyes differ" trap cheap; nothing else needs it.

---

## 2. Target Audience

**Decision (autonomous):** One 5th-grade pupil (the project's only user), on a phone, kawaii theme, French, English or Spanish. The two traps are for her once the straight cases are known.

**Rationale:** Same audience as the rest of the app; no new persona.

---

## 3. Core Problem

**Problème:** Without cute figures the kawaii theme offers only abstract shapes (heart, star, flower), and the symmetry of details (eyes, ear colours) is never trained.

**Decision (autonomous):** Teach that a symmetric outline is not enough: details and colours must match too, with figures she likes.

**Rationale:** It is the story's goal and the hook of the two traps.

---

## 4. Unique Value Proposition

**Decision (autonomous):** Figures where the trap is visible and fair: same silhouette, one different detail, the fold shows it.

**Rationale:** The fold is the app's signature; making a difference of colour or eye type appear in it is what distinguishes these figures from the 44 existing ones.

---

## 5. Functional Scope

In: the 8 figures, the 17 pieces, the velvet material (gradient, grain, inner shadow, two satin highlights, seams, cheeks, sparkles), notes in three languages, correction texts.

Out: the poil and the 6 H-001 peluches, styles 2 to 5 of the canvas, the 3-head kawaii home (unchanged), the unlock by scene and stars (`progression-familles`), the Cahier d'exos, the rock theme, any image or audio file.

**Decision (autonomous):** Everything in one iteration, as the epic decided (OQ-PELUCHES-3 of the epic, resolved). The four unused pieces are built anyway, as the story says.

**Rationale:** The kit is the reference of H-002; cutting it would leave the story half-true.

---

## 6. Core Features

### Feature: The 8 peluches

**Capability:** Six symmetric figures (bubble tea, nounours, chat blanc, panda, mochi, dumpling) and two traps (chat tricolore, mochi clin d'œil), each with name, level and correction note.

**Acceptance Criteria:** AC-VELOURS-1, AC-VELOURS-2, AC-VELOURS-7 (verdicts above). Proposed to storyman: the seam and the diagonal-fold scenarios.

**Test Approach:** `npm run figures` output compared with the H-002 table (axes, centre); `npm run sheet` read against the canvas examples; one Playwright run of the Atelier on a symmetric peluche and on each trap.

---

### Feature: Velvet rendering

**Capability:** Body gradient, fine grain, inner shadow, two mirrored satin highlights, dotted seams, mirrored cheeks and sparkles, generated by the code.

**Acceptance Criteria:** AC-VELOURS-3, AC-VELOURS-7. Proposed to storyman: state the tolerance of "unchanged" or leave it to the design (OQ-VELOURS-2).

**Test Approach:** Capture each peluche, flip it horizontally, compare with a tolerance; look at the captures in kawaii, en and es. A phone check stays out of the epic.

---

### Feature: Piece kit

**Capability:** 6 eyes, 5 noses, 6 mouths, each symmetric on its own axis; a figure declares body, colours and one type of each; changing one line changes the piece.

**Acceptance Criteria:** AC-VELOURS-4, AC-VELOURS-2. Proposed to storyman: each of the 17 pieces is swapped onto a figure outside the game and gives 1 axis.

**Test Approach:** A script that builds the test figure with every piece in turn, runs the symmetry computation, expects 1 axis; plus the build of the 8 figures.

---

### Feature: Traps and fold verdict

**Capability:** Folding a trap on the vertical axis shows the ear or eye that does not match, verdict "faux", 0 axis, no centre.

**Acceptance Criteria:** AC-VELOURS-5, AC-VELOURS-7 (the two traps give 0 axis). Depends on `figures-details` AC-3 and AC-4 for the colour and the verdict.

**Test Approach:** Playwright: drag the vertical line on each trap and wait for the verdict text; Idol Stage "Aucun axe !" path.

---

### Feature: Translation

**Capability:** Names, notes and the family name in en and es.

**Acceptance Criteria:** AC-VELOURS-6.

**Test Approach:** The build (missing and unused phrases) and the `i18n.cjs` captures, longest label in es.

---

## 7. Critical Edge Cases

Listed in the AC challenge above, proposed to storyman. A rule worth stating in the body, not an entry: the family must be filtered out in rock and excluded from the Cahier; today the shared `pool` function of `src/modes.js` hides only `kawaii` in rock and feeds both the Idol Stage and the Cahier, so a new family key would leak into both unless that function is changed. The Cahier exclusion is also asserted by `progression-familles`.

**Decision (autonomous):** The family gets its own key `peluche`, not `kawaii`, and the exclusions (rock, Cahier) are applied to it explicitly (OQ-VELOURS-1).

**Rationale:** A shared key would make the Cahier draw peluches and would hide the unlock logic of `progression-familles`.

---

## 8. Non-Functional Constraints

- One self-contained HTML file, no external image or audio, no network (CSP of the claude.ai artifact).
- Size: `dist/index.html` is about 670 Ko; the velvet material must be generated, not stored.
- Performance on a low-end phone untested: grain and highlights drawn once per figure, not per frame.
- Exact symmetry: every piece and every figure symmetric to the tolerance of `tools/compute.mjs`, axes on multiples of 0,5°.
- Labels: Spanish is the longest, check iPhone SE captures in kawaii.

**Decision (autonomous):** Render the material once into a generated texture per figure and reuse it during folds.

**Rationale:** The fold redraws the figure twice every frame; recomputing the material would cost the phones that are already the weak point.

---

## 9. External Dependencies

- `figures-details` (blocking): element model, colours and fold verdict.
- H-002 and `handoff/symetries/canvas/` (visual references only).
- `progression-familles` for the unlock.
- No third-party API, no new library (Three.js 0.170 already in).

**Decision (autonomous):** No new dependency.

**Rationale:** The material is a canvas 2D texture and shapes already drawn by the Stage.

---

## 10. Major Risks

- Symmetry of the details: pieces drawn from the canvas SVG are visually symmetric but not exactly; an axis lost at 1e-6 would show as 0 axis on a symmetric figure. Mitigation: build each piece from one half mirrored.
- The fold of a textured body: highlights and grain must stay in the right half after folding; a one-sided highlight would break AC-VELOURS-7.
- The story cannot start before `figures-details` is delivered.
- Four unused pieces rot: nothing uses them, only the swap test proves them.
- Adoption: the pupil may find the traps unfair if the notes are vague; notes carry the explanation.

**Decision (autonomous):** Keep all of it in the story; sequence after `figures-details`.

**Rationale:** The epic's order already does this.

---

## 11. Boundaries

No API between apps or modules is created, modified or deleted. Everything stays in app `symetries`, which depends on no other module and is depended on by none. The new data and drawing code sits behind `src/figures.js` (figure definitions, `fam: 'peluche'`) and the Stage; `tools/compute.mjs` reads the same definitions. Direction: `figures.js` and the kit are read by `geom.js`, `stage.js` and `tools/compute.mjs`, never the reverse. Internal naming of the kit is a design matter.

---

## Open Questions & Gaps

---

## Next Steps

- `rbc:storyman update famille-peluches with brainstorm`: split AC-VELOURS-7, add the 17-piece swap check, the seam, rock-switch, and diagonal-fold scenarios, carry OQ-VELOURS-1 and OQ-VELOURS-2.
- Deliver `figures-details` first.
- `rbc:designman famille-peluches` once the story is updated.
