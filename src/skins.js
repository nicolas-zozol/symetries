/**
 * Package skins — the two themes' stage palettes and the own look of a family.
 *
 * Design: ./features/peluche/famille-monstres/famille-monstres.design.md
 * Requirements: R-MONSTRES-41
 * Design: ./features/peluche/coupe-sabre/coupe-sabre.design.md
 * Requirements: R-COUPESABRE-41
 * Design: ./features/peluche/lance-centre/lance-centre.design.md
 * Requirements: R-LANCECENTRE-01
 */
// ───────────────────────── themes
export const SKINS = {
  kawaii: {
    stage: { fill: '#ff86c0', verso: '#cdb8ff', stroke: '#5b1f4b', user: '#5b1f4b', sel: '#7c3aed', ok: '#0fb386', wrong: '#ff2d55', reveal: '#ff9500', calque: '#7c4dff', pin: '#ff2e88', pinStyle: 'pin', shaft: '#8a5a2b', tip: '#d9dde6', shade: '#000000', trail: '#ff4fa3', metal: 0, emissive: '#000000', gridLine: '#b9d3ff', gridBg: '#ffffff' },
    tracks: ['Debut Stage', 'Comeback', 'World Tour'],
  },
  rock: {
    stage: { fill: '#474758', verso: '#7b2cbf', stroke: '#ff3048', user: '#f1f1f6', sel: '#ffd23f', ok: '#ffd23f', wrong: '#ff1f3d', reveal: '#22e4ff', calque: '#c084fc', pin: '#ff3048', pinStyle: 'spear', shaft: '#8a5a2b', tip: '#d9dde6', shade: '#000000', trail: '#ffd23f', metal: 0.55, emissive: '#14000a', gridLine: '#3a3f4b', gridBg: '#15171c' },
    tracks: ['Garage Gig', 'Club Tour', 'Stadium'],
    blood: { violet: '#9b30ff', rouge: '#e0102a' },
  },
};


/** Own look of a family on stage and on the sheet: outline replaces the theme stroke, glow is the halo around the silhouette. A family absent keeps the theme look. */
export const FAMILY_LOOKS = {
  monstres: { outline: '#0b0b10', glow: '#ff2a3c' },
};

/** Blood colour of a figure cut by the sabre: violet when its `blood` is absent, null when it does not bleed. */
export function bloodColor(f) {
  const b = f.blood ?? 'violet';
  return b === 'aucun' ? null : SKINS.rock.blood[b];
}
