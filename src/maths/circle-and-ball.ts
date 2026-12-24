/** Circles and balls, entries 201 to 205: the way round from the way across, then the area, the net round a ball and what the ball holds. */
import { type Frac, type Num, add, div, frac, mul, sign } from './fraction.ts';

/** The two multipliers of 201. "close" is the one the book calls nearly exact, "rough" the one for everyday use. */
export const RATIO = { close: frac(3927, 1250), rough: frac(22, 7) } as const;
export type Ratio = keyof typeof RATIO;

const positive = (x: Num): void => { if (sign(x) <= 0) throw new RangeError('a circle needs a length above zero'); };

/** 201: multiply the way across by the top number and divide by the bottom one. */
export function roundOf(across: Num, by: Ratio): Frac {
  positive(across);
  return div(mul(across, RATIO[by].n), RATIO[by].d);
}
/** 202: the same with multiplier and divisor changed over. */
export function acrossOf(round: Num, by: Ratio): Frac {
  positive(round);
  return div(mul(round, RATIO[by].d), RATIO[by].n);
}

/** 203: a quarter of the way across times the way round, then four times that, then times the way across and divided by six. */
export function measures(across: Num, by: Ratio) {
  const round = roundOf(across, by), area = mul(div(across, 4), round), net = mul(area, 4);
  return { round, area, net, ball: div(mul(net, across), 6) };
}

/** Note 3 to 203: the slices make an oblong, half the way across by half the way round. */
export function oblong(across: Num, by: Ratio) {
  const short = div(across, 2), long = div(roundOf(across, by), 2);
  return { short, long, area: mul(short, long) };
}

/** 205: the area straight from the square of the way across. */
export function areaFromSquare(across: Num, by: Ratio): Frac {
  positive(across);
  const [top, bottom] = by === 'close' ? [3927, 5000] : [11, 14];
  return div(mul(mul(across, across), top), bottom);
}
/** 205: half the cube, with a twenty-first part of itself added. */
export function roughBall(across: Num): Frac {
  positive(across);
  const half = div(mul(across, mul(across, across)), 2);
  return add(half, div(half, 21));
}

/** Ours, for the size of the error only: the ratio is too large by one part in this many. */
export const oneIn = (by: Ratio): number => {
  const r = Number(RATIO[by].n) / Number(RATIO[by].d);
  return Math.PI / (r - Math.PI);
};

/** Note 4 to 201, worked again with near roots: the way round a figure of 6 sides inside a circle, after its sides are doubled. */
export function aroundInside(across: number, doublings: number): { sides: number; side: number; around: number } {
  const radius = across / 2;
  let sides = 6, side = radius;
  for (let i = 0; i < doublings; i++) {
    const half = side / 2, upright = Math.sqrt(radius * radius - half * half), arrow = radius - upright;
    side = Math.sqrt(arrow * arrow + half * half);
    sides *= 2;
  }
  return { sides, side, around: sides * side };
}
