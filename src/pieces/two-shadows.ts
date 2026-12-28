/** Two shadows, entries 238 and 239: a pair of tips to slide along the ground, then all the pairs with the same two differences, each on a stick of its own. */
import { type Num, frac, sign, sub, toNumber } from '../maths/fraction.ts';
import { against, fromNumber, pair, twoShadows } from '../maths/two-shadows.ts';
import { STICK } from './lamp.ts';
import { html as stacked, spokenOf, text } from './show.ts';

type Point = readonly [number, number];
type Anchor = 'start' | 'middle' | 'end';
const nowrap = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const html = (x: Num) => nowrap(stacked(x));

/** How much the shadows and the slanting lines differ, in fingers. The first are Bhaskara's (239), the second those that Ganesa works with (note 4 to 238). */
export const SETS = [{ shadows: 19, slants: 13, whose: 'Bhāskara’s' }, { shadows: 11, slants: 7, whose: 'Gaṇeśa’s' }] as const;
/** The slider: the short shadow, in half fingers. The pair starts too far out. */
export const SHORT = { min: 1, max: 24, start: 20 } as const;

export interface State { set: number; at: number }
export const opening = (set: number): State => ({ set, at: SHORT.start });
const lengths = (s: State) => pair(STICK, SETS[s.set]!.shadows, frac(s.at, 2));
/** Whether the slanting lines differ by too little (-1), by the right amount (0) or by too much (1). */
export const side = (s: State) => against(STICK, SETS[s.set]!.shadows, frac(s.at, 2), SETS[s.set]!.slants);
export const solved = (s: State) => side(s) === 0;
const answer = (set: number) => { const r = twoShadows({ stick: STICK, ...SETS[set]! })!; return { ...r, ...r.found! }; };

/** An exact length as it is, and any other to one decimal, with "about". */
const show = (exact: Num | null, near: Num, exactly: (x: Num) => string = text) => (exact === null ? `about ${toNumber(near).toFixed(1)}` : exactly(exact));
const slants = (s: State, exactly = text) => { const { longSlant: a, shortSlant: b } = lengths(s); return [show(a.exact, a.near.value, exactly), show(b.exact, b.near.value, exactly)] as const; };
export const gapOf = (s: State, exactly = text) => { const p = lengths(s); return show(p.gap, p.nearGap, exactly); };

const n = (x: number) => +x.toFixed(2);
const line = ([x1, y1]: Point, [x2, y2]: Point, look: string) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" ${look}/>`;
const polygon = (points: readonly Point[], look: string) => `<polygon points="${points.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" ${look}/>`;
const box = (x: number, y: number, w: number, h: number, look: string) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${look}/>`;
/** About how wide some words are drawn. */
const wide = (words: string, size: number) => words.length * size * 0.53 + 2;
/** Words that stay inside a drawing 400 wide, however near its edge they belong. */
function label([x, y]: Point, words: string, fill: string, edge: string, anchor: Anchor = 'middle', size = 14) {
  const all = wide(words.replace(/<[^>]+>/g, ''), size), left = anchor === 'middle' ? all / 2 : anchor === 'end' ? all : 0;
  return `<text x="${n(Math.min(400 - all + left, Math.max(left, x)))}" y="${n(y)}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}" stroke="${edge}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;
}
/** A line with a tick at each end, for a length on the level y. */
const span = (a: number, b: number, y: number, look: string) => line([a, y], [b, y], look) + line([a, y - 5], [a, y + 5], look) + line([b, y - 5], [b, y + 5], look);

/** The evening, to scale. The stick stands at x, on the ground at y. */
export const BOX = { w: 400, h: 246, x: 64, y: 160, unit: 10 } as const;
/** How far the flame hangs above the top of the stick, on every setting. One lamp, in two places, so both hang equally high. */
export const FLAME = 20;
/** The gauge for the difference of the slanting lines. It shows 3 fingers below the wanted one and 4 above, much enlarged. */
export const GAUGE = { x: 216, y: 49, unit: 24.5, below: 3, above: 4 } as const;
const PALE = '#fff6e0', NIGHT = '#2a2148', SHADE = '#17102c', GOLD = '#ffd95e', ROD = '#cdb6ff';
/** The short and the long triangle, at night and on white. */
const NIGHTLY = { short: '#ffb27a', long: '#93d5ee' } as const, INK = { short: '#8f400a', long: '#17607a' } as const, FILL = { short: '#ffd0a3', long: '#bfe0ee' } as const;

const LOW = BOX.y + 18;
const tips = (s: State) => [BOX.x + (s.at / 2) * BOX.unit, BOX.x + (s.at / 2 + SETS[s.set]!.shadows) * BOX.unit] as const;
/** The handle sits in the middle of the rod that joins the two tips, under the ground, where it covers nothing. */
export const handleAt = (s: State): Point => { const [a, b] = tips(s); return [(a + b) / 2, LOW]; };
export const placeAt = (x: number, set: number) => Math.min(SHORT.max, Math.max(SHORT.min, Math.round(((x - BOX.x) / BOX.unit - SETS[set]!.shadows / 2) * 2)));

export function scene(s: State): string {
  const { x, y, unit } = BOX, set = SETS[s.set]!, p = lengths(s), [a, b] = tips(s), top: Point = [x, y - STICK * unit], done = solved(s);
  const size = (d: { exact: Num | null; near: { value: Num } }) => toNumber(d.exact ?? d.near.value) * unit, long = size(p.longSlant), short = size(p.shortSlant);
  // The short line, laid along the long one from the top. What it leaves is the difference.
  const at: Point = [x + ((b - x) * short) / long, top[1] + ((y - top[1]) * short) / long];
  /** The lamp that makes the shadow with this tip: straight on beyond the top of the stick. It hangs on a cord. */
  const lamp = (tip: number) => {
    const lx = x - (FLAME * (tip - x)) / (STICK * unit), ly = top[1] - FLAME;
    return line([lx, ly], top, 'stroke="#ffe9b8" stroke-width="1.5"') + line([lx, 0], [lx, ly - 7], 'stroke="#d08a3a" stroke-width="1.5"') + `<circle cx="${n(lx)}" cy="${ly}" r="11" fill="#ffd98a" opacity=".3"/>` +
      `<path d="M${n(lx)} ${ly - 8}q7 8 0 13q-7-5 0-13Z" fill="#f7a52c" stroke="#fff2c0" stroke-width="1"/><path d="M${n(lx - 6)} ${ly + 4}h12l-3 4h-6Z" fill="#d08a3a"/>`;
  };
  let art = polygon([top, [b, y], [x, y]], `fill="${SHADE}" opacity=".38"`) + polygon([top, [a, y], [x, y]], `fill="${SHADE}" opacity=".5"`) + box(x, y, b - x, 5, `fill="${SHADE}"`);
  art += lamp(b) + lamp(a);
  art += `<path d="M${n(a)} ${y}A${n(short)} ${n(short)} 0 0 0 ${n(at[0])} ${n(at[1])}" fill="none" stroke="${NIGHTLY.short}" stroke-width="1.5" stroke-dasharray="4 4" opacity=".6"/>`;
  art += line(top, [b, y], `stroke="${NIGHTLY.long}" stroke-width="3"`) + line(at, [b, y], `stroke="${GOLD}" stroke-width="6"`) + line(top, [a, y], `stroke="${NIGHTLY.short}" stroke-width="3"`);
  art += line([x, y], top, 'stroke="#ff9a56" stroke-width="7"') + label([x - 8, y - 64], 'stick', '#ffb27a', NIGHT, 'end') + label([x - 8, y - 47], String(STICK), '#ffb27a', NIGHT, 'end');
  const [far, near] = slants(s), low = y - 12;
  art += label([(x + b) / 2 + 8, (y + top[1]) / 2 - 6], far, NIGHTLY.long, NIGHT, 'start') + label([x + ((a - x) * (low - 5 - top[1])) / (y - top[1]) + 9, low], near, NIGHTLY.short, NIGHT, 'start');
  // Under the ground: the short shadow, the rod between the tips, and the long shadow.
  const always = `always ${set.shadows}`, left = (a + b) / 2 - wide(always, 14) / 2, few = `short ${text(p.short)}`;
  art += span(x, a, LOW, `stroke="${NIGHTLY.short}" stroke-width="2"`) + line([a, LOW], [b, LOW], `stroke="${ROD}" stroke-width="6"`) + [a, b].map((t) => line([t, y + 2], [t, LOW + 5], `stroke="${ROD}" stroke-width="3"`)).join('');
  art += label([Math.min((x + a) / 2, left - 6 - wide(few, 14) / 2), LOW + 26], few, NIGHTLY.short, NIGHT) + label([(a + b) / 2, LOW + 26], always, ROD, NIGHT);
  art += span(x, b, LOW + 39, `stroke="${NIGHTLY.long}" stroke-width="2"`) + label([(x + b) / 2, LOW + 57], `long shadow ${text(p.long)}`, NIGHTLY.long, NIGHT);
  // The gauge.
  const g = GAUGE, aim = g.x + g.below * g.unit, now = aim + (toNumber(p.nearGap) - set.slants) * g.unit, end = g.x + (g.below + g.above) * g.unit;
  art += label([g.x, 17], 'slanting lines differ by', PALE, NIGHT, 'start') + label([g.x, 38], gapOf(s), done ? '#fff' : GOLD, NIGHT, 'start', 17) + label([end, 38], done ? 'it fits' : `wanted ${set.slants}`, PALE, NIGHT, 'end');
  art += line([g.x, g.y + 6], [end, g.y + 6], `stroke="${PALE}" stroke-width="1.5" opacity=".6"`) + (done ? '' : line([aim, g.y + 6], [now, g.y + 6], `stroke="${GOLD}" stroke-width="5"`));
  return art + line([aim, g.y - 3], [aim, g.y + 14], 'stroke="#fff" stroke-width="3"') + polygon([[now, g.y + 6], [now + 6, g.y + 16], [now - 6, g.y + 16]], `fill="${GOLD}" stroke="${NIGHT}" stroke-width="1"`);
}
/** For screen readers, which stumble over small fractions. */
const aloud = (x: Num) => spokenOf(stacked(x)).trim();
/** The drawing in words. */
export function spoken(s: State): string {
  const p = lengths(s), [long, short] = slants(s, aloud);
  return `The stick is ${STICK} fingers. The short shadow is ${aloud(p.short)} and the long one ${aloud(p.long)}. Their slanting lines are ${short} and ${long}. These differ by ${gapOf(s, aloud)}, and ${SETS[s.set]!.slants} is wanted.`;
}
export const shadowsOf = (s: State, show = text) => { const p = lengths(s); return `${show(p.short)} and ${show(p.long)} fingers`; };
export const spokenShadows = (s: State) => shadowsOf(s, aloud);

export const goal = ({ set }: State) => `Slide the two tips until the slanting lines differ by ${SETS[set]!.slants} fingers.`;
export function verdict(s: State, idle = false): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const p = lengths(s), { shadows, slants: aim } = SETS[s.set]!, now = side(s);
  if (now === 0) {
    const [long, short] = slants(s, html);
    return { right: true, state: 'right', words: `✓ Right: the shadows are <b>${html(p.short)}</b> and <b>${html(p.long)}</b>. The slanting lines are ${short} and ${long}, and differ by exactly ${aim}. Only this place will do: farther out they differ by more, closer in by less.` };
  }
  if (idle) {
    return { right: false, state: 'idle', words: `Starting at shadows ${html(p.short)} and ${html(p.long)}, the slanting lines differ by <b>${gapOf(s, html)}</b>. Slide the tips until they differ by ${aim}.` };
  }
  const why = now > 0
    ? `That is too much. Slide <b>left</b>, nearer the stick. Farther out the lines lie flatter, and their difference comes closer to that of the shadows, ${shadows}.`
    : `That is too little. Slide <b>right</b>, away from the stick. There the lines lie flatter, and their difference comes closer to that of the shadows, ${shadows}.`;
  return { right: false, state: 'wrong', words: `The slanting lines differ by <b>${gapOf(s, html)}</b>. ${why}` };
}

// The second piece: the stick is left out at first. Any number of 13s for both shadows, with as many 19s for both lines, keeps the two differences.
const say = (p: Point, words: string, fill: string, anchor: Anchor = 'middle', size = 14) => label(p, words, fill, '#fff', anchor, size);
const DARK = '#211a38', THIN = 'stroke="#584e70" stroke-width="1.5"', WOOD = '#c4570f', STICKS = '#8f400a';
/** The two differences on white: of the shadows, and of the slanting lines. */
const APART = '#6a3aa0', LINES = '#7a5600', GILT = '#dca51c';
const ruler = (fill: string, width = 2) => `stroke="${fill}" stroke-width="${width}"`;
const tint = (words: string | number, fill: string) => `<tspan fill="${fill}">${words}</tspan>`;

/** Both triangles on one stick, back to back, as in Ganesa's figure (note 4 to 238). The short one is also shown folded over onto the long one, with a broken line. */
function backToBack([x, y]: Point, k: number, stick: number, short: number, long: number) {
  const top: Point = [x, y - stick * k];
  return line([4, y], [396, y], THIN) + polygon([top, [x - short * k, y], [x, y]], `fill="${FILL.short}" stroke="${INK.short}" stroke-width="2" stroke-linejoin="round"`) +
    polygon([top, [x + long * k, y], [x, y]], `fill="${FILL.long}" stroke="${INK.long}" stroke-width="2" stroke-linejoin="round"`) +
    line(top, [x + short * k, y], `${ruler(INK.short, 1.5)} stroke-dasharray="4 4"`) + line([x, y], top, `stroke="${WOOD}" stroke-width="6"`);
}

/** The slider: tenths of the number. It starts where the short shadow is hardly more than nothing. */
export const NUMBER = [{ min: 15, max: 28, start: 16 }, { min: 16, max: 34, start: 17 }] as const;
export const STAND = { w: 400, h: 272, x: 110, y: 198, units: [9.2, 12.2] } as const;
export const GUESSES = ['Grow', 'Stay the same', 'Shrink'] as const;
/** `guess` is the guess about the stick, and `slid` says whether the slider has been moved since. */
export interface Stand { set: number; at: number; guess: number | null; slid: boolean }
export const standing = (set: number, guess: number | null = null): Stand => ({ set, at: NUMBER[set]!.start, guess, slid: false });
const pairOf = (s: Stand) => fromNumber(frac(s.at, 10), SETS[s.set]!.shadows, SETS[s.set]!.slants)!;
/** Exact: the slider goes in tenths. */
export const numberOf = (s: Stand) => String(s.at / 10);
export const stickOf = (s: Stand) => { const p = pairOf(s); return show(p.stick, p.nearStick); };
/** Whether the stick is too short (-1), the one of 12 (0) or too tall (1). */
export const against12 = (s: Stand) => sign(sub(pairOf(s).square, STICK * STICK));

export function stand(s: Stand): string {
  const { x, y } = STAND, k = STAND.units[s.set]!, p = pairOf(s), { shadows: D, slants: H } = SETS[s.set]!, done = against12(s) === 0;
  const [stick, short, long, a, b] = [p.nearStick, p.short, p.long, p.shortSlant, p.longSlant].map(toNumber) as [number, number, number, number, number];
  const top = y - stick * k, tip = x + long * k, near = x + short * k, wanted = y - STICK * k, part = a / b;
  const at: Point = [x + (tip - x) * part, top + (y - top) * part];
  // The words about the gold part start on the line and stay above it, since it falls to the right.
  const apart = `differ by ${H}`, start = Math.min((at[0] + tip) / 2 + 10, 398 - wide(apart, 15));
  let art = line([4, wanted], [x - 4, wanted], `${ruler(WOOD)} stroke-dasharray="6 4"`) + backToBack([x, y], k, stick, short, long);
  art += line(at, [tip, y], `stroke="${GILT}" stroke-width="7"`) + say([start, top + ((y - top) * (start - x)) / (tip - x) - 9], apart, LINES, 'start', 15);
  art += (done ? '' : say([4, wanted - 6], `wanted ${STICK}`, STICKS, 'start')) + say([x - 14, top - 9], `stick ${stickOf(s)}`, done ? '#1f6b2f' : STICKS, 'start', 15);
  art += say([396, 18], `both lines: ${numberOf(s)} × ${tint(D, APART)}`, DARK, 'end', 15) + say([396, 37], `${numberOf(s)} is how many ${tint(`${D}s`, APART)}`, DARK, 'end');
  art += line([near, y + 14], [tip, y + 14], `stroke="${APART}" stroke-width="7"`) + say([(near + tip) / 2, y + 35], `shadows differ by ${D}`, APART, 'middle', 15);
  return art + span(x - short * k, tip, y + 48, ruler(DARK)) + say([(x - short * k + tip) / 2, y + 68], `both shadows: ${numberOf(s)} × ${tint(H, LINES)}, as many ${tint(`${H}s`, LINES)}`, DARK, 'middle', 15);
}
/** The drawing in words. */
export function spokenStand(s: Stand): string {
  const { shadows: D, slants: H } = SETS[s.set]!, p = pairOf(s);
  return `Two triangles, back to back on one stick. Both shadows together are ${numberOf(s)} times ${H}, which is ${numberOf(s)} ${H}s, and they differ by ${D}. Both slanting lines together are as many ${D}s, and they differ by ${H}. The long shadow is about ${toNumber(p.long).toFixed(1)}, and the stick is ${stickOf(s)}.`;
}
export function standGoal(s: Stand): string {
  const { shadows, slants } = SETS[s.set]!;
  return s.guess === null ? `Many pairs of shadows differ by ${shadows} while their lines differ by ${slants}. Each pair has a stick of its own.` : `Slide until the stick is ${STICK}. The ${shadows} and the ${slants} stay as they are.`;
}
export const ask = ({ set }: Stand) => `Shadows and lines all get longer, but ${SETS[set]!.shadows} and ${SETS[set]!.slants} stay. What does the stick do?`;
export const manyOf = ({ set }: Stand) => `How many ${SETS[set]!.slants}s and ${SETS[set]!.shadows}s:`;
export function standVerdict(s: Stand): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const { shadows: D, slants: H } = SETS[s.set]!, now = against12(s), p = pairOf(s);
  if (s.guess === null) return { right: false, state: 'idle', words: 'Take a guess. One try, right or wrong, opens the slider.' };
  if (!s.slid) {
    const right = s.guess === 0;
    return { right, state: right ? 'right' : 'wrong', words: `${right ? '✓ Yes, it must grow.' : 'No, it must grow.'} For every ${H} that the shadows gain, the lines gain ${D}. Lines that outgrow their shadows need a taller stick. Slide and see.` };
  }
  if (now === 0) return { right: true, state: 'right', words: `✓ Right: only <b>${numberOf(s)}</b> gives a stick of ${STICK}. So the shadows together are ${nowrap(`${numberOf(s)} × ${H} = ${text(p.sum)}`)}. They differ by ${D}, so they are <b>${html(p.short)}</b> and <b>${html(p.long)}</b>.` };
  return { right: false, state: 'wrong', words: `The stick is <b>${stickOf(s)}</b>: too ${now < 0 ? 'short. Slide <b>right</b>' : 'tall. Slide <b>left</b>'}. ${now < 0 ? 'A larger number makes it taller' : 'A smaller number makes it shorter'}, and the differences are still ${D} and ${H}.` };
}

export const STEPS = 5;
export const FIGURE = { w: 400, h: 250 } as const;
/** The squares on the two differences: of the shadows, and of the lines. */
const SQUARES = ['#ddd0f0', '#efcf7d'] as const;
const TILE = '#f3e3b0', edge = 'stroke="#584e70" stroke-width="1.5"';
/** A square of tiles, `side` along each side. The first one is always missing. */
function tiles(x: number, y: number, side: number, size: number, words: string, missing = '') {
  let art = '';
  for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) {
    const empty = i + j === 0, at: Point = [x + (i + 0.5) * size, y + (j + 0.5) * size + 5];
    art += box(x + i * size, y + j * size, size, size, empty ? 'fill="#fff" stroke="#8d86a0" stroke-width="1.5" stroke-dasharray="4 3"' : `fill="${TILE}" ${edge}`) + (empty ? (missing ? say(at, missing, DARK, 'middle', 16) : '') : label(at, words, DARK, TILE));
  }
  return art;
}

/** The rule's steps, each with its reason. The guess plays no part. */
export function method(set: number, step: number): { art: string; caption: string } {
  const { shadows: D, slants: H } = SETS[set]!, r = answer(set), root = toNumber(r.root), sum = toNumber(r.sum), short = toNumber(r.short), long = toNumber(r.long), between = text(r.between);
  if (step === 0) {
    const k = 9, y = 146, x = 200 - ((long - short) * k) / 2, a = x - short * k, b = x + long * k;
    return {
      art: backToBack([x, y], k, STICK, short, long) + say([396, 18], `both lines: ? × ${tint(D, APART)}`, DARK, 'end', 15) + span(a, b, y + 14, ruler(DARK)) + say([(a + b) / 2, y + 35], `both shadows: ? × ${tint(H, LINES)}`, DARK, 'middle', 15) +
        say([200, 222], `${tint(D, APART)} × both shadows = ${tint(H, LINES)} × both lines`, DARK, 'middle', 16),
      caption: `The stick is shared, so the squares of the lines differ by as much as the squares of the shadows. Such a difference is sum times difference: ${nowrap(`${D} × both shadows`)} = ${nowrap(`${H} × both lines`)}. So the shadows hold as many ${H}s as the lines hold ${D}s.`,
    };
  }
  if (step === 1) {
    // Drawn for two of each: twice the long line is 19 + 19 + 13, and twice the long shadow is 13 + 13 + 19.
    const k = 330 / (3 * (D + H)), top = 24, x = 26, z = x + (2 * D + H) * k + 18;
    const cut = (at: number, one: number, more: number) => {
      const big = 2 * one * k, small = more * k, away = 'fill="#ececf0" stroke="#8d86a0" stroke-width="1" stroke-dasharray="4 3"', turn: Point = [at + big + small / 2 + 5, top + big / 2];
      let art = box(at + big, top, small, big, away) + box(at, top + big, big, small, away);
      for (const i of [0, 1]) for (const j of [0, 1]) art += box(at + i * one * k, top + j * one * k, one * k, one * k, `fill="${SQUARES[one === D ? 0 : 1]}" ${edge}`) + say([at + (i + 0.5) * one * k, top + (j + 0.5) * one * k + 5], `${one}²`, DARK);
      art += box(at + big, top + big, small, small, `fill="${SQUARES[more === D ? 0 : 1]}" ${edge}`) + say([at + big + small / 2, top + big + small / 2 + 5], `${more}²`, DARK);
      return art + label([at + big / 2, top + big + small / 2 + 5], 'cancels', '#4d4562', '#ececf0') + `<g transform="rotate(-90 ${n(turn[0])} ${n(turn[1])})">${label(turn, 'cancels', '#4d4562', '#ececf0')}</g>`;
    };
    return {
      art: say([x + ((2 * D + H) * k) / 2, 17], 'twice the long line', INK.long) + say([z + ((2 * H + D) * k) / 2, 17], 'twice its shadow', INK.long) + cut(x, D, H) + cut(z, H, D) +
        say([200, 221], `each grey part is 2 × ${D} × ${H}`, DARK) + say([200, 242], 'left less right = the square of twice the stick', DARK),
      caption: `Double the long triangle. Its line is both lines and ${H} more: some ${D}s and ${H}. Its shadow is as many ${H}s and ${D}. Subtract their squares, drawn here for two of each. The grey parts are equal, so they <b>cancel</b>.`,
    };
  }
  if (step === 2) {
    const size = 39, y = 44, places = [22, 105, 227];
    return {
      art: say([200, 20], 'the square of twice the stick, in tiles', DARK, 'middle', 15) + places.map((x, i) => { const side = i + 1, mid = x + (side * size) / 2, all = side * side; return tiles(x, y, side, size, between) + say([mid, y + side * size + 21], `${side} of each`, DARK) + say([mid, y + side * size + 39], `${all} − 1 = ${all - 1}`, STICKS); }).join(''),
      caption: `Pair up what is left. Each ${nowrap(`${D}² − ${H}²`)} is a tile of <b>${between}</b>. The corners are the other way round, ${nowrap(`${H}² − ${D}²`)}, so they take one tile back. With one of each, nothing is left: the line lies flat on its shadow, without a stick.`,
    };
  }
  const four = text(r.four), quotient = text(r.quotient), more = text(r.more), found = text(r.root);
  if (step === 3) {
    const size = 150 / root, x = 60, y = 40;
    return {
      art: tiles(x, y, root, size, between, '+ 1') + span(x, x + 150, y + 164, ruler(DARK)) + say([x + 75, y + 185], found, DARK, 'middle', 17) + say([240, y + 48], `${quotient} tiles: ${four}`, DARK, 'start', 15) + say([240, y + 78], '1 missing', DARK, 'start', 15) + say([240, y + 108], `${more} = ${found} × ${found}`, DARK, 'start', 15),
      caption: `Twice the stick is 24, and ${nowrap(`24² = <b>${four}</b>`)}. That is ${nowrap(`${four} ÷ ${between} = <b>${quotient}</b>`)} tiles. Add 1 for the missing one: <b>${more}</b>. They make a full square, so its side is ${nowrap(`√${more} = <b>${found}</b>`)}. That is how many ${H}s and ${D}s there are.`,
    };
  }
  const k = Math.min(330 / sum, 11), y = 164, left = 200 - (sum * k) / 2, x = left + short * k, end = x + long * k, both = x + short * k, h = STICK * k;
  return {
    art: backToBack([x, y], k, STICK, short, long) + say([x + 9, y - 12], String(STICK), STICKS, 'start') +
      say([x - (short * k) / 2 - 8, y - h / 2 - 4], text(r.shortSlant), INK.short, 'end') + say([x + (long * k) / 2 + 10, y - h / 2 - 4], text(r.longSlant), INK.long, 'start') +
      span(left, x, y + 14, ruler(INK.short)) + span(x, both, y + 14, ruler(INK.short)) + span(both, end, y + 14, ruler(APART, 3)) + say([(left + x) / 2, y + 35], text(r.short), INK.short) + say([(x + both) / 2, y + 35], text(r.short), INK.short) + say([(both + end) / 2, y + 35], String(D), APART) +
      span(left, end, y + 50, ruler(DARK)) + say([200, y + 70], `both shadows ${text(r.sum)}`, DARK),
    caption: `Both shadows together are ${nowrap(`${found} × ${H} = <b>${text(r.sum)}</b>`)}, and one is ${D} longer. Take ${D} away and halve: ${nowrap(`(${text(r.sum)} − ${D}) ÷ 2 = <b>${stacked(r.short)}</b>`)}. Add ${D} and halve: ${nowrap(`(${text(r.sum)} + ${D}) ÷ 2 = <b>${stacked(r.long)}</b>`)}. The lines are ${html(r.shortSlant)} and ${html(r.longSlant)}, which differ by ${H}.`,
  };
}
