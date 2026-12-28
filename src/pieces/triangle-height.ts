/** The height of a triangle, entries 163 to 166: a pole to slide between two leaning rods, and the pictures that give the rule. */
import { type Frac, type Num, div, mul, sign, sqrt, sub, toNumber } from '../maths/fraction.ts';
import { nearRoot } from '../maths/triangle.ts';
import { judge, leanOn, triangleHeight } from '../maths/triangle-height.ts';
import { html, spoken, text } from './show.ts';

type Point = readonly [number, number];

/** A base with a rod at each end. The pole stands on whole numbers from `low` to `high`, counted from the left end of the base. */
export interface Choice { base: number; left: number; right: number; low: number; high: number; /** The first place of the pole, always wrong. */ start: number }
/** The first piece: Bhaskara's (165), then one of ours whose height is not a fraction. */
export const inside: readonly Choice[] = [
  { base: 14, left: 15, right: 13, low: -3, high: 17, start: 4 },
  { base: 6, left: 5, right: 7, low: -2, high: 8, start: 4 },
];
/** The second piece: Bhaskara's (166), then the same two rods leaning apart, which is ours. */
export const outside: readonly Choice[] = [
  { base: 9, left: 10, right: 17, low: -10, high: 12, start: 4 },
  { base: 21, left: 17, right: 10, low: -1, high: 22, start: 13 },
];
/** Keeps a sum on one line. */
const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const solve = (c: Choice) => triangleHeight(c.base, c.left, c.right)!;

export const goal = (c: Choice) => `The base is ${c.base}. Two rods, ${c.left} and ${c.right} long, stand at its left and right ends and lean on a pole. Slide the pole until their tips meet.`;
export const name = (c: Choice) => [`base ${c.base},`, `sides ${c.left} and ${c.right}`] as const;

/** A square root in words: exact when it can be, otherwise to the nearest tenth. */
const rooted = (square: Frac, about = 'about ', write: (x: Num) => string = html) => {
  const r = sqrt(square);
  return r ? write(r) : `${about}${toNumber(nearRoot(square, 10).value).toFixed(1)}`;
};

export function place(foot: number, c: Choice): string {
  if (foot === 0) return 'at the left end';
  if (foot === c.base) return 'at the right end';
  if (foot < 0) return `${-foot} outside the left end`;
  return foot > c.base ? `${foot - c.base} outside the right end` : `${foot} from the left end`;
}

/** Where one rod touches the pole. A rod as long as the way to the pole lies flat, and only just gets there. */
const touch = (side: number, square: Frac) => (sign(square) ? `The ${side} touches the pole at ${rooted(square)}` : `The ${side} only just reaches the foot of the pole`);

export function sceneSpoken(foot: number, c: Choice): string {
  const j = judge(c.base, c.left, c.right, foot), at = leanOn(c.base, c.left, c.right, foot);
  const pos = `Base ${c.base}, rods ${c.left} and ${c.right}. Pole ${place(foot, c)}.`;
  if (j === 'meet') return `${pos} Both rods meet at ${rooted(at.left, 'about ', spoken)}.`;
  if (j === 'both short') return `${pos} Neither rod reaches the pole.`;
  if (j === 'left short') return `${pos} Rod ${c.left} cannot reach; rod ${c.right} reaches ${rooted(at.right, 'about ', spoken)}.`;
  if (j === 'right short') return `${pos} Rod ${c.right} cannot reach; rod ${c.left} reaches ${rooted(at.left, 'about ', spoken)}.`;
  return `${pos} Rod ${c.left} touches at ${rooted(at.left, 'about ', spoken)}, rod ${c.right} at ${rooted(at.right, 'about ', spoken)}.`;
}

export function guess(foot: number, c: Choice, idle = false): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const j = judge(c.base, c.left, c.right, foot), at = leanOn(c.base, c.left, c.right, foot), t = solve(c);
  if (j === 'meet') {
    const measured = t.area
      ? `The height is <b>${html(t.height!)}</b> and the area <b>${html(t.area)}</b>.`
      : `The height is √${html(t.heightSquared)}, about <b>${rooted(t.heightSquared, '')}</b>, and the area about <b>${rooted(t.areaSquared, '')}</b>.`;
    return {
      right: true,
      state: 'right',
      words: t.footIs === 'outside'
        ? `✓ They meet, outside the base! The pole is ${-foot} outside, so that part is <b>−${-foot}</b> and the far part <b>${c.base - foot}</b>. ${measured}`
        : `✓ They meet! The parts of the base are <b>${foot}</b> and <b>${c.base - foot}</b>. ${measured}`,
    };
  }
  if (idle) {
    return {
      right: false,
      state: 'idle',
      words: `Starting ${place(foot, c)}: the ${c.left} reaches ${rooted(at.left)}, the ${c.right} reaches ${rooted(at.right)}. Slide the pole until they meet.`,
    };
  }
  if (j === 'both short') return { right: false, state: 'wrong', words: 'Neither rod can reach the pole.' };
  if (j === 'left short') return { right: false, state: 'wrong', words: `The ${c.left} is too short to reach the pole, so it lies on the ground. ${touch(c.right, at.right)}.` };
  if (j === 'right short') return { right: false, state: 'wrong', words: `The ${c.right} is too short to reach the pole, so it lies on the ground. ${touch(c.left, at.left)}.` };
  const both = sign(at.left) && sign(at.right) ? `The ${c.left} touches the pole at ${rooted(at.left)}, the ${c.right} at ${rooted(at.right)}.` : `${touch(c.left, at.left)}. ${touch(c.right, at.right)}.`;
  const end = foot === 0 ? toNumber(t.leftPart) < 0 : foot === c.base && toNumber(t.rightPart) < 0;
  return { right: false, state: 'wrong', words: end ? `${both} The base ends here, and they still don’t meet. Does the pole have to stop?` : `${both} They don’t meet.` };
}

const LEFT = '#2458a0', RIGHT = '#2f6e49', INK = '#1a2436';
const halo = 'font-weight="700" stroke="#fff" stroke-width="4" paint-order="stroke"';
const line = (a: Point, b: Point, look: string) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${look}/>`;
const shape = (points: readonly Point[], look: string) => `<polygon points="${points.map((p) => p.join(',')).join(' ')}" ${look}/>`;
const label = (x: number, y: number, words: string, fill = INK, anchor = 'middle', size = 15) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}" ${halo}>${words}</text>`;
const rod = (a: Point, b: Point, colour: string, wide = 6) => line(a, b, `stroke="${colour}" stroke-width="${wide}" stroke-linecap="round"`);
/** A measured length on level ground, with its number in the middle, or past the end on the side `aside` if there is no room. */
const measure = (x1: number, x2: number, y: number, words: string, colour = INK, aside: -1 | 0 | 1 = 0) =>
  line([x1, y], [x2, y], `stroke="${colour}" stroke-width="2"`) + [x1, x2].map((x) => line([x, y - 5], [x, y + 5], `stroke="${colour}" stroke-width="2"`)).join('') + (aside && x2 - x1 < 30 ? label((aside < 0 ? x1 : x2) + aside * 6, y + 5, words, colour, aside < 0 ? 'end' : 'start') : label((x1 + x2) / 2, y + 5, words, colour));

/** What is measured along the ground: the parts, or the base and the part outside it, then the longest length below. */
function ground(x: (u: number) => number, y: number, foot: number, base: number) {
  if (foot === 0 || foot === base) return measure(x(0), x(base), y, String(base));
  const row = (from: number, to: number, words: string, colour: string, aside: -1 | 0 | 1 = 0) => measure(x(from), x(to), y, words, colour, aside);
  const under = (from: number, to: number, words: string, colour: string) => measure(x(from), x(to), y + 22, words, colour);
  if (foot < 0) return row(foot, 0, `−${-foot}`, LEFT, -1) + row(0, base, String(base), INK) + under(foot, base, String(base - foot), RIGHT);
  if (foot > base) return row(0, base, String(base), INK) + row(base, foot, `−${foot - base}`, RIGHT, 1) + under(0, foot, String(foot), LEFT);
  return row(0, foot, String(foot), LEFT, -1) + row(foot, base, String(base - foot), RIGHT, 1) + under(0, base, String(base), INK);
}

export const SIZE = { x: 0, y: 0, w: 400, h: 240 };
/** The ground, and how high the longest rod can stand. */
export const Y = 186, TALL = 164;
const scaleOf = (c: Choice) => {
  const k = Math.min(TALL / Math.max(c.left, c.right), 340 / (c.high - c.low));
  return { k, x: (u: number) => 200 + (u - (c.low + c.high) / 2) * k };
};
/** The place on the ground that a dragged pole stands for. */
export function footAt(px: number, c: Choice): number {
  const { k, x } = scaleOf(c);
  return Math.min(c.high, Math.max(c.low, Math.round((px - x(0)) / k)));
}

/** The pole, with each rod leaning on it from its own end of the base. The rods keep their true length. */
export function drawing(foot: number, c: Choice) {
  const { k, x } = scaleOf(c), at = leanOn(c.base, c.left, c.right, foot), p = x(foot), meet = judge(c.base, c.left, c.right, foot) === 'meet';
  const lean = (end: number, side: number, square: Frac): Point => {
    const s = toNumber(square);
    return s < 0 ? [x(end + Math.sign(foot - end) * side), Y - 4] : [p, Y - Math.sqrt(s) * k];
  };
  const l0: Point = [x(0), Y], r0: Point = [x(c.base), Y], l = lean(0, c.left, at.left), r = lean(c.base, c.right, at.right);
  let art = meet ? shape([l0, r0, l], 'fill="#ffd98a" fill-opacity=".85"') : '';
  art += line(l0, r0, `stroke="${INK}" stroke-width="5" stroke-linecap="round"`);
  art += line([p, Y], [p, 12], 'stroke="#7a4a26" stroke-width="7" stroke-linecap="round"') + `<circle cx="${p}" cy="12" r="5" fill="#b8501a"/>`;
  art += rod(l0, l, LEFT) + rod(r0, r, RIGHT);
  // The length of a rod is written beside its middle, away from the other rod.
  const beside = (a: Point, b: Point, side: number, words: string, colour: string) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], long = Math.hypot(dx, dy), t = 0.42;
    const n: Point = [(dy / long) * side, (-dx / long) * side];
    return label(a[0] + dx * t + n[0] * 16, Math.min(Y - 10, a[1] + dy * t + n[1] * 13 + 5), words, colour);
  };
  // Just past an end of the base there is no room between that rod and the pole, so its number goes to the other side.
  const close = (gap: number) => gap > 0 && gap * k < 56;
  art += beside(l0, l, close(-foot) ? -1 : 1, String(c.left), LEFT) + beside(r0, r, close(foot - c.base) ? 1 : -1, String(c.right), RIGHT);
  // The height at which each rod touches. Beyond the base, both are written on the free side of the pole.
  const marks = [{ y: l[1], sq: at.left, colour: LEFT, to: foot > c.base ? 1 : -1 }, { y: r[1], sq: at.right, colour: RIGHT, to: foot < 0 ? -1 : 1 }].filter((m) => toNumber(m.sq) >= 0);
  const up = (m: (typeof marks)[number], y: number, colour = m.colour) => !sign(m.sq) ? '' : label(p + m.to * 10, Math.min(Y - 8, Math.max(15, y)), `${rooted(m.sq, '≈', text)} up`, colour, m.to < 0 ? 'end' : 'start');
  if (meet) art += up(marks[foot < 0 ? 0 : 1]!, l[1] - 4, INK);
  else {
    const [a, b] = marks;
    const apart = a && b && a.to === b.to ? Math.max(0, 18 - Math.abs(a.y - b.y)) / 2 : 0;
    for (const m of marks) art += up(m, m.y - 2 + (apart && (m.y === Math.min(a!.y, b!.y) ? -apart : apart)));
  }
  for (const m of marks) art += `<circle cx="${p}" cy="${m.y}" r="4.5" fill="${m.colour}" stroke="#fff" stroke-width="1.5"/>`;
  art += ground(x, Y + 25, foot, c.base);
  return { art, handle: [p, Y] as const, tips: [l, r] as const, ends: [l0, r0] as const, k };
}

export const STEPS = 5;
export const ROOM = { x: 0, y: 0, w: 320, h: 208 };
const G = 154;

/** Note 4 to 164 in pictures, one for each step of the rule. */
export function method(c: Choice, step: number): { art: string; caption: string } {
  const t = solve(c), leftLong = c.left > c.right, out = t.footIs === 'outside';
  const long = Math.max(c.left, c.right), short = Math.min(c.left, c.right);
  const [longPart, shortPart] = leftLong ? [t.leftPart, t.rightPart] : [t.rightPart, t.leftPart];
  const [longInk, shortInk] = leftLong ? [LEFT, RIGHT] : [RIGHT, LEFT];
  const size = sub(0, shortPart), q = toNumber(t.quotient), foot = toNumber(t.leftPart), high = Math.sqrt(toNumber(t.heightSquared));
  const height = t.height ? html(t.height) : `√${html(t.heightSquared)}`, plainHeight = t.height ? text(t.height) : `√${text(t.heightSquared)}`;

  const captions = [
    `${out
      ? `The upright line makes two right triangles. The large one is under the ${long}. The small one, under the ${short}, lies inside it and outside our triangle. In both, the square of the side is the square of the height plus the square of the part on the ground.`
      : 'The upright line stands in two right triangles, one under each side. In both, the square of the side is the square of the height plus the square of its part of the base.'} The grey is the same in both, so the coloured pieces differ by as much as the whole bars: ${sum(`(${long} + ${short}) × (${long} − ${short})`)} = ${sum(`${html(t.sum)} × ${html(t.difference)} = <b>${html(t.product)}</b>.`)}`,
    out
      ? `A difference of squares is a sum times a difference. Here both parts start at the upright line and run the same way, so they overlap, and the base, ${c.base}, is their difference. Their sum is ${sum(`${html(t.product)} ÷ ${c.base} = <b>${html(t.quotient)}</b>`)}, more than the whole base. You can see it: swing the ${short} over the line, and it lands ${html(t.quotient)} from the foot of the ${long}.`
      : `A difference of squares is a sum times a difference. The parts add up to the base, ${c.base}, so they differ by ${sum(`${html(t.product)} ÷ ${c.base} = <b>${html(t.quotient)}</b>`)}. You can see it: swing the ${short} over the line, and it lands ${html(t.quotient)} from the foot of the ${long}.`,
    out
      ? `The rule takes ${html(t.quotient)} from ${c.base}, and that can’t be done. So the book takes ${c.base} from ${html(t.quotient)}: half of ${html(sub(t.quotient, c.base))} is <b>${html(size)}</b>. It calls this part negative, because it lies the other way. The other part is half of ${html(t.quotient)} + ${c.base}, which is <b>${html(longPart)}</b>. Together they still make the base: ${sum(`${html(longPart)} − ${html(size)} = ${c.base}.`)}`
      : `The parts add up to ${c.base} and differ by ${html(t.quotient)}. Half of ${c.base} − ${html(t.quotient)} is <b>${html(shortPart)}</b>, beside the ${short}. Half of ${c.base} + ${html(t.quotient)} is <b>${html(longPart)}</b>, beside the ${long}.`,
    `Now the height, from either side: ${sum(`${long} × ${long} − ${html(longPart)} × ${html(longPart)} = ${html(t.heightSquared)}`)}, and ${sum(`${short} × ${short} − ${html(out ? size : shortPart)} × ${html(out ? size : shortPart)} = ${html(t.heightSquared)}`)} too. ${t.height ? `Its square root is <b>${height}</b>.` : `It has no exact square root. The height is <b>${height}</b>, about ${rooted(t.heightSquared, '')}.`}`,
    out
      ? `Under the ${long} is half of a box ${html(longPart)} by ${height}: half of ${html(mul(longPart, t.height!))} is ${html(div(mul(longPart, t.height!), 2))}. The pale part, half of a box ${html(size)} by ${height}, is not in the triangle: take away ${html(div(mul(size, t.height!), 2))}. That leaves <b>${html(t.area!)}</b>. The rule gets there at once: half the base times the height, ${sum(`${html(div(c.base, 2))} × ${height} = ${html(t.area!)}.`)}`
      : `Cut the triangle halfway up, and cut the top along the upright line. Turn the two pieces down, and they fill a box as long as the base and half as high as the triangle. So the triangle is half of the tall box around it. Half the base times the height is ${html(div(c.base, 2))} × ${height} = <b>${t.area ? html(t.area) : `√${html(t.areaSquared)}`}</b>${t.area ? '' : `, about ${rooted(t.areaSquared, '')}`}.`,
  ];
  const caption = captions[step]!;

  if (step === 0) {
    const k = 280 / (long * long), x0 = 20, both = toNumber(t.heightSquared) * k;
    const bar = (y: number, side: number, colour: string) => label(x0, y - 8, `${side} × ${side} = ${side * side}`, colour, 'start')
      + `<rect x="${x0}" y="${y}" width="${both}" height="30" fill="#c3ccd9" stroke="${INK}"/><rect x="${x0 + both}" y="${y}" width="${side * side * k - both}" height="30" fill="${colour}" stroke="${INK}"/>`;
    const more = x0 + short * short * k, wide = (long * long - short * short) * k;
    const key = (x: number, words: string, fills: string[]) => fills.map((f, i) => `<rect x="${x + i * 16}" y="172" width="14" height="14" fill="${f}" stroke="${INK}"/>`).join('') + label(x + fills.length * 16 + 4, 184, words, INK, 'start', 13);
    const art = bar(30, long, longInk) + bar(98, short, shortInk)
      + `<rect x="${more}" y="98" width="${wide}" height="30" fill="none" stroke="${INK}" stroke-dasharray="4 4"/>` + label(more + wide / 2, 118, text(t.product))
      + key(x0, 'height squared', ['#c3ccd9']) + key(x0 + 138, 'part squared', [longInk, shortInk]);
    return { art, caption };
  }

  const shortEnd = leftLong ? c.base : 0, longEnd = leftLong ? 0 : c.base, swung = 2 * foot - shortEnd;
  const from = Math.min(0, foot, swung), to = Math.max(c.base, foot, swung);
  const k = Math.min(256 / (to - from), 122 / high), x = (u: number) => 160 + (u - (from + to) / 2) * k, y = (v: number) => G - v * k;
  const T: Point = [x(foot), y(high)], L: Point = [x(0), G], R: Point = [x(c.base), G], F: Point = [x(foot), G];
  const upright = line(F, T, 'stroke="#b8501a" stroke-width="3"'), dashes = `fill="none" stroke="${INK}" stroke-dasharray="4 4"`;
  const sides = rod(L, T, LEFT, 4) + rod(R, T, RIGHT, 4), body = shape([L, R, T], 'fill="#ffe2a8"');
  const names = label((L[0] + T[0]) / 2 + (foot < 0 ? 10 : -12), (G + T[1]) / 2 + (foot < 0 ? -6 : -4), String(c.left), LEFT) + label((R[0] + T[0]) / 2 + 13, (G + T[1]) / 2 - 4, String(c.right), RIGHT);
  const floor = line(L, R, `stroke="${INK}" stroke-width="3"`);
  let art: string;
  if (step === 1) {
    const S: Point = [x(swung), G], a = Math.min(S[0], x(longEnd)), b = Math.max(S[0], x(longEnd));
    art = body + floor + upright + line(S, T, `stroke="${shortInk}" stroke-width="3" stroke-dasharray="6 5"`) + sides + names
      + measure(a, b, G + 20, text(t.quotient), '#983f10') + measure(L[0], R[0], G + 42, String(c.base));
    if (q === 0) throw new RangeError('the pictures need two different sides');
  } else if (step === 2 || step === 3) {
    art = body + floor + upright + sides + names + ground(x, G + 20, foot, c.base);
    if (step === 3) art += label(T[0] + (foot < 0 ? -8 : 8), foot < 0 ? (G + T[1]) / 2 + 24 : G - 12, plainHeight, '#983f10', foot < 0 ? 'end' : 'start');
  } else if (out) {
    const farEnd: Point = foot < 0 ? R : L, nearEnd: Point = foot < 0 ? L : R;
    art = shape([F, nearEnd, T], 'fill="#e4e9f1"') + body + shape([F, farEnd, [farEnd[0], T[1]], T], dashes) + upright + floor + sides
      + label(T[0] - 8, (G + T[1]) / 2 + 5, plainHeight, '#983f10', 'end') + label((L[0] + R[0] + T[0]) / 3 + 4, (2 * G + T[1]) / 3 + 5, text(t.area!)) + ground(x, G + 20, foot, c.base);
  } else {
    const m = (G + T[1]) / 2, ml: Point = [(L[0] + T[0]) / 2, m], mr: Point = [(R[0] + T[0]) / 2, m];
    art = shape([L, R, mr, ml], 'fill="#ffe2a8"') + shape([L, [L[0], m], ml], `fill="#b9cdea" stroke="${LEFT}"`) + shape([R, [R[0], m], mr], `fill="#bcdcc8" stroke="${RIGHT}"`)
      + shape([ml, T, [T[0], m]], `${dashes} data-from="left"`) + shape([mr, T, [T[0], m]], `${dashes} data-from="right"`)
      + shape([L, R, [R[0], T[1]], [L[0], T[1]]], `fill="none" stroke="#7d8aa0" stroke-dasharray="2 5"`)
      + shape([L, R, [R[0], m], [L[0], m]], `fill="none" stroke="${INK}" stroke-width="2.5"`)
      + label((L[0] + R[0]) / 2, (G + m) / 2 + 6, t.area ? `${c.base} × ${text(div(t.height!, 2))}` : `${c.base} × half of ${plainHeight}`)
      + measure(L[0], R[0], G + 22, String(c.base));
    // The full height, just outside the tall box.
    art += line([R[0] + 10, G], [R[0] + 10, T[1]], 'stroke="#983f10" stroke-width="2"') + label(R[0] + 16, (G + T[1]) / 2 - 8, plainHeight, '#983f10', 'start');
  }
  return { art, caption };
}
