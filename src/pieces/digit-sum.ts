/** The beads and dividers of entry 275: a number for every setting, a guess at how many there are, and the count. */
import { type Count, byRule, groups, notNumbers, trueCount } from '../maths/digit-sum.ts';

export const PLACES = 5;
/** Bhaskara’s sum, and the first one that his limit shuts out. */
export type Sum = 13 | 14;
export const sums: readonly Sum[] = [13, 14];
/** Where the dividers stand at the start: 42313, and 92111, which is one move away from a group of ten. */
export const START: Record<Sum, readonly number[]> = { 13: [4, 6, 9, 10], 14: [9, 11, 12, 13] };
const FIRST = START[13];
export const dividerName = ['First', 'Second', 'Third', 'Fourth'] as const;

const rule = (sum: Sum): Count => byRule(PLACES, sum)!;
const tooLarge = (g: readonly number[]) => g.some((n) => n > 9);
/** Whether a group has too many beads for a digit. */
export const broken = (gaps: readonly number[], sum: Sum) => tooLarge(groups(gaps, sum));

/** Moves a divider to a gap, or as near to it as the next divider or the end of the row allows. */
export function move(gaps: readonly number[], i: number, to: number, sum: Sum): { gaps: number[]; stopped: boolean } {
  const low = (gaps[i - 1] ?? 0) + 1, high = (gaps[i + 1] ?? sum) - 1, at = Math.min(high, Math.max(low, to));
  return { gaps: gaps.map((g, k) => (k === i ? at : g)), stopped: at !== to };
}

// What to do, and how it went.
export type Stage = 'guess' | 'find' | 'done';
export function goal(stage: Stage, sum: Sum): string {
  if (sum === 14) return stage === 'done' ? 'Ten beads can’t be one digit, but the rule counts such settings too.' : `The rule counts ${rule(14).count}, a few too many. Make a group too big for a digit.`;
  return stage === 'done' ? 'Open the method for the exact count. Then try a row of 14 beads.' : 'Drag dividers to explore numbers adding to 13, then choose your estimate below.';
}
export const QUESTION = 'How many numbers can you make in all?';
export const options = ['Under 100', 'Hundreds', 'Thousands'] as const;
export const opening = (sum: Sum) => (sum === 13 ? 'Try a few numbers, then choose. A rough idea is enough.' : `The first group has ${groups(START[14], 14)[0]} beads, the most a digit can be. Give it one more.`);
/** For the row of 14, once a group has ten. */
export const FOUND = { right: true, state: 'right' as const, words: '✓ Solved! You made a group of ten. The method finds all such settings and takes them out.' };

/** How the guess for 13 went. */
export function judge(option: number): { right: boolean; state: 'wrong' | 'right'; words: string } {
  const c = rule(13);
  if (option === 0) return { right: false, state: 'wrong', words: `More than that. Leave one bead in the first group, and the other three dividers alone make ${trueCount(PLACES - 1, 12)} numbers.` };
  if (option === 2) return { right: false, state: 'wrong', words: `Not so many. There are only ${c.gaps} gaps, and two dividers that change places make no new number.` };
  return { right: true, state: 'right', words: `✓ Solved! Yes, hundreds. There are ${c.gaps} gaps, and each number is a choice of ${c.dividers} of them. The method counts them exactly.` };
}

// The drawing: beads and dividers above, and the number they make on a leaf below.
export const WIDE = 400, HIGH = 226;
const PITCH = 28, ROW = 62, SLOT = 58, LEAF = 126;
/** Dividers can be taken hold of down to here. */
export const REACH = 98;
const INK = '#2d2216', RED = '#8c3320', ALARM = '#b3261e';
const COLOURS = ['#f0b64a', '#e9a184', '#a5c9a4', '#b5c0e0', '#d8b4d4'];
const beadX = (i: number, sum: Sum) => WIDE / 2 + (i - (sum - 1) / 2) * PITCH;
export const gapX = (gap: number, sum: Sum) => beadX(gap - 0.5, sum);
/** The gap nearest to a place in the drawing. It can lie outside the row. */
export const gapAt = (x: number, sum: Sum) => Math.round((x - gapX(0, sum)) / PITCH);
/** The divider nearest to the gap at a place in the drawing. Halfway between two, it is the left one, wherever in the gap the finger lands. */
export const nearest = (x: number, gaps: readonly number[], sum: Sum) => {
  const at = gapAt(x, sum);
  return gaps.reduce((best, g, i) => (Math.abs(g - at) < Math.abs(gaps[best]! - at) ? i : best), 0);
};

const label = (x: number, y: number, s: string, size = 14, fill = INK, anchor = 'middle', weight = 600) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}">${s}</text>`;
const bead = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#5e3a1c" stroke-width="1.3"/>`;
/** A row of beads on a string, each group in its own colour. */
const row = (g: readonly number[], x: (i: number) => number, y: number, r: number) => {
  const total = g.reduce((a, b) => a + b, 0), of = g.flatMap((n, k) => Array<number>(n).fill(k));
  return `<line x1="${x(0)}" y1="${y}" x2="${x(total - 1)}" y2="${y}" stroke="#7d5a2a" stroke-width="2"/>` + of.map((k, i) => bead(x(i), y, r, COLOURS[k]!)).join('');
};

export const NOTE = { free: 'Each group of beads is one digit.', stopped: 'No empty groups: zeros are left out.', ten: 'Ten beads, but no digit is ten.' } as const;
const noteFor = (gaps: readonly number[], sum: Sum, stopped: boolean) => (broken(gaps, sum) ? NOTE.ten : stopped ? NOTE.stopped : NOTE.free);

/** Everything but the dividers, which stay in place to be dragged. */
export function drawing(gaps: readonly number[], sum: Sum, stopped = false): string {
  const g = groups(gaps, sum), bad = broken(gaps, sum), slot = (k: number) => WIDE / 2 + (k - (PLACES - 1) / 2) * SLOT;
  let start = 0, art = `<rect x="38" y="${LEAF - 6}" width="324" height="56" rx="5" fill="#e3c48c" stroke="${bad ? ALARM : '#b98f52'}" stroke-width="${bad ? 3 : 1.5}"/>`;
  g.forEach((n, k) => {
    const a = beadX(start, sum) - 10, b = beadX(start + n - 1, sum) + 10, mid = (a + b) / 2, big = n > 9;
    start += n;
    art += `<path d="M${a} 82v5H${b}v-5M${mid} 87V94L${slot(k)} ${LEAF - 10}V${LEAF}" fill="none" stroke="${big ? ALARM : '#7d5a2a'}" stroke-width="2" stroke-linejoin="round"/>`
      + `<rect x="${slot(k) - 23}" y="${LEAF}" width="46" height="44" rx="6" fill="${big ? '#fff' : COLOURS[k]}" stroke="${big ? ALARM : '#5e3a1c'}" stroke-width="${big ? 3 : 1.5}"/>${label(slot(k), LEAF + 33, String(n), 31, big ? ALARM : INK, 'middle', 700)}`;
  });
  return art + row(g, (i) => beadX(i, sum), ROW, 11.5) + label(WIDE / 2, 196, `${g.join(' + ')} = ${sum}`, 16) + label(WIDE / 2, 218, noteFor(gaps, sum, stopped), 14, bad || stopped ? ALARM : INK);
}

/** The setting in words. */
export function inWords(gaps: readonly number[], sum: Sum, stopped = false): string {
  const g = groups(gaps, sum);
  return `${broken(gaps, sum) ? `The groups have ${g.join(', ')} beads. ${NOTE.ten}` : `The number is ${g.join('')}. ${g.join(' + ')} = ${sum}.`}${stopped ? ` ${NOTE.stopped}` : ''}`;
}
/** What a screen reader says for one divider, and whether it was just stopped. */
export const spoken = (gaps: readonly number[], i: number, sum: Sum, stopped = false) => `after bead ${gaps[i]}. ${inWords(gaps, sum, stopped)}`;

// The method.
export const FIG = { x: 0, y: 0, w: 320, h: 200 };
/** Keeps a sum on one line. */
const n = (s: string) => `<span class="n">${s}</span>`;
const bar = (x: number, y: number, r: number) => `<line x1="${x}" y1="${y - r - 5}" x2="${x}" y2="${y + r + 5}" stroke="${RED}" stroke-width="4" stroke-linecap="round"/>`;
const small = (i: number) => 14 + i * 17;

/** The row and the numbers of its gaps, with the chosen ones marked. */
function numbered(): string {
  const x = (i: number) => 16 + i * 24, g = groups(FIRST, 13);
  let start = 0;
  return g.map((k, i) => { const mid = (x(start) + x(start + k - 1)) / 2; start += k; return label(mid, 42, String(k), 28, INK, 'middle', 700); }).join('')
    + row(g, x, 84, 9.5) + FIRST.map((at) => bar(x(at - 0.5), 84, 14)).join('')
    + Array.from({ length: rule(13).gaps }, (_, i) => { const on = FIRST.includes(i + 1); return label(x(i + 0.5), 128, String(i + 1), on ? 16 : 13, on ? RED : '#6b5a3c', 'middle', on ? 700 : 500); }).join('')
    + label(160, 160, 'the gaps, and the four with a divider', 14);
}

/** The gaps that are free when each divider goes in. They are put in out of order, because any order will do. */
const PUT = [9, 4, 10, 6] as const;
function oneByOne(): string {
  return rule(13).steps.map((s, k) => {
    const y = 36 + k * 48, had = PUT.slice(0, k);
    return label(8, y - 16, `${dividerName[k]} divider`, 13, INK, 'start') + label(312, y - 16, `${s.left} free gaps`, 13, RED, 'end')
      + `<line x1="20" y1="${y}" x2="300" y2="${y}" stroke="#7d5a2a" stroke-width="2"/>` + Array.from({ length: 13 }, (_, i) => bead(22 + i * 23, y, 7, '#e8cd97')).join('')
      + Array.from({ length: 12 }, (_, i) => (had.includes(i + 1 as (typeof PUT)[number]) ? bar(33.5 + i * 23, y, 6) : `<circle cx="${33.5 + i * 23}" cy="${y}" r="3" fill="${RED}"/>`)).join('');
  }).join('');
}

/** The same four gaps, filled in three different orders. */
const ORDERS = [[1, 2, 3, 4], [3, 1, 4, 2], [4, 3, 2, 1]] as const;
function sameGaps(): string {
  const g = groups(FIRST, 13), more = rule(13).alike - BigInt(ORDERS.length);
  return ORDERS.map((order, k) => {
    const y = 48 + k * 56;
    return row(g, small, y, 6.5) + FIRST.map((at, i) => { const x = small(at - 0.5); return bar(x, y, 7) + `<circle cx="${x}" cy="${y - 20}" r="8.4" fill="${RED}"/>${label(x, y - 15.3, String(order[i]), 13, '#fff', 'middle', 700)}`; }).join('') + label(312, y + 5, g.join(''), 18, INK, 'end', 700);
  }).join('') + label(160, 194, `and ${more} more orders, all for ${g.join('')}`, 14);
}

/** Bhaskara’s row: the fractions, and what they give multiplied so far. */
function fractions(sum: Sum): string {
  const { steps } = rule(sum), x = (i: number) => 43 + i * 78;
  return steps.map((s, i) => label(x(i), 42, String(s.left), 25, INK, 'middle', 700) + `<line x1="${x(i) - 19}" y1="51" x2="${x(i) + 19}" y2="51" stroke="${INK}" stroke-width="2"/>` + label(x(i), 77, String(s.chosen), 25, INK, 'middle', 700)
    + (i ? label(x(i) - 39, 59, '×', 21) : '')
    + `<path d="M${x(i)} 90V136M${x(i) - 5} 130l5 7 5-7" fill="none" stroke="#b98f52" stroke-width="2"/>`
    + `<rect x="${x(i) - 29}" y="142" width="58" height="30" rx="15" fill="${i === steps.length - 1 ? RED : '#fffaf0'}" stroke="${RED}" stroke-width="1.5"/>${label(x(i), 163, String(s.ways), 18, i === steps.length - 1 ? '#fff' : RED, 'middle', 700)}`).join('')
    + label(160, 193, 'multiplied so far', 14);
}

/** The largest group that each sum allows. */
function largest(): string {
  return sums.map((sum, k) => {
    const g = [1, 1, 1, 1, sum - 4], y = 62 + k * 92, big = tooLarge(g), a = small(4) - 7, b = small(sum - 1) + 7;
    return label(8, y - 30, `${sum} beads`, 15, INK, 'start', 700) + row(g, small, y, 6.5) + [1, 2, 3, 4].map((at) => bar(small(at - 0.5), y, 7)).join('')
      + `<path d="M${a} ${y + 14}v5H${b}v-5" fill="none" stroke="${big ? ALARM : '#7d5a2a'}" stroke-width="2"/>` + label((a + b) / 2, y + 37, big ? `${sum - 4}: not a digit` : `${sum - 4} at most: still a digit`, 14, big ? ALARM : INK);
  }).join('');
}

/** Every setting with a group of ten. */
function tens(): string {
  return notNumbers(PLACES, 14).reverse().map((g, k) => {
    const y = 22 + k * 39, ends = g.slice(0, -1).map((_, i) => g.slice(0, i + 1).reduce((a, b) => a + b));
    return row(g, small, y, 6.5) + ends.map((at) => bar(small(at - 0.5), y, 7)).join('') + label(314, y + 5, g.map((v) => (v > 9 ? `<tspan fill="${ALARM}">${v}</tspan>` : v)).join(' '), 13, INK, 'end', 700);
  }).join('');
}

const quotients = (c: Count) => c.steps.map((s) => `${s.left}/${s.chosen}`).join(' × ');
export function method(sum: Sum): { art: string; caption: string }[] {
  const c = rule(sum), row = c.steps.map((s) => s.left), under = c.steps.map((s) => s.chosen).join(' × ');
  if (sum === 14) {
    const wrong = notNumbers(PLACES, sum).length;
    return [{
      art: fractions(sum),
      caption: `<b>What the rule counts.</b> ${sum} beads have ${c.gaps} gaps, so the row starts at ${c.gaps}: ${n(`${quotients(c)} = ${c.count}`)}. That is every way to choose ${c.dividers} gaps. It takes no notice of how many beads are in a group.`,
    }, {
      art: largest(),
      caption: `<b>Why ${sum} is too many.</b> Leave one bead in each of four groups, the fewest they can have. Of 13 beads, 9 are left for the fifth group. Of ${sum}, ten are left. So the sum must be less than the places plus 9. For five places, it must be less than ${n(`${PLACES} + 9 = ${PLACES + 9}`)}.`,
    }, {
      art: tens(),
      caption: `<b>Take them out.</b> A group of ten leaves one bead for each of the others. The ten can be in any of the ${PLACES} groups, so ${wrong} of the ${c.count} settings are not numbers: ${n(`${c.count} − ${wrong} = <b>${trueCount(PLACES, sum)}</b>`)}.`,
    }];
  }
  return [{
    art: numbered(),
    caption: `<b>Look at the gaps.</b> ${sum} beads have ${c.gaps} gaps. Dividers in ${c.dividers} of them make ${PLACES} groups. None is empty, and none has more than 9 beads, because each of the other four needs at least one. So each choice of ${c.dividers} gaps is one number.`,
  }, {
    art: oneByOne(),
    caption: `<b>Put the dividers in one by one.</b> Each one takes up a gap, so the next has one fewer to choose from. That makes ${n(`${row.join(' × ')} = ${c.orders}`)} ways to put them in.`,
  }, {
    art: sameGaps(),
    caption: `<b>Take out the repeats.</b> The order makes no difference. Any of the ${c.dividers} dividers can be in the first of these gaps, any of the other ${c.dividers - 1} in the next, then 2, then 1. So each number was counted ${n(`${under} = ${c.alike}`)} times: ${n(`${c.orders} ÷ ${c.alike} = <b>${c.count}</b>`)}.`,
  }, {
    art: fractions(sum),
    caption: `<b>Bhāskara’s row.</b> Start at one less than the sum, and go down by one until there is one number fewer than there are places. Divide by 1, 2, 3 and 4, and multiply: ${n(`${quotients(c)} = <b>${c.count}</b>`)}. These are the same numbers as in the last two steps.`,
  }];
}
