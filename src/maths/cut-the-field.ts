/** Areas found by cutting, entries 173 to 177: a figure with four equal sides, and a figure with a level top and base. */
import { type Frac, type Num, add, div, equal, frac, mul, sign, sqrt, sub } from './fraction.ts';

const square = (x: Num) => mul(x, x);

/**
 * Entries 173 and 174, in their order: four equal sides and one diagonal give the other diagonal and the area.
 * Null when there is no such figure, because the diagonal is as long as two sides, or longer.
 */
export function equalSided(side: Num, diagonal: Num) {
  if (sign(side) <= 0 || sign(diagonal) <= 0) return null;
  const fourSquares = mul(4, square(side)), given = square(diagonal), left = sub(fourSquares, given);
  if (sign(left) <= 0) return null;
  const other = sqrt(left);
  return {
    fourSquares, given, /** The square of the other diagonal. */ left,
    /** Null when it is not a fraction. */ other,
    /** Half the product of the diagonals. Null when the other diagonal is not a fraction. */ area: other && div(mul(diagonal, other), 2),
    /** Always exact. */ areaSquared: div(mul(given, left), 4),
  };
}

/** The square of the side that two diagonals ask for, when they halve each other and cross squarely. */
export const sideSquared = (diagonal: Num, other: Num): Frac => add(square(div(diagonal, 2)), square(div(other, 2)));

/** Entry 175: half the sum of the base and the top, and that times the height. */
export function levelArea(base: Num, top: Num, height: Num) {
  const width = div(add(base, top), 2);
  return { width, area: mul(width, height) };
}

/**
 * The working of 177: uprights cut a figure with a level top and base into an oblong and two right triangles.
 * `leftFoot` is how far the top's left end stands to the right of the base's left end, and it is negative when the side leans out over the ground.
 * `rightFoot` is the same at the other end, counted to the left. Together they make the base less the top.
 * Null when a length is not a fraction, when the sides don't fit, or when the uprights leave no oblong between them.
 */
export function threeParts(f: { base: Num; top: Num; left: Num; right: Num; height: Num }) {
  if ([f.base, f.top, f.left, f.right, f.height].some((x) => sign(x) <= 0)) return null;
  const foot = (side: Num) => { const s = sub(square(side), square(f.height)); return sign(s) < 0 ? null : sqrt(s); };
  const l = foot(f.left), r = foot(f.right), spare = sub(f.base, f.top);
  if (!l || !r) return null;
  const fit = [[l, r], [sub(0, l), r], [l, sub(0, r)], [sub(0, l), sub(0, r)]].find(([p, q]) => equal(add(p!, q!), spare));
  if (!fit) return null;
  const [leftFoot, rightFoot] = fit as [Frac, Frac];
  const from = sign(leftFoot) > 0 ? leftFoot : frac(0), till = sub(f.base, sign(rightFoot) > 0 ? rightFoot : 0), middle = sub(till, from);
  if (sign(middle) <= 0) return null;
  const areas = [div(mul(l, f.height), 2), mul(middle, f.height), div(mul(r, f.height), 2)] as const;
  return { leftFoot, rightFoot, middle, areas, area: areas.reduce<Frac>((s, x) => add(s, x), frac(0)) };
}
