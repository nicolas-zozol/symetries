---
lastUpdate: '2026-12-10'
feature: famille-monstres
infix: MONSTRES
---

# Brainstorm : Famille rock Monstres

Participants: bsman (autonomous)

> **Note:** All axes completed autonomously by bsman. Decisions are flagged with **Décision (autonome):** for review.

## Acceptance Criteria challenge

Verdict per AC of `famille-monstres.story.md`.

- AC-MONSTRES-1: testable (list of 6 names, levels, blood value). Sufficient for data, but "elle rencontre" depends on the unlock of the family (progression-familles); the AC must say whether the monsters are reachable from the start or only once unlocked. Business language: ok.
- AC-MONSTRES-2: testable (`npm run figures` prints axes and center). Sufficient. "conformes à la planche" is a visual judgement; the numeric part carries the test.
- AC-MONSTRES-3: testable by folding the balafré on the axis of the rapiécé and reading the verdict. Sufficient, depends on figures-details.
- AC-MONSTRES-4: testable (drag on candidate axes, half-turn). Sufficient. Missing: the symmetric case for the Cerveau (see proposals).
- AC-MONSTRES-5: partly testable. The black outline and glow can be checked on a capture; "reprend la forme, les couleurs et la place des yeux" and "sans être copié depuis le SVG" are human judgements, not automatable. Keep as a visual review of the control sheet.
- AC-MONSTRES-6: testable (build fails on a missing phrase; i18n captures).
- AC-MONSTRES-7: mixes four checks. Kawaii absence and no blood before a cut are automatable; "aucun n'entre dans le Cahier" contradicts the code today (Gap-MONSTRES-1); "aucun personnage existant" is a human review.

Business edge cases proposed to storyman, in Given/When/Then:

- Proposed to storyman: Given le Cerveau (1 axe vertical, deux hémisphères), When l'élève trace une ligne horizontale entre les hémisphères, Then aucun axe n'est validé et le pliage raté montre le haut et le bas qui ne se recouvrent pas.
- Proposed to storyman: Given la chauve-souris, When l'élève trace l'axe vertical à 9° près, Then il est validé ; When elle trace la ligne le long d'une aile, Then une vie est perdue.
- Proposed to storyman: Given le rapiécé (miroir parfait) et le rapiécé balafré (même silhouette), When l'élève passe de l'un à l'autre dans l'Atelier, Then le premier valide l'axe vertical et le second non, sans que la silhouette ne trahisse la différence.
- Proposed to storyman: Given la citrouille tordue, When l'élève trace l'axe vertical qui passe entre les yeux, Then il est refusé car le sourire de travers n'a pas de miroir, même si les yeux sont symétriques.
- Proposed to storyman: Given un monstre dont la couleur de sang est « aucun » (citrouille), When la coupe est jouée dans coupe-sabre, Then aucune goutte n'est dessinée, plutôt qu'une couleur par défaut.
- Proposed to storyman: Given le compteur de figures du CLAUDE.md, When les trois familles de l'epic sont livrées, Then la documentation annonce le total de l'epic et non 50 : la story dit 44 vers 50, vrai seulement si elle est livrée seule.

## 1. Product Role

**Problem:** Say what the family is and is not.

**Décision (autonome):** Six rock-only figures that give the rock theme characters instead of only geometry. They are data and drawing, not a new mode, not a new mechanic. Blood is a data field consumed later by coupe-sabre.

**Rationale:** The story states that cuts, unlock and effects belong to other stories.

---

## 2. Target Audience

**Décision (autonome):** One pupil in 5e, phone, rock theme; the monsters must be funny, never gory. The traps (balafre, smile, antennas) target the confusion between "looks symmetric" and "is symmetric".

**Rationale:** Same audience as the app; the story's tone rule is the only extra constraint.

---

## 3. Core Problem

**Problem:** The rock theme has no character figures, so it motivates less than kawaii will after fruits and peluches.

**Décision (autonome):** Add 6 monsters with distinct answers (1 axis, 0 axis, 1 center) so that count, trace and center each get a trap.

**Rationale:** The mix of answers is what makes the family pedagogically useful, not the drawings alone.

---

## 4. Unique Value Proposition

**Décision (autonome):** Original, funny characters whose single asymmetric detail (scar, crooked smile) is the lesson. No copy of an existing character.

**Rationale:** The trap is visible and explainable in the correction note.

---

## 5. Functional Scope

**In:** 6 figures in `src/figures.js`, regenerated `figdata.json`, notes, en/es translations, blood value as data, CLAUDE.md update.
**Out:** blood animation (coupe-sabre), unlock by scene and stars (progression-familles), Cahier d'exos, kawaii theme, 3D bonus.

**Décision (autonome):** Scope as in the story.

**Rationale:** Matches the epic's story split.

---

## 6. Core Features

### Feature: Six monster figures with exact answers

**Capability:** Chauve-souris, citrouille tordue, rapiécé, rapiécé balafré, valet de crocs, cerveau, each with name, level, note and blood value.

**Acceptance Criteria:** AC-MONSTRES-1, AC-MONSTRES-2 (verdict above)
- Proposed to storyman: see the Cerveau and chauve-souris cases above.

**Test Approach:** `npm run figures` output compared with the listed axes and centers; control sheet capture reviewed; a Playwright check that every monster id carries the expected blood value and axes count from `figdata.json`.

---

### Feature: Traps through drawn elements

**Capability:** Scar, crooked smile, antennas and eyes count for the verdict and the fold, via figures-details.

**Acceptance Criteria:** AC-MONSTRES-3, AC-MONSTRES-4
- Proposed to storyman: the citrouille axis case above.

**Test Approach:** Playwright drags on the real computed axes through `window.__app.stage`, plus a drag on the rapiécé axis applied to the balafré, verdict read from UI state.

---

### Feature: Rock look, outline and glow

**Capability:** Black outline `#0b0b10` and red glow, eyes placed as on the board.

**Acceptance Criteria:** AC-MONSTRES-5 (human judgement for the match to the board)

**Test Approach:** Captures in rock theme reviewed against `canvas/Monstres.dc.html`; no automated pixel compare.

---

### Feature: Translations and boundaries of use

**Capability:** Names and notes in en/es; monsters absent from kawaii, Cahier and from the pre-cut figure.

**Acceptance Criteria:** AC-MONSTRES-6, AC-MONSTRES-7
- Proposed to storyman: split AC-MONSTRES-7 into automatable checks (kawaii, Cahier, no pre-cut blood) and a human review (existing characters).

**Test Approach:** Build with missing phrase fails; i18n captures; Playwright asserts the Cahier draw never contains a monster id over many draws.

---

## 7. Critical Edge Cases

See the proposals above. The main ones: the horizontal line on the Cerveau, the crooked smile on the citrouille axis, the near-identical silhouettes of the two rapiécés, the blood-less citrouille.

**Décision (autonome):** All proposed to storyman, none written into the story here.

**Rationale:** The story owns its AC.

---

## 8. Non-Functional Constraints

**Problem:** Exact symmetry and file weight.

**Décision (autonome):** Axes on multiples of 0,5°, symmetric sampling of curves, check the printed result and the sheet. Added weight is small (6 figures of polygons), the single-file budget of about 670 Ko is not at risk. No external image, no audio.

**Rationale:** Constraints of `tools/compute.mjs` and CLAUDE.md.

---

## 9. External Dependencies

**Décision (autonome):** Internal only: story figures-details (blocking, drawn elements in the symmetry computation and the fold), the canvas SVG as visual reference, and later coupe-sabre and progression-familles as consumers.

**Rationale:** No third party.

---

## 10. Major Risks

- Likeness to Frankenstein's creature (stitched forehead, antennas) despite AC-MONSTRES-7: mitigated by round head and sparks antennas; a human visual check, not automatable.
- Two rapiécés share a silhouette: if the scar is too discreet the trap is unreadable on a small phone; check on iPhone SE captures.
- A figure not exactly symmetric breaks the axis count: check the printed output.
- The family id choice affects Atelier chips and unlock (OQ-MONSTRES-2).

**Décision (autonome):** Accept; mitigations above.

**Rationale:** All are caught by the sheet and the captures.

---

## 11. Boundaries

The feature touches no API between apps or modules. It extends the data API of a package of the single app `symetries`.

```likec4
specification {
  element app
  element package
  tag modified
}
model {
  symetries = app
  figures = package 'src/figures.js' {
    #modified
    description 'famille-monstres'
  }
  geom = package 'src/geom.js'
  modes = package 'src/modes.js'
  geom -> figures 'library'
  modes -> geom 'library'
}
```

- library API of package `figures` in app `symetries` — modified

```ts
type Figure, Family

// FIGURES: Figure[]  (6 entries added)
// FAMILIES: Record<string, string>  (family of the monsters, see OQ-MONSTRES-2)
```

Each monster Figure carries `id`, `name`, `fam`, `lvl`, `parts`, `note`, plus a new blood value (violet, rouge, none), see OQ-MONSTRES-3. Direction of dependencies: `geom` and `modes` read `figures`; nothing points into it from outside the app.

---

## Open Questions & Gaps

---

## Next Steps

- Run `rbc:storyman update famille-monstres with brainstorm`: take the edge cases above, split AC-MONSTRES-7, fix the 44 to 50 count in Documentation updates, state reachability in AC-MONSTRES-1.
- Arbitrate Gap-MONSTRES-1 and OQ-MONSTRES-2 before design.
- Design: designman works after figures-details is delivered.
