// palette.js — ORRERY's one light: warm brass/gold on a deep navy night.
// Every competing hue is pushed toward this warm-on-dark pair, so the table
// reads as one place with one light. Three light levels (off / armed / locked)
// plus the jackpot in a class of its own; lit vs unlit differ in BOTH colour
// and brightness, readable at thumbnail size.

export const PALETTE = {
  // Ground
  navyDeep: '#070d24',
  navy: '#0a1230',
  navyPlay: '#101a3a',
  navySoft: '#16224a',
  // Brass / gold light
  brassDark: '#6b4d16',
  brass: '#c9962e',
  brassBright: '#e8b64c',
  gold: '#ffd76a',
  goldHot: '#fff3c4',
  goldCore: '#fffbe8',
  // Iron (unlit)
  ironDim: '#3a3f4a',
  iron: '#4a4038',
  ironEdge: '#6b5d43',
  ironDark: '#26221c',
  // Ink / text
  ink: '#0b0e1a',
  cream: '#f4e8c8',
  creamDim: '#bfae7e',
};

// Light levels: 0 = off (dim desaturated iron), 1 = armed/ready (warm brass),
// 2 = locked/complete (bright gold + glow). JACKPOT = level 3, white-gold blaze.
export const LIGHT = {
  OFF: 0,
  ARMED: 1,
  LOCKED: 2,
  JACKPOT: 3,
};

export const LIGHT_FILL = {
  [LIGHT.OFF]: '#3a3f4a',
  [LIGHT.ARMED]: '#c9962e',
  [LIGHT.LOCKED]: '#ffd76a',
  [LIGHT.JACKPOT]: '#fffbe8',
};

export const LIGHT_EDGE = {
  [LIGHT.OFF]: '#26221c',
  [LIGHT.ARMED]: '#6b4d16',
  [LIGHT.LOCKED]: '#e8b64c',
  [LIGHT.JACKPOT]: '#ffd76a',
};

export const LIGHT_GLOW = {
  [LIGHT.OFF]: 0,
  [LIGHT.ARMED]: 10,
  [LIGHT.LOCKED]: 22,
  [LIGHT.JACKPOT]: 38,
};

// Ball light: the polished brass-gold sphere is the brightest object on the
// table in every shot — near-white-gold core, warm halo, never outshone.
export const BALL_LIGHT = {
  core: '#fffbe8',
  mid: '#ffe9a3',
  rim: '#e8b64c',
  halo: 'rgba(255, 215, 106, 0.55)',
  haloRadius: 34,
};

// Canvas fonts: serif for the observatory brass labels, heavy sans for numbers.
export const FONT_LABEL = '600 13px Georgia, "Times New Roman", serif';
export const FONT_LABEL_BIG = '700 17px Georgia, "Times New Roman", serif';
export const FONT_NUMBER = '800 30px "Arial Black", Arial, sans-serif';
export const FONT_NUMBER_BIG = '800 44px "Arial Black", Arial, sans-serif';
export const FONT_SMALL = '600 11px Georgia, "Times New Roman", serif';
export const FONT_TINY = '700 10px Arial, sans-serif';
