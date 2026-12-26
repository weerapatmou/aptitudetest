/**
 * SkyCadet "Sky aviation" brand palette — the single source for brand art
 * (mascot, logo, favicon). Mirrors brand/tokens.json; UI colours live as CSS
 * tokens in src/index.css.
 */
export const BRAND = {
  horizon: '#1667D9', // primary — buttons, links (5.28:1 on white)
  horizonDeep: '#0B4FBF',
  sky: '#38BDF8',
  ink: '#0B1B3F', // Night Flight navy — text, mascot outline
  sunset: '#F97316', // secondary — scarf, streak, warm CTA
  sunsetDeep: '#EA580C',
  beacon: '#FBBF24', // highlight — beak, badge, stars
  beaconDeep: '#F59E0B',
  cloud: '#F3F8FF', // page background

  // Mascot-only tones (soft kawaii pastels)
  owlLine: '#1B2D5A', // softer than ink for the character outline
  owlBody: '#6DB8F7',
  owlWing: '#4C9FEA',
  owlFace: '#F2F9FF',
  owlFeather: '#A9D3F7',
  iris: '#3B6FD0',
  lens: '#CFEFFF',
  blush: '#FF9BB0',
  blushLine: '#FF6F91',
} as const;
