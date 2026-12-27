// Rendered sizes the readability gates are checked at (see ItemView).
//
// 390 px phone: main px-3 → 366 px; two columns with gap-2 → 179 px cells;
// card border 2 px + padding 6 px each side → 163 px cube drawing. Desktop
// (1400 px): cells are wider than the 230 px cap, so cubes draw at 230 px.
// Reference views use the same cells as the options, so one scale holds.

export const MOBILE_CUBE_PX = 163;
export const DESKTOP_CUBE_PX = 230;
/** Smallest rendered glyph extent (worst projected direction), px. */
export const MIN_GLYPH_PX = 28;
/** Narrowest glyph stroke in glyph units (10 = glyph box). */
export const GLYPH_MIN_STROKE = 2.2;
/** Smallest rendered stroke width, px. */
export const MIN_STROKE_PX = 5;
