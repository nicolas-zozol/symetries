# Symétrie Stars — guide du projet

Appli web mobile (une seule page HTML autonome) pour qu'une élève de 5e apprenne à trouver les **axes de symétrie** et le **centre de symétrie** de figures planes, au doigt, sur téléphone. L'interface est écrite en français, traduite en anglais et en espagnol (voir Langues).

Handoff symetries : handoff/symetries/ (handoffs du canvas de design, voir JOURNAL.md)

Versions en ligne :

- https://www.robusta.build/math/symetries/ : la PWA, installable, référencée (`www.robusta.build/math` y mène). Le repo est le site `/math` de robusta.build : d'autres activités (matrices, physique) viendront à côté.
- artefact claude.ai : https://claude.ai/artifact/1RZYHdQQpjUAjUnCbdbz5o

## Contexte pédagogique

- Nouveau programme de maths de 5e (BO du 5 mars 2026, en vigueur à la rentrée 2026) : la symétrie axiale est un **automatisme** hérité de la 6e ; la notion nouvelle est le **demi-tour (symétrie centrale)** et ses propriétés, plus l'identification de symétries dans des frises, pavages, rosaces.
- D'où : chaque figure demande (1) le bon **nombre** d'axes, (2) leur tracé, (3) s'il existe un centre de symétrie et où.
- Méthodes de manipulation reprises du terrain : **pliage** pour l'axiale (animation de pli en 3D), **papier calque + punaise** pour le demi-tour (en rock, une **lance**).
- Pièges volontaires : parallélogramme (0 axe, 1 centre), diagonales du rectangle (pas des axes), N / Z / éclair (0 axe, 1 centre), moulin à vent (0 axe, 1 centre), hélice à 3 pales (0 axe, 0 centre), E et croissant de lune (axe horizontal).

## Les trois modes (du plus ludique au plus scolaire)

1. **Idol Stage** (`idolMode` dans `src/modes.js`) — arcade. Glisser le doigt « tranche » la figure : si la ligne correspond à un axe (tolérance 9° / 0,13 unité, ou `tolDeg` propre à la figure : 4° pour la tranche d'orange), il est validé et la figure se plie ; sinon une vie est perdue et on voit le pliage raté. En rock, scènes 2 et 3, la tranche est une coupe au sabre avec sang cartoon (couleur de la figure, aucun pour la citrouille tordue) ; la scène 1 garde la tranche sobre. Bouton unique « Aucun axe ! » / « C'est tout ! » : le jeu **ne passe jamais tout seul** à la suite quand tous les axes sont trouvés (sinon il révélerait le nombre). Puis toucher le centre ou « Pas de centre » ; en rock, le toucher plante d'abord une lance au point touché, avant le verdict. 3 scènes (setlist), chrono, 3 vies, combos, score, photocards. Familles par scène : kawaii, fruits en scène 2, fruits et 3 peluches (dont un piège niv. 3) en scène 3 ; rock, `m-bat` et `m-citrouille` en scène 2, quatre monstres plus `m-valet` et `m-cerveau` en scène 3. Le reste vient du pool de base, sans les familles à déblocage. Première rencontre d'une famille sur l'appareil : bandeau « Nouvelle famille » (`symstars:familySeen`).
2. **Atelier pliage** (`atelierGallery` / `atelierPlay`) — exploration. Galerie de figures par famille, étoiles (0–3). Tracer librement des axes, en sélectionner un et le **plier soi-même** avec un curseur (`input[type=range]` piloté au doigt), puis « Valider » replie la figure sur chaque axe tracé (bons = gardés en vert, faux = effacés) ; en rock, une fois les monstres débloqués, chaque validation passe par la coupe au sabre. Familles verrouillées selon le total d'étoiles du thème : fruits 6, peluches et monstres 12 ; puce grisée avec le nombre d'étoiles manquantes. Étape 2 : papier calque. Au toucher, une punaise (kawaii) ou une lance (rock) se plante sur le centre ; rotation au doigt autour de la marque (pastille « Tourne : N° » en rock), validation si ≈ 180° ± 17°. « Enlever la punaise » / « Enlever la lance » retire la marque.
3. **Cahier d'exos** (`cahierMode`) — fiche de 10 figures (3 niv. 1, 4 niv. 2, 3 niv. 3) tirées de `CAHIER_FAMILIES` (ni Fruits, ni Monstres, ni Peluches), fond quadrillé. Q1 nombre d'axes (0–8), Q2 tracé, Q3 centre oui/non + placement. Correction animée, 2 points par exercice (1 axes, 1 centre, demi-points prévus), note sur 20, bilan.

Plus : **Bonus 3D** (`src/bonus.js`, 5 scènes regardables avec OrbitControls : triangle → prisme et axe → plan, cube et ses 9 plans, pyramide 4 plans, cylindre infinité + plan médian, cœur gonflé / éclair 3D), **Photocards** (8 personnages originaux par thème), **Partager** (au-dessus des réglages : feuille de partage du téléphone, `navigator.share`, avec l'adresse en ligne de la page de sa langue ; absente ou refusée, comme dans l'artefact claude.ai, une fiche WhatsApp (`wa.me`) / Copier le lien), **réglages** (musique de victoire personnalisée par thème, stockée en IndexedDB).

## Deux thèmes dans la même appli

- `body[data-skin="kawaii"]` : pastel rose/lilas/menthe, police Fredoka, groupe fictif **MIRRORZ**, jingle « K-pop » synthétisé.
- `body[data-skin="rock"]` : scène noire, cramoisi + jaune électrique, Metal Mania + Oswald, groupe fictif **THUNDERFOLD**, riff de guitare saturée synthétisé.
- Côté CSS : variables par skin dans `src/style.css`. Côté 3D : palettes dans `src/skins.js` (`SKINS[skin].stage`), appliquées par `Stage.setPalette`.
- Look par famille : `FAMILY_LOOKS` dans `src/skins.js` (contour et lueur). La famille `monstres` est cernée de noir `#0b0b10` avec une lueur rouge `#ff2a3c`, et n'apparaît qu'en rock.
- Les mascottes sont des SVG **originaux** générés par `mascot()` dans `src/fx.js` (aucun personnage, artiste ou logo existant). Garder ce principe.

## Stack et contrainte n°1 : un seul fichier HTML

- JS vanilla en modules ES, **Three.js 0.170**, bundlé par **esbuild** en IIFE et **inliné** avec le CSS dans `dist/index.html` (≈ 670 Ko).
- Le même fichier sert aussi de PWA : `dist/` contient à côté `manifest.webmanifest`, `sw.js` et `icons/`. Le fichier reste autonome : il ne déclare le manifeste et le service worker que s'il tourne seul sur une origine https (ou localhost).
- Raison : la page publiée comme artefact claude.ai tourne sous une CSP qui bloque tout script, image ou son externe (seul Google Fonts passe). Donc : pas de CDN, pas d'image distante (SVG inline ou `data:`), **pas de fichier audio** (tout est synthétisé en Web Audio dans `src/audio.js`), pas d'appel réseau. Garder ce principe même si on héberge ailleurs : le fichier unique se déploie partout.
- Le sandbox de l'artefact refuse `alert/confirm/prompt`, `window.open`, les téléchargements initiés par script : tout dialogue est fait en DOM (`app.sheet`, `celebrate`, `toast`).

## Commandes

```bash
npm install                 # three + esbuild (+ playwright en dev)
npx playwright install chromium   # une fois, pour les tests
npm run figures             # recalcule src/figdata.json depuis src/figures.js  (OBLIGATOIRE après toute modif de figure)
npm run sheet               # planche de contrôle tools/out/sheet.html : toutes les figures et figures d'essai, éléments dans leurs couleurs, axes en pointillés rouges, centre en bleu
npm run build               # produit dist/index.html (fichier unique) + fichiers PWA
npm run icons               # redessine les icônes PWA src/pwa/icons/*.png (rarement)
npm test                    # build + 8 parcours Playwright en émulation mobile, captures dans tests/out/
bash deploy/deploy.sh prod  # met en ligne le HEAD poussé (voir Déploiement) ; recette : machine.recette.robusta.build
```

## Architecture (src/)

- `figures.js` : les 64 figures `FIGURES`, `{id, name, fam, lvl, parts:[{outer, holes}], palette, elements, note, fill?, tolDeg?, blood?}`, et `TRIAL_FIGURES`, figures d'essai hors jeu de même forme, lues par `tools/` et les tests, jamais par `geom.js`. Familles `poly`, `lettre`, `kawaii`, `rock`, `rosace`, `fruits`, `monstres`, `peluche`. `blood` : `violet`, `rouge` ou `aucun` (absent : violet) ; seule la famille `monstres` le porte. `FAMILY_SKIN` : famille réservée à un thème (`fruits`, `peluche` et `kawaii` en kawaii, `rock` et `monstres` en rock) ; une famille absente de `FAMILY_SKIN` s'affiche dans les deux thèmes. Coordonnées **y vers le haut**, figure dans ≈ [-1, 1]. `palette` : nom de couleur → hex. `fill` : nom de la couleur du corps de la figure (sinon couleur du thème). `tolDeg` : tolérance angulaire propre à la figure, remplace celle de l'appel. `elements` (optionnel) : `{pts, color, closed, w}`, tracés fermés ou ouverts posés sur le contour. `note` = explication affichée à la correction.
- `figdata.json` : **généré** par `tools/compute.mjs` pour `FIGURES`, `{id, c, axes:[degrés], hasCenter, bb}`. Ne pas éditer à la main.
- `tools/symmetry.mjs` : `symmetryOf(f)`, axes, centre et cadre d'une figure, contour et éléments ensemble. Lève un refus nommant figure, élément et raison.
- `geom.js` : fusionne figures + données (`ALL`), lignes `{p, u}`, `matchAxis(f, line, tolDeg, tolDist)`, `axisLine(f, k)`, `shuffle`.
- `stage.js` : classe `Stage` Three.js. Rendu de la figure de face (PerspectiveCamera fov 32), lignes d'axes, marques, **pliage** (`makeFold`, `foldAnim`, `verdictFold`), **calque/demi-tour** (`makeCalque`, `halfTurnAnim`), entrées pointeur, tweens.
- `modes.js` : les 3 modes (machines à états avec `S.phase`).
- `progression.js` : déblocage des familles. `idolScene` (figures d'une scène d'Idol Stage), `gate` (seuil d'étoiles, titre, vignette), `missingStars`, `firstSight` (bandeau une fois par appareil), `basePool` (pool sans les familles à déblocage).
- `bonus.js` : scènes 3D du bonus, deuxième renderer WebGL + OrbitControls.
- `fx.js` : confettis canvas 2D, toasts, mots flottants, mascottes SVG, photocards, overlay de célébration, bandeau « Nouvelle famille » (`familyBanner`).
- `audio.js` : synthé Web Audio, effets (`sfx`), jingles (`victory`), musique perso (IndexedDB).
- `main.js` : shell. Écrans, thème, accueil, stockage `localStorage` (préfixe `symstars:`), attribution des photocards. Expose `window.__app` (tests et splash).
- `plush.js` : famille `peluche`, module pur (ni DOM ni three). Corps dessinés dans les pixels des SVG de référence puis ramenés en figure par `G`, kit de 17 pièces (yeux, nez, bouches, joues, taches) posées par `K`. Chaque forme est une moitié droite et son miroir, donc l'axe tombe à 90°. `PLUSH_FIGURES`, `plushTrials()` pour les figures d'essai.
- `velvet.js` : texture de velours brodé (`velvetTexture`) et étincelles décoratives (`sparkles`) de la famille `peluche`.
- `skins.js` : palettes 3D et noms de scènes par thème, look (contour, lueur) par famille (`FAMILY_LOOKS`).
- `icons.js` : icônes SVG inline.
- `splash.js` / `splash.css` : accueil, choix de famille, jauge et « C'est parti ! » (voir plus bas). Script simple sans import, minifié à part.
- `pwa/` : `manifest.webmanifest`, `sw.js` (gabarit, `__VERSION__` remplacé au build), `icons/` (générées par `tools/icons.mjs`).
- `index.html` / `style.css` : gabarit et styles ; `tools/build.mjs` y injecte CSS, splash et JS, une page par langue.
- `lang-redirect.js` : redirection de la page française selon la langue du navigateur (voir Langues).
- `i18n.js` : `tr`, `plural`, `num`, `LOCALE` ; `i18n/en.json`, `i18n/es.json` : les dictionnaires (voir Langues).

## Mécanismes à connaître avant de toucher au code

- **Calcul des symétries** (`tools/symmetry.mjs`, appelé par `tools/compute.mjs`) : le contour et chaque couche d'éléments sont échantillonnés ; un élément compte par sa forme et sa couleur, égalité exacte de la valeur, sans tolérance. Centre = barycentre du contour (tout axe passe par lui). Pour chaque angle de 0 à 179,5° par pas de **0,5°**, on réfléchit les points et on mesure la distance max ; axe si < 1e-6 sur toutes les couches. Idem demi-tour pour le centre. Un élément hors de la figure ou qui coupe le contour fait échouer le calcul avec un message imprimé. Conséquence : une nouvelle figure doit être **exactement** symétrique, contour et éléments, couleurs comprises (échantillonnage symétrique des courbes), et ses axes doivent tomber sur des multiples de 0,5°. Toujours vérifier le résultat imprimé et la planche `npm run sheet`.
- **Pliage 3D** : la figure est dessinée deux fois, chaque moitié coupée par un `clippingPlanes` ; la moitié B est dans un pivot qui tourne autour de l'axe. Les plans sont définis en local et **recalculés en monde à chaque frame** (`this.clips`, boucle `_loop`) car le pivot bouge. Le verso de la moitié pliée a sa propre couleur (`pal.verso`) : s'il recouvre exactement la moitié A, c'est un axe ; sinon le dépassement se voit (et passe en rouge avec `verdict: 'wrong'`). Le verdict suit `figdata.json` : un élément décalé ou d'une autre couleur rend la ligne fausse.
- **Objets temporaires** (rigs de pliage, calques) : enregistrés dans `stage.temps` et détruits par `setFigure`. Tout nouvel objet temporaire doit suivre ce schéma.
- **Annulation des flux async** : `app.newToken()` / `app.alive(tok)` dans les modes, `stage.gen` dans le stage. Après chaque `await`, vérifier que le flux est toujours vivant.
- **Entrées** : `stage.input` = `'none' | 'draw' | 'custom'`. `draw` → `onLine(a, b)` si glissé > 0,32 unité, sinon `onTap(pt)`. `custom` → `onPointer(phase, pt)` (utilisé par le calque).
- **Bouton pendant une animation** : dans Idol Stage, « C'est tout ! » pendant un pliage est mis en file (`S.pendingClaim`) au lieu d'être ignoré. Même logique à appliquer à tout nouveau bouton.
- **Éclairage** : Three ≥ r155 utilise des intensités physiques (divisées par π côté Lambert) : ambiante ≈ 1,65, directionnelle ≈ 1,95. Des valeurs « classiques » (0,5) assombrissent tout.
- **Stabilité de la mise en page** : la scène (`.stage-wrap`, flex 1) se redimensionne si le texte ou les boutons changent de hauteur, et la figure bouge sous le doigt. D'où les `min-height` par mode (`#game[data-mode=...] .actions`, `.prompt` sur 3 lignes) et `white-space: nowrap` sur les libellés. Garder des libellés courts.
- **Mobile** : `touch-action: none` sur le canvas, cibles ≥ 44 px, `100dvh`, safe areas. Le son ne démarre qu'après un premier toucher (`unlock`). `navigator.vibrate` est ignoré sur iPhone. `localStorage` / IndexedDB toujours dans des `try/catch`.

## Langues

- Le français est la langue source : `tr('phrase française')` dans `src/*.js`, `[[phrase française]]` dans `src/index.html`. `src/i18n/<code>.json` associe chaque phrase française à sa traduction. Les noms et notes des figures sont traduits par `geom.js`, les familles à l'affichage.
- Variables : `tr('Il manque encore {axes}.', { axes })`. Pluriels : `plural(n, tr('axe'), tr('axes'))`, le français met 0 et 1 au singulier, l'anglais et l'espagnol seulement 1. Nombres décimaux : `num(x)`.
- Ajouter un texte : l'écrire en français dans `tr(...)` ou `[[...]]`, puis l'ajouter à chaque dictionnaire. Le build échoue en listant les phrases manquantes et signale les phrases inutilisées. Une clé `tr(...)` est toujours une chaîne littérale, sinon le build ne la voit pas.
- Build : une page autonome par langue, `config.locales` du `package.json`, la première à la racine : `dist/index.html` (fr, aussi le livrable de l'artefact), `dist/en/`, `dist/es/`, chacune avec son manifeste, son service worker et ses icônes. Chaque page déclare `lang`, title, description, og, canonical et les `hreflang` des trois. `dist/sitemap.xml` liste les trois pages avec les mêmes variantes ; le robots.txt de www.robusta.build (repo `pyramids`) le déclare.
- Langue du navigateur : la page française (`src/lang-redirect.js`, en tête du `<head>`) envoie vers `en/` ou `es/` selon la première langue de `navigator.languages` qui a une page ; aucune, elle reste en français. Seulement sur un site hébergé, jamais dans l'artefact claude.ai ni pour un robot d'indexation. Les pages `en/` et `es/` ne redirigent pas. Pas de lien de changement de langue.
- Service worker : un par langue, cache `core-<code>-<version>`, il ne sert que la page de sa langue ; les pages des autres langues passent par le réseau ou par leur propre worker.
- Libellés : l'espagnol est le plus long. Après un changement de texte, regarder les captures `tests/out/i18n-*`, kawaii et rock.

## Chargement (splash) et PWA

- Ordre du fichier : CSS, petit script qui pose le thème mémorisé, markup du splash, `splash.js`, markup de l'appli, puis le bundle dans un `<script type="text/plain" id="app-js">`. Le splash s'affiche dès les premiers octets ; il lance le bundle (copie dans un `<script>` injecté) après sa première image, puis `app.prewarm()` crée le `Stage` et compile ses shaders.
- L'accueil ne se ferme que par « C'est parti ! » (`#spGo`, premier geste audio) : il pose `window.__splashDone` et émet l'événement `splashdone`. La jauge avance par étapes réelles (page peinte 10 %, bundle lancé 70 %, préchauffage `app.prewarm()` 100 %) ; après 15 s le bouton s'active même si le préchauffage n'aboutit pas. Le choix de famille (tuiles Kawaii / Rock, pré-sélectionné depuis `symstars:skin`, Kawaii au premier lancement) change le thème de l'accueil avant la fin du chargement.
- Animation de pliage et barre : animations CSS / Web Animations sur `transform`, gérées par le compositeur, donc fluides pendant l'exécution du bundle.
- Musique : boucle synthétisée par thème, lancée au premier toucher (politique d'autoplay), programmée 1 s en avance pour ne pas couper pendant que le bundle bloque le fil principal. L'`AudioContext` est partagé avec `audio.js` (`window.__symAudioCtx`).
- Polices Google chargées par le splash sans bloquer le rendu.
- Contrat splash → appli : `app.applySkin`, `app.setMuted`, `app.prewarm`, `app.adoptMusic` (boucle de musique du splash, reprise à « C'est parti ! ») dans `main.js`. Les classes du splash sont préfixées `sp-` et n'utilisent ni `data-icon` ni `.sound-btn` ni `.skin-switch`, que le boot de l'appli parcourt.
- Bouton « Installer l'appli » : absent si l'appli tourne installée (`display-mode` standalone, fullscreen ou minimal-ui, ou `navigator.standalone`). Il scintille à partir du 5e chargement (`symstars:loads`) et ouvre le panneau d'installation (`#spSheet`, `src/splash.js`) : onglets iPhone, Android, Ordinateur, ouvert sur l'appareil détecté, onglet mémorisé pour la session (`symstars:installTab`). « Installer maintenant » n'apparaît que si le navigateur a émis `beforeinstallprompt` (Chrome Android), sinon seules les étapes à la main. Dans un navigateur intégré (WhatsApp, Instagram), le panneau demande d'ouvrir la page dans Safari ou Chrome. Dans l'artefact claude.ai, le panneau n'a qu'une ligne et « Copier le lien » (adresse de la page de la langue, `__PWA_URL__` injecté au build).
- Service worker : page et icônes en cache d'abord (démarrage instantané, hors ligne), polices Google mises en cache au premier usage. Le nom du cache contient le hash de la page : une nouvelle version s'installe en arrière-plan et sert au lancement suivant.
- Artefact claude.ai : la page tourne dans une iframe d'une origine `*.frame.claudeusercontent.com`, servie en `no-cache`, avec `service-worker-allowed: /__no_sw__/` et `Permissions-Policy: autoplay=()`. Pas de service worker ni d'installation possible là : d'où le renvoi vers www.robusta.build.

## Tests

- `tests/*.cjs` : Playwright, émulation iPhone 13 et iPhone SE, WebGL via SwiftShader. `tests/lib.cjs` : `enterApp(page)` attend que « C'est parti ! » soit actif, le touche et attend les modes ; `unlockFamilies(page)` (12 étoiles posées sur six polygones).
- `progression.cjs` : déblocage des familles : quotas des scènes d'Idol Stage par thème, bandeau « Nouvelle famille » une seule fois, puces verrouillées de l'Atelier et sabre des monstres, Cahier inchangé, stockage indisponible, textes en et es.
- `i18n.cjs` : pages anglaise et espagnole sous `/math/symetries/en/` et `/es/` : `lang`, head, accueil (textes, bouton « C'est parti ! »), les trois modes, aucune phrase française à l'écran, PWA propre à chaque langue ; redirection de la page française selon les langues du navigateur, pas pour un robot, y compris quand son worker la contrôle.
- `fruits.cjs` : famille Fruits : nombre d'axes et centre des six fruits, reflet blanc, visibilité par thème, exclusion du Cahier, tolérance de l'orange, couleur du corps.
- `peluches.cjs` : famille Peluches (kawaii seulement) : axes et centre des huit peluches, pièges (chat tricolore, mochi clin d'œil), kit de pièces, velours et reflets symétriques, exclusion du Cahier, scène 3 seulement.
- `monstres.cjs` : famille Monstres : axes et centre des six monstres, pièges (balafre, sourire, hémisphères), données de sang, visibilité rock seulement, exclusion du Cahier, look de scène (contour noir, lueur rouge, pliage).
- `share.cjs` : bouton Partager : feuille du téléphone (partage, annulation), fiche de secours (WhatsApp, copie, fermeture), adresse de chaque langue, libellés sans débordement sur iPhone SE.
- `splash.cjs` : choix de famille, jauge puis « C'est parti ! » seul passage (accueil intact après 60 s, plafond de 15 s), musique reprise à l'entrée, scintillement au 5e chargement, bouton absent en mode installé. `install.cjs` : panneau d'installation (onglet ouvert par défaut, étapes, installation directe, Firefox, artefact, copie du lien, langues, iPhone SE, deux thèmes). `pwa.cjs` : sert `dist/` sur localhost sous `/math/symetries/`, son chemin en ligne, vérifie manifeste, service worker, critères d'installation de Chrome et démarrage hors ligne. Ils jouent réellement (glissés sur les vrais axes calculés via `window.__app.stage`, rotation du calque, fiche complète du Cahier à 20/20) et écrivent des captures dans `tests/out/`.
- Les attentes reposent sur l'état de l'UI (`waitForFunction` sur le texte des boutons et du prompt), pas sur des délais fixes : garder cette approche, les animations ont des durées variables.
- Après une modif visuelle, **regarder les captures**, en thème kawaii et rock.

## Déploiement

- Le livrable est `dist/index.html`, seul et autonome. `dist/` est commité.
- www.robusta.build : `dist/` est servi à `https://www.robusta.build/math/symetries/`, l'adresse `config.pwaUrl` du `package.json`, aussi écrite dans le `<link rel="canonical">` de la page ; l'anglais et l'espagnol sous `en/` et `es/`. Chemin d'une requête :
  - Netlify, site robusta.build (repo `pyramids`, `apps/robusta-build/netlify.toml`), relaie `/math/*` vers `https://machine.robusta.build/math/*` ;
  - le Caddy partagé de `robusta-machine` (repo `robusta/infra`, section Shared proxy du README) reçoit `machine.robusta.build`, site file `deploy/math.caddy`, slug `math`, et transmet `/math` au conteneur `math` sur `127.0.0.1:7319` ;
  - le conteneur `math` (image Caddy, `deploy/Caddyfile`) sert `/data/robusta/math/current/site` : `/math/` redirige vers `/math/symetries/` en 302 (temporaire : `/math/` deviendra l'index des activités), `dist/` est sous `site/math/symetries/`, avec `Cache-Control: no-cache` sauf les icônes.
- Mise en ligne : commit, push sur GitHub, puis `AWS_PROFILE=869935097969_AdministratorAccess bash deploy/deploy.sh prod`. Le script refuse un arbre modifié, un `dist/` pas à jour ou un commit pas poussé. La machine télécharge le commit depuis GitHub (repo public) dans `releases/<sha>`, bascule `current`, vérifie la page servie et revient à la version précédente si elle ne correspond pas ; elle garde 5 versions. Le script vérifie ensuite la page en https.
- Une nouvelle activité de `/math` : un dossier de plus sous `site/math/` (`deploy/machine.sh`), sans toucher à Netlify ni au Caddy partagé.
- Republier sur l'artefact claude.ai existant : depuis Claude, en lui donnant ce fichier (slug `036de753-3709-47ed-8881-30ed932a752a`).

## Limites connues / pistes

- Pas encore testé sur un vrai téléphone : précision du tracé, confort du curseur de pliage, performances WebGL sur appareil d'entrée de gamme, installation PWA (invite Android, ajout à l'écran d'accueil iPhone).
- Dans claude.ai, le shell de Claude met ≈ 1 s (bureau) avant de charger la page, sans cache entre deux visites : la PWA est la version rapide.
- Polices Google (Fredoka, Metal Mania, Oswald, Patrick Hand) : repli système si hors ligne.
- Cercle (infinité d'axes) volontairement absent des exercices ; seulement évoqué dans le bonus 3D.
- Contraste figure / quadrillage un peu faible dans le Cahier en thème rock.
