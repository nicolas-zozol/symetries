---
owner: peluche.epic.md
infix: PELUCHES
status: CLOSED
---

# Fix : Peluche

## FIX-PELUCHES-1 — Arbre lance-centre sans checkbot vert, sabre.cjs instable (P1)

### Problem

Après lance-centre, `npm test` (15 suites) doit être vert sur l'arbre final. Aucun checkbot ne couvre cet arbre, et tests/sabre.cjs échoue par intermittence.

### Context

Story: lance-centre

    arbre non commité : lance rock (stage, modes, skins, i18n, tests/lance.cjs)
                      + durées robustes de tests/sabre.cjs
    tddman x3 : les deux derniers runs finissent avant le retour de `rbc:checkbot after`
    checkbot avant la modif de sabre.cjs : seules les durées murales de sabre.cjs rouges

Les durées murales de sabre.cjs échouent sous charge (load average 10-20, SwiftShader) : 2 relances vertes sur 5. Tout le reste était vert. Rien ne prouve encore que la version à durées planifiées et borne basse tient.

### Intended fix

Lancer checkbot sur l'arbre final en l'attendant, puis corriger ce qui reste rouge, sabre.cjs compris, sans affaiblir ce que vérifient AC-COUPESABRE-1/2/3 et AC-LANCECENTRE-1..7.

### Fix proposal

- Retenu : un checkbot complet attendu jusqu'au bout, sans nouvelle modification d'arbre entre-temps.
- Écarté : relancer sabre.cjs jusqu'au vert, car cela masque la fragilité sous charge.
- Contrainte : les assertions de durée gardent une borne basse, aucun AC n'est relâché.

- Fixed: 2026-12-11
