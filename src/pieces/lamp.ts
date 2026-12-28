/** The lamp and the shadow, entries 240 to 244: the scene in lamplight, the two questions, and the two triangles behind the rule. */
import { type Num, div, equal, frac, mul, sign, sub, toNumber } from '../maths/fraction.ts';
import { flameOf, shadowOf, toCubits, toFingers } from '../maths/lamp.ts';
import { html as stacked, spoken as spokenNum, text } from './show.ts';

type Point = readonly [number, number];
const nowrap = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const html = (x: Num) => nowrap(stacked(x));
const unitOf = (x: Num, one: string) => (sign(sub(x, 1)) > 0 ? `${one}s` : one);
export const cubits = (x: Num) => `${text(x)} ${unitOf(x, 'cubit')}`;
export const fingers = (x: Num) => `${text(x)} ${unitOf(x, 'finger')}`;
export const cubitsSpoken = (x: Num) => `${spokenNum(x)} ${unitOf(x, 'cubit')}`;
export const fingersSpoken = (x: Num) => `${spokenNum(x)} ${unitOf(x, 'finger')}`;
const cubitsHtml = (x: Num) => nowrap(`${stacked(x)} ${unitOf(x, 'cubit')}`), fingersHtml = (x: Num) => nowrap(`${stacked(x)} ${unitOf(x, 'finger')}`);

/** Entry 241: a stick of 12 fingers, 3 cubits from a flame 3 1/2 cubits up. The stick keeps its length throughout. */
export const STICK = 12, G = toCubits(STICK), BOOK = { distance: 3, flame: frac(7, 2) } as const;
/** Entry 243: the same stick and distance, and a shadow of 16 fingers. */
export const GIVEN = 16;

/** What one step of each slider stands for. The mark goes in steps of 2 fingers, so that a finger can stop on every one. */
export const MARK = { step: 2, max: 24, start: 20 } as const;
export const DISTANCE = { min: 1, max: 4 } as const;
/** The flame's slider starts level with the stick's top, 1/2 a cubit up. */
export const HALVES = { parts: 2, min: 1, max: 8, start: 7 } as const, QUARTERS = { parts: 4, min: 2, max: 16, start: 6 } as const;

/** Where things stand in a drawing: the foot of the lamp, how long one cubit is, and the size of the box. */
export interface View { x: number; y: number; unit: number; w: number; h: number }
export const VIEW: View = { x: 76, y: 236, unit: 52, w: 400, h: 292 };
/** The step that a dragged mark or flame stands for. */
export const markAt = (x: number, distance: number, v = VIEW) => Math.min(MARK.max, Math.max(1, Math.round((((x - v.x) / v.unit - distance) * 24) / MARK.step)));
export const flameAt = (y: number, v = VIEW) => Math.min(QUARTERS.max, Math.max(QUARTERS.min, Math.round(((v.y - y) / v.unit) * QUARTERS.parts)));

const n = (x: number) => +x.toFixed(2);
const line = ([x1, y1]: Point, [x2, y2]: Point, look: string) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" ${look}/>`;
const polygon = (points: readonly Point[], look: string) => `<polygon points="${points.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" ${look}/>`;
/** About how wide some words are drawn. */
const wide = (words: string) => words.length * 14 * 0.53;
/** Words that stay inside the drawing, however near its edge they belong. */
const label = (v: View, [x, y]: Point, words: string, fill: string, anchor: 'start' | 'middle' | 'end' = 'middle', edge = '#2a2148') => {
  const w = wide(words) + 2, left = anchor === 'middle' ? w / 2 : anchor === 'end' ? w : 0, right = w - left;
  return `<text x="${n(Math.min(v.w - right, Math.max(left, x)))}" y="${n(y)}" text-anchor="${anchor}" font-size="14" font-weight="700" fill="${fill}" stroke="${edge}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;
};
const PALE = '#fff6e0', GOLD = '#ffd98a';

/** Where the ray meets the ground, or the edge of the drawing if that comes first. `reach` is the length of the shadow in cubits, or null when it has no end. */
export function rayEnd(v: View, stick: number, distance: number, flame: number, reach: number | null): Point {
  const tip = v.x + (distance + (reach ?? Infinity)) * v.unit;
  if (tip <= v.w) return [tip, v.y];
  return [v.w, v.y - (flame + ((stick - flame) * (v.w - v.x)) / (distance * v.unit)) * v.unit];
}
/** The lamp, with its flame `flame` cubits up. An unlit lamp keeps the outline of its flame, because the height is measured to there. */
export function lampArt(v: View, flame: number, lit: boolean): string {
  const y = v.y - flame * v.unit;
  return (lit ? `<circle cx="${v.x}" cy="${n(y)}" r="22" fill="#ffd98a" opacity=".3"/><circle cx="${v.x}" cy="${n(y)}" r="13" fill="#ffe2a0" opacity=".6"/>` : '') +
    line([v.x, v.y], [v.x, y + 10], 'stroke="#b0702a" stroke-width="6"') +
    polygon([[v.x - 15, v.y], [v.x + 15, v.y], [v.x + 9, v.y - 6], [v.x - 9, v.y - 6]], 'fill="#8a5220"') +
    polygon([[v.x - 13, y + 7], [v.x + 13, y + 7], [v.x + 6, y + 14], [v.x - 6, y + 14]], 'fill="#d08a3a"') +
    `<path d="M${v.x} ${n(y - 10)}Q${v.x + 9} ${n(y + 1)} ${v.x} ${n(y + 7)}Q${v.x - 9} ${n(y + 1)} ${v.x} ${n(y - 10)}Z" ${lit ? 'fill="#f7a52c" stroke="#fff2c0" stroke-width="1.5"' : 'fill="none" stroke="#d9cfe6" stroke-width="1.5" stroke-dasharray="3 2"'}/>`;
}
export const stickArt = (v: View, distance: number, stick: number) => line([v.x + distance * v.unit, v.y], [v.x + distance * v.unit, v.y - stick * v.unit], 'stroke="#ff9a56" stroke-width="5"');
/** The light under the ray, the shade behind the stick, the shadow on the ground, and the ray. */
export function lightArt(v: View, stick: number, distance: number, flame: number, reach: number | null, fresh: boolean): string {
  const foot: Point = [v.x + distance * v.unit, v.y], top: Point = [foot[0], v.y - stick * v.unit], from: Point = [v.x, v.y - flame * v.unit], end = rayEnd(v, stick, distance, flame, reach);
  const corner: Point[] = end[1] < v.y ? [[v.w, v.y]] : [], c = fresh ? ' class="falls"' : '';
  return `<g${fresh ? ' class="lights"' : ''}>` + polygon([from, end, ...corner, [v.x, v.y]], 'fill="#ffd98a" opacity=".2"') + polygon([[0, v.y], foot, [foot[0], v.y + 5], [0, v.y + 5]], 'fill="#e3ae7c"') +
    (end[1] < v.y ? '' : polygon([end, [v.w, v.y], [v.w, v.y + 5], [end[0], v.y + 5]], 'fill="#e3ae7c"')) +
    polygon([top, end, ...corner, foot], 'fill="#17102c" opacity=".6"') + polygon([foot, [end[0], v.y], [end[0], v.y + 5], [foot[0], v.y + 5]], 'fill="#17102c"') + '</g>' +
    line(from, end, `pathLength="1"${c} stroke="#ffe9b8" stroke-width="2.5"`);
}
/** A pin whose point is at the place it marks. */
const pin = (x: number, y: number, fill: string) => polygon([[x, y + 1], [x + 8, y + 15], [x - 8, y + 15]], `fill="${fill}" stroke="#fff" stroke-width="1.5"`) + `<circle cx="${n(x)}" cy="${y + 19}" r="9" fill="${fill}" stroke="#fff" stroke-width="2"/>`;

export type Ask = 'shadow' | 'flame';
/** The whole state of the piece. The mark is in fingers from the stick, or null when it is out of the way. */
export interface State { ask: Ask; lit: boolean; distance: number; flame: Num; mark: number | null }
export const opening = (ask: Ask): State => ask === 'shadow'
  ? { ask, lit: false, ...BOOK, mark: MARK.start * MARK.step }
  : { ask, lit: false, distance: BOOK.distance, flame: frac(QUARTERS.start, QUARTERS.parts), mark: GIVEN };

/** The shadow in cubits, or null when it has no end. */
const cast = (s: State) => shadowOf(G, s.distance, s.flame)?.shadow ?? null;
/** The scene. `fresh` is for the moment when the lamp is lit: then the ray runs from the flame to the ground. */
export function scene(s: State, fresh = false, v = VIEW): string {
  const flame = toNumber(s.flame), stick = toNumber(G), foot = v.x + s.distance * v.unit, top = v.y - flame * v.unit, shadow = cast(s), reach = shadow && toNumber(shadow);
  const across = `${text(s.distance)} ${unitOf(s.distance, 'cubit')}`, look = `stroke="${PALE}" stroke-width="1.5"`, side = Math.min((v.y + top) / 2, v.y - 36);
  const markX = s.mark === null ? null : foot + (s.mark / 24) * v.unit;
  let art = s.lit ? lightArt(v, stick, s.distance, flame, reach, fresh) : '';
  if (!s.lit && markX !== null) art += line([foot, v.y + 2.5], [markX, v.y + 2.5], `stroke="${GOLD}" stroke-width="3" stroke-dasharray="4 4"`);
  art += lampArt(v, flame, s.lit) + stickArt(v, s.distance, stick);
  // The two lengths in cubits, each with its line.
  art += line([v.x - 21, top], [v.x - 21, v.y], look) + line([v.x - 25, top], [v.x - 17, top], look) + line([v.x - 25, v.y], [v.x - 17, v.y], look);
  art += [['flame', -9], [text(s.flame), 8], [unitOf(s.flame, 'cubit'), 25]].map(([t, dy]) => label(v, [v.x - 28, side + Number(dy)], String(t), PALE, 'end')).join('');
  art += line([v.x, v.y + 13], [foot, v.y + 13], look) + line([v.x, v.y + 8], [v.x, v.y + 18], look) + line([foot, v.y + 8], [foot, v.y + 18], look) + label(v, [(v.x + foot) / 2, v.y + 30], across, PALE);
  art += label(v, [foot + 7, v.y - stick * v.unit - 26], 'stick', '#ffc79b', 'start') + label(v, [foot + 7, v.y - stick * v.unit - 10], fingers(STICK), '#ffc79b', 'start');
  if (markX !== null) art += pin(markX, v.y, s.ask === 'shadow' ? '#c4570f' : '#6b57b8');
  const end = shadow === null ? 'shadow without end' : foot + reach! * v.unit > v.w ? `shadow ${fingers(toFingers(shadow))} →` : `shadow ${fingers(toFingers(shadow))}`;
  const words = s.lit ? end : s.ask === 'shadow' ? `your mark: ${fingers(s.mark!)}` : `shadow to end here: ${fingers(GIVEN)}`;
  const under = s.lit ? (foot + rayEnd(v, stick, s.distance, flame, reach)[0]) / 2 : (foot + (markX ?? foot)) / 2;
  return art + label(v, [under, v.y + 48], words, GOLD);
}
/** The same in words, using spoken fractions for screen readers. */
export function spoken(s: State): string {
  const shadow = cast(s), set = `The stick is ${fingersSpoken(STICK)} long and stands ${cubitsSpoken(s.distance)} from the lamp. The flame is ${cubitsSpoken(s.flame)} up.`;
  if (!s.lit) return `${set} The lamp is out. ${s.ask === 'shadow' ? `Your mark is ${fingersSpoken(s.mark!)} from the stick.` : `The shadow must end ${fingersSpoken(GIVEN)} from the stick.`}`;
  return `${set} The lamp is lit. ${shadow ? `The shadow is ${fingersSpoken(toFingers(shadow))} long.` : 'The shadow has no end.'}`;
}

export const goal = (s: State) => s.ask === 'shadow'
  ? s.lit ? 'Now move the stick or the flame with the sliders, and watch the shadow.' : 'The lamp is out. Drag the mark to where the stick’s shadow will end. Then light the lamp.'
  : s.lit ? 'Move the flame, and light the lamp again if you like.' : `Now the shadow is given: ${GIVEN} fingers. Move the flame to the height that makes it. Then light the lamp.`;

/** How long the shadow is beside the stick. When they are equal, the reason: it is never more than a chance of the numbers. */
function beside(s: State, shadow: Num): string {
  const by = sign(sub(toFingers(shadow), STICK));
  if (by) return `${by > 0 ? 'longer' : 'shorter'} than the stick`;
  return `as long as the stick, but only because the flame is ${cubitsHtml(s.distance)} away and also ${html(sub(s.flame, G))} above the stick’s top`;
}
export function verdict(s: State): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const shadow = cast(s);
  if (!s.lit) return { right: false, state: 'idle', words: s.ask === 'shadow' ? `Your mark is ${fingers(s.mark!)} from the stick. Light the lamp to test it.` : `The flame is ${cubitsHtml(s.flame)} up. The shadow must be ${fingers(GIVEN)} long.` };
  if (shadow === null) return { right: false, state: 'wrong', words: 'The flame is level with the stick’s top. The light runs level and never comes down to the ground, so the shadow has no end. The rule would have to divide by 0.' };
  const long = toFingers(shadow), far = VIEW.x + (s.distance + toNumber(shadow)) * VIEW.unit > VIEW.w ? ' It runs out of the picture.' : '';
  if (s.ask === 'flame') {
    const by = sign(sub(long, GIVEN));
    if (by === 0) {
      const above = sub(s.flame, G);
      return { right: true, state: 'right', words: `✓ Right, <b>${cubitsHtml(s.flame)}</b>. The ray falls ${fingers(STICK)} over the ${GIVEN} of the shadow. At the same slope it falls ${html(above)} cubits over the ${s.distance} before the stick.` };
    }
    return { right: false, state: 'wrong', words: `The shadow is ${fingersHtml(long)}, ${by > 0 ? 'longer' : 'shorter'} than ${GIVEN}.${far} The light comes in too ${by > 0 ? 'flat. Raise' : 'steeply. Lower'} the flame.` };
  }
  if (s.mark === null) return { right: false, state: 'idle', words: `With the stick ${cubitsHtml(s.distance)} away and the flame ${cubitsHtml(s.flame)} up, the shadow is <b>${fingersHtml(long)}</b>, ${beside(s, shadow)}.${far}` };
  const off = Math.abs(toNumber(sub(long, s.mark)));
  const is = `the shadow is <b>${fingersHtml(long)}</b>, ${beside(s, shadow)}.`;
  if (off === 0) return { right: true, state: 'right', words: `✓ Right, ${is} The ray falls as steeply after the stick as before it.` };
  return { right: false, state: 'wrong', words: `${off <= MARK.step ? 'Close. ' : ''}Your mark was at ${s.mark}, and ${is}` };
}
/** For screen readers, which stumble over small fractions. */
export const spokenCubits = (at: number, parts: number) => `${at / parts} ${unitOf(frac(at, parts), 'cubit')}`;
export const LIGHT = 'Light the lamp', AGAIN = 'Start again';

export const STEPS = 4;
export const FIGURE = { w: 400, h: 284 } as const;
/** The method's drawing, in cubits as in the book's own figures. The large triangle stands on the level of the stick's top, or on the ground. */
function triangles(s: State, shadow: Num, at: { large: 'none' | 'top' | 'ground'; moves: boolean; shadow: string; up: string; flame: string }): string {
  const stick = toNumber(G), flame = toNumber(s.flame), reach = toNumber(shadow), above = flame - stick;
  const v: View = { x: 76, y: 232, unit: Math.min(52, 304 / (s.distance + reach)), w: FIGURE.w, h: FIGURE.h };
  const X = v.x, S = X + s.distance * v.unit, T = S + reach * v.unit, g = stick * v.unit, up = above * v.unit, Y = v.y;
  const say = (p: Point, words: string, fill = '#211a38', anchor: 'start' | 'middle' | 'end' = 'middle') => label(v, p, words, fill, anchor, '#fff');
  const base = at.large === 'ground' ? Y : Y - g, thin = 'stroke="#584e70" stroke-width="1.5"';
  let art = line([X - 20, Y], [v.w - 8, Y], thin) + line([X, Y], [X, Y - g - up], 'stroke="#8a5220" stroke-width="4"');
  if (at.large === 'none') art += line([X, Y - g - up], [S, Y - g], 'stroke="#c4570f" stroke-width="2.5"');
  else {
    const slide = at.moves ? ` class="slides" style="--from:${n(at.large === 'ground' ? -g : g)}px"` : '';
    if (at.large === 'ground') art += line([X, Y - g - up], [S, Y - g], 'stroke="#c4570f" stroke-width="2" stroke-dasharray="5 5"');
    else art += line([X, Y - g], [S, Y - g], `${thin} stroke-dasharray="4 4"`);
    art += `<g${slide}>${polygon([[X, base - up], [X, base], [S, base]], 'fill="#cdc0e4" stroke="#4c3a8f" stroke-width="2" stroke-linejoin="round"')}</g>`;
  }
  art += polygon([[S, Y - g], [S, Y], [T, Y]], 'fill="#ffd0a3" stroke="#8f400a" stroke-width="2" stroke-linejoin="round"') + line([S, Y], [S, Y - g], 'stroke="#c4570f" stroke-width="5"');
  art += `<circle cx="${X}" cy="${n(Y - g - up)}" r="6" fill="#f08a1c"/>` + (at.large === 'ground' ? `<circle cx="${X}" cy="${n(Y - up)}" r="6" fill="#fff" stroke="#f08a1c" stroke-width="2.5"/>` : '');
  art += say([S + 7, Y - g - 10], `stick ${text(G)}`, '#8f400a', 'start') + say([(S + T) / 2, Y + 42], `shadow ${at.shadow}`, '#8f400a');
  art += say([X + 12, Y - g - up - 6], `flame ${at.flame}`, '#211a38', 'start');
  if (at.large === 'none') return art + say([(X + S) / 2, Y + 22], `distance ${text(s.distance)}`);
  const gap = at.large === 'ground' ? Y - up - g / 2 : Y - g / 2;
  return art + say([X - 10, base - up / 2 + 5], `${at.up} up`, '#4c3a8f', 'end') + say([X - 10, gap + 5], text(G), '#8f400a', 'end') + say([(X + S) / 2, Y + 22], `${text(s.distance)} across`, '#4c3a8f');
}
/** Bhaskara's steps with the reason, for the numbers on screen. Null when the shadow has no end. With `still`, no triangle slides into place. */
export function method(s: State, step: number, still = false): { art: string; caption: string } | null {
  const D = s.distance, half = html(G);
  if (s.ask === 'shadow') {
    const m = shadowOf(G, D, s.flame);
    if (!m) return null;
    const long = toFingers(m.shadow), above = html(m.above), given = { up: text(m.above), flame: text(s.flame), shadow: '?' };
    return [
      { art: triangles(s, m.shadow, { large: 'none', moves: false, ...given }), caption: `Work in cubits: ${STICK} fingers are ${half}. The ray is straight, so it falls at one slope all the way. In the small triangle it falls ${half}, the height of the stick, while it goes along the shadow.` },
      { art: triangles(s, m.shadow, { large: 'top', moves: false, ...given }), caption: `Before that, the ray went from the flame to the stick’s top. It went ${html(D)} across and fell ${nowrap(`${html(s.flame)} − ${half} = <b>${above}</b>`)}, because the stick’s top is already ${half} up.` },
      { art: triangles(s, m.shadow, { large: 'ground', moves: !still, ...given }), caption: `Now lower the light by the height of the stick. At the same slope, its ray meets the foot of the stick. This is Sūryadāsa’s picture. Both triangles stand on the ground, and they have the same shape.` },
      { art: triangles(s, m.shadow, { large: 'ground', moves: false, ...given, shadow: text(m.shadow) }), caption: `So as ${above} up is to ${html(D)} across, the stick is to its shadow. Multiply the stick by the distance, then divide by the ${above} up: ${nowrap(`${half} × ${html(D)} ÷ ${above} = ${cubitsHtml(m.shadow)}`)}. That is <b>${fingersHtml(long)}</b>.` },
    ][step]!;
  }
  // The method doesn't use the guess: its drawing has the flame where the rule puts it.
  const shadow = toCubits(GIVEN), m = flameOf(G, D, shadow)!, solved: State = { ...s, flame: m.flame }, above = html(m.above);
  return [
    { art: triangles(solved, shadow, { large: 'none', moves: false, up: '?', flame: '?', shadow: text(shadow) }), caption: `Work in cubits: the stick is ${half}, and a shadow of ${GIVEN} fingers is ${html(shadow)}. So the ray falls ${half} while it goes ${html(shadow)} along the ground.` },
    { art: triangles(solved, shadow, { large: 'top', moves: false, up: '?', flame: '?', shadow: text(shadow) }), caption: `Before the stick, the ray goes ${html(D)} across at the same slope. How far does it fall there, from the flame to the level of the stick’s top?` },
    { art: triangles(solved, shadow, { large: 'ground', moves: !still, up: text(m.above), flame: '?', shadow: text(shadow) }), caption: `Slide that triangle to the ground. It has the same shape as the small one. As the shadow is to the stick, the distance is to the missing height: ${nowrap(`${half} × ${html(D)} ÷ ${html(shadow)} = <b>${above}</b>`)}.` },
    { art: triangles(solved, shadow, { large: 'top', moves: !still, up: text(m.above), flame: text(m.flame), shadow: text(shadow) }), caption: `That is only the part above the stick’s top. So add the stick: ${nowrap(`${above} + ${half} = <b>${cubitsHtml(m.flame)}</b>`)}. That is the height of the flame.` },
  ][step]!;
}
