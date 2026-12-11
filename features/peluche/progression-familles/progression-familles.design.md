---
feature: progression-familles
infix: PROGRESSION
status: IMPLEMENTED
statusDate: '2026-12-11'
commit: '4cb476d'
sources: '[story](progression-familles.story.md), [brainstorm](progression-familles.brainstorm.md), [epic](../peluche.epic.md)'
---

# Design: families unlocked by scene and by stars

Status note: validated by boss atw

## Goal

A new file `src/progression.js` decides which figures are reachable: the 6 figures of each Idol Stage scene with the family quotas, the Atelier lock of each gated family, and the first sight of a family on the device. `modes.js` asks it instead of filtering `pool` by level alone; `fx.js` shows the « Nouvelle famille » banner. Why: [story](progression-familles.story.md).

## Boundaries

No API between apps or modules is touched: everything stays in the app `symetries`. `src/` is flat, so each file is drawn as a package, as in the [brainstorm](progression-familles.brainstorm.md) §11.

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
      title 'modes.js'
    }
    mainShell = package {
      #modified
      title 'main.js'
    }
    fx = package {
      #modified
      title 'fx.js'
    }
    progression = package {
      #new
      title 'progression.js'
    }
    geom = package {
      title 'geom.js'
    }
  }
  symetries.modes -> symetries.progression 'library'
  symetries.modes -> symetries.fx 'library'
  symetries.mainShell -> symetries.progression 'library'
  symetries.mainShell -> symetries.modes 'library'
  symetries.progression -> symetries.geom 'library'
}
```

- library API of package `progression.js` in app `symetries` — new

Types:

```ts
type Figure;          // entry of ALL (geom.js), already known
type Store;           // app.store (main.js), already known
type Theme = 'kawaii' | 'rock';
type SceneIndex = 0 | 1 | 2;   // index of the scene in the setlist: 0 is scene 1
type FamilyKey = string;       // key of FAMILIES: 'fruits', 'peluche', 'monstres' for the gated ones

type FamilyGate = {
  family: FamilyKey;   // 'fruits' | 'peluche' | 'monstres'; its theme is FAMILY_SKIN[family]
  stars: number;       // Atelier threshold: 6 (fruits), 12 (peluche, monstres)
  title: string;       // banner title, already translated
  vignette: Figure;    // first figure of the family in ALL order
};
```

Interfaces:

```ts
interface Progression {
  /** gate of a family (`f.fam` or a chip key), null when the family is not gated */
  gate(family: FamilyKey): FamilyGate | null;
  /** `pool` without the figures of the gated families: the base of every scene */
  basePool(pool: Figure[]): Figure[];
  /** the 6 figures of a scene, quotas and order applied; throws when a family lacks its quota */
  idolScene(pool: Figure[], theme: Theme, scene: SceneIndex): Figure[];
  /** stars still missing to open the family in the Atelier, 0 once open */
  missingStars(pool: Figure[], gate: FamilyGate, stars: Record<string, number>): number;
  /** true the first time the family is met on this device, false afterwards */
  firstSight(store: Store, family: FamilyKey): boolean;
}
```

Contract:

- `pool` is always the theme pool of `modes.js` (`pool(app)`, theme filter on `FAMILY_SKIN` of the family stories). A gated family absent from the pool (other theme) yields nothing and never throws.
- `idolScene`: the base slots are today's draw of that scene (levels of `TR`, the 2 zero-axis level-2 figures of scene 3) run on `basePool(pool)`, cut to the free slots. Quotas per theme and scene:
  - kawaii 0, rock 0: 6 base figures, today's rule unchanged.
  - kawaii 1: 4 base + the 2 first fruits (sorted by `lvl`, then `ALL` order: `f-fraise`, `f-cerises` per H-001 §B), shuffled.
  - kawaii 2: 1 base + the same 2 fruits + 3 peluches, at least one of them a level-3 trap (`p-chat-tricolore`, `p-mochi-clin`), shuffled. « Piège d'yeux » reads as the 2 level-3 peluches, per the [brainstorm](progression-familles.brainstorm.md) (AC challenge).
  - rock 1: 4 base + `m-bat`, `m-citrouille`, shuffled.
  - rock 2: the 4 other monsters shuffled, then `m-valet`, then `m-cerveau`; not shuffled afterwards.
- `idolScene` errors: a quota id missing from the pool, or a family with fewer figures than its quota, throws `Error('progression: <family or id> missing')`. Data is static: a test catches it at every build, no runtime fallback.
- `missingStars` = `max(0, gate.stars − Σ stars[f.id])` over the figures of `pool` (the theme's visible figures, gated families included). Stars never decrease, so an open family stays open; nothing is persisted for the unlock.
- `firstSight` reads and writes `symstars:familySeen`, an object `{ [family]: true }`, through `store`, and keeps an in-memory set. First call for a family: marks both, returns true. Storage unavailable: the memory set alone answers, so a banner shows once per launch.

Client code, in `modes.js`:

```ts
import { progression } from './progression.js';
import { familyBanner } from './fx.js';

const pickFigs = (t) => progression.idolScene(pool(app), app.skin, t);
// nextFigure()
const g = progression.gate(f.fam);
if (g && progression.firstSight(app.store, g.family)) familyBanner({ thumb: app.thumb(g.vignette), title: g.title });
// atelierGallery()
const locked = (k) => { const g = progression.gate(k); return !!g && progression.missingStars(pool(app), g, stars) > 0; };
```

- library API of package `fx.js` in app `symetries` — modified

```ts
type FamilyBanner = {
  thumb: string;   // inline SVG markup (app.thumb)
  title: string;   // translated title
};

interface FamilyBanners {
  /** shows the card at the top of the game stage; queued behind a card still shown */
  familyBanner(b: FamilyBanner): void;
  /** removes the card shown and drops the queue */
  clearFamilyBanners(): void;
}
```

The card mounts in `#game .stage-wrap`, absolutely positioned at the top (14 px inset, as `IdolKawaii.dc.html`), `pointer-events: none`. Timing: enters from the top in 250 ms, leaves 250 ms before the 2500 ms total, then the next queued card starts.

Client code, in `modes.js` (`idolMode`): `clearFamilyBanners()` in `setlist()`; in `main.js`: in `app.goHome()`.

- library API of package `modes.js` in app `symetries` — modified
  - `pool(app)` becomes an export, for `main.js`.
  - `idolMode`: `pickFigs` delegates to `idolScene`; `TR` keeps `time` and `sub`, the levels move into `progression.js`; `nextFigure` shows the banner.
  - `atelierGallery(app, famSel)`: same signature. A locked family chip carries `I.lock` and the missing stars, is `disabled`; `list()` for `tout` and the `order` given to `atelierPlay` skip locked families; a remembered `atelierFam` naming a locked family falls back to `tout`.
  - `cahierMode`: unchanged by this story; it keeps `CAHIER_FAMILIES` of the family stories.

- library API of package `main.js` in app `symetries` — modified: `app.progression` (the `Progression` object) and `app.pool()` (`pool(app)`), test hooks on `window.__app` so Playwright draws many scenes without playing them.

## Technical Constraints

- One autonomous HTML file: the vignette is the inline SVG of `app.thumb`, no image; the banner is DOM and CSS in the existing bundle.
- Layout stability (CLAUDE.md): the card is absolute inside `.stage-wrap` and never changes its height; animations on `transform` and `opacity` only.
- The game keeps running under the card: no `S.busy`, the chrono keeps counting, `stage.input` unchanged.
- Every new sentence is a literal `tr('…')` key in `src/i18n/en.json` and `es.json`, else the build fails. Missing stars: `plural(n, tr('Encore {n} étoile', { n }), tr('Encore {n} étoiles', { n }))`, en `{n} more star` / `{n} more stars`, es `Falta {n} estrella` / `Faltan {n} estrellas`.
- Storage only through `app.store` (`symstars:` prefix, `try/catch` inside): an unavailable storage reads `atelierStars` as `{}` and `familySeen` as `{}`.
- `progression.js` imports `geom.js` (`ALL`) and `i18n.js`, never `main.js` nor `modes.js`: no cycle.

## Requirements

Idol Stage draw:

- R-PROGRESSION-01: Every Idol Stage scene comes from `idolScene`; a figure of a gated family enters a scene only through its quota.
- R-PROGRESSION-02: Scene 1, both themes, is today's draw on `basePool`, identical to today's scene 1.
- R-PROGRESSION-03: Kawaii scene 2 holds 4 base figures and the 2 first fruits, always the same two; kawaii scene 3 holds 1 base figure, those 2 fruits and 3 peluches with at least one level-3 trap.
- R-PROGRESSION-04: Rock scene 2 holds 4 base figures, `m-bat` and `m-citrouille`; rock scene 3 holds the 6 monsters, 4 shuffled, then `m-valet`, then `m-cerveau`.
- R-PROGRESSION-05: A quota that the figure data cannot fill throws in `idolScene`.

Banner:

- R-PROGRESSION-21: When a figure of a gated family arrives and `firstSight` returns true, `nextFigure` calls `familyBanner` with the gate's vignette and title.
- R-PROGRESSION-22: `firstSight` remembers each family in `symstars:familySeen` and in memory; the banner never shows twice on a device whose storage works.
- R-PROGRESSION-23: The card is white, at the top of the stage, vignette, « Nouvelle famille » in pink and the family title; 250 ms in, 2500 ms in total, 250 ms out; the game stays playable under it.
- R-PROGRESSION-24: Two banners queue one after the other; leaving the scene (setlist, home) removes the card and the queue.

Atelier:

- R-PROGRESSION-41: A gated family opens in the Atelier when the stars of the theme's visible figures reach its threshold: 6 fruits, 12 peluches, 12 monstres; one theme never opens the other; Idol Stage and Atelier unlocks never read each other.
- R-PROGRESSION-42: A locked family chip shows a padlock and the missing stars, a tap does nothing, its figures are out of « Toutes » and of the figure-to-figure order, and a remembered locked filter falls back to « Toutes ».
- R-PROGRESSION-43: The lock is computed at each gallery opening, with no banner and no persisted unlock.

Cahier, storage, languages:

- R-PROGRESSION-61: The Cahier keeps drawing from `CAHIER_FAMILIES` (family stories): no gated family, exactly its current figures; this story adds a test, no code.
- R-PROGRESSION-62: An unavailable storage blocks neither the game nor the Atelier: stars read zero, banners show again at the next launch.
- R-PROGRESSION-63: Banner and lock texts exist in fr, en, es, with each language's plural, and fit on iPhone SE in both themes.
- R-PROGRESSION-64: `window.__app.progression` and `window.__app.pool()` let the tests draw scenes and read locks.

## Acceptance Criteria

- AC-PROGRESSION-1 : Given une partie fraîche (stockage vidé), When l'élève joue la scène 1 en kawaii puis en rock, plusieurs fois de suite, Then aucun fruit, aucune peluche et aucun monstre n'apparaît et la scène est identique à celle d'aujourd'hui
- AC-PROGRESSION-2 : Given le thème kawaii, When l'élève joue les scènes 2 et 3, Then la scène 2 contient 2 fruits sur 6 figures et aucune peluche, et la scène 3 contient 3 peluches sur 6 figures, dont au moins une à piège d'yeux, avec les deux mêmes fruits que la scène 2
- AC-PROGRESSION-3 : Given le thème rock, When l'élève joue les scènes 2 et 3, Then la scène 2 contient `m-bat` et `m-citrouille` et aucun autre monstre, et les 6 figures de la scène 3 sont des monstres, `m-valet` en avant-dernière et `m-cerveau` en dernière
- AC-PROGRESSION-4 : Given une famille qui apparaît pour la première fois sur cet appareil, When sa première figure arrive, Then une carte blanche s'affiche en haut de la scène avec la vignette de la famille, « Nouvelle famille » en rose et le titre de la famille, entre en 250 ms, reste jusqu'à 2500 ms au total, sort en 250 ms, et le jeu reste jouable pendant ce temps
- AC-PROGRESSION-5 : Given un bandeau déjà vu pour une famille, When l'élève rejoue la scène, quitte la scène pendant le bandeau et revient, change de thème et revient, ou relance l'appli, Then ce bandeau ne s'affiche plus sur cet appareil
- AC-PROGRESSION-6 : Given l'Atelier, When le total des étoiles d'Atelier des figures visibles dans le thème en cours est inférieur à 6 (fruits) ou à 12 (peluches, monstres), Then la famille est verrouillée avec un cadenas et le nombre d'étoiles qui manquent, un toucher ne l'ouvre pas, ses figures ne sont pas dans « Toutes », et une famille verrouillée mémorisée comme filtre retombe sur « Toutes » ; au seuil atteint elle s'ouvre à l'ouverture suivante de la galerie, sans bandeau, et reste ouverte
- AC-PROGRESSION-7 : Given les cas limites, When ils sont rejoués, Then un joueur qui a déjà des étoiles ou des scènes terminées avant la mise à jour voit chaque bandeau à l'arrivée de la première figure de sa famille (fruits et peluches, chacun à son tour, si la scène 3 est jouée d'emblée) et les familles ouvertes si son total passe le seuil ; deux bandeaux qui se suivent s'affichent l'un après l'autre ; une famille kawaii n'apparaît jamais en rock et inversement ; le Cahier d'exos ne tire que ses figures actuelles ; un stockage indisponible ne bloque ni la partie ni l'Atelier (bandeaux revus, étoiles lues à zéro) ; les pages en et es n'affichent aucune phrase française et les libellés tiennent sur iPhone SE

Edge cases to test:

- Legacy save with `idolUnlocked:kawaii` at 3 and no `familySeen`: scene 3 played first shows the fruits banner and the peluches banner, each at its family's first figure.
- Fruit and peluche arriving on two consecutive figures answered fast: the second card waits for the first to leave.
- Leaving the scene while a card shows: no card on the setlist or home, and none when the scene is replayed.
- `atelierFam` = `fruits` with 5 stars in kawaii: the gallery opens on « Toutes », no fruit in it; at exactly 6 stars the next opening shows « Fruits » open.
- Peluches met in Idol Stage while the Atelier total is under 12: the Atelier chip stays locked.
- Stars earned on kawaii-only figures do not count in rock; stars on `poly`, `lettre`, `rosace` count in both themes.
- `localStorage` throwing: scenes and gallery work, every gated family locked, banners show once per launch.

## Dependencies

- Depends on: `famille-fruits`, `famille-monstres`, `famille-peluches` (figures and ids, `FAMILIES` keys `fruits`, `monstres`, `peluche`, `FAMILY_SKIN` and the theme filter of `pool`, family chips in `atelierGallery`, `CAHIER_FAMILIES`). Their Idol Stage rule « drawn by level like any figure of the pool » (R-FRUITS-22) holds until this story lands; `idolScene` then replaces it.
- Blocks: `coupe-sabre` (AC-COUPESABRE-5 reads « monstres débloquée » in the Atelier as `missingStars(…) === 0` for the `monstres` gate).
