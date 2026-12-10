---
lastUpdate: '2026-12-10'
feature: lance-centre
infix: LANCECENTRE
---

# Brainstorm : La lance remplace la punaise en rock

Participants: bsman (autonomous)

> **Note:** All axes completed autonomously by bsman. Decisions are flagged with **Decision (autonomous):** for review.

Source : `features/peluche/lance-centre/lance-centre.story.md`, epic `peluche`.

---

## Acceptance Criteria challenge

Verdict per AC of the story:

- AC-LANCECENTRE-1 : testable (capture rock, étape 2). Suffisant pour le visuel ; « ombre au point d'impact » et « point jaune » se vérifient à l'œil, pas par assertion. Langage métier correct.
- AC-LANCECENTRE-2 : testable via `window.__app.stage` et le texte du badge. « Comme il le fait aujourd'hui » est une référence au code, acceptable. Le badge existe déjà sous forme de pastille de degrés dans le HUD (`.deg`), voir Gap-LANCECENTRE-2.
- AC-LANCECENTRE-3 : testable, déjà couvert par les parcours Playwright existants rejoués en rock. Suffisant.
- AC-LANCECENTRE-4 : testable, mais « 300 ms » est mesurable seulement par l'état de l'UI (le verdict n'apparaît pas avant la fin du plantage). Le premier énoncé suppose une punaise aujourd'hui en Idol Stage : voir Gap-LANCECENTRE-1.
- AC-LANCECENTRE-5 : testable, non-régression kawaii. Bon garde-fou.
- AC-LANCECENTRE-6 : testable (`i18n.cjs` : aucune phrase française sur en/es ; captures iPhone SE). Suffisant, l'espagnol est le plus long.
- AC-LANCECENTRE-7 : cinq cas dans un seul AC ; chacun est testable, mais un échec n'indique pas lequel. Proposition à storyman : le scinder.

Cas limites métier proposés à storyman (Given/When/Then) :

- Given une lance plantée en rock, When l'élève la glisse vers un autre point, Then la lance suit le doigt et le calque se recentre (comportement actuel de la punaise, `drag.kind === 'pin'`).
- Given une lance plantée et une rotation à 180° validée, When la figure est en rock, Then la lance reste plantée sur le vrai centre (la punaise est recalée sur `f.c` aujourd'hui) et la couleur de validation s'applique.
- Given Idol Stage rock et une figure sans centre, When l'élève touche quand même la figure, Then la lance se plante, le verdict « raté » s'affiche et le demi-tour échoue visiblement.
- Given l'Atelier rock avec une lance plantée, When l'élève quitte l'étape 2 puis y revient, Then aucune lance fantôme ne reste (objets temporaires détruits par `setFigure`).
- Given la page en espagnol, When « Enlever la lance » s'affiche, Then le bouton ne déborde pas sur iPhone SE (couvert par AC-6, à citer pour ce bouton).

---

## 1. Product Role

**Problem:** Le centre de symétrie est cherché avec une punaise dans les deux thèmes, ce qui détonne en rock.

**Decision (autonomous):** Habillage rock du marqueur de centre (rendu et textes) ; ce n'est pas une nouvelle mécanique, ni une nouvelle étape.

**Rationale:** La story l'énonce : seul le rendu et les textes changent.

---

## 2. Target Audience

**Decision (autonomous):** Élève de 5e sur téléphone, thème rock choisi. Aucun changement pour le kawaii.

**Rationale:** Cibles tactiles ≥ 44 px et lisibilité sur iPhone SE restent les contraintes.

---

## 3. Core Problem

**Problem:** Cohérence d'univers : une punaise dans une scène de concert métal.

**Decision (autonomous):** Traiter uniquement la cohérence visuelle et textuelle.

**Rationale:** Le geste pédagogique (demi-tour, tolérance ≈ 180° ± 17°) est validé et ne doit pas bouger.

---

## 4. Unique Value Proposition

**Decision (autonomous):** Un marqueur thématique de plus dans le thème rock, avec l'animation de plantage de 300 ms comme moment de plaisir.

**Rationale:** Même logique que le sabre de la story `coupe-sabre`.

---

## 5. Functional Scope

In : lance 3D plantée dans l'Atelier (étape 2) et en Idol Stage (centre), badge « Tourne : N° », bouton « Enlever la lance », textes rock fr/en/es, retour de la punaise au changement de thème.

Out : kawaii, Cahier d'exos, famille de figures, toute modification de tolérance ou de logique d'état.

**Decision (autonomous):** Périmètre de la story conservé tel quel.

**Rationale:** Indépendant des familles de figures, donc livrable seul.

---

## 6. Core Features

### Feature: Lance plantée dans l'Atelier (étape 2)

**Capability:** En rock, `addMark(pt, 'pin')` produit une lance (hampe de bois, ombre d'impact, point jaune au centre de rotation) à la place de la sphère.

**Acceptance Criteria:** AC-LANCECENTRE-1, AC-LANCECENTRE-2, AC-LANCECENTRE-3 (verdicts ci-dessus)
- Proposed to storyman: Given une lance plantée, When l'élève la glisse, Then elle suit le doigt et le calque se recentre.

**Test Approach:** Parcours Playwright existant de l'Atelier rejoué en thème rock, captures regardées ; assertions sur le texte du badge.

---

### Feature: Lance en Idol Stage

**Capability:** Au toucher du centre, la lance se plante en 300 ms puis le verdict est annoncé, inchangé.

**Acceptance Criteria:** AC-LANCECENTRE-4, AC-LANCECENTRE-7 (`S.pendingClaim`)
- Proposed to storyman: Given une figure sans centre, When l'élève touche la figure, Then la lance se plante puis le verdict « raté » est annoncé.

**Test Approach:** Parcours Idol Stage rock : attendre le texte du prompt (`waitForFunction`), pas de délai fixe ; vérifier l'absence de verdict avant la fin du plantage.

---

### Feature: Textes rock traduits

**Capability:** Variante « lance » de chaque phrase qui nomme la punaise, avec en et es dans les dictionnaires.

**Acceptance Criteria:** AC-LANCECENTRE-6

**Test Approach:** Le build échoue sur une phrase manquante ; `tests/i18n.cjs` en rock ; captures `tests/out/i18n-*` sur iPhone SE.

---

### Feature: Non-régression kawaii et changement de thème

**Capability:** La punaise reste en kawaii ; passer de rock à kawaii remet la punaise.

**Acceptance Criteria:** AC-LANCECENTRE-5, AC-LANCECENTRE-7

**Test Approach:** Parcours kawaii inchangé ; test de bascule de thème pendant l'étape 2.

---

## 7. Critical Edge Cases

Voir la section de défi des AC : glisser la lance, figure sans centre en Idol Stage, aller-retour d'étape, débordement du bouton en espagnol.

**Decision (autonomous):** Les cinq cas proposés sont transmis à storyman.

**Rationale:** Ils découlent du code actuel (`drag.kind === 'pin'`, `setFigure` détruit `temps`).

---

## 8. Non-Functional Constraints

- Un seul fichier HTML, aucune ressource externe : la lance est générée en géométrie Three.js (ou SVG inline), pas d'image distante ni de son de fichier.
- Un nouvel objet temporaire (lance, ombre) est enregistré dans `stage.temps` ou suit le cycle de `marks`.
- Performance : géométrie légère, plantage en tween de 300 ms, cible téléphone d'entrée de gamme.
- Libellés courts : l'espagnol est le plus long.

**Decision (autonomous):** Contraintes projet appliquées sans exception.

**Rationale:** Elles sont dans CLAUDE.md.

---

## 9. External Dependencies

Aucune nouvelle. Dépend du dessin `assets/lance-centre.svg` du canvas comme référence visuelle seulement, et de `Lance.dc.html`. Aucune dépendance entre stories de l'epic.

**Decision (autonomous):** Le SVG reste une référence ; la lance est redessinée en code.

**Rationale:** Règle de l'epic sur les SVG du canvas.

---

## 10. Major Risks

- Rendu : la lance cachée par la figure ou le calque (ordre de rendu `renderOrder`) — faible, vérifiable à la capture.
- Régression sur le calque kawaii en touchant `addMark` — moyen, couvert par AC-5.
- Débordement des libellés en espagnol — faible.
- Ambiguïté sur l'état actuel d'Idol Stage (Gap-LANCECENTRE-1).

**Decision (autonomous):** Les risques sont acceptés avec les tests ci-dessus.

**Rationale:** Périmètre limité à un marqueur.

---

## 11. Boundaries

Aucune API entre apps ou modules n'est touchée ; tout reste dans l'app `symetries`, sans figure. Au niveau des packages, seule l'API interne de `Stage` (`src/stage.js`) évolue, côté client code `modes.js`. Elle n'est pas publique, donc sans définition.

**Decision (autonomous):** Aucun bloc de frontière.

**Rationale:** Rien à dessiner : un marqueur de plus dans une classe existante.

---

## Open Questions & Gaps

---

## Next Steps

- `rbc:storyman update lance-centre with brainstorm` : traiter Gap-LANCECENTRE-1, scinder AC-LANCECENTRE-7, ajouter les cinq cas limites proposés.
- Puis `rbc:designman` : cycle de vie de la lance (`marks` ou `temps`), animation de 300 ms, variantes de phrases rock.
