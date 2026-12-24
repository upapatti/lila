/** The palace with eight doors, entry 114: doors to open, a guess to check, and the running rule of 110 to 112. */
import { inOrder, run, total, ways } from '../maths/eight-doors.ts';

type Point = readonly [number, number];
export const DOORS = 8;
/** The doors face the eight directions (note * to 114). They are numbered clockwise from the north. */
export const door = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
export const doorName = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'] as const;

/** So many doors open, or any number of them but at least one. */
export type Question = 2 | 3 | 'any';
export const questions: readonly Question[] = [2, 3, 'any'];
export const FIRST: Question = 2;
/** The first guess on screen. It is wrong for every question. */
export const START = 10;
export const HIGHEST = 9999;

const COUNT = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const ORDINAL = ['', 'first', 'second', 'third'];
export const word = (n: number) => COUNT[n]!;
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const list = (words: readonly string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);
const names = (open: readonly number[]) => (open.length === DOORS ? 'All eight doors' : list([...open].sort((a, b) => a - b).map((d) => door[d]!)));
const are = (n: number) => (n === 1 ? 'is' : 'are');
/** Keeps a sum on one line. */
const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;

export const choice = (q: Question) => (q === 'any' ? 'Any number' : cap(word(q)));
export const goal = (q: Question) => (q === 'any'
  ? 'Open one door or more, as many as you like. How many ways are there, in any order?'
  : `Tap doors to open ${word(q)} of them. In how many ways can ${word(q)} be open, in any order?`);
export const answer = (q: Question): bigint => (q === 'any' ? total(DOORS)! : ways(DOORS, q)!);

/** Which doors are open, in the order they were opened, and every set of doors seen so far. */
export interface Palace { open: readonly number[]; found: ReadonlySet<string>; /** A door that shut because one too many was opened. */ shut?: number; fresh: boolean }
export const allShut: Palace = { open: [], found: new Set(), fresh: false };
const counts = (q: Question, open: readonly number[]) => (q === 'any' ? open.length > 0 : open.length === q);

/** A tap opens a shut door and shuts an open one. When one too many is opened, the one that has been open longest shuts. */
export function tap(q: Question, p: Palace, d: number): Palace {
  let open = p.open.includes(d) ? p.open.filter((o) => o !== d) : [...p.open, d], shut: number | undefined;
  if (q !== 'any' && open.length > q) [shut, ...open] = open as [number, ...number[]];
  const key = [...open].sort((a, b) => a - b).join(), fresh = counts(q, open) && !p.found.has(key);
  return { open, shut, fresh, found: fresh ? new Set([...p.found, key]) : p.found };
}

export function status(q: Question, p: Palace): string {
  const n = p.open.length, all = p.found.size;
  if (n === 0) return `All eight doors are shut.${q === 'any' ? ' That doesn’t count as a way here: at least one has to be open.' : ' Tap one to open it.'}`;
  const now = `${p.shut === undefined ? '' : `Only ${word(q as number)} may be open, so ${door[p.shut]} has shut. `}<b>${names(p.open)}</b> ${are(n)} open`;
  if (!counts(q, p.open)) return `${now}. Open ${word((q as number) - n)} more.`;
  if (BigInt(all) === answer(q) && p.fresh) return `${now}. You have found ${all} ways, and there are no more.`;
  if (p.fresh) return `${now}: ${all === 1 ? 'the first way you have found' : `a new way. You have found ${all}`}.`;
  return `${now}. You had ${n === 1 ? 'that one' : `those ${word(n)}`} before, so it isn’t a new way.${n > 1 ? ' The order you open them in makes no difference.' : ''}`;
}

export const PROMPT = { right: false, words: 'Type your guess and press Check. You don’t have to find every way first.' };
export const NOT_WHOLE = { right: false, words: `Type a whole number from 1 to ${HIGHEST}.` };

export function guess(q: Question, n: number): { right: boolean; words: string } {
  const right = answer(q), g = BigInt(n);
  if (q === 'any') {
    if (g === right) return { right: true, words: `Yes, <b>${right}</b>. Every door can be open or shut, so each door doubles the number. Eight doublings give ${right + 1n}, and one of those has every door shut.` };
    if (g === right + 1n) return { right: false, words: `Only one too many. ${n} also counts the palace with every door shut, and here at least one is open.` };
    return { right: false, words: g < right ? `${n} is too few. Think of the ways with one door open, with two, with three, and so on up to all eight. Together they make more than that.` : `${n} is too many. Every door is either open or shut. How many ways does that make?` };
  }
  const k = word(q), ordered = inOrder(DOORS, q)!, line = sum(Array.from({ length: q }, (_, i) => DOORS - i).join(' × '));
  if (g === right) return { right: true, words: `Yes, <b>${right}</b>. ${line} = ${ordered} counts each set of ${k} doors ${q === 2 ? 'twice' : `${ordered / right} times`}, once for each order they can be opened in. ${ordered} ÷ ${ordered / right} = ${right}.` };
  if (g === ordered) return { right: false, words: `Too many. ${n} is ${line}, which counts N then E${q > 2 ? ' then S' : ''}, and ${q > 2 ? 'S then E then N' : 'E then N'}, as two ways. They leave the same ${k} doors open.` };
  if (g === BigInt(DOORS) ** BigInt(q)) return { right: false, words: `Too many. ${n} is ${sum(Array(q).fill(DOORS).join(' × '))}, but a door that is open already can’t be the next one to open.` };
  if (g > right) return { right: false, words: `${n} is too many. Did you count the same ${k} doors more than once, opened in another order?` };
  const each = Array.from({ length: q }, (_, i) => `the ${ORDINAL[i + 1]} any of ${DOORS - i}`).join(', ').replace('the first any', 'The first door can be any');
  return { right: false, words: `${n} is too few. ${each}. But ${line} counts the same ${k} doors more than once.` };
}

const INK = '#1a2436', BLUE = '#2458a0', PALE = '#9db4d3', DEEP = '#983f10', WALL = '#b98a5c', LIGHT = '#ffd98a', WOOD = '#8a5a34', NEW = '#e07b39';
const halo = 'font-weight="700" stroke="#fff" stroke-width="4" paint-order="stroke"';
const label = (x: number, y: number, words: string, fill = INK, size = 14, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}" ${halo}>${words}</text>`;
/** A point at a distance from the middle, turning clockwise from the north. An eighth of a turn is one door. */
const at = (c: Point, r: number, turn: number): Point => [c[0] + r * Math.sin((turn * Math.PI) / 4), c[1] - r * Math.cos((turn * Math.PI) / 4)];
const polygon = (points: readonly Point[], look: string) => `<polygon points="${points.map((p) => p.map((v) => Number(v.toFixed(2))).join(',')).join(' ')}" ${look}/>`;
/** An octagon with a side facing each direction. `r` is the distance to the middle of a side. */
export const octagon = (c: Point, r: number): Point[] => Array.from({ length: DOORS }, (_, i) => at(c, r / Math.cos(Math.PI / 8), i + 0.5));
/** A patch on the wall by a door: from `a` to `b` outwards, and so wide at each end. */
const patch = (c: Point, d: number, a: number, b: number, near: number, far = near): Point[] => {
  const t = (d * Math.PI) / 4, u: Point = [Math.sin(t), -Math.cos(t)], v: Point = [-u[1], u[0]];
  return ([[a, -near], [a, near], [b, far], [b, -far]] as const).map(([r, s]) => [c[0] + u[0] * r + v[0] * s, c[1] + u[1] * r + v[1] * s]);
};

export const SIZE = { x: 0, y: 0, w: 400, h: 300 };
export const C: Point = [200, 150], R = 110;
/** Where the button of each door stands, in the drawing's own units. */
export const place = (d: number): Point => at(C, R, d);

/** The palace from above. Light falls out of every open door. The doors themselves are buttons on top. */
export function palace(p: Palace): string {
  let art = p.open.map((d) => polygon(patch(C, d, R, R + 38, 20, 32), `fill="${LIGHT}" opacity="0.8"`)).join('');
  art += polygon(octagon(C, R + 9), `fill="${WALL}" stroke="${INK}" stroke-width="1.5"`) + polygon(octagon(C, R - 9), `fill="#fffaf0" stroke="${INK}" stroke-width="1.5"`);
  art += polygon(octagon(C, 60), 'fill="#e3ecf6" stroke="#8fb0d6" stroke-width="3"');
  art += p.open.map((d) => polygon(patch(C, d, R - 9, 63, 20, 11), `fill="${LIGHT}" opacity="0.6"`)).join('');
  return art + label(C[0], C[1] + 4, String(p.found.size), INK, 34) + label(C[0], C[1] + 28, `${p.found.size === 1 ? 'way' : 'ways'} found`, INK, 18);
}

export const ROOM = { x: 0, y: 0, w: 320, h: 212 };
const column = (j: number) => 48 + (j - 1) * 35.5;

/** A small palace. The doors of `last` are the ones just added, or that could be. */
function small(c: Point, r: number, open: readonly number[], last: readonly number[] = []): string {
  const w = r * 0.3;
  return polygon(octagon(c, r), `fill="#fffaf0" stroke="${WALL}" stroke-width="3"`)
    + door.map((_, d) => polygon(patch(c, d, r - w * 0.6, r + w * 0.6, w), last.includes(d) ? `fill="${NEW}" stroke="${INK}"` : open.includes(d) ? `fill="${LIGHT}" stroke="${INK}"` : `fill="${WOOD}"`)).join('');
}

/** Bhaskara's two rows, with the results as far as step `done`. */
function rows(done: number, lit = true): string {
  const steps = run(DOORS)!;
  let art = lit ? `<rect x="${column(done) - 17}" y="2" width="34" height="76" rx="6" fill="#ffe9bd"/>` : '';
  art += label(6, 21, '×', INK, 15, 'start') + label(6, 44, '÷', INK, 15, 'start') + label(6, 71, '=', BLUE, 15, 'start');
  for (const s of steps) {
    const x = column(s.chosen), on = s.chosen <= done;
    art += label(x, 21, String(s.left), on ? INK : '#66758f', 16) + label(x, 44, String(s.chosen), on ? INK : '#66758f', 16);
    if (on) art += label(x, 71, String(s.ways), BLUE, 16);
  }
  return art + `<line x1="6" y1="52" x2="314" y2="52" stroke="${PALE}" stroke-width="1.5"/>`;
}

/** The doors of the example, in the order they are opened. */
const EXAMPLE = [0, 3, 5] as const;
export const steps = (q: Question) => (q === 'any' ? 3 : q);

export function method(q: Question, i: number): { art: string; caption: string } {
  const all = run(DOORS)!;
  if (q === 'any') {
    if (i === 0) return {
      art: rows(DOORS, false) + all.map((s) => small([column(s.chosen), 122], 12, Array.from({ length: s.chosen }, (_, d) => d))).join('') + label(160, 168, 'one door open, two, and so on to all eight'),
      caption: `Carry the rule on to the end of the row. Each step adds one more door, then divides by the number of doors that could have come last. The results are the ways to have one door open, two, three, and so on: ${list(all.map((s) => String(s.ways)))}.`,
    };
    if (i === 1) {
      const top = 112, foot = 206, most = Math.max(...all.map((s) => Number(s.ways)));
      return {
        art: rows(DOORS, false) + all.map((s) => { const h = ((foot - top) * Number(s.ways)) / most; return `<rect x="${column(s.chosen) - 13}" y="${(foot - h).toFixed(2)}" width="26" height="${h.toFixed(2)}" fill="${LIGHT}" stroke="${INK}"/>`; }).join('') + label(160, 98, `together ${total(DOORS)}`, DEEP, 15),
        caption: `A palace has only one number of doors open at a time, so no way is counted twice. Add the results: ${sum(all.slice(0, 4).map((s) => s.ways).join(' + '))} ${sum(`+ ${all.slice(4).map((s) => s.ways).join(' + ')}`)} = <b>${total(DOORS)}</b>.`,
      };
    }
    const every = total(DOORS)! + 1n, wide = 32, k = 9.5, x0 = 8, y0 = 52;
    return {
      art: Array.from({ length: Number(every) }, (_, n) => `<rect x="${x0 + (n % wide) * k + 0.75}" y="${y0 + Math.floor(n / wide) * k + 0.75}" width="8" height="8" rx="1.5" ${n ? `fill="${LIGHT}" stroke="#a9762a" stroke-width="0.6"` : `fill="${NEW}" stroke="${INK}" stroke-width="1.2"`}/>`).join('')
        + label(x0, 38, 'every door shut', DEEP, 14, 'start') + label(160, 156, `${total(DOORS)} with a door open, and 1 without`),
      caption: `You can check the total another way. Each door is open or shut, so each door doubles the number: ${sum(Array(4).fill(2).join(' × '))} ${sum(`× ${Array(4).fill(2).join(' × ')}`)} = ${every}. One of these has every door shut. Leave it out, and <b>${total(DOORS)}</b> are left.`,
    };
  }
  const s = all[i]!, j = s.chosen, before = all[i - 1]?.ways, open = EXAMPLE.slice(0, j), had = open.slice(0, -1);
  if (j === 1) return {
    art: rows(1) + door.map((_, d) => small([24 + d * 38.8, 128], 12, [], [d])).join('') + label(160, 172, `${DOORS} ways to open the first door`),
    caption: `Write the numbers from ${DOORS} down to 1, and under them the numbers from 1 up to ${DOORS}. The first door can be any of the eight, so there are ${DOORS} ways: ${sum(`${s.left} ÷ ${j} = <b>${s.ways}</b>`)}.`,
  };
  const rest = door.map((_, d) => d).filter((d) => !had.includes(d as (typeof EXAMPLE)[number]));
  const gap = 216 / j, x = (n: number) => 100 + gap * (n + 0.5);
  return {
    art: rows(j) + small([46, 142], 26, had, rest) + label(46, 190, `${s.left} to add`, DEEP)
      + open.map((d, n) => small([x(n), 142], 22, open, [d]) + label(x(n), 190, `${door[d]} last`, DEEP)).join('') + label(208, 106, `the same ${word(j)} doors`),
    caption: `${j === 2 ? 'Any' : `To each set of ${word(j - 1)}, you can add any`} of the other ${s.left} doors${j === 2 ? ' can be next' : ''}, the orange ones on the left: ${sum(`${before} × ${s.left} = ${s.counted}`)}. But this counts ${names(open)} ${j === 2 ? 'twice' : `${word(j)} times`}, because ${j === 2 ? 'either' : `any of the ${word(j)}`} can be the one opened last. The same goes for every set of ${word(j)}, so divide by ${j}: ${sum(`${s.counted} ÷ ${j} = <b>${s.ways}</b>`)}.`,
  };
}
