---
lastUpdate: '2026-12-10'
feature: accueil-start
infix: ACCUEILSTART
---

# Brainstorm : Accueil qui ne se ferme jamais seul

Participants: bsman (autonomous)

> **Note:** All axes completed autonomously by bsman. Decisions are flagged with **Decision (autonomous):** for review.

Source : `features/peluche/accueil-start/accueil-start.story.md`, H-001 §G, code actuel `src/splash.js` (232 lignes) et `src/splash.css`.

## Acceptance Criteria challenge

- AC-ACCUEILSTART-1 (60 s sans rien) : testable, suffisant. Verdict OK.
- AC-ACCUEILSTART-2 (jauge « Chargement · N % ») : testable pour « N ne recule jamais » et le toucher sans effet. Verdict OK ; « rempli à N % » se vérifie sur la largeur de remplissage.
- AC-ACCUEILSTART-3 (« C'est parti ! ») : OK. Le « thème choisi » est déjà couvert par AC-4.
- AC-ACCUEILSTART-4 (tuile change le thème sans attendre) : OK ; « musique » suppose que la musique tourne (premier toucher, politique d'autoplay) : à lire comme « la musique du thème choisi prend le relais si elle joue ».
- AC-ACCUEILSTART-5 (choix mémorisé, Kawaii par défaut) : OK.
- AC-ACCUEILSTART-6 (Installer l'appli) : OK, mais « le panneau d'installation » n'existe pas avant `tuto-installation` ; le contexte de la story prévoit la fiche actuelle. Verdict : suffisant.
- AC-ACCUEILSTART-7 (cas limites) : fourre-tout de quatre cas ; testable mais à scinder en quatre AC pour que chaque échec se lise seul. Proposé à storyman.

Cas limites métier manquants, proposés à storyman :

- Given le bundle qui n'arrive jamais à `prewarm` (appareil lent, WebGL en échec), When la jauge attend, Then l'élève n'est pas bloquée sur « Chargement » indéfiniment : un état d'échec ou un passage à « C'est parti ! » après un plafond (le code actuel force `ready` à 15 s).
- Given l'élève qui touche « C'est parti ! » deux fois de suite, When l'appli s'ouvre, Then un seul passage a lieu (pas de double entrée).
- Given un choix de thème pendant la jauge, When la jauge atteint 100 %, Then le bouton « C'est parti ! » porte le thème choisi et la progression n'a pas été remise à zéro.
- Given l'appli ouverte depuis l'écran d'accueil de l'iPhone (installée), When l'accueil s'affiche, Then il s'affiche aussi (pas de contournement pour une appli installée) : à confirmer.
- Given un retour à l'accueil depuis l'appli (changement d'application puis retour), When elle reprend, Then l'accueil ne revient pas : il ne concerne que le lancement.

---

## 1. Product Role

Problem : le splash actuel est un écran de chargement qui s'ouvre seul ; la story en fait un écran d'accueil qui attend l'élève.

**Decision (autonomous):** l'accueil reste le splash existant (`src/splash.*`), transformé : un point d'entrée, pas une nouvelle vue de l'appli. Il n'est ni un menu des modes, ni un écran de réglages.

**Rationale:** le splash est déjà le premier écran, avec thème, son et installation ; on y ajoute le geste d'entrée.

---

## 2. Target Audience

Une élève de 5e, sur téléphone, parfois sur iPhone SE, parfois en connexion lente, sans aide d'un adulte.

**Decision (autonomous):** cibles tactiles >= 44 px, libellés courts, aucun texte qui suppose de lire un message d'erreur technique.

**Rationale:** contraintes du projet (mobile, libellés courts, espagnol le plus long).

---

## 3. Core Problem

Problem : l'appli démarre toute seule, l'élève n'a pas choisi son moment ni sa famille ; le choix de thème est petit et noyé dans le chargement.

**Decision (autonomous):** donner le contrôle de l'entrée à l'élève et faire du choix Kawaii / Rock le geste central.

**Rationale:** c'est la demande de H-001 §G.

---

## 4. Unique Value Proposition

**Decision (autonomous):** un seul bouton qui dit l'état (jauge, puis « C'est parti ! ») : rien à deviner, pas de minuterie à attendre.

**Rationale:** remplace la durée minimale de 3 s et la barre par un signal honnête.

---

## 5. Functional Scope

In : accueil permanent, deux tuiles de famille, bouton jauge puis départ, ligne « Installer l'appli » et bouton musique, mémorisation du choix, traductions en et es.

Out : le panneau d'installation lui-même (`tuto-installation`), l'accueil kawaii en 3 têtes de velours (H-002, en attente), le choix de langue, les données d'exemple du canvas.

**Decision (autonomous):** périmètre de la story tel quel.

**Rationale:** les points hors scope ont leur propre story ou handoff.

---

## 6. Core Features

### Feature: Accueil permanent

**Capability:** l'accueil ne se ferme que sur le toucher de « C'est parti ! » ; la durée minimale, le délai après toucher et le plafond de 15 s qui fermait le splash sont supprimés ou deviennent un plafond de la jauge.

**Acceptance Criteria:** AC-ACCUEILSTART-1, AC-ACCUEILSTART-7 (proposition de scission).

**Test Approach:** parcours Playwright : attendre l'accueil, laisser passer 60 s d'horloge simulée, vérifier qu'il est toujours là.

---

### Feature: Bouton jauge

**Capability:** « Chargement · N % » rempli à N %, non cliquable, puis « C'est parti ! ».

**Acceptance Criteria:** AC-ACCUEILSTART-2, AC-ACCUEILSTART-3 ; proposition de storyman : plafond de chargement (cas limite ci-dessus).

**Test Approach:** parcours Playwright lisant le texte et la largeur du remplissage par échantillons successifs (N non décroissant), toucher pendant la jauge sans effet.

---

### Feature: Choix de famille

**Capability:** deux tuiles ; le thème (couleurs, mascotte, musique) change à l'instant, même pendant la jauge ; choix mémorisé (`symstars:skin`), Kawaii par défaut.

**Acceptance Criteria:** AC-ACCUEILSTART-4, AC-ACCUEILSTART-5.

**Test Approach:** parcours Playwright : toucher Rock, relire `data-skin` et `localStorage`, recharger, vérifier la tuile cochée ; captures kawaii et rock sur iPhone SE.

---

### Feature: Installer l'appli et musique

**Capability:** ligne « Installer l'appli » (absente si installée) qui ouvre la fiche actuelle puis le panneau de `tuto-installation` ; bouton musique dont l'état est conservé.

**Acceptance Criteria:** AC-ACCUEILSTART-6, AC-ACCUEILSTART-7.

**Test Approach:** test existant `splash.cjs` adapté ; mode standalone émulé pour l'absence du bouton.

---

### Feature: Textes en et es

**Capability:** chaque phrase nouvelle traduite dans `src/i18n/en.json` et `es.json`.

**Acceptance Criteria:** AC-ACCUEILSTART-7.

**Test Approach:** le build échoue sur une phrase manquante ; `i18n.cjs` vérifie l'absence de français et les captures sans débordement.

---

## 7. Critical Edge Cases

Voir la section Acceptance Criteria challenge : plafond de chargement, double toucher, thème choisi pendant la jauge, appli installée, retour de l'arrière-plan.

**Decision (autonomous):** les cinq cas sont proposés à storyman ; le plafond de chargement est le seul qui change le comportement vu par l'élève (Gap ci-dessous).

**Rationale:** le reste découle des AC existants.

---

## 8. Non-Functional Constraints

- Fichier unique et autonome, aucune ressource externe, audio synthétisé.
- Pas de `alert`/`confirm` : tout en DOM.
- Le splash doit s'afficher dès les premiers octets, avant le bundle ; la jauge ne peut pas dépendre du bundle pour son premier affichage.
- Accessibilité : la jauge garde `role` et `aria-valuenow`.

**Decision (autonomous):** conserver la structure du fichier (CSS, splash, bundle en `text/plain`).

**Rationale:** contrainte n°1 du projet.

---

## 9. External Dependencies

Polices Google (repli système hors ligne), `beforeinstallprompt` (Chrome Android), service worker. Aucune nouvelle dépendance.

**Decision (autonomous):** ne pas faire attendre la jauge sur les polices au-delà d'un plafond court ; la jauge compte le bundle et `prewarm`.

**Rationale:** les polices ont un repli ; bloquer l'entrée pour elles n'apporte rien.

---

## 10. Major Risks

- Jauge mensongère : un pourcentage inventé qui stagne à 90 % ressemble à un blocage. Mitigation : la progression repose sur des étapes réelles (page peinte, bundle lancé, `prewarm` terminé, polices ou plafond).
- Entrée avant que l'appli soit prête : « C'est parti ! » n'apparaît qu'après `prewarm`.
- Débordement des textes espagnols sur iPhone SE : captures `tests/out/i18n-*`.
- Le premier toucher sert aussi à débloquer l'audio : le bouton « C'est parti ! » doit lancer la musique de l'appli.

**Decision (autonomous):** progression par étapes réelles, pondérées à la main.

**Rationale:** simple, honnête, sans API de mesure de chargement du bundle inline.

---

## 11. Boundaries

Aucune API entre apps, modules ou packages n'est créée ni modifiée ; le contrat existant splash vers appli reste celui de `CLAUDE.md`.

Contrat existant (noms réels, dans `src/main.js`) : `app.applySkin`, `app.setMuted`, `app.prewarm`, lus par `src/splash.js` via `window.__app`.

- Direction : le splash appelle l'appli ; l'appli n'appelle pas le splash.
- Nouveau côté splash : un événement `splashdone` déjà émis, maintenant émis au toucher de « C'est parti ! » et non plus à l'expiration d'une minuterie. Le nom et les consommateurs sont inchangés ; seul le moment change.

**Decision (autonomous):** aucun nouveau point d'entrée dans `main.js`.

**Rationale:** `prewarm` et `splashdone` suffisent pour la jauge et la sortie.

---

## Open Questions & Gaps

## Next Steps

- `rbc:storyman update accueil-start with brainstorm` : scinder AC-ACCUEILSTART-7 en quatre AC, intégrer les cinq cas limites, reporter la réponse à OQ-ACCUEILSTART-1.
- `rbc:designman` : conception de la jauge par étapes et de la fin du splash (suppression de `__splashMinMs` côté production, conservé pour les tests si utile).
