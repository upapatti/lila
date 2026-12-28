/** Entries 139 to 146: two picks that make a right triangle, why they always do, and one pick that fits a triangle to a given length. */
import { type Frac, div, equal, frac, mul, sign, sub, toNumber } from '../maths/fraction.ts';
import { byHypotenuse, bySide, fromPicks, picksFor, small } from '../maths/whole-triangles.ts';
import type { Point } from '../maths/triangle.ts';
import { html as stacked, spoken, text } from './show.ts';

/** A number that never breaks between its whole part and its fraction. */
const html = (x: Frac | number) => `<span class="n">${stacked(x)}</span>`;
/** Keeps the two sides of a product on one line. */
export const unbroken = (words: string) => words.replaceAll(' × ', '\u00a0×\u00a0');
const INK = '#1a2436', SIDE = '#0f5670', UPRIGHT = '#6f3387', HYPOTENUSE = '#983f10', GREEN = '#2f7a4b';
/** About how wide some words are drawn. The small figures of a fraction are narrower. */
export const wide = (words: string, size = 15) => [...words].reduce((w, c) => w + (/[⁰-₉¹²³]/.test(c) ? 0.42 : 0.58), 0) * size;
const label = (x: number, y: number, words: string, fill = INK, anchor = 'middle', size = 15) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;
const rect = (x: number, y: number, width: number, height: number, look: string) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" ${look}/>`;
const line = ([x1, y1]: Point, [x2, y2]: Point, look: string) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${look}/>`;

// Two picks

export const MOST = 9;
/** Where both sliders start: the first pair in entry 146. */
export const FIRST = [1, 2] as const;
export interface Goal { length: 'side' | 'hypotenuse'; wanted: number; name: string }
/** 13 is from entry 146, 35 from 141 (where it is an upright) and 85 from 143. */
export const goals: readonly Goal[] = [
  { length: 'hypotenuse', wanted: 13, name: 'Hypotenuse 13' },
  { length: 'side', wanted: 35, name: 'Side 35' },
  { length: 'hypotenuse', wanted: 85, name: 'Hypotenuse 85' },
];
export const goalWords = (g: Goal) => `Two picks make a triangle. Change them until the ${g.length} is ${g.wanted}.`;

/** The pair without its order, so that 2 and 3 count once. */
export const pairName = (p: number, q: number) => `${Math.min(p, q)} and ${Math.max(p, q)}`;

/** `found` holds the right pairs so far, this one among them. */
export function guess(p: number, q: number, g: Goal, found: ReadonlySet<string>, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const t = fromPicks(p, q), now = t[g.length], more = sign(sub(g.wanted, now));
  if (t.flat) return { right: false, state: 'wrong', words: `Equal picks have equal squares, so the side is 0. The upright and the hypotenuse are both ${text(t.upright)}, and there is no triangle.` };
  if (more === 0) {
    const all = picksFor(g.length, g.wanted, MOST), left = all.length - found.size;
    const rest = all.length === 1 ? '' : left > 0 ? ` Two other picks give ${g.wanted} as well. Can you find them?` : ` You have found both pairs that give ${g.wanted}.`;
    return { right: true, state: 'right', words: `✓ Solved! Picks ${p} and ${q} give sides of <b>${text(t.side)}, ${text(t.upright)} and ${text(t.hypotenuse)}</b>, all whole.${rest}` };
  }
  if (idle) return { right: false, state: 'idle', words: `Picks ${p} and ${q} make the ${g.length} ${text(now)}. The goal is ${g.wanted}.` };
  const hint = g.length === 'hypotenuse' ? `Try ${more > 0 ? 'larger' : 'smaller'} picks.` : more > 0 ? 'Move the picks farther apart.' : 'Bring the picks closer together.';
  return { right: false, state: 'wrong', words: `The ${g.length} is ${text(now)}, and you want ${g.wanted}. It is too ${more > 0 ? 'short' : 'long'}. ${hint}` };
}

/** Screen-reader summary of the two-picks scene. */
export function spokenPicks(p: number, q: number, g: Goal): string {
  const t = fromPicks(p, q);
  if (t.flat) return `Picks ${p} and ${q} are equal, leaving a side of 0 and no triangle.`;
  return `Picks ${p} and ${q} make a right triangle with side ${spoken(t.side)}, upright ${spoken(t.upright)}, and hypotenuse ${spoken(t.hypotenuse)}. Target: ${g.length} ${g.wanted}.`;
}

export const HIGH = 272;
const X = 56, GROUND = 190, BOX = { w: 184, h: 138 };

/** A length as a rope of equal bands, the last one cut short if it doesn't come out. */
function rope([x1, y1]: Point, [x2, y2]: Point, length: number, band: number, ink: string) {
  let art = line([x1, y1], [x2, y2], `stroke="${ink}" stroke-width="7"`);
  for (let i = 1; i * band < length; i += 2) {
    const at = (s: number): Point => [x1 + ((x2 - x1) * s) / length, y1 + ((y2 - y1) * s) / length];
    art += line(at(i * band), at(Math.min(length, (i + 1) * band)), 'stroke="#fff" stroke-opacity="0.72" stroke-width="4"');
  }
  return art;
}

/** Just outside the middle of the slanting line, whichever way it leans. */
function beside(top: Point, end: Point, gap: number): Point {
  const w = end[0] - top[0], h = end[1] - top[1], d = Math.hypot(w, h);
  return [(top[0] + end[0]) / 2 + (gap * h) / d, (top[1] + end[1]) / 2 - (gap * w) / d + 5];
}

/** The triangle, the rule with these picks, and the length you have under the one you want. */
export function drawing(p: number, q: number, g: Goal) {
  const t = fromPicks(p, q), [s, u, h] = [t.side, t.upright, t.hypotenuse].map(toNumber) as [number, number, number];
  const k = Math.min(BOX.w / Math.max(s, 1), BOX.h / u), band = h <= 41 ? 1 : 10;
  const top: Point = [X, GROUND - u * k], corner: Point = [X, GROUND], end: Point = [X + s * k, GROUND], hit = equal(t[g.length], g.wanted);
  let art = '';
  if (!t.flat) art += `<polygon points="${[top, corner, end].map((c) => c.join(',')).join(' ')}" fill="${hit ? '#cfe8d3' : '#fff'}" fill-opacity="0.85"/>`;
  art += rope(corner, top, u, band, UPRIGHT) + label(X - 10, (top[1] + GROUND) / 2 + 5, text(t.upright), UPRIGHT, 'end');
  if (t.flat) art += label(X + 14, (top[1] + GROUND) / 2 + 5, 'no side', SIDE, 'start');
  else art += rope(corner, end, s, band, SIDE) + rope(top, end, h, band, HYPOTENUSE) + label((X + end[0]) / 2, GROUND + 19, text(t.side), SIDE) + label(...beside(top, end, 11), text(t.hypotenuse), HYPOTENUSE, 'start');
  // The rule, line by line.
  const [a, b] = [Math.max(p, q), Math.min(p, q)], left = 256;
  art += rect(left, 14, 136, 144, 'rx="8" fill="#fff" fill-opacity="0.94"');
  ([['Upright', `2 × ${p} × ${q} = ${text(t.upright)}`, UPRIGHT], ['Side', `${a}×${a} − ${b}×${b} = ${text(t.side)}`, SIDE], ['Hypotenuse', `${a}×${a} + ${b}×${b} = ${text(t.hypotenuse)}`, HYPOTENUSE]] as const)
    .forEach(([name, sum, ink], i) => { art += label(left + 9, 34 + i * 46, name, ink, 'start', 14) + label(left + 9, 53 + i * 46, sum, INK, 'start', 14); });
  if (band > 1) art += label(X, 24, 'Each band is 10', INK, 'start', 13);
  // Both bars are drawn to the same scale.
  const now = toNumber(t[g.length]), unit = 220 / Math.max(now, g.wanted), ink = g.length === 'side' ? SIDE : HYPOTENUSE;
  ([['Wanted', g.wanted, '#8a97ab'], ['Yours', now, hit ? GREEN : ink]] as const).forEach(([name, v, fill], i) => {
    const y = 221 + i * 24;
    art += label(82, y + 14, name, INK, 'end', 14) + rect(90, y, v * unit, 18, `rx="2" fill="${fill}"`) + label(97 + v * unit, y + 14, String(v), INK, 'start');
  });
  return { art, top, corner, end };
}

// Why it always works

/** Equal picks stop after the first picture, because nothing is left in the middle. */
export const whySteps = (p: number, q: number) => (p === q ? 1 : 5);
export const WHY_HIGH = 226;
const GOLD = '#f6d08a', CLAY = '#f0b27e', BLUE = '#b9d9e2';
/** Thin tiles get thin outlines, so that the colour still shows. */
const edge = (size: number) => `stroke="${INK}" stroke-width="${Math.min(1.5, size / 5).toFixed(2)}"`;
const times = (n: Frac) => `${text(n)} × ${text(n)}`;

export function why(p: number, q: number, step: number): { art: string; caption: string } {
  const t = fromPicks(p, q), [a, b, A, B, ab, s, h] = [t.larger, t.smaller, t.a, t.b, t.product, t.side, t.hypotenuse].map(toNumber) as [number, number, number, number, number, number, number];
  if (step === 0) {
    const S = 172, k = S / h, x = 74, y = 26, look = `fill="${GOLD}" ${edge(B * k)}`;
    const art = rect(x, y, A * k, B * k, look) + rect(x + A * k, y, B * k, A * k, look) + rect(x + B * k, y + A * k, A * k, B * k, look) + rect(x, y + B * k, B * k, A * k, look) +
      (t.flat ? '' : rect(x + B * k, y + B * k, s * k, s * k, `fill="${BLUE}" ${edge(s * k)}`)) + (s * k > 70 ? label(160, y + S / 2 + 5, times(t.side), SIDE) : '') +
      label(x + (A * k) / 2, y - 8, `${a} × ${a} = ${A}`, INK, 'middle', 13) + label(x + (A + B / 2) * k, y - 8, `${b} × ${b} = ${B}`, INK, 'middle', 13) + label(160, y + S + 20, `${text(t.a)} + ${text(t.b)} = ${text(t.hypotenuse)}`, HYPOTENUSE);
    const edges = `<b>Frame the hypotenuse square.</b> Its width is ${A} + ${B} = ${h}, so four ${A}-by-${B} rectangles fit around the edge.`;
    return { art, caption: t.flat ? `${edges} Equal picks fill it completely. Nothing is left in the middle for the side.` : `${edges} The inner square is ${A} − ${B} = <b>${s}</b> wide — the square of the <b>side</b>.` };
  }
  if (step < 3) {
    // The same tiles at the same scale, first as the rectangle and then as a square.
    const k = Math.min(262 / A, 160 / ab), [across, down] = step === 1 ? [a, b] : [b, a];
    const w = across * a * k, high = down * b * k, x = (300 - w) / 2, y = 30;
    let art = '';
    for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) art += rect(x + i * a * k, y + j * b * k, a * k, b * k, `fill="${(i + j) % 2 ? GOLD : CLAY}" ${edge(b * k)}`);
    art += label(x + w / 2, y - 9, String(across * a)) + label(x + w + 8, y + high / 2 + 5, String(down * b), INK, 'start');
    const rows = (n: number) => `${n} ${n === 1 ? 'row' : 'rows'}`;
    return {
      art,
      caption: step === 1
        ? `<b>Cut one rectangle into tiles.</b> Split the ${A}-by-${B} rectangle into ${a}-by-${b} tiles: ${a} across and ${rows(b)} down.`
        : `<b>Retile into a square.</b> Stack the same tiles ${b} across and ${rows(a)} down. Both sides are ${ab}, making a <b>square</b>.`,
    };
  }
  if (step === 3) {
    const c = 82, x = 78, y = 30;
    let art = '';
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) art += rect(x + i * c, y + j * c, c, c, `fill="${(i + j) % 2 ? GOLD : CLAY}" ${edge(c)}`) + label(x + (i + 0.5) * c, y + (j + 0.5) * c + 5, times(t.product));
    art += label(x + c, y - 9, text(t.upright), UPRIGHT) + label(x + 2 * c + 8, y + c + 5, text(t.upright), UPRIGHT, 'start');
    return { art, caption: `<b>Combine all four squares.</b> Four ${ab}-by-${ab} squares form one square, 2 × ${ab} = <b>${text(t.upright)}</b> wide — the square of the <b>upright</b>.` };
  }
  const sizes = [t.hypotenuse, t.side, t.upright], k = 220 / sizes.reduce((sum, v) => sum + toNumber(v), 0), slots = sizes.map((v) => Math.max(toNumber(v) * k, 64));
  let x = (320 - slots.reduce((m, v) => m + v, 36)) / 2, art = '';
  sizes.forEach((v, i) => {
    const size = toNumber(v) * k, mid = x + slots[i]! / 2;
    art += rect(mid - size / 2, 150 - size, size, size, `fill="${[CLAY, BLUE, GOLD][i]}" ${edge(size)}`) + label(mid, 170, times(v), [HYPOTENUSE, SIDE, UPRIGHT][i], 'middle', 14) + label(mid, 192, text(mul(v, v)), INK);
    if (i < 2) art += label(x + slots[i]! + 9, 192, i ? '+' : '=');
    x += slots[i]! + 18;
  });
  const [H, S, U] = sizes.map((v) => text(mul(v, v)));
  return { art, caption: `<b>Nothing is lost.</b> ${H} = ${S} + ${U}: the hypotenuse square equals the two leg squares together, for any two different picks.` };
}

// One pick, and a length that is given

export interface Fit { given: 'side' | 'hypotenuse'; length: number; start: number; name: string }
/** Entries 141 and 143. Both open on a pick of ours that gives fractions. */
export const fits: readonly Fit[] = [
  { given: 'side', length: 12, start: 4, name: 'Side 12' },
  { given: 'hypotenuse', length: 85, start: 5, name: 'Hypotenuse 85' },
];
const COUNT = ['No', 'One', 'Two', 'Three', 'Four'];

/** The fitted triangle, or null when the pick is 1. */
export function fitted(pick: number, f: Fit): { side: Frac; upright: Frac; hypotenuse: Frac } | null {
  if (f.given === 'side') { const { found } = bySide(f.length, pick); return found && { side: frac(f.length), upright: found.upright, hypotenuse: found.hypotenuse }; }
  const { side, upright } = byHypotenuse(f.length, pick);
  return sign(side) === 0 ? null : { side, upright, hypotenuse: frac(f.length) };
}
const whole = (t: { side: Frac; upright: Frac; hypotenuse: Frac } | null) => t !== null && [t.side, t.upright, t.hypotenuse].every((x) => x.d === 1n);
export const wholePicks = (f: Fit) => Array.from({ length: MOST }, (_, i) => i + 1).filter((n) => whole(fitted(n, f)));
export const fitGoal = (f: Fit) => `The ${f.given} must be ${f.length}. Find a pick that makes the other two lengths whole. ${COUNT[wholePicks(f).length]} picks from 1 to ${MOST} do.`;

/** `found` holds the picks that came out whole so far, this one among them. */
export function fitGuess(pick: number, f: Fit, found: ReadonlySet<number>, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const t = fitted(pick, f);
  if (!t) return { right: false, state: 'wrong', words: f.given === 'side'
    ? `A pick of 1 gives a side of 1 × 1 − 1 = 0. Nothing makes 0 into ${f.length}, so there is no triangle. The rule would divide by zero.`
    : `A pick of 1 gives a side of 1 × 1 − 1 = 0, and it stays 0. The upright is ${f.length}, the same as the hypotenuse, so there is no triangle.` };
  const others = f.given === 'side' ? [['upright', t.upright], ['hypotenuse', t.hypotenuse]] as const : [['side', t.side], ['upright', t.upright]] as const;
  const both = `the ${others[0][0]} is <b>${html(others[0][1])}</b> and the ${others[1][0]} <b>${html(others[1][1])}</b>`;
  if (!whole(t)) return { right: false, state: idle ? 'idle' : 'wrong', words: `Exact, but not whole: ${both}. It is a right triangle all the same.` };
  const all = wholePicks(f).length, twin = [...found].find((n) => n !== pick && equal(fitted(n, f)!.side, t.upright) && equal(fitted(n, f)!.upright, t.side));
  return { right: true, state: 'right', words: `✓ Solved! All whole: ${both}.${twin ? ` That is the triangle from ${twin} with its legs changed over.` : ''} ${found.size === all ? `You have found all ${COUNT[all]!.toLowerCase()} picks from 1 to ${MOST}.` : `Picks found: ${found.size} of ${all}.`}` };
}

/** Screen-reader summary of the fitted-triangle scene. */
export function spokenFit(pick: number, f: Fit): string {
  const t = fitted(pick, f);
  if (!t) return `Pick ${pick} gives a side of 0, so no triangle fits ${f.given} ${f.length}.`;
  return `Pick ${pick} fits ${f.given} ${f.length} with side ${spoken(t.side)}, upright ${spoken(t.upright)}, and hypotenuse ${spoken(t.hypotenuse)}.`;
}

export const FIT_HIGH = 214;
/** The triangle that the pick makes, and the same shape made to fit. Both are drawn the same size, since only the numbers change. */
export function fitDrawing(pick: number, f: Fit) {
  const t = small(pick), big = fitted(pick, f), w = toNumber(t.side), h = toNumber(t.upright), k = Math.min(100 / Math.max(w, 1), 104 / h), ground = 158;
  const one = (x: number, title: string, fill: string, v: { side: Frac; upright: Frac; hypotenuse: Frac }, given?: Fit['given']) => {
    const top: Point = [x, ground - h * k], corner: Point = [x, ground], end: Point = [x + w * k, ground], thick = (n: string) => (n === given ? 6 : 3);
    return label(x - 34, 24, title, INK, 'start', 14) + `<polygon points="${[top, corner, end].map((c) => c.join(',')).join(' ')}" fill="${fill}"/>` +
      line(corner, top, `stroke="${UPRIGHT}" stroke-width="3" stroke-linecap="round"`) + label(x - 8, ground - (h * k) / 2 + 5, text(v.upright), UPRIGHT, 'end') +
      (t.flat ? label(x + 10, ground - (h * k) / 2 + 5, 'no side', SIDE, 'start') :
        line(corner, end, `stroke="${SIDE}" stroke-width="${thick('side')}" stroke-linecap="round"`) + line(top, end, `stroke="${HYPOTENUSE}" stroke-width="${thick('hypotenuse')}" stroke-linecap="round"`) +
        label(x + (w * k) / 2, ground + 21, text(v.side), SIDE) + label(...beside(top, end, 9), text(v.hypotenuse), HYPOTENUSE, 'start'));
  };
  let art = one(44, `From ${pick}`, '#fff', t);
  if (!big) return { art: art + label(290, 96, 'No triangle', INK) };
  const by = div(f.length, t[f.given]);
  art += line([152, 116], [196, 116], `stroke="${INK}" stroke-width="2"`) + `<polygon points="196,110 206,116 196,122" fill="${INK}"/>` + label(179, 104, `× ${text(by)}`);
  art += label(200, FIT_HIGH - 6, 'Drawn the same size. Only the numbers change.', INK, 'middle', 13);
  return { art: art + one(268, 'Made to fit', whole(big) ? '#cfe8d3' : '#fff', big, f.given) };
}

/** Bhaskara's steps, entry 139 or 142, with this pick. */
export function method(pick: number, f: Fit): string[] {
  if (f.given === 'side') {
    const m = bySide(f.length, pick);
    const steps = [`Multiply the side by twice the pick: ${f.length} × ${text(m.twice)} = <b>${text(m.product)}</b>.`];
    if (!m.found) return [...steps, `Divide by the square of the pick, less 1. That is ${pick} − 1 = <b>0</b>, and nothing can be divided by 0. The rule stops here.`];
    const { upright, both, hypotenuse } = m.found;
    return [...steps,
      `Divide by the square of the pick, less 1: ${text(m.product)} ÷ ${text(m.divisor)} = <b>${html(upright)}</b>. That is the upright.`,
      `Multiply it by the pick: ${html(upright)} × ${pick} = <b>${html(both)}</b>. That is the side and the hypotenuse together.`,
      `Take away the side: ${html(both)} − ${f.length} = <b>${html(hypotenuse)}</b>. That is the hypotenuse.`];
  }
  const m = byHypotenuse(f.length, pick);
  return [
    `Double the hypotenuse, and multiply by the pick: ${text(m.doubled)} × ${pick} = <b>${text(m.product)}</b>.`,
    `Divide by the square of the pick, plus 1: ${text(m.product)} ÷ ${text(m.divisor)} = <b>${html(m.upright)}</b>. That is the upright.`,
    `Multiply it by the pick: ${html(m.upright)} × ${pick} = <b>${html(m.both)}</b>. That is the hypotenuse and the side together.`,
    `Take away the hypotenuse: ${html(m.both)} − ${f.length} = <b>${html(m.side)}</b>. ${sign(m.side) ? 'That is the side.' : 'So there is no side.'}`];
}
