/** The far lamp, entries 245 and 246: a lamp to place by the two shadows it makes, and the small figure that holds the large one. */
import { type Num, equal, frac, sign, sub, toNumber } from '../maths/fraction.ts';
import { type Measured, farLamp, forgotten } from '../maths/far-lamp.ts';
import { shadowOf, toCubits, toFingers } from '../maths/lamp.ts';
import { G, STICK, type View, cubits, fingers, lampArt, rayEnd, stickArt } from './lamp.ts';
import { html as stacked, text } from './show.ts';

type Point = readonly [number, number];
type Anchor = 'start' | 'middle' | 'end';
const nowrap = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const html = (x: Num) => nowrap(stacked(x));
/** `cubits` and `fingers` with a stacked fraction. */
const withUnit = (x: Num, words: string) => nowrap(stacked(x) + words.slice(words.indexOf(' ')));
const cubitsHtml = (x: Num) => withUnit(x, cubits(x)), fingersHtml = (x: Num) => withUnit(x, fingers(x));

/** Two shadows in fingers, and how many cubits the stick was moved between them. The first are Bhaskara's (246). The second pair begins with the same shadow and has another lamp. */
export const SETS = [{ first: 8, second: 12, moved: 2 }, { first: 8, second: 24, moved: 4 }] as const;
export const measured = (set: number): Measured => ({ stick: STICK, first: SETS[set]!.first, second: SETS[set]!.second, moved: toFingers(SETS[set]!.moved) });

/** The sliders: whole cubits from the lamp to the first place of the stick, and half cubits up to the flame. The lamp starts high and near, so both shadows are too short. */
export const AWAY = { min: 1, max: 5, start: 1 } as const, UP = { min: 3, max: 14, start: 11 } as const;

/** `found` says which of the two shadows have fitted since the start. Each leaves its line in the drawing. */
export interface State { set: number; away: number; up: number; found: readonly [boolean, boolean] }
export const flameOf = (s: State) => frac(s.up, 2);
/** The shadows, in fingers, that a lamp in this place would make. */
export function cast(s: State): readonly [Num, Num] {
  const at = (away: number) => toFingers(shadowOf(G, away, flameOf(s))!.shadow);
  return [at(s.away), at(s.away + SETS[s.set]!.moved)];
}
/** Which of the two shadows are as they were measured. */
export function fits(s: State): readonly [boolean, boolean] {
  const [a, b] = cast(s), { first, second } = SETS[s.set]!;
  return [equal(a, first), equal(b, second)];
}
export const opening = (set: number): State => ({ set, away: AWAY.start, up: UP.start, found: [false, false] });
export function moveTo(s: State, away: number, up: number): State {
  const next = { ...s, away, up }, [a, b] = fits(next);
  return { ...next, found: [s.found[0] || a, s.found[1] || b] };
}
export const solved = (s: State) => fits(s).every(Boolean);

/** The scene, to scale: the first place of the stick stays where it is, and the lamp moves. */
export const BOX = { w: 400, h: 328, x: 212, y: 276, unit: 36 } as const;
const viewOf = (s: State): View => ({ x: BOX.x - s.away * BOX.unit, y: BOX.y, unit: BOX.unit, w: BOX.w, h: BOX.h });
/** The handle hangs this far under the flame, so that a finger doesn't cover it. */
export const HANG = 24;
const within = (x: number, { min, max }: { min: number; max: number }) => Math.min(max, Math.max(min, Math.round(x)));
export const handleAt = (s: State): Point => [viewOf(s).x, BOX.y - (s.up / 2) * BOX.unit + HANG];
export const placeAt = (x: number, y: number) => ({ away: within((BOX.x - x) / BOX.unit, AWAY), up: within(((BOX.y + HANG - y) / BOX.unit) * 2, UP) });

const n = (x: number) => +x.toFixed(2);
const line = ([x1, y1]: Point, [x2, y2]: Point, look: string) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" ${look}/>`;
const polygon = (points: readonly Point[], look: string) => `<polygon points="${points.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" ${look}/>`;
const dot = ([x, y]: Point, r: number, look: string) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" ${look}/>`;
/** About how wide some words are drawn. */
const wide = (words: string, size: number) => words.length * size * 0.53 + 2;
/** Words that stay inside a drawing `w` wide, however near its edge they belong. */
function label(w: number, [x, y]: Point, words: string, fill: string, edge: string, anchor: Anchor = 'middle', size = 14) {
  const all = wide(words, size), left = anchor === 'middle' ? all / 2 : anchor === 'end' ? all : 0;
  return `<text x="${n(Math.min(w - all + left, Math.max(left, x)))}" y="${n(y)}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}" stroke="${edge}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;
}
/** A line with a tick at each end, for a length on the level y. */
const span = (a: number, b: number, y: number, look: string) => line([a, y], [b, y], look) + line([a, y - 5], [a, y + 5], look) + line([b, y - 5], [b, y + 5], look);

const PALE = '#fff6e0', NIGHT = '#2a2148', SHADE = '#17102c';
/** The two places of the stick, each with its colour at night and on white. */
const NIGHTLY = ['#ffb27a', '#93d5ee'] as const, INK = ['#8f400a', '#17607a'] as const, FILL = ['#ffd0a3', '#bfe0ee'] as const;
/** A peg in the ground at the tip of a measured shadow. */
const peg = (x: number, y: number, size: number, fill: string) => polygon([[x, y + 1], [x + size * 0.6, y + size + 1], [x - size * 0.6, y + size + 1]], `fill="${fill}" stroke="#fff" stroke-width="1"`);

export function scene(s: State): string {
  const v = viewOf(s), up = s.up / 2, stick = toNumber(G), set = SETS[s.set]!, y = v.y, flame: Point = [v.x, y - up * v.unit];
  const feet = [s.away, s.away + set.moved], long = cast(s).map((x) => toNumber(toCubits(x))), marks = [set.first, set.second];
  const ends = feet.map((d, i) => rayEnd(v, stick, d, up, long[i]!));
  const last = ends[1]!, corner: Point[] = last[1] < y ? [[v.w, y]] : [];
  let art = polygon([flame, last, ...corner, [v.x, y]], 'fill="#ffd98a" opacity=".17"');
  // Where the lamp can be, for each shadow that has fitted: the straight line from its tip over the stick's top.
  s.found.forEach((f, i) => {
    if (!f) return;
    const tip: Point = [v.x + (feet[i]! + marks[i]! / 24) * v.unit, y], slope = STICK / marks[i]!, back = Math.min(tip[0], (y - 4) / slope);
    art += line(tip, [tip[0] - back, y - back * slope], `stroke="${NIGHTLY[i]}" stroke-width="2" stroke-dasharray="6 5"`);
  });
  feet.forEach((d, i) => {
    const x = v.x + d * v.unit, end = ends[i]!, over: Point[] = end[1] < y ? [[v.w, y]] : [];
    art += polygon([[x, y - stick * v.unit], end, ...over, [x, y]], `fill="${SHADE}" opacity=".6"`) + polygon([[x, y], [end[0], y], [end[0], y + 5], [x, y + 5]], `fill="${SHADE}"`);
    art += line(flame, end, 'stroke="#ffe9b8" stroke-width="2"');
  });
  feet.forEach((d, i) => {
    const x = v.x + d * v.unit;
    art += stickArt(v, d, stick) + peg(x + (marks[i]! / 24) * v.unit, y + 4, 9, NIGHTLY[i]!) + label(v.w, [x - 3, y + 19], String(i + 1), NIGHTLY[i]!, NIGHT);
  });
  art += lampArt(v, up, true) + label(v.w, [v.x + 20, flame[1] - 7], `${cubits(flameOf(s))} up`, PALE, NIGHT, 'start');
  const look = `stroke="${PALE}" stroke-width="1.5"`, a = cubits(s.away);
  art += span(v.x, BOX.x - 1, y + 26, look) + label(v.w, [Math.min((v.x + BOX.x) / 2, BOX.x - 3 - wide(a, 14) / 2), y + 42], a, PALE, NIGHT);
  return art + span(BOX.x + 1, BOX.x + set.moved * v.unit, y + 26, look) + label(v.w, [BOX.x + (set.moved * v.unit) / 2, y + 42], cubits(set.moved), PALE, NIGHT);
}

/** A closer look at one place of the stick, where a small miss can be seen. */
export const CLOSE = { w: 200, h: 124, x: 22, y: 86, unit: 5 } as const;
export function closeUp(s: State, i: 0 | 1): string {
  const { w, x, y, unit } = CLOSE, long = cast(s)[i]!, mark = SETS[s.set]![i ? 'second' : 'first'], top: Point = [x, y - STICK * unit];
  const slope = STICK / toNumber(long), tip = x + toNumber(long) * unit, end: Point = tip <= w ? [tip, y] : [w, top[1] + slope * (w - x)];
  const back = Math.min(x, top[1] / slope), over: Point[] = end[1] < y ? [[w, y]] : [];
  return polygon([top, end, ...over, [x, y]], `fill="${SHADE}" opacity=".6"`) + polygon([[x, y], [end[0], y], [end[0], y + 5], [x, y + 5]], `fill="${SHADE}"`) +
    line([x - back, top[1] - back * slope], end, 'stroke="#ffe9b8" stroke-width="2.5"') + line([x, y], top, 'stroke="#ff9a56" stroke-width="7"') +
    peg(x + mark * unit, y + 4, 12, NIGHTLY[i]) + label(w, [w - 6, 17], i ? '2: second shadow' : '1: first shadow', NIGHTLY[i], NIGHT, 'end', 15) +
    label(w, [w / 2, y + 32], fits(s)[i] ? `${mark} fingers: it fits` : `${text(long)}, measured ${mark}`, fits(s)[i] ? '#fff' : PALE, NIGHT, 'middle', 15);
}
/** The two drawings in words. */
export function spoken(s: State): string {
  const [a, b] = cast(s), { first, second, moved } = SETS[s.set]!;
  return `The lamp is ${cubits(s.away)} from stick 1, and the flame is ${cubits(flameOf(s))} up. Stick 2 is ${cubits(moved)} farther on. This lamp makes shadows of ${fingers(a)} and ${fingers(b)}. The measured ones are ${first} and ${second}.`;
}

export const goal = ({ set }: State) => `Drag the lamp until its light makes both shadows: ${fingers(SETS[set]!.first)}, then ${SETS[set]!.second}.`;
export function verdict(s: State): { right: boolean; words: string } {
  const long = cast(s), marks = [SETS[s.set]!.first, SETS[s.set]!.second] as const, [a, b] = fits(s);
  if (a && b) {
    const why = s.set ? `The first shadow is ${marks[0]} again, as with Bhāskara’s lamp. Only the second tells the two lamps apart.` : 'Each shadow puts the flame on a straight line, and the two lines cross only here.';
    return { right: true, words: `Right: the lamp is <b>${cubitsHtml(s.away)}</b> from stick 1 and <b>${cubitsHtml(flameOf(s))}</b> up. ${why}` };
  }
  if (a || b) {
    const miss = a ? 1 : 0, names = ['first', 'second'] as const;
    return { right: false, words: `The ${names[1 - miss]} shadow fits. So it would for a flame anywhere on its dashed line, on the lamp’s side of the stick: the same straight ray makes it. But the ${names[miss]} is ${html(long[miss]!)}, not ${marks[miss]}.` };
  }
  const [p, q] = long.map((x, i) => sign(sub(x, marks[i]!)));
  const why = p === q ? (p! > 0 ? 'Both are too long: the light comes in too flat.' : 'Both are too short: the light comes down too steeply.') : `The first is too ${p! > 0 ? 'long' : 'short'} and the second too ${q! > 0 ? 'long' : 'short'}.`;
  return { right: false, words: `This lamp makes shadows of <b>${html(long[0])}</b> and <b>${fingersHtml(long[1])}</b>. The measured ones are ${marks[0]} and ${marks[1]}. ${why}` };
}
/** For screen readers, which stumble over small fractions. */
export const spokenUp = (up: number) => `${up / 2} cubits up`;

export const STEPS = 6;
export const FIGURE = { w: 400, h: 240 } as const;
const say = (p: Point, words: string, fill: string, anchor: Anchor = 'middle') => label(FIGURE.w, p, words, fill, '#fff', anchor);
const THIN = 'stroke="#584e70" stroke-width="1.5"', DARK = '#211a38', LONGER = '#6a3aa0';
const ruler = (fill: string, width = 2) => `stroke="${fill}" stroke-width="${width}"`;
/** A stick with its shadow, on the ground at y. `k` is the length of one finger. */
const shade = (x: number, y: number, k: number, long: number, i: 0 | 1) =>
  polygon([[x, y - STICK * k], [x, y], [x + long * k, y]], `fill="${FILL[i]}" stroke="${INK[i]}" stroke-width="2" stroke-linejoin="round"`);
const post = (x: number, y: number, k: number, width = 5) => line([x, y], [x, y - STICK * k], `stroke="#c4570f" stroke-width="${width}"`);

/** The ground from the first stick to the second tip, close up. */
function tips(m: { first: number; second: number; moved: number }, between: Num): string {
  const k = 352 / (m.moved + m.second), x = 24, y = 142, tip = x + m.first * k, foot = x + m.moved * k, end = foot + m.second * k, top = y - STICK * k;
  let art = line([4, y], [396, y], THIN);
  ([[x, m.first], [foot, m.second]] as const).forEach(([at, long], i) => {
    const back = Math.min(18, (14 * long) / STICK);
    art += shade(at, y, k, long, i as 0 | 1) + line([at, top], [at - back, top - (back * STICK) / long], ruler(INK[i]!)) + post(at, y, k);
  });
  art += span(x, foot, top - 24, ruler('#8f400a')) + say([(x + foot) / 2, top - 32], `the stick moved ${m.moved}`, '#8f400a');
  art += span(x, tip, y + 14, ruler(INK[0])) + span(tip, foot, y + 14, THIN) + span(foot, end, y + 14, ruler(INK[1]));
  art += say([(x + tip) / 2, y + 34], String(m.first), INK[0]) + say([(tip + foot) / 2, y + 34], String(m.moved - m.first), DARK) + say([(foot + end) / 2, y + 34], String(m.second), INK[1]);
  return art + span(tip, end, y + 54, ruler(LONGER, 3)) + say([(tip + end) / 2, y + 76], `between the tips ${text(between)}`, LONGER);
}
/** Both shadows on one stick. */
function together(m: { first: number; second: number }, difference: Num, still: boolean): string {
  const k = 9, x = 200 - (m.second * k) / 2, y = 150, tip = x + m.first * k, end = x + m.second * k;
  return line([4, y], [396, y], THIN) + `<g${still ? '' : ` class="slides" style="--from:${n(FIGURE.w - 6 - end)}px"`}>${shade(x, y, k, m.second, 1)}${post(x, y, k)}</g>` + shade(x, y, k, m.first, 0) + post(x, y, k) +
    say([x - 9, y - 50], `stick ${STICK}`, '#8f400a', 'end') + span(x, tip, y + 14, ruler(INK[0])) + say([(x + tip) / 2, y + 34], `first ${m.first}`, INK[0]) +
    span(tip, end, y + 14, ruler(LONGER, 3)) + say([Math.max((tip + end) / 2, tip + 32), y + 34], `${text(difference)} longer`, LONGER) + span(x, end, y + 54, ruler(INK[1])) + say([(x + end) / 2, y + 76], `second ${m.second}`, INK[1]);
}
/** Two rays from the top of an upright to the ground: the lamp's figure, or the stick's own small one. */
interface Fan { x: number; y: number; high: number; one: number; two: number }
const fan = ({ x, y, high, one, two }: Fan) => polygon([[x, y - high], [x, y], [x + two, y]], `fill="${FILL[1]}" stroke="${INK[1]}" stroke-width="2" stroke-linejoin="round"`) + polygon([[x, y - high], [x, y], [x + one, y]], `fill="${FILL[0]}" stroke="${INK[0]}" stroke-width="2" stroke-linejoin="round"`);
const under = ({ x, y, one, two }: Fan, words: readonly [string, string, string]) =>
  span(x, x + one, y + 14, ruler(INK[0])) + span(x + one, x + two, y + 14, ruler(LONGER, 3)) + span(x, x + two, y + 46, ruler(INK[1])) +
  say([x + one / 2, y + 33], words[0], INK[0]) + say([x + (one + two) / 2, y + 33], words[1], LONGER) + say([x + two / 2, y + 65], words[2], INK[1]);

/** Bhaskara's steps, with the reason. Everything is in fingers. The guess plays no part. With `still`, nothing slides. */
export function method(set: number, step: number, still = false): { art: string; caption: string } {
  const g = SETS[set]!, m = measured(set), moved = g.moved * 24, r = farLamp(m)!, w = forgotten(m)!, f = r.first.flame;
  const base = [toNumber(r.first.base), toNumber(r.second.base)] as const, high = toNumber(f), y = 172;
  const K = Math.min(226 / base[1], 146 / high);
  const large: Fan = { x: 56, y, high: high * K, one: base[0] * K, two: base[1] * K };
  const small: Fan = { x: 314, y, high: large.high * 0.36, one: large.one * 0.36, two: large.two * 0.36 };
  const ground = line([4, y], [396, y], THIN), flame = (z: Fan) => line([z.x, z.y], [z.x, z.y - z.high], 'stroke="#8a5220" stroke-width="5"') + dot([z.x, z.y - z.high], 7, 'fill="#f08a1c" stroke="#fff" stroke-width="1.5"');
  const sticks = (z: Fan) => [z.one - g.first * K, z.two - g.second * K].map((at) => post(z.x + at, y, K, 3)).join('');
  const both = (up: string) => ground + fan(large) + sticks(large) + flame(large) + fan(small) + line([small.x, y], [small.x, y - small.high], 'stroke="#c4570f" stroke-width="5"') +
    under(large, [text(r.first.base), text(r.between), text(r.second.base)]) + under(small, [String(g.first), text(r.difference), String(g.second)]) +
    say([large.x - 10, y - large.high / 2 - 3], 'flame', DARK, 'end') + say([large.x - 10, y - large.high / 2 + 14], up, DARK, 'end') +
    say([small.x - 8, y - small.high / 2 - 3], 'stick', '#8f400a', 'end') + say([small.x - 8, y - small.high / 2 + 14], String(STICK), '#8f400a', 'end') + say([small.x + small.two / 2, y - small.high - 14], 'in small', DARK);
  if (step === 0) return { art: tips({ ...g, moved }, r.between), caption: `The stick moved ${cubits(g.moved)}, which is ${moved} fingers. The tip of the shadow moved farther, because the shadow grew as well. From the first tip to the second stick is ${nowrap(`${moved} − ${g.first} = ${moved - g.first}`)}. Then come the ${g.second} of the second shadow, so the tips are <b>${text(r.between)}</b> apart.` };
  if (step === 1) return { art: together(g, r.difference, still), caption: `Now stand the stick in one place with both of its shadows. The stick is the same, so only the shadows differ. The second is ${nowrap(`${g.second} − ${g.first} = <b>${text(r.difference)}</b>`)} longer.` };
  if (step === 2) return { art: both('?'), caption: `The two rays fall just as steeply here as they do from the flame. So this small figure is the large one over again, with the stick for the lamp. Its ${text(r.difference)} stands for the ${text(r.between)} between the tips. Its ${g.first} stands for ${nowrap(`${g.first} × ${text(r.between)} ÷ ${text(r.difference)} = <b>${text(r.first.base)}</b>`)} fingers, from the lamp to the first tip. Its ${g.second} stands for ${nowrap(`${g.second} × ${text(r.between)} ÷ ${text(r.difference)} = ${text(r.second.base)}`)}, to the second.` };
  if (step === 3) {
    const chance = equal(r.second.base, f) ? ` This height is the same number as the distance to the second tip, but only because the second shadow is as long as the stick.` : '';
    return { art: both(text(f)), caption: `The stick stands for the height of the flame. As the shadow of ${g.first} is to the stick, ${text(r.first.base)} is to that height: ${nowrap(`${text(r.first.base)} × ${STICK} ÷ ${g.first} = <b>${text(f)}</b>`)} fingers, or <b>${cubitsHtml(toCubits(f))}</b>. The second shadow gives the same: ${nowrap(`${text(r.second.base)} × ${STICK} ÷ ${g.second} = ${text(r.second.flame)}`)}.${chance}` };
  }
  const z: Fan = { ...large, x: 110 }, low = y - toNumber(w.flame) * K, away = sub(r.first.base, g.first), foot = z.x + toNumber(away) * K, slip = step === 5, red = '#b3261e', look = slip ? red : DARK;
  const art = ground + fan(z) + sticks(z) + flame(z) + say([z.x + 14, y - z.high - 6], `flame ${text(f)}`, DARK, 'start') + span(z.x, foot, y + 14, ruler(look)) + say([(z.x + foot) / 2, y + 33], `${text(away)} to stick 1`, look) +
    span(z.x, z.x + z.one, y + 46, ruler(INK[0])) + say([z.x + z.one / 2, y + 65], `${text(r.first.base)} to the first tip`, INK[0]);
  if (!slip) return { art, caption: `How far is the lamp from the stick? The ${text(r.first.base)} fingers go to the tip of the first shadow. Take off that shadow: ${nowrap(`${text(r.first.base)} − ${g.first} = <b>${text(away)}</b>`)} fingers, or <b>${cubitsHtml(toCubits(away))}</b> to stick 1. With the flame ${cubitsHtml(toCubits(f))} up, that is the one place where the lamp makes both shadows.` };
  return {
    art: art + line([z.x - 34, low], [z.x + 34, low], `${ruler(red)} stroke-dasharray="4 3"`) + say([z.x - 38, low + 5], text(w.flame), red, 'end'),
    caption: `A slip to avoid: using the ${moved} that the stick moved, not the ${text(r.between)} between the tips. Then ${nowrap(`${g.first} × ${moved} ÷ ${text(r.difference)} = <b>${text(w.base)}</b>`)}. That is the distance to stick 1 again, ${cubitsHtml(toCubits(w.base))}, and not to the tip of its shadow. Taken for the base, it gives ${nowrap(`${text(w.base)} × ${STICK} ÷ ${g.first} = ${text(w.flame)}`)}, a flame too low by the length of the stick.`,
  };
}
