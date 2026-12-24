/** Pits and solids, entries 217 to 223: average sides, the exact rule for sloping sides, and the solid that comes to a point. */
import { type Frac, type Num, add, div, frac, mul, sign, sub } from './fraction.ts';

/** A level oblong: the mouth of a pit, its bottom, or any level cut between them. */
export interface Oblong { readonly length: Num; readonly breadth: Num }
export const areaOf = (o: Oblong): Frac => mul(o.length, o.breadth);

const above = (x: Num, what: string) => { if (sign(x) <= 0) throw new RangeError(`${what} must be above zero`); };
const notBelow = (x: Num, what: string) => { if (sign(x) < 0) throw new RangeError(`${what} can’t be below zero`); };
/** The mouth and the depth must be above zero. The bottom may be a line or a point. */
function check(mouth: Oblong, bottom: Oblong, depth: Num) {
  above(mouth.length, 'the length'); above(mouth.breadth, 'the breadth'); above(depth, 'the depth');
  notBelow(bottom.length, 'the length'); notBelow(bottom.breadth, 'the breadth');
}

/** 217: the sum of the measures divided by the number of places. */
export function mean(measures: readonly Num[]): Frac {
  if (!measures.length) throw new RangeError('no measures');
  return div(measures.reduce<Frac>((s, x) => add(s, x), frac(0)), measures.length);
}

/** The first part of the rule in 221 for a solid with straight sides: the level area times the depth. Any level area will do, round or not. */
export function straight(area: Num, depth: Num): Frac {
  above(area, 'the area'); above(depth, 'the depth');
  return mul(area, depth);
}
/** The last part of 221: a solid on the same base that comes to a point holds a third of the straight one. Serves pyramids and cones. */
export const pointed = (area: Num, depth: Num): Frac => div(straight(area, depth), 3);

/** 217 for a pit with sloping sides, from the measures at the mouth and the bottom: a straight box with the average sides. Only near. */
export function averageBox(mouth: Oblong, bottom: Oblong, depth: Num) {
  check(mouth, bottom, depth);
  const length = mean([mouth.length, bottom.length]), breadth = mean([mouth.breadth, bottom.breadth]);
  return { length, breadth, area: mul(length, breadth), content: straight(mul(length, breadth), depth) };
}

/**
 * 221 in Bhaskara's order, for a pit with level oblongs for its mouth and bottom and evenly sloping sides. Exact.
 * It also holds when the bottom is a line or a point.
 */
export function frustum(mouth: Oblong, bottom: Oblong, depth: Num) {
  check(mouth, bottom, depth);
  /** The sums of the sides, and the area made from them. That area is four times the one halfway down. */
  const sums = { length: add(mouth.length, bottom.length), breadth: add(mouth.breadth, bottom.breadth) };
  const areas = { mouth: areaOf(mouth), bottom: areaOf(bottom), sums: areaOf(sums) };
  const total = add(add(areas.mouth, areas.bottom), areas.sums), meanArea = div(total, 6);
  return { sums, areas, total, meanArea, content: mul(meanArea, depth) };
}

/**
 * The cut that the editor of the 1893 edition makes: straight down from the edges of the bottom.
 * Each kind of piece has its level top and what one piece holds. The bottom must fit inside the mouth, in the middle of it.
 * With a bottom as large as the mouth there are no wedges or corners, and they hold nothing.
 */
export function pieces(mouth: Oblong, bottom: Oblong, depth: Num) {
  check(mouth, bottom, depth);
  const x = div(sub(mouth.length, bottom.length), 2), y = div(sub(mouth.breadth, bottom.breadth), 2);
  notBelow(x, 'the slope'); notBelow(y, 'the slope');
  const of = (top: Oblong, count: number, share: Num) => ({ top, count, /** The straight block on the same top. */ block: mul(areaOf(top), depth), each: mul(mul(areaOf(top), depth), share) });
  return {
    middle: of(bottom, 1, 1),
    longWedge: of({ length: bottom.length, breadth: y }, 2, frac(1, 2)),
    shortWedge: of({ length: x, breadth: bottom.breadth }, 2, frac(1, 2)),
    corner: of({ length: x, breadth: y }, 4, frac(1, 3)),
    /** What the box of average sides has in the place of one corner: a post half as long and half as broad. */
    post: { top: { length: div(x, 2), breadth: div(y, 2) }, content: div(mul(mul(x, y), depth), 4) },
  };
}
