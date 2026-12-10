---
lastUpdate: '2026-12-10'
feature: progression-familles
infix: PROGRESSION
---

# Brainstorm : progression-familles

Participants: bsman (autonomous)

> **Note:** All axes completed autonomously by bsman. Decisions are flagged with **Décision (autonome):** for review.

Source: `features/peluche/progression-familles/progression-familles.story.md`.

---

## Acceptance Criteria challenge

Verdict per AC of the story.

- AC-PROGRESSION-1: testable, business language. Sufficient.
- AC-PROGRESSION-2: testable. Counts are exact (2 fruits, 3 peluches on 6 figures). "Avec les fruits de la scène 2" is read as the same two fruits (see OQ-PROGRESSION-2). "Piège d'yeux" is read as the 2 level-3 peluches (famille-peluches: "2 pièges de niveau 3").
- AC-PROGRESSION-3: testable for scene 2. Scene 3 says "des monstres" while the context says the other monsters complete the 6 figures: with 6 monsters in the family, scene 3 is exactly the 6 monsters, 4 shuffled then `m-valet`, `m-cerveau`. Proposed to storyman: say "les 6 monstres" in the AC.
- AC-PROGRESSION-4: testable, but it packs layout, content and timing (250 / 2500 / 250 ms). Acceptable, one verification each. "La première apparition dans une partie" contradicts AC-PROGRESSION-5 (see Gap-PROGRESSION-1).
- AC-PROGRESSION-5: testable, clear.
- AC-PROGRESSION-6: testable. "Au seuil atteint elle s'ouvre" does not say when the gallery shows it: next opening of the gallery. Sufficient.
- AC-PROGRESSION-7: a bag of six cases under one ID; one failure hides the others. Proposed to storyman: split into legacy player, theme isolation, Cahier, storage failure, translations.

Business edge cases proposed to storyman, in Given/When/Then:

- Given a player who never saw fruits and enters scene 3 directly (old save with scenes already unlocked), When the scene starts, Then fruits and peluches each get their banner, each when its first figure arrives.
- Given two new families whose first figures follow each other, When the second arrives while the first banner is still shown, Then the second banner waits for the first to leave.
- Given the Atelier remembers the family chip "Fruits" (`atelierFam`), When the family is still locked (fresh stars count, other theme), Then the gallery falls back to "Toutes".
- Given a family locked in the Atelier, When the player has met it in Idol Stage, Then the Atelier stays locked: the two unlocks are independent.
- Given the player reaches the threshold at the end of a figure, When she returns to the gallery, Then the family is open, with no banner (the banner belongs to Idol Stage).
- Given a banner shown and the player quitting the scene right away, When she comes back, Then the banner is not shown again (AC-PROGRESSION-5 covers it, worth one test).

---

## 1. Product Role

**Problème:** the three families exist but nothing paces them.

**Décision (autonome):** progression is a rule layer over the existing pools of Idol Stage and Atelier; no new mode, no new screen except the banner and the locked chip.

**Rationale:** the story asks for pacing, not a new game loop. Not a level system, not a shop.

---

## 2. Target Audience

**Décision (autonome):** a 5e pupil on a phone, mostly alone, who plays in short sessions; some already have stars and unlocked scenes from before the update.

**Rationale:** the legacy player (AC-PROGRESSION-7) is the real constraint, not the new player.

---

## 3. Core Problem

**Problème:** all figures at once drop the pupil on the trap figures and remove any reason to come back.

**Décision (autonome):** gate by scene in Idol Stage (guided, short) and by stars in the Atelier (free, effort-based).

**Rationale:** two unlock rules, each fitting the mode's rhythm; they never read each other.

---

## 4. Unique Value Proposition

**Décision (autonome):** the reward is the next family, announced on stage, with no currency and no reset.

**Rationale:** it reuses stars and scenes the pupil already collects.

---

## 5. Functional Scope

In: quotas per scene (Idol), star thresholds (Atelier), "Nouvelle famille" banner, lock on the family chip, translations fr / en / es.

Out: Cahier d'exos (no new family), unlock of one theme by the other, animation of the unlock in the Atelier, a reset of progression, a "family seen" screen.

**Décision (autonome):** the scope above, as in the story.

**Rationale:** the story already draws the line; nothing added.

---

## 6. Core Features

### Feature: Scene quotas in Idol Stage

**Capability:** `pickFigs` draws the 6 figures of a scene with the family quotas: kawaii scene 2 = 2 fruits, scene 3 = same 2 fruits + 3 peluches (at least one level-3); rock scene 2 = `m-bat`, `m-citrouille`, scene 3 = the 6 monsters, `m-valet` then `m-cerveau` last. Figures of a gated family never enter the pool before their scene (today's level-based draw would let them leak into scene 1).

**Acceptance Criteria:** AC-PROGRESSION-1, 2, 3
- Proposed to storyman: Given a fresh storage, When the pupil plays scene 1 a hundred times, Then no figure of the three families appears (covered by AC-PROGRESSION-1, to be stated as a repetition).

**Test Approach:** Playwright on `window.__app`: read the figures of each scene over several starts, per theme; check counts, the final order of rock scene 3, and that scene 1 is unchanged.

---

### Feature: Atelier family lock

**Capability:** the chip of a family shows a padlock and "Encore {n} étoile(s)" until the total of Atelier stars of the figures visible in the current theme reaches 6 (fruits) or 12 (peluches, monsters); locked: not selectable, absent from "Toutes". Open stays open.

**Acceptance Criteria:** AC-PROGRESSION-6, 7
- Proposed to storyman: the chip memory and independence cases above.

**Test Approach:** Playwright with a seeded `symstars:atelierStars`: just under and at the threshold, both themes, then reload; unavailable storage via a throwing `localStorage`.

---

### Feature: "Nouvelle famille" banner

**Capability:** a white card at the top of the stage, family thumbnail, "Nouvelle famille" in pink and the family title; 250 ms in, up to 2500 ms in total, 250 ms out; non-blocking; shown once per family per device.

**Acceptance Criteria:** AC-PROGRESSION-4, 5
- Proposed to storyman: the two edge cases about consecutive banners and legacy player.

**Test Approach:** Playwright: banner present then absent within about 2.5 s, a tap on the stage still works while it shows, second play and reload show nothing; captures in kawaii and rock, en / es on iPhone SE.

---

## 7. Critical Edge Cases

Listed in the Acceptance Criteria challenge above.

**Décision (autonome):** propose them to storyman and keep this section as a pointer.

**Rationale:** the story owns the AC.

---

## 8. Non-Functional Constraints

- One HTML file, no network: the banner is DOM and CSS in the existing bundle.
- Storage only in `localStorage` under `symstars:`, always in `try/catch`; failing storage means no memory of banners (shown again) and stars read as zero, never a blocked game.
- Labels short, Spanish is the longest, check iPhone SE.

**Décision (autonome):** the constraints above, taken from CLAUDE.md.

**Rationale:** nothing new to invent.

---

## 9. External Dependencies

Stories `famille-fruits`, `famille-peluches`, `famille-monstres` (figures, level, family key) and `figures-details` through them. No third party.

**Décision (autonome):** this story consumes the family keys the three stories create; it does not name them itself.

**Rationale:** avoids a second source of truth for family names.

---

## 10. Major Risks

- Leak: a new figure enters scene 1 or the Cahier because `pool` filters by level, not by family. Mitigation: gate in `pool`-level code, tested by AC-PROGRESSION-1 and the Cahier case.
- Legacy players: stars and `idolUnlocked` from before the update. Mitigation: nothing is migrated, the rule reads existing data.
- Threshold tuning: 6 and 12 stars were fixed by the design canvas, not tested with a real pupil. See "Limites connues" of CLAUDE.md (no real phone test yet).
- Banner over the stage hides the figure on iPhone SE. Mitigation: a capture test.

**Décision (autonome):** accept these and cover them by tests.

**Rationale:** none needs a product change.

---

## 11. Boundaries

One app, so the zoom is the packages of `symetries`. Names read from the code: `modes.js` (`idolMode` with `pickFigs`, `atelierGallery`, `pool`), `main.js` (`app.store`, `app.FAMILIES`), `figures.js` (`FAMILIES`), `geom.js` (`ALL`).

```likec4
specification {
  element app
  element package
  tag new
  tag modified
}
model {
  symetries = app {
    modes = package {
      #modified
    }
    mainShell = package {
      #modified
      title 'main.js'
    }
    progression = package {
      #new
    }
    geom = package
    figures = package
  }
  symetries.modes -> symetries.progression 'library'
  symetries.mainShell -> symetries.progression 'library'
  symetries.progression -> symetries.geom 'library'
}
```

- library API of package `progression` in app `symetries` — new

```ts
type Family, Scene, Theme

interface Progression {
  /** the 6 figures of a Idol scene, quotas and order applied */
  sceneFigures(theme: Theme, scene: Scene): Figure[];
  /** families the Atelier shows, locked ones flagged with the missing stars */
  atelierFamilies(theme: Theme): Family[];
  /** true the first time a family is met on this device, then marks it */
  firstSight(family: Family): boolean;
}
```

Client code: package `modes` (`idolMode`, `atelierGallery`), package `main.js` (shell, banner display).

- library API of package `modes` — modified: `pickFigs` and the family chips ask `Progression` instead of filtering `pool` alone. `pool` keeps its theme filter.

Direction: `modes` and the shell depend on `progression`; `progression` depends on `geom` (figure data) and receives the storage as a parameter, so it never imports `main.js`, no cycle.

---

## Open Questions & Gaps

---

## Next Steps

- `rbc:storyman update progression-familles with brainstorm`: take the AC edits above (AC-PROGRESSION-3, 4, 7 and the edge cases) and resolve the entries.
- Then `rbc:designman` on the story, deepening the `Progression` sketch.
