/** Entries 156 to 158: two legs known only by their total or their difference, and the squares that show why the rule works. */
import { toNumber } from '../maths/fraction.ts';
import { type Known, judge, legs } from '../maths/sum-of-legs.ts';
import { html } from './show.ts';

type Point = readonly [number, number];

export interface Choice { diagonal: number; given: number; known: Known; /** The first side. It is always wrong. */ start: number }
/** The first is entry 157 and the fifth is entry 158. The others are ours. The third and fourth have no triangle. */
export const choices: readonly Choice[] = [
  { diagonal: 17, given: 23, known: 'sum', start: 5 },
  { diagonal: 25, given: 31, known: 'sum', start: 12 },
  { diagonal: 17, given: 25, known: 'sum', start: 6 },
  { diagonal: 17, given: 16, known: 'sum', start: 6 },
  { diagonal: 13, given: 7, known: 'difference', start: 2 },
  { diagonal: 30, given: 6, known: 'difference', start: 25 },
];
export const name = (c: Choice) => `Diagonal ${c.diagonal}, ${c.known === 'sum' ? 'total' : 'difference'} ${c.given}`;

/** The slider's last side. The first is 1. */
export const last = (c: Choice) => (c.known === 'sum' ? c.given : c.diagonal) - 1;
export const uprightOf = (side: number, c: Choice) => (c.known === 'sum' ? c.given - side : side + c.given);

/** Where the right angle stands in the 400 by 250 drawing, and how long one unit is drawn. */
export const X = 100, Y = 220;
const unitOf = (c: Choice) => 186 / Math.max(last(c), uprightOf(1, c), uprightOf(last(c), c));
const keep = (side: number, c: Choice) => Math.min(last(c), Math.max(1, side));
/** The side that a dragged end stands for. */
export const sideAt = {
  right: (x: number, c: Choice) => keep(Math.round((x - X) / unitOf(c)), c),
  top: (y: number, c: Choice) => { const up = Math.round((Y - y) / unitOf(c)); return keep(c.known === 'sum' ? c.given - up : up - c.given, c); },
};

export const goal = (c: Choice) => (c.known === 'sum'
  ? `The two legs add up to ${c.given}. Drag either end to change how they share it, until the diagonal of ${c.diagonal} just fits.`
  : `The upright is ${c.given} longer than the side. Drag either end to change both, until the diagonal of ${c.diagonal} just fits.`);
export const spoken = (side: number, c: Choice) => `side ${side}, upright ${uprightOf(side, c)}`;

export function sceneSpoken(side: number, c: Choice): string {
  const upright = uprightOf(side, c), j = judge(c.diagonal, side, upright);
  const fit = j === 'fits' ? 'fits exactly' : j === 'far' ? 'is too short to reach' : 'sticks out past the top';
  return `Right triangle with side ${side} and upright ${upright}. A diagonal of ${c.diagonal} ${fit}.`;
}

export function guess(side: number, c: Choice, idle = false): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const upright = uprightOf(side, c), { why } = legs(c.diagonal, c.given, c.known);
  const no = `<b>No right triangle has a diagonal of ${c.diagonal} and a total of ${c.given}.</b>`;
  if (idle) return { right: false, state: 'idle', words: `Starting at side ${side} and upright ${upright}. Drag either corner until the diagonal of ${c.diagonal} fits.` };
  if (why === 'large' && Math.abs(side - upright) <= 5) return { right: false, state: 'wrong', words: `Even with equal legs, the ends are too far apart and the diagonal doesn’t reach. ${no}` };
  if (why === 'small' && Math.min(side, upright) <= 3) return { right: false, state: 'wrong', words: `Even with one leg shrunk to almost nothing, the diagonal still sticks out. ${no}` };
  const j = judge(c.diagonal, side, upright);
  if (j === 'fits') {
    return {
      right: true,
      state: 'right',
      words: `✓ It fits! Side <b>${side}</b> and upright <b>${upright}</b>.${c.known === 'sum' ? ' Swapping them fits too.' : ''} Open Show the method below.`,
    };
  }
  return {
    right: false,
    state: 'wrong',
    words: j === 'far'
      ? `The ends are too far apart. A diagonal of ${c.diagonal} doesn’t reach.`
      : `The ends are too close. A diagonal of ${c.diagonal} sticks out.`,
  };
}

const SIDE = '#17728c', UPRIGHT = '#84469c', INK = 'var(--ink)';
const poly = (points: readonly Point[], look: string) => `<polygon points="${points.join(' ')}" ${look}/>`;
const box = (x: number, y: number, w: number, h: number, look: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${look}/>`;
const line = (a: Point, b: Point, look: string) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${look}/>`;
const label = (x: number, y: number, words: string | number, fill = INK, size = 15, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}" stroke="#fff" stroke-width="4" paint-order="stroke">${words}</text>`;

/** The two legs with the diagonal laid from the right end towards the top, and beside them what is known. For drawing only. */
export function drawing(side: number, c: Choice): { art: string; /** Drawn above the handles, so that a near miss can be seen. */ tip: string; right: Point; top: Point } {
  const upright = uprightOf(side, c), unit = unitOf(c), corner: Point = [X, Y];
  const right: Point = [X + side * unit, Y], top: Point = [X, Y - upright * unit];
  const long = Math.hypot(side, upright), along: Point = [-side / long, -upright / long];
  const end: Point = [right[0] + along[0] * c.diagonal * unit, right[1] + along[1] * c.diagonal * unit];
  const mark = Math.min(12, 0.6 * unit * Math.min(side, upright));
  const middle: Point = [(right[0] + top[0]) / 2 - along[1] * 20, (right[1] + top[1]) / 2 + along[0] * 14 + 5];
  let art = poly([corner, right, top], 'fill="#fff" fill-opacity=".72"');
  art += line([X + mark, Y], [X + mark, Y - mark], `stroke="${INK}"`) + line([X, Y - mark], [X + mark, Y - mark], `stroke="${INK}"`);
  art += line(corner, right, `stroke="${SIDE}" stroke-width="5" stroke-linecap="round"`) + line(corner, top, `stroke="${UPRIGHT}" stroke-width="5" stroke-linecap="round"`);
  art += line(right, end, 'stroke="var(--mark)" stroke-width="5" stroke-linecap="round"');
  const tip = `<circle cx="${end[0]}" cy="${end[1]}" r="5" fill="var(--mark)" stroke="#fff" stroke-width="1.5"/>`;
  art += label((X + right[0]) / 2, Y + 22, side, SIDE) + label(X - 14, (Y + top[1]) / 2 + 5, upright, UPRIGHT, 15, 'end') + label(...middle, c.diagonal, 'var(--mark-ink)');
  const look = (fill: string) => `fill="${fill}" stroke="#fff"`, a = side * unit, b = upright * unit;
  if (c.known === 'sum') {
    art += box(340, Y - a, 18, a, look(SIDE)) + box(340, Y - a - b, 18, b, look(UPRIGHT)) + label(349, Y - a - b - 8, c.given);
  } else {
    art += box(324, Y - b, 18, b, look(UPRIGHT)) + box(346, Y - a, 18, a, look(SIDE)) + box(346, Y - b, 18, b - a, `fill="#fff" fill-opacity=".6" stroke="${INK}" stroke-dasharray="3 3"`);
    art += label(355, Y - (a + b) / 2 + 5, c.given);
  }
  return { art, tip, right, top };
}

const TWIN = 'fill="#bcd3ee" stroke="var(--ink)" stroke-linejoin="round"', OUTER = 'fill="#f0b27e" stroke="var(--ink)" stroke-linejoin="round"', SMALL = 'fill="#fbe7a8" stroke="var(--ink)"';

/** The square on both legs end to end, cut into four corner triangles, their four twins, and the small square. */
function pieces(s: number, l: number, x: number, y: number, size: number) {
  const k = size / (s + l), t = s + l;
  const place = (p: readonly Point[]) => p.map(([a, b]): Point => [x + a * k, y + size - b * k]);
  return {
    outer: ([[[0, 0], [s, 0], [0, l]], [[t, 0], [t, s], [s, 0]], [[t, t], [l, t], [t, s]], [[0, t], [0, l], [l, t]]] as Point[][]).map(place),
    twins: ([[[s, 0], [t, s], [s, s]], [[t, s], [l, t], [l, s]], [[l, t], [0, l], [l, l]], [[0, l], [s, 0], [s, l]]] as Point[][]).map(place),
    tilted: place([[s, 0], [t, s], [l, t], [0, l]]),
    small: place([[s, s], [l, s], [l, l], [s, l]]),
  };
}

export const steps = (c: Choice) => (legs(c.diagonal, c.given, c.known).why ? 1 : 5);
/** How tall the method's drawing is. */
export const roomFor = (c: Choice) => (legs(c.diagonal, c.given, c.known).why === 'small' ? 112 : 318);

/** The method as a picture. Where there is no triangle, the picture shows what goes wrong. */
export function method(c: Choice, step: number): { art: string; caption: string } {
  const r = legs(c.diagonal, c.given, c.known), d = c.diagonal, g = c.given;
  /** Keeps a sum on one line. */
  const row = (words: string) => `<span style="white-space:nowrap">${words}</span>`;
  const all = (list: Point[][], look: string) => list.map((p) => poly(p, look)).join('');
  const square = html(r.square), twice = html(r.twice), given = html(r.givenSquare), rest = html(r.rest);
  const X0 = 25, Y0 = 26, SIZE = 270;

  if (r.why === 'small') {
    const k = SIZE / d;
    return {
      art: box(X0, 26, d * k, 22, 'fill="var(--mark)"') + box(X0, 72, g * k, 22, 'fill="var(--leaf)"') + label(X0, 20, `diagonal ${d}`, INK, 14, 'start') + label(X0, 66, `both legs ${g}`, INK, 14, 'start'),
      caption: `The diagonal runs straight from one end to the other. The two legs go round by the corner, so together they are always longer than the diagonal. Here they are not: ${g} against ${d}.<br>The rule breaks down too. ${row(`2 × ${square} − ${given} = ${rest}`)}, and its root is more than ${g}. The legs can’t differ by more than their total.`,
    };
  }
  if (r.why === 'large') {
    // The largest total there is, when the legs are equal, inside the square of the total that was asked for.
    const size = (SIZE * d * Math.SQRT2) / g, p = pieces(1, 1, X0, Y0 + SIZE - size, size);
    return {
      art: box(X0, Y0, SIZE, SIZE, 'fill="#fff" stroke="var(--mark-ink)" stroke-width="2" stroke-dasharray="6 4"') + all(p.outer, OUTER) + all(p.twins, TWIN) + label(X0 + SIZE / 2, 18, g) + label(X0 + size * 0.75 + 12, Y0 + SIZE - size / 4 + 16, d),
      caption: `Two squares on the diagonal cover the square on the total and the small square as well. So the square on the total is never more than two squares on the diagonal. It gets that large only when the legs are equal, as drawn, and no small square is left in the middle. Here that is ${row(`2 × ${square} = <b>${twice}</b>`)}.<br>But ${row(`${g} × ${g} = <b>${given}</b>`)}, the dashed square, is already more. Taking it away leaves less than nothing, so there is no root and no triangle.`,
    };
  }
  if (!r.found || !r.root) throw new RangeError('the choices must have an exact answer or none');

  const sum = c.known === 'sum', f = r.found, s = toNumber(f.shorter), l = toNumber(f.longer), root = html(r.root), plain = String(toNumber(r.root));
  const total = sum ? String(g) : plain, apart = sum ? plain : String(g);
  // What the method is looking for stays a question mark until step 4 finds it.
  const totalSaid = sum || step > 2 ? total : '?', apartSaid = !sum || step > 2 ? `${apart} × ${apart}` : '?';
  let art = '';
  if (step === 2) {
    const size = 116, big = pieces(s, l, 18, 4, size), one = pieces(s, l, 18, 164, size), two = pieces(s, l, 186, 164, size), side = (size * (l - s)) / (s + l);
    art += all(big.outer, OUTER) + all(big.twins, TWIN) + poly(big.small, SMALL) + box(244 - side / 2, 62 - side / 2, side, side, SMALL);
    art += all(one.twins, TWIN) + poly(one.small, SMALL) + all(two.twins, OUTER) + poly(two.small, SMALL);
    art += label(160, 69, '+', INK, 22) + label(160, 151, '=', INK, 22) + label(160, 229, '+', INK, 22);
    art += label(76, 139, sum ? toNumber(r.givenSquare) : '?') + label(244, 139, sum ? '?' : toNumber(r.givenSquare));
    art += label(76, 300, toNumber(r.square)) + label(244, 300, toNumber(r.square));
  } else {
    const p = pieces(s, l, X0, Y0, SIZE), whole = sum || step > 0, k = SIZE / (s + l);
    if (whole) art += all(p.outer, OUTER) + label(X0 + SIZE / 2, 18, totalSaid);
    if (sum && step === 0) art += poly(p.tilted, 'fill="#dbe7f5" stroke="var(--ink)" stroke-linejoin="round"') + label(X0 + SIZE / 2, Y0 + SIZE / 2 + 5, `${d} × ${d}`);
    else {
      art += all(p.twins, TWIN) + poly(p.small, SMALL) + label(X0 + SIZE / 2, Y0 + SIZE / 2 + 5, apartSaid, INK, 14);
      if (!sum && step === 0) art += label(X0 + ((s + s + l) / 2) * k + 14, Y0 + SIZE - (s / 2) * k + 16, d);
    }
    // The bottom edge in the colours of the two legs, which lie along it end to end.
    const foot = Y0 + SIZE, joint = X0 + s * k;
    if (whole) art += line([X0, foot], [joint, foot], `stroke="${SIDE}" stroke-width="4"`) + line([joint, foot], [X0 + SIZE, foot], `stroke="${UPRIGHT}" stroke-width="4"`);
    if (step === 4) art += label(X0 + (s * k) / 2, 314, toNumber(f.shorter), SIDE) + label(X0 + (s + l / 2) * k, 314, toNumber(f.longer), UPRIGHT);
  }
  const second = 'Add one more small square. With the four orange triangles it makes a second tilted square.';
  const caption = (sum ? [
    `Put four copies of the triangle in the corners of a square. Along each edge lie both legs, end to end, so it covers ${row(`${g} × ${g} = <b>${given}</b>`)}. The tilted square in the middle has the diagonal along every side. It covers ${row(`${d} × ${d} = <b>${square}</b>`)}.`,
    'Each triangle has a twin inside the tilted square. The four twins leave a small square in the middle. Its side is the difference of the legs, because the longer leg runs past the shorter by that much. That is what we need.',
    `The large square is a tilted square and four triangles. ${second} So ${given} and the small square together make ${row(`2 × ${square} = <b>${twice}</b>`)}.`,
    `So the small square is ${row(`${twice} − ${given} = <b>${rest}</b>`)}. Its side is the square root, <b>${root}</b>. That is the difference of the legs.`,
    `The legs add up to ${g} and differ by ${root}. Take away and halve: ${row(`${g} − ${root} = ${html(f.less)}`)}, and half is <b>${html(f.shorter)}</b>. Add and halve: ${row(`${g} + ${root} = ${html(f.more)}`)}, and half is <b>${html(f.longer)}</b>.`,
  ] : [
    `Four copies of the triangle and a small square make a tilted square, with the diagonal along every side. It covers ${row(`${d} × ${d} = <b>${square}</b>`)}. The side of the small square is the difference of the legs, so it covers ${row(`${g} × ${g} = <b>${given}</b>`)}.`,
    'Put four more copies around the outside. Now the whole is a larger square, with both legs, end to end, along each edge. Its side is the total of the legs. That is what we need.',
    `The large square is a tilted square and four triangles. ${second} So the large square and ${given} together make ${row(`2 × ${square} = <b>${twice}</b>`)}.`,
    `So the large square is ${row(`${twice} − ${given} = <b>${rest}</b>`)}. Its side is the square root, <b>${root}</b>. That is the total of the legs.`,
    `The legs add up to ${root} and differ by ${g}. This time the given number is taken from the root: ${row(`${root} − ${g} = ${html(f.less)}`)}, and half is <b>${html(f.shorter)}</b>. Add and halve: ${row(`${root} + ${g} = ${html(f.more)}`)}, and half is <b>${html(f.longer)}</b>.`,
  ])[step]!;
  return { art, caption };
}
