// Formulas behind the paint, rug size and TV distance calculators on https://ideas.1step.ink/en/
// Lengths in metres, areas in square metres, paint in litres. TV diagonals in inches.
// MIT licence, see LICENSE.

export const M_PER_IN = 0.0254;

const positive = (name, value) => {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive number`);
  return value;
};
const nonNegative = (name, value) => {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be zero or more`);
  return value;
};

// Paint ---------------------------------------------------------------------
// Calculator: https://ideas.1step.ink/en/paint-calculator/

export const PAINT_DEFAULTS = { coats: 2, coverageM2PerL: 9, canSizesL: [10, 5, 2.5, 1], doorM2: 1.6, windowM2: 1.7 };

/** Paintable wall area: perimeter × height, minus doors and windows, never below zero. */
export function wallArea({ lengthM, widthM, heightM, openingsM2 = 0 }) {
  const gross = 2 * (positive('length', lengthM) + positive('width', widthM)) * positive('height', heightM);
  return Math.max(0, gross - nonNegative('openings', openingsM2));
}

/**
 * Which cans to buy. Among the totals that cover `needed` and are at most one smallest can above the least possible
 * total, it takes the one with the fewest cans, then the smaller total. Sizes must all be whole millilitres, or all
 * whole multiples of a thousandth of the smallest can, as US gallons and quarts in litres are; any other set throws
 * a RangeError, and so does a positive need that, plus two of the largest can, comes to over ten million steps
 * (10,000 L at one millilitre a step). The search counts whole steps and takes a size or need within one part in a
 * trillion of a whole step as exact, to absorb floating-point error. So the cans chosen hold at least `needed`, and
 * the rules above hold, to within about two parts in a trillion.
 */
export function packCans(needed, sizes) {
  nonNegative('needed', needed);
  if (!sizes.length) throw new RangeError('at least one can size is needed');
  for (const size of sizes) positive('can size', size);
  const whole = (value) => Math.round(value) >= 1 && Math.abs(value - Math.round(value)) <= 1e-12 * value;
  const step = sizes.every((size) => whole(size / 0.001)) ? 0.001 : Math.min(...sizes) / 1000;
  if (!sizes.every((size) => whole(size / step))) {
    throw new RangeError('can sizes must be whole millilitres or whole multiples of a thousandth of the smallest can');
  }
  if (needed === 0) return [];
  const units = sizes.map((size) => Math.round(size / step));
  const target = Math.max(1, Math.ceil((needed / step) * (1 - 1e-12)));
  const limit = target + 2 * Math.max(...units);
  if (!(limit <= 1e7)) throw new RangeError('the need is too large for the can search');
  const cans = new Int32Array(limit + 1).fill(-1);
  const last = new Int32Array(limit + 1).fill(-1);
  cans[0] = 0;
  for (let volume = 1; volume <= limit; volume += 1) {
    for (let i = 0; i < units.length; i += 1) {
      const before = volume - units[i];
      if (before < 0 || cans[before] < 0) continue;
      if (cans[volume] < 0 || cans[before] + 1 < cans[volume]) { cans[volume] = cans[before] + 1; last[volume] = i; }
    }
  }
  let least = -1;
  for (let volume = target; volume <= limit; volume += 1) if (cans[volume] >= 0) { least = volume; break; }
  let best = least;
  const window = Math.min(limit, least + Math.min(...units));
  for (let volume = least + 1; volume <= window; volume += 1) if (cans[volume] >= 0 && cans[volume] < cans[best]) best = volume;
  const counts = new Map();
  for (let volume = best; volume > 0; volume -= units[last[volume]]) counts.set(last[volume], (counts.get(last[volume]) ?? 0) + 1);
  return [...counts.entries()].map(([i, count]) => ({ size: sizes[i], count })).sort((a, b) => b.size - a.size);
}

/** Litres for `coats` coats at a coverage in m² per litre (one coat), plus the cans to buy. */
export function paint({ areaM2, coats = PAINT_DEFAULTS.coats, coverageM2PerL = PAINT_DEFAULTS.coverageM2PerL, canSizes = PAINT_DEFAULTS.canSizesL }) {
  const litres = (nonNegative('area', areaM2) * positive('coats', coats)) / positive('coverage', coverageM2PerL);
  const cans = packCans(litres, canSizes);
  return { litres, cans, bought: cans.reduce((sum, can) => sum + can.size * can.count, 0) };
}

// Rug size ------------------------------------------------------------------
// Calculator: https://ideas.1step.ink/en/rug-size-calculator/

/** Overhang past the furniture and bare floor to keep at the walls, in metres. */
export const RUG_RULES = {
  living: { overhangM: 0.15, borderM: 0.3 }, // sofa width + 15 cm at each end
  bedroom: { overhangM: 0.5, borderM: 0.3 }, // bed width + 50 cm on each side; the rug runs across the bed
  dining: { overhangM: 0.6096, borderM: 0.3 }, // table + 24 in on all four sides
};
export const RUG_SIZES_M = [[1.2, 1.7], [1.6, 2.3], [2.0, 2.9], [2.4, 3.4]];

/**
 * Returns { size, meetsRule, needLongM, needShortM }. `size` is the smallest standard size that meets the rule and fits
 * the room, else the largest that fits, else null. `anchorWidthM` is the sofa width, the bed width or the table length;
 * `anchorDepthM` is the table width (dining only).
 */
export function rugSize({ room, anchorWidthM, anchorDepthM = 0, roomLengthM, roomWidthM, sizes = RUG_SIZES_M, rule = RUG_RULES[room] }) {
  if (!rule) throw new RangeError('room must be living, bedroom or dining');
  const overhang = nonNegative('overhang', rule.overhangM);
  const border = nonNegative('border', rule.borderM);
  const needLong = positive('anchor width', anchorWidthM) + 2 * overhang;
  const needShort = room === 'dining' ? positive('table width', anchorDepthM) + 2 * overhang : nonNegative('min short side', rule.minShortM ?? 0);
  const roomLong = Math.max(positive('room length', roomLengthM), positive('room width', roomWidthM)) - 2 * border;
  const roomShort = Math.min(roomLengthM, roomWidthM) - 2 * border;
  const sorted = [...sizes].map(([a, b]) => [Math.max(a, b), Math.min(a, b)]).sort((x, y) => x[0] * x[1] - y[0] * y[1]);
  const fits = sorted.filter(([long, short]) => long <= roomLong + 1e-9 && short <= roomShort + 1e-9);
  const ideal = fits.find(([long, short]) => long >= needLong - 1e-9 && short >= needShort - 1e-9);
  if (ideal) return { size: ideal, meetsRule: true, needLongM: needLong, needShortM: needShort };
  return { size: fits.at(-1) ?? null, meetsRule: false, needLongM: needLong, needShortM: needShort };
}

// TV size and viewing distance ------------------------------------------------
// Calculator: https://ideas.1step.ink/en/tv-size-distance/

/** Closest seat: the screen fills 40° of your view (THX). Farthest: 30° (widely quoted as the SMPTE figure). */
export const TV_ANGLES = { near: 40, far: 30 };

/** Screen width from the diagonal and aspect ratio (16:9 by default), in the diagonal's unit. */
export const screenWidth = (diagonal, aspect = [16, 9]) => diagonal * aspect[0] / Math.hypot(aspect[0], aspect[1]);
const distanceForAngle = (width, degrees) => width / (2 * Math.tan((degrees * Math.PI) / 360));

/** Viewing distance range in metres for a screen diagonal in inches. */
export function tvDistance({ diagonalIn, angles = TV_ANGLES }) {
  const width = screenWidth(positive('diagonal', diagonalIn)) * M_PER_IN;
  return { nearM: distanceForAngle(width, angles.near), farM: distanceForAngle(width, angles.far) };
}

/** The diagonal range in inches that suits a seat `distanceM` metres away. */
export function tvDiagonalFor({ distanceM, angles = TV_ANGLES }) {
  const perInch = (degrees) => distanceForAngle(screenWidth(1) * M_PER_IN, degrees);
  return { minIn: positive('distance', distanceM) / perInch(angles.far), maxIn: distanceM / perInch(angles.near) };
}
