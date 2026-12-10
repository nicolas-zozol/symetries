---
lastUpdate: '2026-12-10'
feature: coupe-sabre
infix: COUPESABRE
---

# Brainstorm : Coupe au sabre en thème rock

Participants: bsman (autonomous)

> **Note:** All axes completed autonomously by bsman. Decisions are flagged with **Decision (autonomous):** for review.

Source : `features/peluche/coupe-sabre/coupe-sabre.story.md`, epic `peluche`, handoff H-001 §D.

## Acceptance Criteria challenge

- AC-COUPESABRE-1 : testable (durée 1500 ms ± 100). Insuffisant sur un point : « la séquence entière » ne dit pas si le sang (AC-3) est inclus ni quand commence le chrono d'Idol Stage pendant la séquence. Voir OQ-COUPESABRE-2.
- AC-COUPESABRE-2 : testable, mais « environ » n'est pas une tolérance ; proposé à storyman : 1100 ms à 100 ms près, comme AC-1.
- AC-COUPESABRE-3 : testable. « Après le verdict » est ambigu : le verdict est-il l'instant du glissé ou la fin de la séquence ? Proposé : l'instant où la croix rouge ou le contour jaune apparaît.
- AC-COUPESABRE-4 : testable, en business language.
- AC-COUPESABRE-5 : contient une condition (famille des monstres débloquée) qui laisse ouvert le cas d'une figure non monstre. Voir OQ-COUPESABRE-1.
- AC-COUPESABRE-6 : testable, repose sur un comportement existant.
- AC-COUPESABRE-7 : fourre-tout de quatre règles ; à scinder en un AC par règle pour être testable. Sa règle « sans couleur définie : violet » contredit une donnée de `famille-monstres` (Gap-COUPESABRE-3).

Cas limites métier proposés à storyman :

- Given une coupe ratée sur la figure qui a déjà 3 axes trouvés, When la dernière vie est perdue, Then la séquence finit (croix, gouttes) avant l'écran de fin de scène.
- Given une coupe bonne qui achève la figure, When j'ai déjà touché « C'est tout ! » pendant la coupe, Then la mise en file est prise en compte une seule fois.
- Given le temps qui expire pendant une coupe, When la séquence se termine, Then le résultat de la coupe est d'abord montré, puis la fin de scène.
- Given un glissé qui retombe sur un axe déjà validé, When la coupe est jouée, Then le comportement actuel (pas de nouvelle coupe) est conservé.
- Given un changement de thème rock vers kawaii pendant une coupe, When la séquence est annulée, Then aucune goutte ne reste à l'écran.
- Given un rejeu du bilan de scène (« C'est tout ! » repliant chaque axe), When la figure se replie, Then aucun sabre ni sang n'apparaît (voir OQ-COUPESABRE-4).

---

## 1. Product Role

Problem: la tranche rock est sobre ; H-001 §D veut un rendu plus spectaculaire.

**Decision (autonomous):** Couche de rendu et d'animation par-dessus le jugement du glissé existant. Ce n'est pas une règle de jeu : tolérance, geste, vies, score restent ceux d'aujourd'hui.

**Rationale:** la story le dit (« seul le rendu change »).

---

## 2. Target Audience

**Decision (autonomous):** Élève de 5e, en rock, sur téléphone d'entrée de gamme possible ; sensibilité au sang : cartoon, aplat, violet ou rouge, jamais réaliste.

**Rationale:** hors scope de l'epic : gore réaliste.

---

## 3. Core Problem

**Problem:** chercher un axe est peu gratifiant en rock ; la coupe doit récompenser l'essai sans changer ce qu'on cherche ni révéler la réponse.

**Decision (autonomous):** Le sabre ne montre rien de plus que la tranche actuelle : la bonne ou mauvaise coupe n'est connue qu'au verdict, comme aujourd'hui.

**Rationale:** une lame ou une traînée qui trahirait l'axe avant la fin casserait l'exercice.

---

## 4. Unique Value Proposition

**Decision (autonomous):** Le geste de tracé d'axe devient le moment spectaculaire du thème rock, sans effet de bord pédagogique.

**Rationale:** même valeur que les photocards : récompense visuelle, pas de mécanique nouvelle.

---

## 5. Functional Scope

In : coupe au sabre en Idol Stage rock scènes 2 et 3 ; validation des axes de l'Atelier rock (famille monstres débloquée) ; sang cartoon couleur du monstre.

Out : kawaii, scène 1 rock, tracé libre et curseur de pliage de l'Atelier, Cahier d'exos, rejeu du bilan, sang sur la figure au repos, fichiers audio (son synthétisé seulement).

**Decision (autonomous):** Périmètre de la story conservé tel quel.

**Rationale:** il correspond à H-001 §D.

---

## 6. Core Features

### Feature: Coupe réussie

**Capability:** lame qui suit le doigt, traînée jaune, moitiés qui s'écartent, se rejoignent et se replient, contour jaune, 1500 ms.

**Acceptance Criteria:** AC-COUPESABRE-1, AC-COUPESABRE-3, AC-COUPESABRE-7 (verdict : insuffisant, voir challenge)

**Test Approach:** parcours Playwright qui glisse sur un vrai axe via `window.__app.stage`, mesure la durée par attente d'état (pas de délai fixe) avec la tolérance de 100 ms ; capture en rock, scène 2.

---

### Feature: Coupe ratée

**Capability:** morceaux qui glissent le long de la coupe, croix rouge, vie perdue, recollage, 1100 ms.

**Acceptance Criteria:** AC-COUPESABRE-2, AC-COUPESABRE-3

**Test Approach:** parcours Playwright : glissé hors axe, vérification de la vie perdue et de l'état à la fin ; capture.

---

### Feature: Sang cartoon par monstre

**Capability:** perles sur la tranche, gouttes, couleur lue sur la figure ; plus aucune goutte 1200 ms après le verdict.

**Acceptance Criteria:** AC-COUPESABRE-3, AC-COUPESABRE-7

**Test Approach:** test sur la donnée de couleur (violet, rouge, aucune) et sur l'absence de goutte après le délai ; capture visuelle rock.

---

### Feature: Garde de thème et de scène

**Capability:** la tranche actuelle reste en kawaii et en scène 1 rock.

**Acceptance Criteria:** AC-COUPESABRE-4

**Test Approach:** test de non-régression existant, plus un glissé en kawaii et en scène 1 rock sans sabre.

---

### Feature: Coupe à la validation de l'Atelier

**Capability:** chaque axe tracé est validé par une coupe ; le tracé libre et le curseur restent inchangés.

**Acceptance Criteria:** AC-COUPESABRE-5

**Test Approach:** parcours Atelier rock avec monstres débloqués : tracer deux bons axes et un faux, valider, vérifier gardés en vert / effacés.

---

### Feature: Robustesse de séquence

**Capability:** appui « C'est tout ! » mis en file, pas de seconde coupe pendant une séquence, aucune goutte résiduelle à la figure suivante.

**Acceptance Criteria:** AC-COUPESABRE-6, AC-COUPESABRE-7

**Test Approach:** parcours Playwright : appui pendant la coupe, glissé pendant la coupe, enchaînement de deux figures.

---

## 7. Critical Edge Cases

**Decision (autonomous):** Les six cas proposés dans « Acceptance Criteria challenge » sont transmis à storyman ; ce sont des situations du domaine, pas des erreurs de saisie.

**Rationale:** la story ne couvre que le chemin nominal et les gardes de thème.

---

## 8. Non-Functional Constraints

- Un seul fichier HTML, aucun fichier audio ni image distante : lame, traînée et gouttes générées par le code ; son éventuel synthétisé en Web Audio.
- Fluidité sur téléphone d'entrée de gamme (jamais testé sur appareil réel) ; la séquence de 1500 ms ne doit pas saccader.
- Poids : le bundle (≈ 670 Ko) ne doit pas grossir sensiblement.
- Textes éventuels en français traduits en anglais et espagnol ; libellés courts.
- Pas de dialogue natif, pas de réseau.

**Decision (autonomous):** Pas de seuil de fluidité chiffré ; vérification sur capture et sur l'émulation iPhone SE.

**Rationale:** aucune mesure sur appareil réel n'est possible dans l'epic.

---

## 9. External Dependencies

**Decision (autonomous):** Aucune dépendance externe. Interne : `famille-monstres` (donnée de couleur du sang) ; handoff H-001 §D et SVG `sabre-1..4.svg` comme référence visuelle seulement, jamais copiés tels quels (CLAUDE.md : figures et rendus générés par le code).

**Rationale:** même règle que pour les familles.

---

## 10. Major Risks

- Durée de la séquence (1500 ms) rallongeant le jeu et le chrono d'Idol Stage (OQ-COUPESABRE-2).
- Compatibilité avec le pliage existant : `foldAnim` règle aujourd'hui 0,45 s (bon) et 0,5 s (raté) ; la nouvelle coupe doit réutiliser le jugement et le verdict, sans copier le pliage.
- Objets temporaires (lame, gouttes) non détruits : doivent suivre le schéma `stage.temps` et l'annulation `app.alive`.
- Fuite d'information : une traînée ou un geste qui différencierait un vrai axe d'un faux avant le verdict.
- Performance du rendu des gouttes sur appareil d'entrée de gamme.

**Decision (autonomous):** Ces risques sont couverts par les tests de la section 6 et par les règles de CLAUDE.md ; aucun ne justifie de sortir du périmètre.

**Rationale:** ils sont connus et mesurables.

---

## 11. Boundaries

Aucune API entre apps, modules ou packages créée ni modifiée : le changement reste dans l'app `symetries`. À l'intérieur de `src/`, il touche le rendu et l'animation de `Stage` (`foldAnim`, `verdictFold`, `makeFold` existent) et le flux de `onLine` dans les modes Idol Stage et Atelier (`modes.js`). Ce sont des détails internes de l'app, pour designman, pas une frontière à dessiner.

---

## Next Steps

- Lancer `rbc:storyman update coupe-sabre with brainstorm` : traiter Gap-COUPESABRE-3 et OQ-COUPESABRE-1, OQ-COUPESABRE-2 ; préciser les tolérances de AC-COUPESABRE-2, scinder AC-COUPESABRE-7, ajouter les six cas limites.
- Puis `rbc:designman coupe-sabre` une fois `famille-monstres` conçue (donnée de couleur du sang).
