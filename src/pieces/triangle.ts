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

/** Live screen-reader summary of the triangle and rope. */
export const sceneSpoken = (rope: number, side: number, upright: number) =>
  `Right triangle with base ${side} and height ${upright}. Rope length set to ${tenths(rope)}.`;

export function guess(rope: number, side: number, upright: number, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const j = judge(rope, side, upright);
  const right = j === 'exact' || j === 'nearest';
  if (idle && !right) {
    const hint = j === 'long' ? 'It goes past the top corner—try a shorter rope.' : 'It stops before the top corner—try a longer rope.';
    return { right, state: 'idle', words: `Starting rope: ${tenths(rope)} (base ${side}, height ${upright}). ${hint}` };
  }
  return {
    right,
    state: right ? 'right' : 'wrong',
    words: {
      short: 'Too short—the rope stops before the top corner. Make the rope longer.',
      long: 'Too long—the rope goes past the top corner. Make the rope shorter.',
      exact: `✓ Solved! The rope fits exactly: the hypotenuse is ${tenths(rope)}. Open Show why it works below.`,
      nearest: '✓ As close as tenths can get! No exact fraction measures this hypotenuse—open Show why it works below.',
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
  const inner = equal(d.difference, 0) ? 'The sides are equal, so there is no centre square.' : `In the middle is a small square, ${text(d.difference)} wide.`;
  const root = d.exact
    ? `the hypotenuse is the square root of ${text(d.sum)}, which is <b>${html(d.exact)}</b>`
    : `the hypotenuse is the square root of ${text(d.sum)} (not an exact fraction, about <b>${html(d.near.value)}</b> by Bhāskara’s rule)`;
  const caption = moved
    ? `<b>Two squares on the sides.</b> The same pieces now fill ${text(small)} and ${text(big)}, together ${text(add(small, big))}. So ${root}.`
    : done > 0
      ? '<b>Sliding without turning.</b> Two triangles move while the other pieces stay still. Total area never changes.'
      : `<b>One tilted square.</b> Four copies of your triangle sit around a centre square, with the hypotenuse on every edge. ${inner} Total area: ${text(d.twiceProduct)} + ${text(d.differenceSquared)} = <b>${text(d.sum)}</b>. Move the slider to rearrange.`;
  return { art, caption };
}
