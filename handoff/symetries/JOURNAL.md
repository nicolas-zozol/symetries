# Journal de handoff — Symétrie Stars

- App : Symétrie Stars (`symetries`)
- Canvas : https://claude.ai/artifact/QzJnxBTXtyTfBmw9o2eQqs (slug `c2428c87-83c6-4dc9-ab02-fc5e5ef891e6`)
- Design system : aucun. Look propre à l'appli (skins `kawaii` et `rock` de `src/style.css`).

## Handoffs

| N° | Date UTC | Fichier | Version du canvas | Statut | Commit | Contenu |
|---|---|---|---|---|---|---|
| H-001 | 2026-12-04 | `H-001-peluches-monstres-accueil-2026-12-04.md` | `1796419236-aefc` | issued | | Peluches, fruits, monstres, sabre, lance, progression, accueil avec Start, tuto d'installation |
| H-002 | 2026-12-06 | `H-002-peluches-velours-brode-2026-12-06.md` | `1796461161-1782` | issued | | Peluches en velours brodé, kit d'yeux, de nez et de bouches ; remplace H-001 (A) |

## Empreintes (fichiers `project/` du canvas au dernier handoff)

| Fichier | sha256 |
|---|---|
| `canvas.json` | `925db225b63a01e790c1c6f9a0f9e84d433d911f8d25b6bb81b2335cc8619db4` |
| `Fruits.dc.html` | `5c9f005c09ea4c768c2e60acd4caf0f9c44ae3de98a2c7c3ac314bb6ecb432f7` |
| `IdolKawaii.dc.html` | `afcc44fa2e05068d98c5e5d0c2501dfd813e3e9805ed026c99691490227c4c6f` |
| `IdolRock.dc.html` | `b5244fdbdfe5360ff0fd59fa60e61dfc755609fc3632911bb96a26b98b356e7c` |
| `InstallAndroid.dc.html` | `9d14a5c66f9f63795ef133e094f33c3f2661fe82bbf55d40b14cff137c6a03bb` |
| `InstallIOS.dc.html` | `eaf983ce8884bb6e1cd51367936390c64777758277b3581dd56eb695303a5ba9` |
| `KitVelours.dc.html` | `315d18c16aee9c95b75ecc4a2f1c66d17a926051fbcaf8f31cbbecbd38b4ed3f` |
| `Lance.dc.html` | `3898af4186159dbe1f866fc6d09abd4d217a959086e393e1ad5be719c8b2ae61` |
| `Main.dc.html` | `e77562ccf13a5998ebc148c7e163956cd56efd8cb3ed2c199b6704aefda2f614` |
| `Monstres.dc.html` | `aee767d68f2be7b63692cd37bbde4474acff01fb79186ee71ec1479c2e6c995e` |
| `Progression.dc.html` | `c4738c523a5aff6945f0e7e43ba754bdda3c5a3b43b1b0563e9a98e6a7f5f8fc` |
| `Sabre.dc.html` | `a751d622fe183b564607219e972066eff0733700dcffebe0cec523f23ada4efb` |
| `SplashKawaii.dc.html` | `57c7a06e75a868e6b343627f279f05c167f5d7f79a30ec372f9ee4f55fbd6c14` |
| `SplashRock.dc.html` | `44594a272cc9fafc5d7cced6f823851106f57dd6b9aeed09896a28849bd691ef` |
| `StylesPeluches.dc.html` | `83fd5f1f41fef0e8af6149ceedb4125812b74839e8fc0982fb479e46ecf7209d` |

## Dans le canvas, pas encore transmis

- Écran d'accueil kawaii avec 3 têtes en velours : pas encore dessiné (voir H-002, En attente).

## Changements venus du code

| Date | Source | Changement | Suite |
|---|---|---|---|
| 2026-12-11 | dc3cd5b | Peluches en velours brodé (H-002) portées dans le code : famille `peluche`, kit de 17 pièces (`src/plush.js`, `src/velvet.js`), huit figures et deux pièges | Accueil kawaii à 3 têtes en velours : pas encore dessiné |
| 2026-12-11 | 4cb476d | Progression des familles (H-001 §F) portée dans le code : Idol Stage par scène, Atelier verrouillé par étoiles, bandeau « Nouvelle famille » (`src/progression.js`) | Aucune |

## RFI

| N° | Statut | Bloquante | Sujet | Handoff |
|---|---|---|---|---|
