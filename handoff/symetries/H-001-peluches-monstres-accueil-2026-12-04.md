# H-001 — Peluches, fruits, monstres, sabre, accueil avec Start, tuto d'installation

Version du canvas `1796419236-aefc` (2026-12-04 UTC). Premier handoff de l'app.
Ne change rien d'autre que ce qui est listé ici.

## Vue d'ensemble

- **A** — Nouvelle famille kawaii **Peluches** : poil visible, grands yeux brillants. Les yeux, les larmes et les étoiles comptent pour la symétrie.
- **B** — Nouvelle famille kawaii **Fruits** : couleurs vives, aspect brillant.
- **C** — Nouvelle famille rock **Monstres** : personnages originaux, et du sang cartoon violet ou rouge à la coupe.
- **D** — Rock : **coupe au sabre** à la place de la tranche, à partir de la scène 2.
- **E** — Rock : **la lance** remplace la punaise pour le centre (Atelier et Idol Stage).
- **F** — **Progression** : quand chaque famille arrive, plus un bandeau « Nouvelle famille ».
- **G** — **Accueil** : il ne part plus tout seul. Le bouton principal sert de jauge, puis devient « C'est parti ! ».
- **H** — **Tuto d'installation** de la PWA, selon la plateforme.

## Où lire le canvas

Canvas : https://claude.ai/artifact/QzJnxBTXtyTfBmw9o2eQqs (slug `c2428c87-83c6-4dc9-ab02-fc5e5ef891e6`, version `1796419236-aefc`).

Dans `canvas/`, ces copies font foi :

| Fichier | Contenu |
|---|---|
| `Main.dc.html` | A — planche des 6 peluches, avec leurs axes |
| `Fruits.dc.html` | B — planche des 6 fruits |
| `Monstres.dc.html` | C — planche des 6 monstres |
| `Sabre.dc.html` | D — les 4 temps de la coupe, avec leurs durées |
| `IdolKawaii.dc.html` | F — Idol Stage kawaii, avec le bandeau « Nouvelle famille » |
| `IdolRock.dc.html` | D — Idol Stage rock, juste après une coupe réussie |
| `Lance.dc.html` | E — Atelier rock, étape du centre avec la lance |
| `Progression.dc.html` | F — ce qui arrive à chaque scène et dans l'Atelier |
| `SplashKawaii.dc.html`, `SplashRock.dc.html` | G — l'accueil, prêt et en chargement |
| `InstallIOS.dc.html`, `InstallAndroid.dc.html` | H — le panneau d'installation |
| `canvas.json` | disposition des planches et note « Accueil » |
| `assets/*.svg` | les dessins des planches : `peluche-*`, `fruit-*`, `monstre-*`, `sabre-*`, `lance-centre` |

Les SVG de `assets/` sont la **référence visuelle** : formes, couleurs, place des yeux. Ce ne sont pas les figures du jeu : chaque figure doit être redéfinie dans `src/figures.js` avec une géométrie exactement symétrique, voir A.

## A — Famille Peluches (kawaii)

**Où** : planche `Main.dc.html`. Dessins `assets/peluche-*.svg`.

**Quoi** : 6 figures dans une nouvelle famille `peluche`, visibles seulement en thème kawaii.

| id proposé | Nom | Axes | Centre | Niveau |
|---|---|---|---|---|
| `p-ourson` | Nounours | 1 (vertical) | non | 1 |
| `p-poulpe` | Poulpe doudou | 1 | non | 1 |
| `p-mochi` | Mochi | 1 | non | 2 (piège : l'ovale seul a 2 axes et un centre) |
| `p-etoile` | Étoile câline | 1 | non | 2 (piège : l'étoile à 5 branches seule a 5 axes) |
| `p-lapin` | Lapin clin d'étoile | 0 | non | 3 (un œil normal, un œil en étoile) |
| `p-chat` | Chat qui pleure | 0 | non | 3 (une seule larme) |

Le texte de correction (`note`) reprend la ligne de la planche sous chaque peluche.

**Rendu** :

- **Poil** : le contour est légèrement ébouriffé, et la surface porte un grain de fourrure avec des ombres douces. Tout est généré par le code : pas d'image externe, à cause de la CSP de l'artefact. Les couleurs sont celles des dessins (rose, lilas, menthe, miel, blanc, brun).
- **Yeux** : grands ovales sombres, iris violet en dégradé. Le reflet blanc principal est **centré en haut** de chaque œil, et un petit reflet est centré en bas. Chaque œil est symétrique en lui-même, et les deux yeux regardent droit devant.
- **Bouche** : un sourire ouvert, avec une langue rose, **centré sur l'axe**.
- **Joues** : roses et floues.
- Les yeux, la bouche et les joues restent nets ; le poil ne s'applique qu'au corps.

**Comportement** : tout ce qui est dessiné compte pour la symétrie : yeux, larmes, étoile, museau, oreilles. Le calcul des axes et du centre doit donc prendre en compte ces éléments, pas seulement le contour. Au pliage, ils doivent se superposer ou non, de façon visible.

**Critères d'acceptation** :

- `npm run figures` donne, pour chaque peluche, le nombre d'axes et le centre du tableau.
- `npm run sheet` montre les 6 peluches avec leurs axes en pointillés, conformes à la planche.
- Au pliage de `p-mochi` sur l'axe horizontal, le contour coïncide mais pas les yeux, et le verdict est « faux ».
- Au pliage de `p-lapin` sur l'axe vertical, l'œil en étoile ne recouvre pas l'œil rond, et le verdict est « faux ».
- Aucun œil ne louche : le reflet principal est à la même place relative dans les deux yeux.

## B — Famille Fruits (kawaii)

**Où** : planche `Fruits.dc.html`. Dessins `assets/fruit-*.svg`.

| id proposé | Nom | Axes | Centre | Niveau |
|---|---|---|---|---|
| `f-fraise` | Fraise | 1 | non | 1 |
| `f-cerises` | Cerises | 1 | non | 1 |
| `f-pasteque` | Pastèque (demi-tranche) | 1 | non | 1 |
| `f-kiwi` | Kiwi (tranche) | 2 | oui | 2 |
| `f-orange` | Tranche d'orange, 10 quartiers | 10 | oui | 3 |
| `f-banane` | Banane | 0 | non | 2 (piège) |

**Rendu** : couleurs vives, dégradé de volume et reflet blanc brillant. **Le reflet est toujours posé sur un axe**, ou centré quand la figure a un centre : il ne doit jamais casser la symétrie. Les graines comptent pour la symétrie, comme les yeux en A.

**Critères d'acceptation** : `npm run figures` donne exactement les nombres du tableau. Le reflet est symétrique par rapport à chaque axe annoncé.

## C — Famille Monstres (rock)

**Où** : planche `Monstres.dc.html`. Dessins `assets/monstre-*.svg`.

| id proposé | Nom | Axes | Centre | Sang | Niveau |
|---|---|---|---|---|---|
| `m-bat` | Chauve-souris | 1 | non | violet | 1 |
| `m-citrouille` | Citrouille tordue | 0 | non | aucun | 2 (sourire de travers) |
| `m-rapiece` | Le rapiécé | 1 | non | violet | 2 |
| `m-balafre` | Le rapiécé balafré | 0 | non | violet | 3 (balafre sur une seule joue) |
| `m-valet` | Valet de crocs | 0 | oui | rouge | 3 (tête en haut, tête en bas, comme une carte) |
| `m-cerveau` | Le cerveau | 1 | non | violet | 3 (boss final) |

**Rendu** : cartoon cerné de noir (`#0b0b10`), avec une lueur rouge autour. Le rapiécé a la tête ronde, des coutures sur le front et deux antennes à étincelles jaunes.

**Critères d'acceptation** : `npm run figures` donne les nombres du tableau. `m-valet` donne 0 axe et un centre.

## D — Coupe au sabre (rock)

**Où** : planches `Sabre.dc.html` et `IdolRock.dc.html`. Dessins `assets/sabre-1..4.svg`.

**Quand** : en thème rock, à partir de la scène 2 d'Idol Stage et dans l'Atelier débloqué. La scène 1 et le thème kawaii gardent la tranche actuelle.

**Le geste ne change pas** : un glissé du doigt, avec la même tolérance qu'aujourd'hui. Seul le rendu change :

| Temps | Durée | Ce qui se voit |
|---|---|---|
| 1. Le coup | 0 → 180 ms | Une lame suit le doigt, avec une traînée jaune `#ffd23f` qui s'efface en 180 ms. Son « shing » synthétisé. |
| 2. La coupe (bon axe) | 180 → 700 ms | Les deux moitiés s'écartent de 26 px chacune et s'inclinent de 6° vers l'extérieur, courbe `ease-out`. Le sang perle sur la tranche et 3 gouttes tombent. |
| 3. Le repli | 700 → 1500 ms | Les moitiés se rejoignent (300 ms, `ease-in-out`), puis la droite se replie sur la gauche avec le pliage actuel. Elles coïncident : axe validé, contour jaune. |
| 4. Coupe ratée | 0 → 1100 ms | Les morceaux glissent de 14 px le long de la coupe, le sang gicle en rouge, une croix rouge apparaît et une vie est perdue. Puis la figure se recolle en 400 ms. |

**Sang** :

- violet `#9b30ff` pour les créatures, le cerveau et les bêtes ;
- rouge `#e0102a` pour les têtes de cartes (`m-valet`) ;
- en aplat cartoon, sans détail réaliste ;
- toutes les gouttes ont disparu **1200 ms après le verdict** : rien ne reste quand la figure suivante arrive.

**Critères d'acceptation** :

- En scène 2 rock, un bon axe montre la séquence 1 → 2 → 3 en 1500 ms ± 100 ms.
- Il n'y a ni sang ni sabre en thème kawaii, ni en scène 1 rock.
- La règle actuelle « C'est tout ! » mis en file pendant une animation (`S.pendingClaim`) reste valable pendant la séquence.

## E — La lance pour le centre (rock)

**Où** : planche `Lance.dc.html`. Dessin `assets/lance-centre.svg`.

**Quoi** : en thème rock, la punaise du papier calque devient une lance :

- toucher la figure plante la lance, avec un hampe en bois et une ombre au point d'impact ;
- un point jaune marque le centre de rotation ;
- la rotation au doigt est inchangée ;
- le badge « Tourne : N° » s'affiche en haut de la scène.

En Idol Stage rock, toucher le centre plante aussi la lance (300 ms) avant le verdict.

**Critères d'acceptation** :

- La validation ne change pas : ≈ 180° ± 17°.
- En thème kawaii, la punaise reste.

## F — Progression et bandeau « Nouvelle famille »

**Où** : planches `Progression.dc.html` et `IdolKawaii.dc.html`.

| | Scène 1 | Scène 2 | Scène 3 | Atelier |
|---|---|---|---|---|
| Kawaii | inchangée | + fruits (2 figures sur 6) | + peluches (3 figures sur 6) | « Fruits » dès 6 étoiles, « Peluches » dès 12 étoiles |
| Rock | inchangée | sabre + `m-bat`, `m-citrouille` | + monstres ; les 2 dernières figures sont `m-valet` puis `m-cerveau` | « Monstres » dès 12 étoiles, avec la lance |

**Bandeau** : la première fois qu'une famille apparaît dans une partie, une carte blanche s'affiche en haut de la scène pendant 2500 ms. Elle montre une vignette de la famille, la ligne « Nouvelle famille » en rose, et le titre (par exemple « Les peluches arrivent sur scène ! »). Elle entre en 250 ms par le haut et sort en 250 ms. Elle ne bloque pas le jeu.

Une famille verrouillée de l'Atelier montre un cadenas et le nombre d'étoiles qui manquent, comme les scènes verrouillées de la setlist.

Le Cahier d'exos ne change pas.

**Critères d'acceptation** :

- Dans une partie fraîche (stockage vidé), aucune peluche ni aucun monstre n'apparaît en scène 1.
- Le bandeau ne s'affiche qu'une fois par famille et par appareil.

## G — Accueil : bouton Start

**Où** : planches `SplashKawaii.dc.html` et `SplashRock.dc.html`, et la note « Accueil » de `canvas.json`.

**Quoi** :

- **L'écran d'accueil ne se ferme jamais tout seul.**
- De haut en bas : le logo, la mascotte, « Choisis ta famille » avec deux grosses tuiles Kawaii et Rock, le bouton principal, puis une ligne avec « Installer l'appli » et un bouton musique.
- Choisir une tuile change le thème de l'écran immédiatement.
- **Pendant le chargement**, le bouton principal sert de jauge : « Chargement · N % », non cliquable, rempli à N %.
- **Une fois chargé**, il devient « C'est parti ! », actif, et c'est lui qui entre dans l'appli.
- « Installer l'appli » ouvre le panneau H. Il est caché quand l'appli tourne déjà installée.

**Critères d'acceptation** :

- Après le chargement complet, l'écran reste affiché au moins 60 s sans action.
- « C'est parti ! » mène à l'accueil des modes dans le thème choisi.
- Le choix de famille est mémorisé : au prochain lancement, la tuile choisie est pré-sélectionnée.

## H — Tuto d'installation

**Où** : planches `InstallIOS.dc.html` et `InstallAndroid.dc.html`.

**Quoi** : un panneau monte du bas de l'écran, par-dessus l'accueil assombri. Il contient :

- le titre « Installer Symétrie Stars » et une phrase d'explication ;
- des onglets **iPhone / Android / Ordinateur**, ouverts sur l'appareil détecté ;
- les étapes illustrées, chacune avec une icône dans un carré rose ;
- en bas, le bouton « Plus tard ».

- **iPhone** : 1. « Partager », en bas de Safari, ou dans le menu ⋯ selon la version. 2. « Sur l'écran d'accueil ». 3. « Ajouter ». Une flèche rose pointe vers le bas de l'écran. Une note couvre Chrome sur iPhone.
- **Android** : si le navigateur propose l'installation directe, un bouton « Installer maintenant » ouvre la fenêtre d'installation du système. En dessous, « Le bouton ne marche pas ? » suivi des étapes à la main : menu ⋮, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ». Une note couvre Samsung Internet. Si l'installation directe n'est pas proposée, le bouton est caché et seules les étapes restent.

**Critères d'acceptation** :

- Sur un iPhone (Safari), l'onglet iPhone est ouvert par défaut.
- Sur Android Chrome, « Installer maintenant » déclenche la fenêtre d'installation du système, et l'installation réussie ferme le panneau.

## Réponses aux RFI

Aucune RFI à ce jour.

## En attente

- **Onglet « Ordinateur »** : il n'est pas dessiné. Proposition : Chrome et Edge → « l'icône d'installation à droite de la barre d'adresse » ; Safari sur Mac → « Fichier, puis Ajouter au Dock ». Même mise en forme que les autres onglets.
- **Version artefact claude.ai** (rien ne s'y installe) : proposition, « Installer l'appli » y ouvre le panneau avec une seule ligne, « Ouvre www.robusta.build/math/symetries pour l'installer », et un bouton Copier le lien.
- **Textes en anglais et en espagnol** : les traduire comme le reste de l'appli, avec les mêmes dictionnaires.

## Ne pas faire

- Ne pas reprendre de personnage existant : ni la créature de Frankenstein des films (tête plate, boulons dans le cou), ni les personnages de la famille Addams. Les monstres sont ceux du canvas.
- Pas de sang en thème kawaii. Pas de gore réaliste : ni chair, ni os, ni cris.
- Ne pas toucher au Cahier d'exos.
- Ne pas reprendre les données d'exemple du canvas (chrono 0:21, scores, « Combo × 2 », 64 %) : ce sont des valeurs d'illustration.
- Ne pas laisser l'écran d'accueil passer tout seul à la suite, même après la fin du chargement.
