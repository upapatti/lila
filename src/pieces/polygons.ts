/** Regular figures in a circle, entries 209 to 212: sticks to lay round a circle, and a window that shows how nearly the book's numbers close. */
import { equal, sub } from '../maths/fraction.ts';
import { CIRCLE, sideByRule, trueSide, walkRound } from '../maths/polygons.ts';
import { html, text } from './show.ts';

type Point = readonly [number, number];

/** The circle of entry 212. */
export const ACROSS = 2000;
export const shapes = [3, 4, 5, 6, 7, 8, 9] as const;
/** The sticks are guessed in tens. The first length is wrong for every shape. */
export const LOW = 600, HIGH = 1800, STEP = 10, START = 800, FIRST = 6;

const COUNT = ['', '', '', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const NAME = ['', '', '', 'triangle', 'square', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon'];
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const an = (s: string) => `${/^[aeiou]/.test(s) ? 'an' : 'a'} ${s}`;
export const name = (n: number) => NAME[n]!;
export const count = (n: number) => COUNT[n]!;
/** Keeps a sum on one line. */
const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;

export const goal = (n: number) => `The circle is ${ACROSS} across. Lay ${count(n)} equal sticks round inside it to make ${an(name(n))}. How long must each stick be, so that the last one ends where the first began?`;

export function sceneSpoken(n: number, length: number): string {
  const w = walkRound(n, length, ACROSS)!, far = Math.round(Math.abs(w.rest));
  const status = w.rest === 0 ? 'close around the circle' : w.turns >= 2 ? `go more than ${w.turns >= 3 ? 'three times' : 'twice'} round` : w.rest > 0 ? `stop short by about ${far}` : `pass the start by about ${far}`;
  return `Circle of diameter ${ACROSS}, ${count(n)} sticks of length ${length} (${name(n)}): sticks ${status}.`;
}

const nearest = (n: number) => Math.round(trueSide(n, ACROSS) / STEP) * STEP;
export function guess(n: number, length: number, idle = false): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const w = walkRound(n, length, ACROSS)!, sticks = `${cap(count(n))} sticks of ${length}`, far = Math.round(Math.abs(w.rest));
  if (w.rest === 0) return { right: true, state: 'right', words: `✓ ${sticks} close exactly. Each is half as long as the circle is wide, so the ${name(n)} splits into six triangles with all their sides equal.` };
  const miss = w.rest > 0 ? `stop short of the start by about ${far}, measured along the rim` : `pass the start by about ${far}, measured along the rim`;
  if (length === nearest(n)) return { right: true, state: 'right', words: `✓ Yes, to the nearest ten it is <b>${length}</b>. ${sticks} still ${miss}. Bhāskara gives a finer number. Does his close?` };
  if (idle) return { right: false, state: 'idle', words: `Starting at ${length}: ${sticks.toLowerCase()} ${miss}. Drag the handle or slide to close the circle.` };
  if (w.turns >= 2) return { right: false, state: 'wrong', words: `Too long. ${sticks} go more than ${w.turns >= 3 ? 'three times' : 'twice'} round the circle.` };
  return { right: false, state: 'wrong', words: `${w.rest > 0 ? 'Too short' : 'Too long'}. ${sticks} ${miss}.` };
}

const INK = '#1a2436', BLUE = '#2458a0', PALE = '#7ea3d6', MARK = '#b8501a', DEEP = '#983f10';
const halo = 'font-weight="700" stroke="#fff" stroke-width="4" paint-order="stroke"';
const line = (a: Point, b: Point, look: string) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${look}/>`;
const shape = (points: readonly Point[], look: string) => `<polygon points="${points.map((p) => p.join(',')).join(' ')}" ${look}/>`;
const label = (x: number, y: number, words: string, fill = INK, anchor = 'middle', size = 14) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}" ${halo}>${words}</text>`;
const ring = (c: Point, r: number, look: string) => `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" ${look}/>`;
/** A point on a rim, turning clockwise from the top. */
const on = (c: Point, r: number, angle: number): Point => [c[0] + r * Math.sin(angle), c[1] - r * Math.cos(angle)];
const arc = (c: Point, r: number, from: number, to: number, look: string) => {
  const a = on(c, r, from), b = on(c, r, to);
  return `<path d="M${a.join(' ')}A${r} ${r} 0 ${to - from > Math.PI ? 1 : 0} 1 ${b.join(' ')}" fill="none" ${look}/>`;
};
const regular = (c: Point, r: number, n: number, first = 0) => Array.from({ length: n }, (_, i) => on(c, r, first + (i * 2 * Math.PI) / n));

export const SIZE = { x: 0, y: 0, w: 400, h: 312 };
export const C: Point = [200, 164], R = 136;

/** The sticks laid round from the top, clockwise, and what is missing or too much, along the rim. */
export function drawing(n: number, length: number) {
  const w = walkRound(n, length, ACROSS)!, { right } = guess(n, length), at = Array.from({ length: n + 1 }, (_, i) => on(C, R, i * w.arc));
  let art = ring(C, R, `fill="#fff" stroke="${INK}" stroke-width="2"`);
  if (w.rest === 0) {
    for (let i = 0; i < n; i++) art += shape([C, at[i]!, at[i + 1]!], `fill="${i % 2 ? '#ffe9bd' : '#ffd98a'}" stroke="#a9762a"`);
  } else if (right) art += shape(at.slice(0, n), 'fill="#ffe9bd"');
  for (let i = 0; i < n; i++) art += line(at[i]!, at[i + 1]!, `stroke="${i % 2 ? PALE : BLUE}" stroke-width="6"`);
  if (w.rest > 0) art += arc(C, R, n * w.arc, 2 * Math.PI, `stroke="${MARK}" stroke-width="9" data-gap`);
  else if (w.rest < 0 && w.turns < 2) art += arc(C, R, 0, n * w.arc - 2 * Math.PI, `stroke="${MARK}" stroke-width="9" data-gap`);
  art += line([C[0], C[1] - R - 12], [C[0], C[1] - R + 1], `stroke="${INK}" stroke-width="2"`) + label(C[0], 13, 'start');
  if (w.rest === 0) art += label((C[0] + at[2]![0]) / 2, (C[1] + at[2]![1]) / 2 + 5, '1000') + label((at[1]![0] + at[2]![0]) / 2 - 24, C[1] + 5, '1000', BLUE);
  else {
    const far = `about ${Math.round(Math.abs(w.rest))}`;
    const said = w.turns >= 2 ? ['more than', w.turns >= 3 ? 'three times round' : 'twice round'] : w.rest > 0 ? ['short by', far] : ['past the start by', far];
    art += label(C[0], C[1] - 4, said[0]!, DEEP, 'middle', 16) + label(C[0], C[1] + 18, said[1]!, DEEP, 'middle', 16);
  }
  return { art, handle: at[1]!, ends: [at[0]!, at[n]!] as const };
}

/** The length that a dragged end of the first stick stands for. */
export function lengthAt(x: number, y: number): number {
  const angle = (Math.atan2(x - C[0], C[1] - y) + 2 * Math.PI) % (2 * Math.PI);
  // Left of the start the stick would have to be longer than it can be, or as good as nothing.
  if (angle > Math.PI) return angle < 1.5 * Math.PI ? HIGH : LOW;
  return Math.min(HIGH, Math.max(LOW, Math.round((ACROSS * Math.sin(angle / 2)) / STEP) * STEP));
}

export const STEPS = 3;
export const ROOM = { x: 0, y: 0, w: 320, h: 208 };
/** How much larger the round window is than the small circle beside it. */
export const TIMES = 200;
const SMALL = 62, WINDOW: Point = [234, 92], WIDE = 78, RIM = 74;

/** A small number without false digits: 1.8, 0.02, 0.002. */
const tiny = (x: number) => (x >= 1 ? x.toFixed(1) : String(Number(x.toPrecision(1))));
const near = (x: number, places = 2) => x.toFixed(places);

/** From a point in the window to its edge, in a given direction. */
function toEdge([x, y]: Point, dx: number, dy: number): Point {
  const px = x - WINDOW[0], py = y - WINDOW[1], b = px * dx + py * dy, t = -b + Math.sqrt(b * b - px * px - py * py + WIDE * WIDE);
  return [x + dx * t, y + dy * t];
}

function why(n: number): { art: string; caption: string } {
  const c: Point = [160, 104], r = 88, side = near(trueSide(n, ACROSS)), rim = `fill="#fff" stroke="${INK}" stroke-width="1.5"`, faint = `fill="none" stroke="${PALE}" stroke-width="2"`, warm = 'fill="#ffe2a8" stroke="none"', thick = 'stroke-width="4" stroke-linecap="round"';
  if (n === 6) {
    const p = regular(c, r, 6);
    const art = ring(c, r, rim) + p.map((a, i) => shape([c, a, p[(i + 1) % 6]!], `fill="${i % 2 ? '#ffe9bd' : '#ffd98a'}" stroke="${BLUE}" stroke-width="2"`)).join('')
      + label((c[0] + p[1]![0]) / 2, (c[1] + p[1]![1]) / 2 + 5, '1000') + label((c[0] + p[2]![0]) / 2, (c[1] + p[2]![1]) / 2 + 5, '1000') + label(p[1]![0] + 18, c[1] + 5, '1000', BLUE, 'start');
    return { art, caption: `Join the corners to the centre. The six triangles share a whole turn, so each has 60° at the centre. Its two sides there are equal, so its other angles are 60° too, and all three sides are equal. The side of the hexagon is half the width of the circle: ${ACROSS} ÷ 2 = <b>1000</b>, exactly.` };
  }
  if (n === 3) {
    const p = regular(c, r, 3), foot = on(c, r, Math.PI), a = p[0]!, b = p[1]!;
    const art = ring(c, r, rim) + shape(p, faint) + shape([a, b, foot], warm) + line(a, foot, `stroke="${INK}" ${thick}`) + line(foot, b, `stroke="#2f6e49" ${thick}`) + line(a, b, `stroke="${BLUE}" ${thick}`)
      + label(c[0] - 8, c[1] + 5, '2000', INK, 'end') + label((foot[0] + b[0]) / 2 + 18, (foot[1] + b[1]) / 2 + 24, '1000', '#2f6e49', 'start') + label((a[0] + b[0]) / 2 + 38, (a[1] + b[1]) / 2 - 24, `≈${side}`, BLUE, 'start');
    return { art, caption: `Draw the full width of the circle from one corner. From any point on the rim, the lines to its two ends meet square. Here one is our side, and the other is a side of the hexagon, 1000. So the square of our side is ${sum('2000 × 2000 − 1000 × 1000')} = 3000000. Its square root is about <b>${side}</b>. This is Gaṇeśa’s reason.` };
  }
  if (n === 4) {
    const p = regular(c, r, 4), a = p[0]!, b = p[1]!;
    const art = ring(c, r, rim) + shape(p, faint) + shape([a, b, c], warm) + line(a, c, `stroke="${INK}" ${thick}`) + line(c, b, `stroke="${INK}" ${thick}`) + line(a, b, `stroke="${BLUE}" ${thick}`)
      + label(c[0] - 8, c[1] - 38, '1000', INK, 'end') + label(c[0] + 42, c[1] + 20, '1000') + label((a[0] + b[0]) / 2 + 24, (a[1] + b[1]) / 2 - 22, `≈${side}`, BLUE, 'start');
    return { art, caption: `Two lines from the centre to neighbouring corners meet square, and each is half the width, 1000. So the square of the side is ${sum('1000 × 1000 + 1000 × 1000')} = 2000000. Its square root is about <b>${side}</b>. This is Gaṇeśa’s reason.` };
  }
  // The rest need a larger drawing, so only the upper half of the circle is shown.
  const o: Point = [160, 194], q = 152, half = arc(o, q, -Math.PI / 2, Math.PI / 2, `stroke="${INK}" stroke-width="1.5"`) + line([o[0] - q, o[1]], [o[0] + q, o[1]], `stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 4"`);
  const upper = (first: number) => { const p = Array.from({ length: n + 1 }, (_, i) => first + ((i - Math.ceil(n / 2)) * 2 * Math.PI) / n).filter((a) => Math.abs(a) <= Math.PI / 2 + 1e-9).map((a) => on(o, q, a)); return p.slice(1).map((b, i) => line(p[i]!, b, `stroke="${PALE}" stroke-width="2"`)).join(''); };
  if (n === 8) {
    const top = on(o, q, 0), l = on(o, q, -Math.PI / 4), b = on(o, q, Math.PI / 4), m: Point = [o[0], b[1]], h = trueSide(4, ACROSS) / 2;
    const art = half + upper(0) + line(l, b, `stroke="${PALE}" stroke-width="2"`) + shape([top, m, b], warm) + line(o, m, `stroke="${INK}" stroke-width="2"`) + line(m, top, `stroke="#2f6e49" ${thick}`) + line(m, b, `stroke="${INK}" ${thick}`) + line(top, b, `stroke="${BLUE}" ${thick}`)
      + label(m[0] - 8, (o[1] + m[1]) / 2 + 5, `≈${near(h)}`, INK, 'end') + label(m[0] - 8, (top[1] + m[1]) / 2 + 9, `≈${near(ACROSS / 2 - h)}`, '#2f6e49', 'end') + label((m[0] + b[0]) / 2, m[1] + 19, `≈${near(h)}`) + label((top[0] + b[0]) / 2 + 14, (top[1] + b[1]) / 2 - 16, `≈${side}`, BLUE, 'start');
    return { art, caption: `Half the side of the square is about ${near(h)}. The middle of that side is just as far from the centre, so about ${near(ACROSS / 2 - h)} is left up to the rim. These two make a right triangle with the side of the octagon. Add their squares and take the root: about <b>${side}</b>. This is Gaṇeśa’s reason.` };
  }
  const t = Math.PI / n, l = on(o, q, -t), b = on(o, q, t), m: Point = [o[0], b[1]], degrees = Number((180 / n).toFixed(1)), about = 180 % n ? 'about ' : '', part = near(trueSide(n, ACROSS) / 2);
  const art = half + upper(t) + shape([o, l, b], 'fill="#fff3d9"') + shape([o, m, b], warm) + line(o, l, `stroke="${PALE}" stroke-width="2"`) + line(o, m, `stroke="${INK}" stroke-width="2"`) + line(o, b, `stroke="${INK}" ${thick}`) + line(l, m, `stroke="${PALE}" ${thick}`) + line(m, b, `stroke="${BLUE}" ${thick}`)
    + arc(o, 44, 0, t, `stroke="${DEEP}" stroke-width="2"`) + label(o[0] + 44 * Math.sin(t) + 8, o[1] - 14, `${about ? '≈' : ''}${degrees}°`, DEEP, 'start') + label((o[0] + b[0]) / 2 + 14, (o[1] + b[1]) / 2 + 5, '1000', INK, 'start') + label((m[0] + b[0]) / 2, 28, `half: ≈${part}`, BLUE, 'start');
  return { art, caption: `Gaṇeśa says that the sides for five, seven and nine can’t be shown in the way he shows the others. Today we use the sine. Cut the ${name(n)} into ${count(n)} equal slices and halve one. The angle is ${about}${degrees}°, and half the side is 1000 times its sine, about ${part}. So the side is about <b>${side}</b>.` };
}

/** Bhaskara's rule, a test of its answer, and why the side is that long. */
export function method(n: number, step: number): { art: string; caption: string } {
  if (step === 2) return why(n);
  const rule = sideByRule(n, ACROSS)!, said = html(rule.side), exact = trueSide(n, CIRCLE), off = rule.number - exact, w = walkRound(n, rule.side, ACROSS)!;
  const figure = (c: Point, r: number) => { const p = regular(c, r, n); return ring(c, r, `fill="#fff" stroke="${INK}" stroke-width="1.5"`) + shape(p, `fill="#fff3d9" stroke="${PALE}" stroke-width="3"`) + line(p[0]!, p[1]!, `stroke="${BLUE}" stroke-width="5"`); };
  if (step === 0) {
    const big: Point = [92, 78], small: Point = [240, 78], across = (c: Point, r: number) => line([c[0] - r, c[1]], [c[0] + r, c[1]], `stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 4"`);
    const art = figure(big, 68) + across(big, 68) + figure(small, 44) + across(small, 44)
      + label(big[0], 170, `${CIRCLE} across`) + label(big[0], 192, `side ${rule.number}`, BLUE) + label(small[0], 170, `${ACROSS} across`) + label(small[0], 192, `side ${text(rule.side)}`, BLUE);
    return { art, caption: `For ${an(name(n))}, Bhāskara’s number is <b>${rule.number}</b>. ${n === 6 ? 'It is' : 'It is very nearly'} the side in a circle ${CIRCLE} across. Our circle is ${ACROSS} across, so the side shrinks in the same proportion: ${sum(`${ACROSS} × ${rule.number} ÷ ${CIRCLE}`)} = ${sum(`<b>${said}</b>`)}. The two circles here are not drawn to scale.` };
  }
  const c: Point = [74, 92], k = (SMALL / (ACROSS / 2)) * TIMES, g = w.rest * k, start: Point = [WINDOW[0] + g / 2, RIM], end: Point = [WINDOW[0] - g / 2, RIM], t = Math.PI / n, seen = Math.abs(g) > 3;
  const top = on(c, SMALL, 0), dx = Math.sqrt(WIDE ** 2 - (RIM - WINDOW[1]) ** 2);
  const link = [on(WINDOW, WIDE, -2.6), on(WINDOW, WIDE, -0.55)].map((p) => line(top, p, `stroke="${MARK}" stroke-width="1" stroke-dasharray="3 3"`)).join('');
  let art = link + figure(c, SMALL) + ring(top, 4, `fill="none" stroke="${MARK}" stroke-width="2"`) + ring(WINDOW, WIDE, `fill="#fff" stroke="${MARK}" stroke-width="2"`)
    + line([WINDOW[0] - dx, RIM], [WINDOW[0] + dx, RIM], `stroke="${INK}" stroke-width="1.5"`)
    + line(end, toEdge(end, -Math.cos(t), Math.sin(t)), `stroke="${n % 2 ? BLUE : PALE}" stroke-width="4"`) + line(start, toEdge(start, Math.cos(t), Math.sin(t)), `stroke="${BLUE}" stroke-width="4"`);
  if (seen) art += line(end, start, `stroke="${MARK}" stroke-width="7" data-gap`);
  art += label(WINDOW[0], RIM - 14, seen ? `gap ≈ ${tiny(w.rest)}` : w.rest === 0 ? 'closed' : 'no gap to see', DEEP) + label(WINDOW[0], 190, `${TIMES} times larger`, DEEP) + label(c[0], 190, `side ${text(rule.side)}`, BLUE);
  const window = `The round window shows the start ${TIMES} times larger than in the small circle.`;
  if (equal(sub(rule.number, CIRCLE / 2), 0)) return { art, caption: `${window} There is no gap, and no window would ever show one. <b>${said}</b> is the exact side. Of Bhāskara’s seven numbers, only this one is exact.` };
  const miss = w.rest > 0 ? `together stop short of the start by about ${tiny(w.rest)}` : `together pass the start by about ${tiny(-w.rest)}`;
  if (seen) return { art, caption: `${window} The ${count(n)} sides ${miss}. If the circle were 2 metres across, that would be ${tiny(w.rest)} millimetres. The true number is about ${near(exact)}, so ${rule.number} is about ${Math.round(-off)} too small.` };
  return { art, caption: `${window} Even here you see no gap, but the number is not exact. The ${count(n)} sides ${miss}. The true number is about ${near(exact)}, so ${rule.number} is the nearest whole number there is.` };
}
