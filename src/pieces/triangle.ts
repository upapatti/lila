/** The right triangle, entries 133 to 138: the rope drawing, and the figure from the Vija-ganita that slides. */
import { add, equal } from '../maths/fraction.ts';
import { type Point, diagonal, judge, portions } from '../maths/triangle.ts';
import { html, text } from './show.ts';

/** Where the right angle stands in the 400 by 296 drawing. */
export const X = 62, Y = 266;

/** How far the sliders go for a pair of legs, and how long one unit is drawn. */
export const frame = (side: number, upright: number) => {
  const max = Math.max(side, upright) > 8 ? 20 : 8;
  return { max, unit: 240 / max, rope: max * 15 };
};
/** The leg that a dragged corner stands for. */
export const legAt = { side: (x: number, unit: number) => Math.round((x - X) / unit), upright: (y: number, unit: number) => Math.round((Y - y) / unit) };

/** The rope is counted in tenths. */
export const tenths = (t: number): string => (t % 10 ? (t / 10).toFixed(1) : String(t / 10));

export function guess(rope: number, side: number, upright: number): { right: boolean; words: string } {
  const j = judge(rope, side, upright);
  return {
    right: j === 'exact' || j === 'nearest',
    words: {
      short: 'Too short. The rope doesn’t reach the top corner.',
      long: 'Too long. The rope goes past the top corner.',
      exact: `The rope fits exactly. The diagonal is ${tenths(rope)}.`,
      nearest: 'As close as tenths can get. No fraction measures this diagonal exactly.',
    }[j],
  };
}

/** The triangle with the rope laid along its diagonal, for drawing only. */
export function drawing(rope: number, side: number, upright: number, unit: number) {
  const right: Point = [X + side * unit, Y], top: Point = [X, Y - upright * unit];
  const long = Math.hypot(side, upright), reach = (rope / 10) * unit;
  const end: Point = [right[0] - (reach * side) / long, right[1] - (reach * upright) / long];
  return {
    right, top, end,
    shape: `M${X} ${Y}L${right}L${top}Z`,
    corner: `M${X + 12} ${Y}v-12h-12`,
    sideLabel: [X + (side * unit) / 2, Y + 22] as Point,
    uprightLabel: [X - 14, Y - (upright * unit) / 2 + 5] as Point,
  };
}

/** Four triangles and a small square. `done` runs from 0, one tilted square, to 1, two squares side by side. */
export function figure(side: number, upright: number, done: number): { art: string; caption: string } {
  const p = portions(side, upright), d = diagonal(side, upright);
  const { short: s, long: l } = p, moved = done === 1;
  const k = 280 / (s + l);
  const xy = ([x, y]: Point): Point => [20 + (x + s) * k, 290 - y * k];
  const poly = (pts: readonly Point[], look: string) => `<polygon points="${pts.map(xy).join(' ')}" ${look}/>`;
  const box = ([x, y]: Point, n: number, look: string) => poly([[x, y], [x + n, y], [x + n, y + n], [x, y + n]], look);
  const label = ([x, y]: Point, n: number, words: string) => {
    const [cx, cy] = xy([x + n / 2, y + n / 2]);
    return `<text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="${Math.min(19, Math.max(11, (n * k) / 5))}" font-weight="700" fill="var(--ink)" stroke="#fff" stroke-width="4" paint-order="stroke">${words}</text>`;
  };
  let art = done > 0 && !moved ? poly([[0, 0], [l, s], [l - s, l + s], [-s, l]], 'fill="none" stroke="#8b9bb3" stroke-dasharray="4 4"') : '';
  const moving = (t: { move: Point }) => t.move[0] !== 0 || t.move[1] !== 0;
  // Sliding pieces go on top.
  art += [...p.triangles].sort((a, b) => Number(moving(a)) - Number(moving(b))).map((t) =>
    poly(t.points.map(([x, y]): Point => [x + t.move[0] * done, y + t.move[1] * done]), `fill="${moving(t) ? '#f0b27e' : '#bcd3ee'}" fill-opacity=".92" stroke="var(--ink)" stroke-linejoin="round"`)).join('');
  if (p.inner.side) art += poly(p.inner.points, 'fill="#fbe7a8" stroke="var(--ink)"');
  if (moved) {
    art += box(p.shortSquare, s, 'fill="none" stroke="var(--mark-ink)" stroke-width="4"') + box(p.longSquare, l, 'fill="none" stroke="var(--leaf)" stroke-width="4"');
    art += label(p.shortSquare, s, `${s} × ${s}`) + label(p.longSquare, l, `${l} × ${l}`);
  } else if (p.inner.side && done === 0) art += label(p.inner.points[0]!, p.inner.side, String(p.inner.side));

  const [small, big] = side <= upright ? [d.sideSquared, d.uprightSquared] : [d.uprightSquared, d.sideSquared];
  const inner = equal(d.difference, 0) ? 'The legs are equal, so there is no gap in the middle.' : `In the middle is a small square, ${text(d.difference)} wide.`;
  const root = d.exact
    ? `the diagonal is the square root of ${text(d.sum)}, which is <b>${html(d.exact)}</b>`
    : `the diagonal is the square root of ${text(d.sum)}. That is not a fraction, but by Bhāskara’s rule for near roots it is about <b>${html(d.near.value)}</b>`;
  const caption = moved
    ? `The same pieces now make two squares, one on each leg: ${text(small)} and ${text(big)}, together ${text(add(small, big))}. So ${root}.`
    : done > 0
      ? 'Two triangles are sliding. The other pieces stay still. Nothing is added and nothing is lost.'
      : `Four copies of your triangle make a tilted square, with the diagonal along every side. ${inner}<br>The four triangles cover ${text(d.twiceProduct)} and the small square ${text(d.differenceSquared)}, so the whole covers <b>${text(d.sum)}</b>. Now slide.`;
  return { art, caption };
}
