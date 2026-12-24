/** Heaps of grain, entries 233 to 237: pour a heap out to a rope, then make up the heaps that lean on walls. Drawings and words. */
import { type Num, mul, toNumber } from '../maths/fraction.ts';
import { GRAINS, type Grain, PART, type Place, heap, leaning, nearestRound, reason } from '../maths/grain.ts';
import { html as stacked, text } from './show.ts';

type Point = readonly [number, number];

/** Bhaskara's heap (234), and the three of 236 and 237, which all come from one just like it. */
export const BOOK = { round: 60, grain: 'coarse' as Grain };
export const LEANS = ['wall', 'inner', 'outer'] as const;
export type Lean = (typeof LEANS)[number];
/** The way round the whole heap, in twelves, so that every part of it is a whole number. */
export const ROUND = { min: 1, max: 6, start: 5 } as const;
export const roundAt = (at: number) => 12 * at;
export const GUESS = { min: 1, max: 10, start: 3 } as const;
export const amountAt = (at: number) => 100 * at;
/** The examples are from note 3 to 233. */
export const GRAIN_WORDS: Record<Grain, { button: string; part: string; such: string }> = {
  coarse: { button: 'Coarse', such: 'coarse grain, such as chickpeas', part: 'a tenth' },
  fine: { button: 'Fine', such: 'fine grain, such as mustard seed', part: 'an eleventh' },
  bearded: { button: 'Bearded', such: 'bearded grain, such as rice', part: 'a ninth' },
};
export const grains = Object.keys(GRAINS) as Grain[];
/** The edge of a leaning heap that is this part of a whole one. */
export const edgeOf = (round: Num, place: Place) => mul(round, PART[place]);

const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const html = (x: Num) => sum(stacked(x));

// The words

export const goals = {
  pour: 'The rope lies 60 cubits round. Guess how much coarse grain makes a heap that just reaches it, then pour.',
  lean: 'Only the curved edges are measured. If each heap were made whole, which would be the largest? Choose one.',
  leaned: 'Only the curved edges are measured. All three are parts of one heap, 60 cubits round.',
  change: 'Bhāskara asks about fine and bearded grain too. Change the grain, or the way round.',
} as const;
export const NAMES: Record<Lean, string> = { wall: 'Wall', inner: 'Inner corner', outer: 'Outer corner' };
export const choices = [...LEANS.map((p) => `${NAMES[p]}, ${text(edgeOf(BOOK.round, p))}`), 'All the same'] as const;
export const SAME = LEANS.length;

export interface Said { right: boolean; words: string }
const book = heap(BOOK.round, BOOK.grain);

/** Before a pour. `last` is what was poured before. */
export function ready(last: number | null): string {
  if (last === null) return 'The small box is one solid cubit. How many of those would the heap hold?';
  return `You poured ${last}, and that was too ${last < toNumber(book.content) ? 'little' : 'much'}. Pour the new guess.`;
}
export const pouring = 'The grain is pouring out.', filling = 'The missing part is filling in.';
/** After a pour. */
export function poured(amount: number): Said {
  const real = toNumber(book.content);
  if (amount === real) return { right: true, words: `Yes, <b>${html(book.content)}</b> solid cubits. A heap of coarse grain settles about a tenth as high as it is round, here ${html(book.height)} cubits. So the way round is all you need to measure.` };
  const near = nearestRound(amount, BOOK.grain);
  return { right: false, words: amount < real ? `No. ${amount} solid cubits make a heap only about ${near} cubits round. The edge stops short of the rope. Pour more.` : `No. ${amount} solid cubits make a heap about ${near} cubits round. It buries the rope. Pour less.` };
}

const MADE: Record<Lean, string> = {
  wall: 'The wall takes away half. 30 and another 30 make a whole heap 60 cubits round.',
  inner: 'The corner leaves only a quarter. Four times 15 makes a whole heap 60 cubits round.',
  outer: 'The corner takes away only a quarter. 45 and another 15 make a whole heap 60 cubits round.',
};
/** What is said before a choice, and after one. `tried` holds the heaps already made whole. */
export const waiting = 'Bhāskara has three more heaps: against a wall, in an inner corner and round an outer corner. How much is in each? Choose one to see what is missing from it.';
export function chosen(choice: number, tried: readonly Lean[]): Said {
  if (choice === SAME) {
    const [w, i, o] = LEANS.map((p) => html(leaning(edgeOf(BOOK.round, p), p, BOOK.grain).content));
    return { right: true, words: `Yes. Each is a part of the same heap, 60 cubits round, which holds ${html(book.content)} solid cubits. So half of it is <b>${w}</b>, a quarter <b>${i}</b> and three quarters <b>${o}</b>.` };
  }
  const left = LEANS.filter((p) => !tried.includes(p));
  return { right: false, words: `${MADE[LEANS[choice]!]} ${left.length ? 'Is that more than the others? Choose again.' : 'So do the other two. Choose again.'}` };
}

/** With the numbers known: what the open heap holds after a change. */
export function changed(round: number, grain: Grain): Said {
  const h = heap(round, grain), g = GRAIN_WORDS[grain];
  return { right: true, words: `A heap of ${g.such}, is ${g.part} as high as it is round: ${html(h.height)} cubits. It holds <b>${html(h.content)}</b> solid cubits.` };
}

// Drawing

const INK = '#262a17', PALE = '#fffaf0', FLOOR = '#dcc690', RIM = '#c4aa6c', ROPE = '#9a3f12', DASH = '#6b4e14';
const GOLD = [236, 187, 78] as const;
/** The middle of a heap's foot, the length of a cubit, and how much of a step away from us or upwards is seen. */
interface View { x: number; y: number; unit: number; away: number; up: number }
/** A place at this angle and distance from the middle, and this high. 0 is to the right, 90 away from us. */
const put = (angle: number, far: number, high: number, v: View): Point => {
  const a = (angle * Math.PI) / 180;
  return [v.x + far * Math.cos(a) * v.unit, v.y - (far * Math.sin(a) * v.away + high * v.up) * v.unit];
};
const at = (p: Point) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`;
const shape = (points: readonly Point[], look: string) => `<polygon points="${points.map(at).join(' ')}" ${look}/>`;
const line = (a: Point, b: Point, look: string) => `<line x1="${a[0].toFixed(2)}" y1="${a[1].toFixed(2)}" x2="${b[0].toFixed(2)}" y2="${b[1].toFixed(2)}" ${look}/>`;
const path = (points: readonly Point[], look: string) => `<path d="M${points.map(at).join('L')}" fill="none" stroke-linejoin="round" ${look}/>`;
const label = (x: number, y: number, words: string, anchor = 'middle', size = 16, halo = PALE) =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${INK}" stroke="${halo}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;

const range = (from: number, to: number, step: number) => { const n = Math.max(1, Math.round((to - from) / step)); return Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n); };
const arc = (from: number, to: number, far: number, v: View) => range(from, to, 6).map((a) => put(a, far, 0, v));

/** The size of a heap as it is drawn, a true circle at the foot. */
const sizeOf = (round: number, grain: Grain) => ({ far: round / (2 * Math.PI), high: round / GRAINS[grain] });
/** The same scattered numbers every time, from 0 to 1. */
const scatter = (i: number, by: number) => { const x = Math.sin((i + 1) * by) * 43758.5453; return x - Math.floor(x); };
/** The part of a heap from one angle to another, lit from the left. What lies behind is drawn first. */
function cone({ far, high }: { far: number; high: number }, from: number, to: number, v: View): string {
  const edge = range(from, to, 6), tip = put(0, 0, high, v);
  const slices = edge.slice(1).map((b, i) => ({ a: edge[i]!, b, m: (edge[i]! + b) / 2 })).sort((p, q) => Math.sin((q.m * Math.PI) / 180) - Math.sin((p.m * Math.PI) / 180));
  const body = slices.map(({ a, b, m }) => {
    const k = 0.86 + 0.16 * Math.cos(((m - 200) * Math.PI) / 180), fill = `rgb(${GOLD.map((c) => Math.round(Math.min(255, c * k))).join(',')})`;
    return shape([tip, put(a, far, 0, v), put(b, far, 0, v)], `fill="${fill}" stroke="${fill}" stroke-width=".8"`);
  }).join('');
  // A few grains lying on the side that faces us.
  const spots = Array.from({ length: 46 }, (_, i) => ({ angle: 180 + 180 * scatter(i, 12.9898), k: Math.sqrt(scatter(i, 78.233)) })).filter((s) => s.k > 0.2 && s.k < 0.96 && s.angle > from + 4 && s.angle < to - 4)
    .map(({ angle, k }) => { const [x, y] = put(angle, far * k, high * (1 - k), v); return line([x - 1.4, y], [x + 1.4, y + 0.8], 'stroke="#a87a24" stroke-width="1.6" stroke-linecap="round"'); }).join('');
  return body + spots;
}
const rope = (from: number, to: number, far: number, v: View, buried = false) => {
  const points = arc(from, to, far, v);
  return buried ? path(points, `stroke="${ROPE}" stroke-width="2.5" stroke-dasharray="5 6"`) : path(points, `stroke="${ROPE}" stroke-width="4.5" stroke-linecap="round"`) + path(points, 'stroke="#f0c9a0" stroke-width="1.6" stroke-dasharray="3 5"');
};

export const SIZE = { x: 0, y: 0, w: 400, h: 212 };
/** Bhaskara's heap reaches 130 to each side. */
const OPEN: View = { x: 200, y: 119, unit: (130 * 2 * Math.PI) / 60, away: 0.4, up: 0.9 };

/** The heap in the open. `lies` is how much grain is on the floor now, or null for none. Once the numbers are known the heap always reaches its rope. */
export function openHeap({ round, grain, lies, known }: { round: number; grain: Grain; lies: number | null; known: boolean }): string {
  const v = OPEN, ring = sizeOf(round, grain).far, h = heap(round, grain);
  // The rule turned round: the content is the cube of the way round over 36 times the divisor.
  const amount = known ? toNumber(h.content) : lies, now = amount ? sizeOf(Math.cbrt(amount * 36 * GRAINS[grain]), grain) : null, over = !!now && now.far > ring * 1.001;
  const floor = arc(0, 354, 12.4, v), box = v.unit;
  const pole = known && now ? line(put(0, 0, now.high, v), put(0, 0, 0, v), `stroke="${INK}" stroke-width="2.2" stroke-dasharray="5 4"`) + (now.far * v.unit < 70
    // A small heap has no room for the words.
    ? label(v.x, v.y - now.high * v.up * v.unit - 9, `${text(h.height)} cubits high`) : label(v.x + 8, v.y - (now.high * v.up * v.unit) / 2 + 10, `${text(h.height)} cubits high`, 'start')) : '';
  return shape(floor, `fill="${FLOOR}" stroke="${RIM}" stroke-width="2"`)
    + (over ? '' : rope(0, 360, ring, v)) + (now ? cone(now, 0, 360, v) : '') + (over ? rope(0, 360, ring, v, true) : now ? rope(180, 360, ring, v) : '')
    + pole
    + (now ? label(12, 24, `${known ? text(h.content) : Math.round(amount!)} solid cubits`, 'start', 16) : '')
    + label(v.x + 16, 204, `${round} cubits round`, 'middle', 16)
    + `<rect x="14" y="${(202 - box).toFixed(2)}" width="${box.toFixed(2)}" height="${box.toFixed(2)}" fill="#ecbb4e" stroke="${INK}" stroke-width="1.4"/>` + label(14 + box + 6, 202, '1 solid cubit', 'start', 14);
}

// Leaning heaps

/** The angles where each heap lies. The rest of the circle is taken by the wall or the corner. */
const SPAN: Record<Lean, readonly [number, number]> = { wall: [180, 360], inner: [225, 315], outer: [110, 380] };
const WALL = '#d9a57c', SHADE = '#c28a60', TOP = '#eccaa8', EDGE = '#6e4424';
/** The walls behind or beside a heap, `long` cubits to each side and `tall` high. */
function walls(place: Lean, v: View, long: number, tall: number): string {
  const look = (fill: string) => `fill="${fill}" stroke="${EDGE}" stroke-width="1.6" stroke-linejoin="round"`;
  const side = (angle: number, fill: string) => shape([put(0, 0, 0, v), put(angle, long, 0, v), put(angle, long, tall, v), put(0, 0, tall, v)], look(fill));
  if (place === 'wall') return shape([put(180, long, 0, v), put(0, long, 0, v), put(0, long, tall, v), put(180, long, tall, v)], look(WALL));
  if (place === 'inner') return side(225, SHADE) + side(315, WALL);
  // The faces of a house that stands behind the heap, and its flat roof.
  const [a, b] = [20, 110].map((x) => put(x, long, tall, v)) as [Point, Point], near = put(0, 0, tall, v);
  return side(110, SHADE) + side(20, WALL) + shape([near, a, [a[0] + b[0] - near[0], a[1] + b[1] - near[1]], b], look(TOP));
}

/** One of Bhaskara's leaning heaps. `whole` goes from 0 to 1 while the missing part is filled in. */
function leaningHeap(place: Lean, whole: number, v: View): string {
  const [from, to] = SPAN[place], size = sizeOf(BOOK.round, BOOK.grain), end = to + (from + 360 - to) * whole;
  const ghost = whole > 0 ? `<g opacity=".62">${cone(size, to, end, v)}</g>` + path(arc(to, end, size.far, v), `stroke="${DASH}" stroke-width="2.4" stroke-dasharray="4 4"`) : '';
  return walls(place, v, 10.9, 8.2) + ghost + cone(size, from, to, v) + rope(from, to, size.far, v);
}

const COLUMNS = [67, 200, 333] as const;
/** The three heaps side by side. Seen from higher up than the open one, so that the missing parts show. */
export function leaningHeaps(whole: Record<Lean, number>, known: boolean): string {
  return LEANS.map((place, i) => {
    const v: View = { x: COLUMNS[i]!, y: 92, unit: (58 * 2 * Math.PI) / 60, away: 0.6, up: 0.8 }, edge = edgeOf(BOOK.round, place);
    return leaningHeap(place, whole[place], v)
      + label(v.x, 148, NAMES[place], 'middle', 16) + label(v.x, 167, `${text(edge)} cubits round`, 'middle', 14)
      + label(v.x, 186, `whole: ${whole[place] === 1 ? `${BOOK.round} round` : '?'}`, 'middle', 15)
      + (known ? label(v.x, 205, `${text(leaning(edge, place, BOOK.grain).content)} solid cubits`, 'middle', 14) : '');
  }).join('');
}

// The method, always with Bhaskara's numbers

export const ROOM = { x: 0, y: 0, w: 400, h: 178 };
export const STEPS = 3;
const why = reason(BOOK.round, BOOK.grain);

/** A straight block with a square top, seen a little from above and from the left. */
function block(x: number, y: number, side: number, high: number, look: (k: number) => string): string {
  const s = side * 0.3, up = side * 0.26;
  return shape([[x, y - high], [x + s, y - high - up], [x + side + s, y - high - up], [x + side, y - high]], look(1.08))
    + shape([[x + side, y], [x + side, y - high], [x + side + s, y - high - up], [x + side + s, y - up]], look(0.78)) + shape([[x, y], [x + side, y], [x + side, y - high], [x, y - high]], look(0.94));
}
const gold = (k: number) => `fill="rgb(${GOLD.map((c) => Math.round(Math.min(255, c * k))).join(',')})" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"`;
const empty = () => `fill="#fff" fill-opacity=".6" stroke="${DASH}" stroke-width="1.3" stroke-dasharray="4 3" stroke-linejoin="round"`;

export function openMethod(step: number): { art: string; caption: string } {
  if (step === 0) {
    const pair = [[30, 82], [60, 272]] as const;
    return {
      art: pair.map(([round, x]) => {
        const v: View = { x, y: 106, unit: 10.5, away: 0.36, up: 0.92 }, size = sizeOf(round, 'coarse');
        return cone(size, 0, 360, v) + path(arc(180, 360, size.far, v), `stroke="${ROPE}" stroke-width="3" stroke-linecap="round"`) + label(x, v.y - size.high * v.up * v.unit - 8, `${text(heap(round, 'coarse').height)} cubits high`, 'middle', 16) + label(x, 170, `${round} cubits round`, 'middle', 16);
      }).join(''),
      caption: `<b>The height.</b> Poured grain slides until it rests, and the same grain rests at about the same slope each time. So a heap twice as far round is twice as high. For coarse grain the height is a tenth of the way round: ${sum(`60 ÷ 10 = <b>${html(book.height)}</b>`)} cubits.`,
    };
  }
  if (step === 1) {
    const r = 62, x = 70, y = 74, side = 62, squares = [180, 246, 312];
    return {
      art: `<circle cx="${x}" cy="${y}" r="${r}" fill="#ecbb4e" stroke="${ROPE}" stroke-width="4"/>` + shape([[x, y], [x + r, y], [x + r, y - r], [x, y - r]], `fill="${PALE}" fill-opacity=".55" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 3"`)
        + line([x, y], [x + r, y], `stroke="${INK}" stroke-width="2.6"`) + `<circle cx="${x}" cy="${y}" r="3" fill="${INK}"/>` + label(x + r / 2, y + 19, text(book.sixth), 'middle', 16) + label(x, 170, `floor: ${text(why.floor)}`, 'middle', 16)
        + label(156, y + 7, '=', 'middle', 22) + squares.map((s) => `<rect x="${s}" y="${y - side / 2}" width="${side}" height="${side}" fill="#ecbb4e" stroke="${INK}" stroke-width="1.6"/>` + label(s + side / 2, y + 6, text(book.square), 'middle', 16)).join('') + label(277, 170, 'three squares, 10 by 10', 'middle', 16),
      caption: `<b>The floor.</b> The rule takes the way round as three times the way across. So 60 round is ${html(why.across)} across, and a sixth of 60 is <b>${html(book.sixth)}</b>, half the way across. The area is a quarter of the way across times the way round: ${sum(`5 × 60 = ${html(why.floor)}`)} square cubits. That is three squares of 10 by 10.`,
    };
  }
  const v: View = { x: 86, y: 104, unit: 6.4, away: 0.36, up: 0.92 }, size = sizeOf(60, 'coarse'), up = size.high * v.up * v.unit, wide = size.far * v.unit, lift = (points: Point[]) => points.map(([a, b]) => [a, b - up] as const);
  const stand = (from: number, to: number) => path(arc(from, to, size.far, v), `stroke="${DASH}" stroke-width="1.6" stroke-dasharray="4 3"`);
  return {
    art: stand(0, 180) + cone(size, 0, 360, v) + stand(180, 360) + path(lift(arc(0, 360, size.far, v)), `stroke="${DASH}" stroke-width="1.6" stroke-dasharray="4 3"`)
      + [-1, 1].map((k) => line([v.x + k * wide, v.y], [v.x + k * wide, v.y - up], `stroke="${DASH}" stroke-width="1.6" stroke-dasharray="4 3"`)).join('')
      + label(v.x, 168, 'a third of the stack', 'middle', 15) + label(166, 104, '=', 'middle', 22)
      + [309, 246].map((x) => block(x, 122, 62, up, empty)).join('') + block(183, 122, 62, up, gold) + label(285, 168, `10 × 10 × 6 = ${text(book.content)}`, 'middle', 16),
    caption: `<b>What it holds.</b> A straight stack on that floor, 6 high, would fill three blocks of 10 by 10 by 6. A heap comes to a point, so it holds a third of the stack: one block. That is the whole rule, a sixth of the way round, squared, times the height: ${sum(`10 × 10 × 6 = <b>${html(book.content)}</b>`)} solid cubits.`,
  };
}

/** The three heaps from straight above, with what each lacks dashed. */
function fromAbove(under: (place: Lean) => string): string {
  const flat: Record<Lean, readonly [number, number]> = { wall: [180, 360], inner: [180, 270], outer: [90, 360] };
  return LEANS.map((place, i) => {
    const v: View = { x: [64, 197, 330][i]!, y: 72, unit: 1, away: 1, up: 0 }, [from, to] = flat[place], r = 50, thick = 7;
    // The house fills what the heap leaves free. Only its near edges are drawn.
    const solid: Record<Lean, readonly (readonly [number, number, number, number])[]> = { wall: [[-60, -thick, 120, thick]], inner: [[-60, -thick, 60 + thick, thick], [0, 0, thick, 60]], outer: [[0, -thick, 60, thick], [0, -60, thick, 60]] };
    return shape([[v.x, v.y], ...arc(from, to, r, v)], 'fill="#ecbb4e"') + path(arc(to, from + 360, r, v), `stroke="${DASH}" stroke-width="2" stroke-dasharray="4 4"`)
      + solid[place].map(([x, y, w, h]) => `<rect x="${v.x + x}" y="${v.y + y}" width="${w}" height="${h}" fill="${SHADE}"/>`).join('') + rope(from, to, r, v) + label(v.x, 164, under(place), 'middle', 15);
  }).join('');
}

export function leanMethod(step: number): { art: string; caption: string } {
  const parts = LEANS.map((p) => ({ place: p, edge: edgeOf(BOOK.round, p), ...leaning(edgeOf(BOOK.round, p), p, BOOK.grain) })), of = (p: Lean) => parts.find((x) => x.place === p)!;
  if (step === 0) return {
    art: fromAbove((p) => `${text(of(p).edge)} × ${text(of(p).multiplier)} = ${text(of(p).whole.round)}`),
    caption: `<b>Make each heap whole.</b> Seen from above, the walls leave half a circle, a quarter and three quarters. The measured edge is the same part of a whole ring. So ${sum('30 × 2')}, ${sum('15 × 4')} and ${sum(`45 × ${html(of('outer').multiplier)}`)} all give a ring of <b>${html(of('wall').whole.round)}</b> cubits.`,
  };
  if (step === 1) return {
    art: fromAbove((p) => `${text(of(p).whole.content)} ÷ ${text(of(p).multiplier)} = ${text(of(p).content)}`),
    caption: `<b>Take the same part back.</b> The whole heap is the open one again: 60 cubits round, 6 high, holding ${html(book.content)} solid cubits. What was multiplied to make it whole is now divided out again. That leaves ${sum(`<b>${html(of('wall').content)}</b>, <b>${html(of('inner').content)}</b>`)} and ${sum(`<b>${html(of('outer').content)}</b>`)}.`,
  };
  const alone = heap(30, 'coarse'), leans = of('wall'), v = (x: number): View => ({ x, y: 84, unit: 8, away: 0.6, up: 0.8 });
  return {
    art: cone(sizeOf(30, 'coarse'), 0, 360, v(84)) + rope(0, 360, 30 / (2 * Math.PI), v(84)) + leaningHeap('wall', 0, v(272))
      + [[84, alone.content], [272, leans.content]].map(([x, holds]) => label(x as number, 151, '30 cubits round', 'middle', 15) + label(x as number, 171, `${text(holds!)} solid cubits`, 'middle', 15)).join(''),
    caption: `<b>Why not use 30 as it is?</b> The rule is for a whole ring. In the open, 30 round makes a much smaller heap: a sixth is ${html(alone.sixth)} and a tenth is ${html(alone.height)}, so it holds ${sum(`${html(alone.sixth)} × ${html(alone.sixth)} × ${html(alone.height)} = ${html(alone.content)}`)}. Against the wall the same 30 is half of a bigger heap, and it holds ${sum(`<b>${html(leans.content)}</b>`)} solid cubits, four times as much.`,
  };
}
