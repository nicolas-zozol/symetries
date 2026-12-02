# Symétrie Stars — guide du projet

Appli web mobile (une seule page HTML autonome) pour qu'une élève de 5e apprenne à trouver les **axes de symétrie** et le **centre de symétrie** de figures planes, au doigt, sur téléphone. Toute l'interface est en français.

Version en ligne actuelle (artefact claude.ai, privé tant qu'il n'est pas partagé) : https://claude.ai/artifact/1RZYHdQQpjUAjUnCbdbz5o

## Contexte pédagogique

- Nouveau programme de maths de 5e (BO du 5 mars 2026, en vigueur à la rentrée 2026) : la symétrie axiale est un **automatisme** hérité de la 6e ; la notion nouvelle est le **demi-tour (symétrie centrale)** et ses propriétés, plus l'identification de symétries dans des frises, pavages, rosaces.
- D'où : chaque figure demande (1) le bon **nombre** d'axes, (2) leur tracé, (3) s'il existe un centre de symétrie et où.
- Méthodes de manipulation reprises du terrain : **pliage** pour l'axiale (animation de pli en 3D), **papier calque + punaise** pour le demi-tour.
- Pièges volontaires : parallélogramme (0 axe, 1 centre), diagonales du rectangle (pas des axes), N / Z / éclair (0 axe, 1 centre), moulin à vent (0 axe, 1 centre), hélice à 3 pales (0 axe, 0 centre), E et croissant de lune (axe horizontal).

## Les trois modes (du plus ludique au plus scolaire)

1. **Idol Stage** (`idolMode` dans `src/modes.js`) — arcade. Glisser le doigt « tranche » la figure : si la ligne correspond à un axe (tolérance 9° / 0,13 unité), il est validé et la figure se plie ; sinon une vie est perdue et on voit le pliage raté. Bouton unique « Aucun axe ! » / « C'est tout ! » : le jeu **ne passe jamais tout seul** à la suite quand tous les axes sont trouvés (sinon il révélerait le nombre). Puis toucher le centre ou « Pas de centre ». 3 scènes (setlist), chrono, 3 vies, combos, score, photocards.
2. **Atelier pliage** (`atelierGallery` / `atelierPlay`) — exploration. Galerie de figures par famille, étoiles (0–3). Tracer librement des axes, en sélectionner un et le **plier soi-même** avec un curseur (`input[type=range]` piloté au doigt), puis « Valider » replie la figure sur chaque axe tracé (bons = gardés en vert, faux = effacés). Étape 2 : papier calque (punaise posée au toucher, rotation au doigt autour de la punaise, validation si ≈ 180° ± 17°).
3. **Cahier d'exos** (`cahierMode`) — fiche de 10 figures (3 niv. 1, 4 niv. 2, 3 niv. 3), fond quadrillé. Q1 nombre d'axes (0–8), Q2 tracé, Q3 centre oui/non + placement. Correction animée, 2 points par exercice (1 axes, 1 centre, demi-points prévus), note sur 20, bilan.

Plus : **Bonus 3D** (`src/bonus.js`, 5 scènes regardables avec OrbitControls : triangle → prisme et axe → plan, cube et ses 9 plans, pyramide 4 plans, cylindre infinité + plan médian, cœur gonflé / éclair 3D), **Photocards** (8 personnages originaux par thème), **réglages** (musique de victoire personnalisée par thème, stockée en IndexedDB).

## Deux thèmes dans la même appli

- `body[data-skin="kawaii"]` : pastel rose/lilas/menthe, police Fredoka, groupe fictif **MIRRORZ**, jingle « K-pop » synthétisé.
- `body[data-skin="rock"]` : scène noire, cramoisi + jaune électrique, Metal Mania + Oswald, groupe fictif **THUNDERFOLD**, riff de guitare saturée synthétisé.
- Côté CSS : variables par skin dans `src/style.css`. Côté 3D : palettes dans `src/skins.js` (`SKINS[skin].stage`), appliquées par `Stage.setPalette`.
- Les mascottes sont des SVG **originaux** générés par `mascot()` dans `src/fx.js` (aucun personnage, artiste ou logo existant). Garder ce principe.

## Stack et contrainte n°1 : un seul fichier HTML

- JS vanilla en modules ES, **Three.js 0.170**, bundlé par **esbuild** en IIFE et **inliné** avec le CSS dans `dist/index.html` (≈ 650 Ko).
- Raison : la page publiée comme artefact claude.ai tourne sous une CSP qui bloque tout script, image ou son externe (seul Google Fonts passe). Donc : pas de CDN, pas d'image distante (SVG inline ou `data:`), **pas de fichier audio** (tout est synthétisé en Web Audio dans `src/audio.js`), pas d'appel réseau. Garder ce principe même si on héberge ailleurs : le fichier unique se déploie partout (GitHub Pages, Netlify, etc.).
- Le sandbox de l'artefact refuse `alert/confirm/prompt`, `window.open`, les téléchargements initiés par script : tout dialogue est fait en DOM (`app.sheet`, `celebrate`, `toast`).

## Commandes

```bash
npm install                 # three + esbuild (+ playwright en dev)
npx playwright install chromium   # une fois, pour les tests
npm run figures             # recalcule src/figdata.json depuis src/figures.js  (OBLIGATOIRE après toute modif de figure)
npm run sheet               # planche de contrôle tools/out/sheet.html : toutes les figures, axes en pointillés rouges, centre en bleu
npm run build               # produit dist/index.html (fichier unique)
npm test                    # build + 4 parcours Playwright en émulation mobile, captures dans tests/out/
```

## Architecture (src/)

| Fichier | Rôle |
|---|---|
| `figures.js` | Les 44 figures : `{id, name, fam, lvl, parts:[{outer, holes}], note}`. Familles `poly`, `lettre`, `kawaii`, `rock`, `rosace`. Coordonnées **y vers le haut**, figure dans ≈ [-1, 1]. `note` = explication affichée à la correction. |
| `figdata.json` | **Généré** par `tools/compute.mjs` : `{id, c, axes:[degrés], hasCenter, bb}`. Ne pas éditer à la main. |
| `geom.js` | Fusionne figures + données (`ALL`), lignes `{p, u}`, `matchAxis(f, line, tolDeg, tolDist)`, `axisLine(f, k)`, `shuffle`. |
| `stage.js` | Classe `Stage` Three.js : rendu de la figure de face (PerspectiveCamera fov 32), lignes d'axes, marques, **pliage** (`makeFold`, `foldAnim`, `verdictFold`), **calque/demi-tour** (`makeCalque`, `halfTurnAnim`), entrées pointeur, tweens. |
| `modes.js` | Les 3 modes (machines à états avec `S.phase`). |
| `bonus.js` | Scènes 3D du bonus, deuxième renderer WebGL + OrbitControls. |
| `fx.js` | Confettis canvas 2D, toasts, mots flottants, mascottes SVG, photocards, overlay de célébration. |
| `audio.js` | Synthé Web Audio : effets (`sfx`), jingles (`victory`), musique perso (IndexedDB). |
| `main.js` | Shell : écrans, thème, accueil, stockage `localStorage` (préfixe `symstars:`), attribution des photocards. Expose `window.__app` (utilisé par les tests). |
| `skins.js` | Palettes 3D et noms de scènes par thème. |
| `icons.js` | Icônes SVG inline. |
| `index.html` / `style.css` | Gabarit et styles ; `tools/build.mjs` y injecte CSS et JS. |

## Mécanismes à connaître avant de toucher au code

- **Calcul des symétries** (`tools/compute.mjs`) : contour échantillonné, centre = barycentre du contour (tout axe passe par lui) ; pour chaque angle de 0 à 179,5° par pas de **0,5°**, on réfléchit les points et on mesure la distance max au contour ; axe si < 1e-6. Idem demi-tour pour le centre. Conséquence : une nouvelle figure doit être **exactement** symétrique (échantillonnage symétrique des courbes) et ses axes doivent tomber sur des multiples de 0,5°. Toujours vérifier le résultat imprimé et la planche `npm run sheet`.
- **Pliage 3D** : la figure est dessinée deux fois, chaque moitié coupée par un `clippingPlanes` ; la moitié B est dans un pivot qui tourne autour de l'axe. Les plans sont définis en local et **recalculés en monde à chaque frame** (`this.clips`, boucle `_loop`) car le pivot bouge. Le verso de la moitié pliée a sa propre couleur (`pal.verso`) : s'il recouvre exactement la moitié A, c'est un axe ; sinon le dépassement se voit (et passe en rouge avec `verdict: 'wrong'`).
- **Objets temporaires** (rigs de pliage, calques) : enregistrés dans `stage.temps` et détruits par `setFigure`. Tout nouvel objet temporaire doit suivre ce schéma.
- **Annulation des flux async** : `app.newToken()` / `app.alive(tok)` dans les modes, `stage.gen` dans le stage. Après chaque `await`, vérifier que le flux est toujours vivant.
- **Entrées** : `stage.input` = `'none' | 'draw' | 'custom'`. `draw` → `onLine(a, b)` si glissé > 0,32 unité, sinon `onTap(pt)`. `custom` → `onPointer(phase, pt)` (utilisé par le calque).
- **Bouton pendant une animation** : dans Idol Stage, « C'est tout ! » pendant un pliage est mis en file (`S.pendingClaim`) au lieu d'être ignoré. Même logique à appliquer à tout nouveau bouton.
- **Éclairage** : Three ≥ r155 utilise des intensités physiques (divisées par π côté Lambert) : ambiante ≈ 1,65, directionnelle ≈ 1,95. Des valeurs « classiques » (0,5) assombrissent tout.
- **Stabilité de la mise en page** : la scène (`.stage-wrap`, flex 1) se redimensionne si le texte ou les boutons changent de hauteur, et la figure bouge sous le doigt. D'où les `min-height` par mode (`#game[data-mode=...] .actions`, `.prompt` sur 3 lignes) et `white-space: nowrap` sur les libellés. Garder des libellés courts.
- **Mobile** : `touch-action: none` sur le canvas, cibles ≥ 44 px, `100dvh`, safe areas. Le son ne démarre qu'après un premier toucher (`unlock`). `navigator.vibrate` est ignoré sur iPhone. `localStorage` / IndexedDB toujours dans des `try/catch`.

## Tests

- `tests/*.cjs` : Playwright, émulation iPhone 13 et iPhone SE, WebGL via SwiftShader. Ils jouent réellement (glissés sur les vrais axes calculés via `window.__app.stage`, rotation du calque, fiche complète du Cahier à 20/20) et écrivent des captures dans `tests/out/`.
- Les attentes reposent sur l'état de l'UI (`waitForFunction` sur le texte des boutons et du prompt), pas sur des délais fixes : garder cette approche, les animations ont des durées variables.
- Après une modif visuelle, **regarder les captures**, en thème kawaii et rock.

## Déploiement

- Le livrable est `dist/index.html`, seul et autonome.
- Republier sur l'artefact claude.ai existant : depuis Claude (Cowork), en lui donnant ce fichier (slug `036de753-3709-47ed-8881-30ed932a752a`).
- Ou n'importe quel hébergement statique (GitHub Pages, etc.) pour une URL publique ouvrable sans compte Claude.

## Limites connues / pistes

- Pas encore testé sur un vrai téléphone : précision du tracé, confort du curseur de pliage, performances WebGL sur appareil d'entrée de gamme.
- Polices Google (Fredoka, Metal Mania, Oswald, Patrick Hand) : repli système si hors ligne.
- Cercle (infinité d'axes) volontairement absent des exercices ; seulement évoqué dans le bonus 3D.
- Contraste figure / quadrillage un peu faible dans le Cahier en thème rock.
