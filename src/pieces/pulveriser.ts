/** The pulveriser, entries 248 to 262: what the piece says and draws for a guess, and the method as a ladder of smaller questions. */
import { type Ladder, type Pair, type Solved, another, ladder, pulveriser, tryMultiplier } from '../maths/pulveriser.ts';

export interface Question { a: number; b: number; c: number }
export type Result = ReturnType<typeof pulveriser>;
/** The pair written on the top rung at the end, whether it answers for adding (1) or taking away (-1), and the two sums that gave it. */
export interface Top { pair: Pair; sign: 1 | -1; notes: [string, string] | null }
/** `shown` rungs have been reached on the way down. Those from `filled` on have their answers. `foot` shows the end of the column. */
export interface Step { caption: string; shown: number; filled: number; foot: boolean; top: Top | null }

const n = (x: number) => (x < 0 ? `−${-x}` : `${x}`);
/** a less b, where b may be below zero. */
const less = (a: number, b: number) => `${a} ${b < 0 ? '+' : '−'} ${Math.abs(b)} =`;
const plus = (c: number) => (c < 0 ? `− ${-c}` : `+ ${c}`);

/** Ours: four quotients, no cutting down, and a smallest answer, 230, that nobody finds by trying. */
export const BIG: Question = { a: 311, b: 251, c: 5 };
/** The slider goes no further: a finger can't stop on a finer one. */
export const FAR = 60;
/** The largest multiplier on the slider. It reaches the answers of all of Bhaskara's questions. */
export const reach = ({ b }: Question, result: Result): number =>
  Math.min(FAR, Math.max(20, result.kind === 'solved' ? Math.max(result.divisor - 1, result.answer.multiplier) : b));

/** After the answer is found, or this many numbers have been tried, the piece asks a question where trying fails. */
export const TRIES = 6;
/** The words under the verdict, and whether the button to our big question stands beside them. */
export function offer(q: Question, result: Result, x: number, tried: number): { words: string; button: boolean } | null {
  const ours = q.a === BIG.a && q.b === BIG.b && q.c === BIG.c;
  if (ours) return { words: `Our larger puzzle: the smallest answer is over 200, and the slider stops at ${FAR}. Open Show the method below.`, button: false };
  if (result.kind === 'solved' && result.answer.multiplier > FAR) return { words: `The smallest answer is over ${FAR}, past the slider’s range. Open Show the method below.`, button: false };
  const { right } = guess(q, x);
  if (!right && tried < TRIES) return null;
  if (result.kind === 'impossible') return { words: 'Still no remainder 0? Open Show the method below to see why.', button: false };
  const next = `${BIG.a} × ? + ${BIG.c}, divided by ${BIG.b}.`;
  return { words: right ? `With small numbers, trial and error works. Try our larger puzzle: ${next}` : `Trying one by one gets slow—especially with our larger puzzle: ${next}`, button: true };
}

/** Live screen-reader summary of the remainder plot. */
export function plotSpoken({ a, b, c }: Question, x: number): string {
  const t = tryMultiplier(a, b, c, x);
  return t.total < 0
    ? `Multiplier ${x}: ${a} × ${x} ${plus(c)} = ${n(t.total)}, below 0.`
    : `Multiplier ${x}: ${a} × ${x} ${plus(c)} = ${n(t.total)}. Remainder when divided by ${b} is ${t.over}.`;
}

export function guess({ a, b, c }: Question, x: number, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const t = tryMultiplier(a, b, c, x), right = t.over === 0 && t.total >= 0;
  const sum = `${a} × ${x} ${plus(c)} = ${n(t.total)}.`;
  if (right) return { right, state: 'right', words: `✓ Solved! ${a} × ${x} ${plus(c)} = ${n(t.total)} = ${t.quotient} × ${b} (remainder 0). Multiplier ${x} works. Open Show the method below.` };
  if (t.total < 0) return { right, state: idle ? 'idle' : 'wrong', words: `${sum} That is below 0. Try a bigger multiplier.` };
  if (idle) return { right, state: 'idle', words: `Starting at multiplier ${x}: ${sum} Divided by ${b}, the remainder is ${t.over}. Move the slider to hit remainder 0.` };
  return { right, state: 'wrong', words: `${sum} Divided by ${b}, the remainder is ${t.over}. Try another multiplier.` };
}

/** A dot for every multiplier tried, as high as what it leaves over. */
export const dots = ({ a, b, c }: Question, tried: Iterable<number>, x: number, max: number): string => [...tried].map((m) => {
  const { over, total } = tryMultiplier(a, b, c, m);
  const cx = (34 + (356 * m) / max).toFixed(1), cy = (126 - (104 * over) / b).toFixed(1);
  const hit = over === 0 && total >= 0, now = m === x;
  return `${now ? `<line x1="${cx}" x2="${cx}" y1="${cy}" y2="126" stroke="var(--mark)" stroke-dasharray="3 3"/>` : ''}<circle cx="${cx}" cy="${cy}" r="${now ? 6 : 3.5}" fill="${hit ? 'var(--leaf)' : now ? 'var(--mark)' : '#b89a80'}"/>`;
}).join('');

const times = (k: number) => (k === 1 ? 'once' : k === 2 ? 'twice' : `${k} times`);
/** One question, with its blanks filled in. */
const line = (left: number, x: number, add: number, right: number, y: number) => `${left} × ${x} ${plus(add)} = ${right} × ${n(y)}`;

/** The whole method. Concise steps (<=32w each) matching Bhaskara's column and Krishna's ladder. */
export function method({ a, b, c }: Question, result: Result): Step[] {
  if (result.kind === 'impossible') {
    return [{ caption: `<b>No whole number works.</b> ${result.measure} divides both ${a} and ${b}, so both sides are multiples of ${result.measure}. They cannot differ by ${Math.abs(c)}. Bhāskara calls this <i>ill put</i>.`, shown: 0, filled: 0, foot: false, top: null }];
  }
  const s: Solved = result, { rungs, asked, answered } = ladder(s), out: Step[] = [];
  const N = s.divisions.length, all = rungs.length, A = s.dividend, B = s.divisor, C = s.additive, turned = asked !== answered;
  const say = (caption: string, shown: number, filled = all, foot = filled < all, top: Top | null = null) => out.push({ caption, shown, filled, foot, top });

  if (s.measure > 1) say(`<b>Shrink all three.</b> Their greatest common factor is ${s.measure}. Divide ${a}, ${b}, and ${Math.abs(c)} by ${s.measure} to get <b>${A}, ${B}, and ${C}</b>. The multiplier stays the same.`, 1);

  const foot = rungs.at(-1)!, itself = line(foot.left, foot.multiplier, answered * C, foot.right, foot.quotient);
  const twin = `${answered > 0 ? `adding ${C}` : `subtracting ${C}`}: ${itself}. Solve that first, then adjust at the end.`;
  if (s.method === 'cipher') {
    say(turned
      ? `<b>Shortcut (entry 260).</b> ${C ? `${B} divides ${C} evenly` : 'Nothing is added'}, solving ${twin}`
      : `<b>Shortcut (entry 260).</b> ${C ? `${B} divides ${C} evenly` : 'Nothing is added'}. Start with multiplier <b>0</b> and quotient <b>${foot.quotient}</b>: ${itself}.`, 1, 0, false);
  } else {
    const [first, second] = s.divisions, eq = (d: { long: number; short: number; quotient: number; remainder: number }) => `${d.long} = ${d.quotient} × ${d.short} + ${d.remainder}`;
    say(first!.quotient
      ? `<b>Go down a rung.</b> ${eq(first!)}. Whole ${B}s divide by ${B}, so replace ${A} on the left with <b>${first!.remainder}</b>. The multiplier stays the same.`
      : `<b>Go down a rung.</b> ${B} does not fit into ${A}, so nothing changes yet. Write 0 in the column.`, 2);
    if (N === 2 && !turned) {
      say(`<b>Shrink the other side.</b> ${eq(second!)}. Replace ${second!.long} on the right with <b>${second!.remainder}</b>. The bottom rung solves itself: ${itself}.`, 3, 2);
    } else {
      if (second) say(`<b>${N > 2 ? 'Keep shrinking' : 'Shrink the other side'}.</b> ${eq(second)}. Replace ${second.long} with <b>${second.remainder}</b>.${N > 2 ? ' Repeat on each side in turn until a 1 appears.' : ''}`, all);
      say(turned
        ? `<b>Bottom rung solves itself.</b> This rung solves ${twin}`
        : `<b>Bottom rung solves itself.</b> ${itself}. The quotients down the side form Bhāskara’s column.`, all, all - 1);
    }
    const [low] = s.rises, high = s.rises.at(-1)!;
    const sum = (r: typeof high) => `${r.by} × ${r.upper} + ${r.lower} = <b>${r.result}</b>`;
    say(`<b>Climb back up.</b> Restore the multiples set aside: ${sum(low!)}.${N === 2 ? ` Next: ${sum(high)}.` : N > 2 ? ` Repeat up the ladder to reach ${sum(high)}.` : ''}`, all, 0);
  }

  const x = s.answer.multiplier, t = tryMultiplier(a, b, c, x);
  const next = `Add ${B} for the next answer: <b>${another(s, 1).multiplier}</b>.`;
  const check = `<b>Check the answer.</b> ${a} × ${x} ${plus(c)} = ${t.total} = ${b} × ${t.quotient}. Multiplier <b>${x}</b> works. ${next}`;
  const minus = (p: Pair): [string, string] => [`${less(B, p.multiplier)} ${n(B - p.multiplier)}`, `${less(A, p.quotient)} ${n(A - p.quotient)}`];
  const end = (caption: string, top: Top) => say(caption, all, 0, N > 0, top);
  let now = s.found, notes: Top['notes'] = null;
  if (s.cuts > 0) {
    notes = [`${now.multiplier} − ${s.cuts} × ${B} = ${s.abraded.multiplier}`, `${now.quotient} − ${s.cuts} × ${A} = ${n(s.abraded.quotient)}`];
    end(`<b>Subtract together.</b> Remove ${B} from ${now.multiplier} and ${A} from ${now.quotient}, ${times(s.cuts)} each (both sides lose ${A} × ${B}): <b>${s.abraded.multiplier}</b> and <b>${n(s.abraded.quotient)}</b>.`, { pair: s.abraded, sign: answered, notes });
    now = s.abraded;
  }
  const twice = c < 0 && !turned;
  const shifted = (turned ? B - now.multiplier : now.multiplier) !== s.answer.multiplier || (turned ? A - now.quotient : now.quotient) !== s.answer.quotient;
  const shiftNote = shifted ? ` Add ${B} and ${A} together so neither is below 0: <b>${x}</b> and <b>${s.answer.quotient}</b>.` : '';
  if (twice) {
    end(`<b>No turn needed.</b> ${N} quotients (odd) already solves subtracting ${C}, matching this puzzle: <b>${s.abraded.multiplier}</b> and <b>${s.abraded.quotient}</b>.${shiftNote}`, { pair: s.answer, sign: asked, notes: shifted ? null : notes });
  } else if (turned) {
    const why = c < 0 ? `That pair solves adding ${C}, not subtracting ${C}.` : `${N} quotients (odd) solves subtracting ${C}.`;
    end(`<b>Turn the pair.</b> ${why} Subtract from ${B} and ${A}: ${less(B, now.multiplier)} <b>${n(B - now.multiplier)}</b> and ${less(A, now.quotient)} <b>${n(A - now.quotient)}</b>.${shiftNote}`, { pair: s.answer, sign: asked, notes: shifted ? null : minus(now) });
  }
  end(check, { pair: s.answer, sign: asked, notes: shifted ? null : turned ? minus(now) : notes });
  return out;
}

/** The rows of the drawing: the question as it was asked, if it could be made smaller, and then the rungs. */
function rows(q: Question, s: Solved, l: Ladder, step: Step) {
  const { rungs, asked, answered } = l, whole = s.measure > 1;
  const list = rungs.map((r, i) => ({ left: r.left, right: r.right, add: s.additive, shown: i < step.shown, sign: i >= step.filled ? answered : asked, pair: i >= step.filled ? { multiplier: r.multiplier, quotient: r.quotient } : null as Pair | null }));
  if (whole) list.unshift({ left: q.a, right: q.b, add: Math.abs(q.c), shown: true, sign: asked, pair: null });
  if (step.top) Object.assign(list[0]!, { sign: step.top.sign, pair: step.top.pair });
  return list;
}

/** The ladder in words, for a screen reader. */
export function inWords(q: Question, result: Result, step: Step): string {
  if (result.kind === 'impossible') return '';
  const blank = (x: number | undefined) => (x === undefined ? 'blank' : n(x));
  const s = result, said = rows(q, s, ladder(s), step).filter((r) => r.shown).map((r) => `${r.left} × ${blank(r.pair?.multiplier)} ${plus(r.sign * r.add)} = ${r.right} × ${blank(r.pair?.quotient)}`);
  const down = s.divisions.slice(0, step.shown - 1).map((d) => d.quotient);
  if (step.foot) down.push(s.additive, 0);
  return `The questions, from the top: ${said.join('; ')}.${down.length ? ` The column at the side: ${down.join(', ')}.` : ''}`;
}

export const WIDE = 400;
const FIRST = 100, SECOND = 269, SIDE = 352;

/** The ladder: a question on every rung, the division between two rungs, and the column down the side. `before` is the step before, to bring in only what is new. */
export function drawing(q: Question, result: Result, step: Step, before: Step | null): { h: number; art: string } | null {
  if (result.kind === 'impossible') return null;
  const s = result, l = ladder(s), list = rows(q, s, l, step), extra = list.length - l.rungs.length;
  const tall = list.length <= 5 ? 34 : list.length <= 7 ? 31 : 28, gap = list.length <= 5 ? 25 : list.length <= 7 ? 22 : 19, top = 28;
  const y = (row: number) => top + row * (tall + gap), h = y(list.length - 1) + tall + (s.method === 'cipher' ? 10 : 30);
  const text = (x: number, at: number, words: string, more = '') => `<text x="${x}" y="${at}" text-anchor="middle" font-size="13" fill="var(--ink)"${more}>${words}</text>`;
  const climbing = !!before && step.filled < before.filled, wait = (row: number) => (climbing ? list.length - 1 - row : row - (before?.shown ?? 1) - extra);
  const fresh = (row: number) => (climbing ? row - extra >= step.filled && row - extra < before!.filled : row - extra >= (before ? before.shown : 1) && row - extra < step.shown);
  const come = (row: number, art: string) => (fresh(row) ? `<g class="pv-come" style="--i:${Math.max(0, wait(row))}">${art}</g>` : art);

  let art = `<rect x="0" y="0" width="${WIDE}" height="${h}" fill="#f8e8cd"/>`;
  if (s.method === 'column') art += `<rect x="${SIDE - 32}" y="6" width="64" height="${h - 12}" rx="8" fill="#e6c79a"/>${text(SIDE, 21, 'column')}`;
  const notes = step.top?.notes;
  // Short sums stand under or over their blanks. Longer ones start at the two edges, so that they don't meet.
  const pairOfSums = ([one, two]: [string, string], at: number) => {
    const long = Math.max(one.length, two.length), end = SIDE - 38, size = one.length + two.length > 40 ? 11 : 13;
    const sum = (x: number, anchor: string, words: string) => `<text x="${x}" y="${at}" text-anchor="${anchor}" font-size="${size}" font-weight="600" fill="var(--ink)">${words}</text>`;
    return long < 17 ? sum(FIRST, 'middle', one) + sum(SECOND - 14, 'middle', two) : sum(12, 'start', one) + sum(end, 'end', two);
  };
  // The two sums that cut the answers down, or turn them round, stand right beside the top rung.
  if (notes && !extra) art += pairOfSums(notes, 20);
  else art += text(FIRST, 20, 'the number') + text(SECOND - 8, 20, `how many ${q.b}s`);
  if (extra) art += notes ? pairOfSums(notes, y(0) + tall + 17) : text((FIRST + SECOND) / 2, y(0) + tall + 17, `all three ÷ ${s.measure}`);

  list.forEach((r, row) => {
    const at = y(row), mid = at + tall / 2, i = row - extra, division = s.divisions[i], below = l.rungs[i + 1];
    if (!r.shown) { art += `<rect x="10" y="${at}" width="292" height="${tall}" rx="7" fill="none" stroke="#cdb08c" stroke-dasharray="4 5"/>`; return; }
    const big = (x: number, words: string | number, more = '') => `<text x="${x}" y="${mid + 5.5}" text-anchor="middle" font-size="16" font-weight="600" fill="var(--ink)"${more}>${words}</text>`;
    // The number that a division has just made smaller stands out.
    const lit = (side: number) => (i > 0 && (i - 1) % 2 === side ? ' style="fill:var(--mark-ink)" text-decoration="underline"' : '');
    // Highlight the active rung statically so readers see what changed even with motion off.
    const active = step.top ? row === 0 : fresh(row) || (!before && row === 0);
    let plank = `<rect x="10" y="${at}" width="292" height="${tall}" rx="7" fill="#fffaf0" stroke="var(--slab-line)"${active ? ' class="pv-now"' : ''}/>`;
    plank += big(36, r.left, lit(0)) + big(62, '×') + big(140, r.sign > 0 ? '+' : '−', r.sign !== l.asked ? ' style="fill:var(--mark-ink)"' : '') + big(163, r.add) + big(188, '=') + big(212, r.right, lit(1)) + big(234, '×');
    let blanks = '';
    // On the way up, the answer that changed is the orange one. At the foot both are new.
    ([[FIRST, r.pair?.multiplier, 1], [SECOND, r.pair?.quotient, 0]] as const).forEach(([x, value, side]) => {
      const made = value !== undefined && (row === 0 && step.top ? true : !division || i % 2 === side);
      const size = value !== undefined && n(value).length > 5 ? 13 : 16;
      blanks += `<rect x="${x - 26}" y="${at + 4}" width="52" height="${tall - 8}" rx="5" fill="${value === undefined ? '#fff' : made ? '#f6cf97' : 'var(--good)'}" stroke="${value === undefined ? 'var(--field)' : 'var(--slab-line)'}"${value === undefined ? ' stroke-dasharray="3 3"' : ''}/>`
        + `<text x="${x}" y="${mid + 5.5}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${value === undefined ? 'var(--soft)' : 'var(--ink)'}">${value === undefined ? '?' : n(value)}</text>`;
    });
    // The division under this rung, or on the way up the sum that undoes it. The blank that stays the same is joined to the one below.
    if (division && below && i + 1 < step.shown) {
      const foot = at + tall, rise = i >= step.filled, x = i % 2 ? SECOND : FIRST;
      const by = `<tspan font-weight="700" fill="var(--mark-ink)">${division.quotient}</tspan>`;
      const [upper, lower] = i % 2 ? [below.quotient, below.multiplier] : [below.multiplier, below.quotient];
      // Once the top answers are cut down or turned round, they no longer lead to the rung below.
      const link = rise && row === 0 && step.top && step.top.pair.multiplier !== s.found.multiplier ? '' : `<line x1="${x}" x2="${x}" y1="${foot - 4}" y2="${foot + gap + 4}" stroke="${rise ? 'var(--leaf)' : '#cdb08c'}" stroke-width="3"/>`;
      // A pale edge keeps a long sum clear of the joining line.
      const words = text((FIRST + SECOND) / 2, foot + gap / 2 + 4.5, rise ? `${by} × ${upper} + ${lower} = ${upper * division.quotient + lower}` : `${division.long} = ${by} × ${division.short} + ${division.remainder}`, ' stroke="#f8e8cd" stroke-width="5" paint-order="stroke"');
      art += come(row + (climbing ? 0 : 1), link + words) + come(row + (climbing ? 0 : 1), text(SIDE, foot + gap / 2 + 5.5, `${division.quotient}`, ' font-weight="700"').replace('font-size="13"', 'font-size="16"'));
    }
    // On the climb the rung stays, and only its answers come in.
    art += climbing ? plank + come(row, blanks) : come(row, plank + blanks);
  });
  if (step.foot && s.method === 'column') {
    const at = y(list.length - 1);
    art += [s.additive, 0].map((v, k) => text(SIDE, at + tall / 2 + 5.5 + k * (tall / 2 + 13), `${v}`, ' font-weight="700"').replace('font-size="13"', 'font-size="16"')).join('');
  }
  return { h, art };
}
