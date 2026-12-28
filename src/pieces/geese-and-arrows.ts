/** Entries 62 to 69: a flock, a quiver, a swarm of bees or a number laid out in rows, the guess, and the square that explains the rule. */
import { type Frac, type Num, add, equal, floor, frac, sign, sub, toNumber } from '../maths/fraction.ts';
import { solve, trial } from '../maths/geese-and-arrows.ts';
import { type RootProblem, solve68, swarm68 } from '../maths/root.ts';
import { type Place, spot } from './scene.ts';
import { html as stacked, spoken as spokenNum, text } from './show.ts';

const nowrap = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
/** Mixed, for counting rows: 3 1/2. */
const mixed = (x: Num) => nowrap(stacked(x));
/** Top-heavy, as the book writes them, so that the square roots can be seen: 81/16. */
export const over = (x: Num) => { const { n, d } = add(x, 0); return d === 1n ? String(n) : `${n}/${d}`; };
const top = (x: Num) => {
  const { n, d } = add(x, 0);
  return d === 1n ? String(n) : nowrap(`<span class="frac" aria-hidden="true"><span>${n}</span><span>${d}</span></span><span class="sr"> ${n}/${d}</span>`);
};

const INK = 'var(--ink)', GOLD = '#e8b75c', CLAY = '#d98a5b', GREEN = '#a9bf6b', WATER = '#b5dce2', SAND = '#f0dbae', GAP = '#8a7146';
const n1 = (x: number) => String(Math.round(x * 100) / 100);
const box = (x: number, y: number, w: number, h: number, look: string) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" ${look}/>`;
const solid = (fill: string) => `fill="${fill}" stroke="${INK}" stroke-width="1.5"`;
const empty = `fill="none" stroke="${GAP}" stroke-width="1.5" stroke-dasharray="4 4"`;
const label = (x: number, y: number, words: string, { anchor = 'middle', size = 15, fill = INK, bold = true } = {}) =>
  `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor}" font-size="${size}" font-weight="${bold ? 700 : 500}" fill="${fill}" stroke="#fff" stroke-opacity=".75" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">${words}</text>`;

/** One place in the drawing where part of the flock goes. */
interface Band { part: 'roots' | 'share' | 'result'; art: 'swim' | 'walk' | 'fly' | 'arrow'; fill: string; /** Rows kept free for it. */ rows: number; words: readonly string[] }
export interface Problem {
  entry: number; button: string; rule: RootProblem; story: string; goal: string;
  whole: string; unit: string; low: number; high: number; /** Always a wrong guess. */ start: number;
  /** The size of one row. Without bands, the drawing is of tiles (or the night garden for entry 68). */ cell: number; bands?: readonly Band[];
  /** Entry 68 works with half the swarm, so the slider moves the root of half (D13). */ halfSwarm?: true;
  /** Remainders on offer for entry 68: Bhaskara's 2, and our 9 and 20 (D13). */ wants?: readonly number[];
}

/** The first is what the page opens on. All the numbers are Bhaskara's. The first guesses and entry 68's extra remainders (9, 20) are ours. */
export const problems: readonly Problem[] = [
  {
    entry: 64, button: 'Geese on the lake', rule: { given: 2, coefficient: frac(7, 2), kind: 'subtracted' },
    story: 'A flock of geese is playing in the water. Three and a half times the square root of the flock grow tired and walk ashore. One pair stays in the water. How many geese are in the flock?',
    goal: 'One row is the square root of the flock, and 3½ rows walk ashore. Adjust the flock until 2 stay in the water.',
    whole: 'The flock', unit: 'geese', low: 2, high: 8, start: 6, cell: 27,
    bands: [
      { part: 'result', art: 'swim', fill: WATER, rows: 5, words: ['stay in the water'] },
      { part: 'roots', art: 'walk', fill: SAND, rows: 4, words: ['walk ashore,', '3½ rows'] },
    ],
  },
  {
    entry: 66, button: 'Geese and a cloud', rule: { given: 6, coefficient: 10, fraction: frac(1, 8), kind: 'subtracted' },
    story: 'A cloud nears. Ten times the square root of a flock of geese leave for Lake Mānasa, and an eighth fly to a forest. Three pairs stay playing among the lotuses. How many geese are in the flock?',
    goal: 'Adjust the flock until 6 geese stay in the water.',
    whole: 'The flock', unit: 'geese', low: 8, high: 16, start: 16, cell: 15.2,
    bands: [
      { part: 'roots', art: 'fly', fill: '#d5e4ec', rows: 10, words: ['leave for', 'Lake Mānasa,', '10 rows'] },
      { part: 'share', art: 'walk', fill: '#c3d6a2', rows: 2, words: ['to a forest'] },
      { part: 'result', art: 'swim', fill: WATER, rows: 4, words: ['stay in the water'] },
    ],
  },
  {
    entry: 67, button: 'Arjuna’s arrows', rule: { given: 10, coefficient: 4, fraction: frac(1, 2), kind: 'subtracted' },
    story: 'In the Mahābhārata, Arjuna shoots a quiver of arrows at Karṇa. Half stop Karṇa’s arrows; four times the square root stop his horses; six defeat Śalya, his charioteer; three knock down his umbrella, standard, and bow; and one ends the duel. How many arrows were there?',
    goal: 'Six, three, and one make 10. Adjust the quiver until 10 arrows are left for them.',
    whole: 'The quiver', unit: 'arrows', low: 4, high: 14, start: 14, cell: 17.4,
    bands: [
      { part: 'share', art: 'arrow', fill: '#f0dbae', rows: 7, words: ['stop Karṇa’s', 'arrows, half', 'of the quiver'] },
      { part: 'roots', art: 'arrow', fill: '#e6c3a0', rows: 4, words: ['stop the horses,', '4 rows'] },
      { part: 'result', art: 'arrow', fill: '#f7ead0', rows: 3, words: ['are left'] },
    ],
  },
  {
    entry: 68, button: 'Bees at night', rule: { given: 1, coefficient: frac(1, 2), fraction: frac(8, 9), kind: 'subtracted' },
    story: 'The square root of half a swarm of bees and eight ninths of the whole swarm fly to a jasmine shrub. One bee is trapped inside a lotus at night while another buzzes outside. How many bees are there?',
    goal: 'Half the swarm is a square, so the slider stops where half has a whole square root. Adjust the swarm until only 2 bees are left at the lotus.',
    whole: 'The swarm', unit: 'bees', low: 1, high: 12, start: 9, cell: 0, halfSwarm: true, wants: [2, 9, 20],
  },
  {
    entry: 65, button: 'A root added', rule: { given: 1240, coefficient: 9, kind: 'added' },
    story: 'A number plus nine times its square root equals 1240. What is the number?',
    goal: 'The number is a square of tiles, plus 9 strips as long as its side. Adjust the square until the total is 1240.',
    whole: 'The square', unit: 'tiles', low: 20, high: 36, start: 26, cell: 6.4,
  },
  {
    entry: 69, button: 'A root and a third', rule: { given: 1200, coefficient: 18, fraction: frac(1, 3), kind: 'added' },
    story: 'A number, a third of it, and eighteen times its square root equal 1200. What is the number?',
    goal: 'The number is a square of tiles, plus a third and 18 strips. Adjust the square until the total is 1200.',
    whole: 'The square', unit: 'tiles', low: 18, high: 30, start: 27, cell: 6.4,
  },
];

export const WIDE = 400, HIGH = 276;

/** Entry 68 places inside 400 x 276: root of half and 8/9 on the jasmine shrub, remainder at the lotus (D13). */
export const BEE_PLACES: readonly Place[] = [
  { x: 80, y: 68, gap: 7.5, hole: 13 },
  { x: 280, y: 94, gap: 4.5, hole: 13 },
  { x: 88, y: 214, gap: 6.5, hole: 4 },
];
const BEE_SIZE = 10;
const least = (a: Frac, b: Frac) => (sign(sub(a, b)) < 0 ? a : b);

/** The goal prompt above the drawing, updated when entry 68's remainder changes. */
export const goalText = (p: Problem, want = 2) => p.halfSwarm
  ? `Half the swarm is a square, so the slider stops only where half has a whole square root. Change the swarm until only ${want} bees are left at the lotus.`
  : p.goal;

/** Where the slider opens. For entry 68 with another remainder, a first guess that happens to be the answer moves to the far end. */
export const startFor = (p: Problem, want = 2) => (p.halfSwarm && equal(swarm68(p.start).left, want) ? p.high : p.start);

/** The slider's label, and what a screen reader says for it. */
export const size = (p: Problem, root: number) => p.halfSwarm
  ? `2 × ${root} × ${root} = ${over(swarm68(root).swarm)} ${p.unit}`
  : `${root} × ${root} = ${over(trial(p.rule, root).number)} ${p.unit}`;
export const spoken = (p: Problem, root: number) => p.halfSwarm
  ? `half the swarm is ${root} rows of ${root}, ${over(swarm68(root).swarm)} ${p.unit} in all`
  : `${root} rows of ${root}, ${over(trial(p.rule, root).number)} ${p.unit}`;

export function guess(p: Problem, root: number, want = 2, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  if (p.halfSwarm) {
    const s = swarm68(root), n = over(s.swarm), short = sign(s.left) < 0, right = equal(s.left, want);
    const cut = s.eightNinths.d === 1n ? '' : ' And no bee can be cut up.';
    if (right) return { right, state: 'right', words: `✓ Solved! <b>${n} bees</b>. ${mixed(s.root)} and ${mixed(s.eightNinths)} go to the jasmine, and exactly ${want} stay at the lotus.` };
    if (idle) return { right, state: 'idle', words: `With ${n} bees, ${mixed(s.root)} and ${mixed(s.eightNinths)} go to the jasmine. That leaves ${short ? 'none' : mixed(s.left)} at the lotus. The goal is ${want}.` };
    if (short) return { right, state: 'wrong', words: `Too few bees. ${n} is not enough: the jasmine calls for ${mixed(sub(0, s.left))} more than there are.${cut}` };
    const way = sign(sub(s.left, want)) > 0 ? 'Too many' : 'Too few';
    return { right, state: 'wrong', words: `${way} bees. ${mixed(s.root)} and ${mixed(s.eightNinths)} go to the jasmine, and ${over(s.left) === '0' ? 'none' : mixed(s.left)} stay at the lotus, not ${want}.${cut}` };
  }
  const t = trial(p.rule, root), right = t.close === 'on', wantText = over(p.rule.given), n = `${over(t.number)} ${p.unit}`;
  const roots = mixed(t.roots), share = mixed(t.share), left = mixed(t.result);
  if (p.rule.kind === 'added') {
    const sum = `${over(t.number)} + ${p.rule.fraction ? `${share} + ` : ''}${roots} = ${left}`;
    if (idle && !right) return { right, state: 'idle', words: `${sum} tiles. The goal is ${wantText}.` };
    return { right, state: right ? 'right' : 'wrong', words: right ? `✓ Solved! <b>${sum}</b>. The number is <b>${over(t.number)}</b>.` : `${t.close === 'under' ? 'Too few' : 'Too many'} tiles. ${sum}, not ${wantText}.` };
  }
  const uses: Record<number, string> = {
    64: `${roots} walk ashore`, 66: `${roots} leave for the lake and ${share} go to the forest`, 67: `${share} stop arrows and ${roots} stop the horses`,
  };
  const where = p.entry === 67 ? 'are left' : 'stay in the water';
  const cut = t.whole ? '' : ` And no ${p.unit === 'geese' ? 'goose' : 'arrow'} can be cut up.`;
  if (right) return { right, state: 'right', words: `✓ Solved! <b>${n}</b>. ${uses[p.entry]}, and exactly ${wantText} ${where}.` };
  if (idle) return { right, state: 'idle', words: `With ${n}, ${uses[p.entry]}. That leaves ${t.short ? 'none' : left}. The goal is ${wantText}.` };
  if (t.short) return { right, state: 'wrong', words: `Too few ${p.unit}. ${n} are not enough, because ${mixed(add(t.roots, t.share))} should go.${cut}` };
  return { right, state: 'wrong', words: `${t.close === 'over' ? 'Too many' : 'Too few'} ${p.unit}. ${uses[p.entry]}, and ${over(t.result) === '0' ? 'none' : left} ${where}, not ${wantText}.${cut}` };
}

/** Screen-reader summary of the scene, without Unicode fractions. */
export function spokenScene(p: Problem, root: number, want = 2): string {
  if (p.halfSwarm) {
    const s = swarm68(root);
    return `Swarm of ${spokenNum(s.swarm)} bees: ${spokenNum(s.root)} and ${spokenNum(s.eightNinths)} on the jasmine, ${sign(s.left) < 0 ? 'none' : spokenNum(s.left)} left at the lotus (target ${want}).`;
  }
  const t = trial(p.rule, root);
  if (p.rule.kind === 'added') {
    return `${spokenNum(t.number)} tiles in the square, total ${spokenNum(t.result)} with strips (target ${spokenNum(p.rule.given)}).`;
  }
  return `${spokenNum(t.number)} ${p.unit} in rows of ${root}: ${spokenNum(t.roots)} in root rows${p.rule.fraction ? `, ${spokenNum(t.share)} in fraction share` : ''}, ${t.short ? 'none' : spokenNum(t.result)} left (target ${spokenNum(p.rule.given)}).`;
}

/** `count` things in rows of `row`, of which only `real` are there. The others are drawn as dashed rings. */
function rows(count: Frac, real: Frac, row: number, x: number, y: number, c: number, art: string): string {
  let out = '';
  const have = toNumber(real), all = toNumber(count), vb = art === 'bee20' ? 16 : 20;
  for (let i = 0; i < all; i++) {
    const at = [x + (i % row) * c, y + Math.floor(i / row) * c] as const, part = Math.min(1, have - i);
    if (part >= 1) out += `<use href="#${art}" x="${n1(at[0])}" y="${n1(at[1])}" width="${c}" height="${c}"/>`;
    // The size is given twice: some browsers read the attributes, and others the style, which the site sets for every svg in a piece.
    else if (part > 0) out += `<svg x="${n1(at[0])}" y="${n1(at[1])}" width="${n1(c * part)}" height="${c}" viewBox="0 0 ${n1(vb * part)} ${vb}" style="width:${n1(c * part)}px;height:${c}px"><use href="#${art}" width="${vb}" height="${vb}"/></svg>`;
    else out += `<circle cx="${n1(at[0] + c / 2)}" cy="${n1(at[1] + c / 2)}" r="${n1(c * 0.3)}" fill="none" stroke="${GAP}" stroke-dasharray="3 2.5"/>`;
  }
  return out;
}

const STARS = [[20, 16], [62, 30], [108, 12], [206, 14], [246, 8], [24, 158], [170, 184], [356, 206], [386, 14], [222, 218]] as const;
const petals = (n: number) => Array.from({ length: n }, (_, i) => (360 / n) * i);

/** Entry 68 night garden: jasmine shrub with root of half and 8/9 of the swarm, lotus on the pond with the rest (D13). */
function beesDrawing(root: number, want: number): string {
  const s = swarm68(root), short = sign(s.left) < 0;
  const counts = [s.root, least(s.eightNinths, sub(s.swarm, s.root)), short ? frac(0) : s.left] as const;
  const stars = STARS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff" fill-opacity=".8"/>`).join('');
  const jasmine = (cx: number, cy: number) =>
    `<g transform="translate(${cx} ${cy})">${petals(5).map((a) => `<ellipse cy="-8" rx="4" ry="7.5" fill="#fff" stroke="#cfe0d2" transform="rotate(${a})"/>`).join('')}</g><circle cx="${cx}" cy="${cy}" r="2.5" fill="#f0d66a"/>`;
  const lotus = `<g transform="translate(88 214)">${[-60, -30, 60, 30, 0].map((a) => `<path d="M0 10C-10-2-7-16 0-24C7-16 10-2 0 10Z" fill="#eeb0c6" stroke="#c9738f" transform="rotate(${a} 0 10)"/>`).join('')}</g>`;
  let swarm = '';
  const half = BEE_SIZE / 2;
  counts.forEach((count, i) => {
    const place = BEE_PLACES[i]!, whole = floor(count);
    for (let k = 0; k < whole; k++) {
      const pt = spot(place, k);
      swarm += `<use href="#bee20" x="${n1(pt.x - half)}" y="${n1(pt.y - half)}" width="${BEE_SIZE}" height="${BEE_SIZE}"/>`;
    }
    const rest = toNumber(sub(count, whole));
    if (rest > 0) {
      const pt = spot(place, whole), w = BEE_SIZE * rest;
      swarm += `<svg x="${n1(pt.x - half)}" y="${n1(pt.y - half)}" width="${n1(w)}" height="${BEE_SIZE}" viewBox="0 0 ${n1(16 * rest)} 16" style="width:${n1(w)}px;height:${BEE_SIZE}px"><use href="#bee20" width="16" height="16"/></svg>`;
    }
  });
  const leftWords = short ? 'none' : text(s.left);
  return box(0, 0, WIDE, HIGH, 'fill="#1b2b4b"') + stars
    + '<path d="M350 222a20 20 0 1 0 20 28 24 24 0 0 1-20-28Z" fill="#f5e6b0"/>'
    + '<ellipse cx="88" cy="240" rx="110" ry="24" fill="#31578a"/><path d="M14 244h40M116 248h44" stroke="#7fa3cf" stroke-width="1.5" stroke-linecap="round"/>'
    + '<ellipse cx="48" cy="234" rx="18" ry="6" fill="#3f8459"/><ellipse cx="132" cy="232" rx="16" ry="5" fill="#3f8459"/>'
    + '<path d="M18 82C14 20 84 8 130 26C180-4 392-4 390 102C392 198 214 198 180 154C150 126 28 140 18 82Z" fill="#2c6048"/>'
    + jasmine(80, 68) + jasmine(280, 94) + lotus + swarm
    + `<text x="163" y="42" text-anchor="middle" font-size="11.5" fill="#e9f5e6">jasmine shrub</text>`
    + `<text x="80" y="124" text-anchor="middle" font-size="13" fill="#e9f5e6">Root of half: <tspan font-weight="700">${text(s.root)}</tspan></text>`
    + `<text x="280" y="190" text-anchor="middle" font-size="13" fill="#e9f5e6">8/9 of the swarm: <tspan font-weight="700">${text(s.eightNinths)}</tspan></text>`
    + `<text x="12" y="268" text-anchor="start" font-size="13" fill="#ffe08a">Left at the lotus: <tspan font-weight="700">${leftWords}</tspan>, should be ${want}</text>`;
}

/** The guess, as it stands. */
export function drawing(p: Problem, root: number, want = 2): string {
  if (p.halfSwarm) return beesDrawing(root, want);
  const t = trial(p.rule, root), c = p.cell;
  if (!p.bands) return tiles(p, root);
  const gap = (HIGH - p.bands.reduce((s, b) => s + b.rows * c, 0)) / p.bands.length;
  const none = frac(0), given = over(p.rule.given);
  // The parts are taken in the order the rule names them, until there are none left.
  const rootsReal = toNumber(t.roots) > toNumber(t.number) ? t.number : t.roots, rest = sub(t.number, rootsReal);
  const real = { roots: rootsReal, share: toNumber(t.share) > toNumber(rest) ? rest : t.share, result: t.short ? none : t.result };
  let y = 0, out = '';
  for (const b of p.bands) {
    const high = b.rows * c + gap, count = b.part === 'result' ? real.result : t[b.part], x = 10 + p.high * c + 12;
    out += box(0, y, WIDE, high, `fill="${b.fill}"`);
    if (b.art === 'swim' && high > 100) out += `<path d="M${WIDE - 60} ${n1(y + high - 9)}h34M${WIDE - 100} ${n1(y + 10)}h26" stroke="#7fb9c4" stroke-width="2" stroke-linecap="round"/>`;
    out += rows(count, real[b.part], root, 10, y + gap / 2, c, b.art);
    const lines = b.part === 'result' ? [...b.words, `should be ${given}`] : [...b.words], tall = high > 44;
    const first = y + high / 2 + 7 - (tall ? lines.length * 8 : 2);
    out += label(x, first, text(count), { anchor: 'start', size: tall ? 21 : 17 });
    if (tall) lines.forEach((w, i) => { out += label(x, first + 17 + i * 16, w, { anchor: 'start', size: 14, bold: false, fill: w.startsWith('should') ? 'var(--mark-ink)' : INK }); });
    else out += label(x + 8 + [...text(count)].reduce((w, d) => w + (/\d/.test(d) && d < ':' ? 10 : 6), 0), first, lines[0]!, { anchor: 'start', size: 13, bold: false });
    y += high;
  }
  return out;
}

/** Thin lines between tiles. */
function lines(x: number, y: number, w: number, h: number, k: number): string {
  let d = '';
  for (let i = 1; i < w - 0.01; i++) d += `M${n1(x + i * k)} ${n1(y)}v${n1(h * k)}`;
  for (let i = 1; i < h - 0.01; i++) d += `M${n1(x)} ${n1(y + i * k)}h${n1(w * k)}`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width=".6" opacity=".28"/>`;
}

function tiles(p: Problem, root: number): string {
  const t = trial(p.rule, root), k = p.cell, y = 28, a = toNumber(p.rule.coefficient), third = root * toNumber(p.rule.fraction ?? 0);
  const x = (WIDE - (p.high * (1 + toNumber(p.rule.fraction ?? 0)) + a) * k) / 2;
  let at = x, out = box(0, 0, WIDE, HIGH, `fill="${SAND}"`);
  const block = (w: number, fill: string, name: string, count: Frac) => {
    out += box(at, y, w * k, root * k, solid(fill)) + lines(at, y, w, root, k);
    out += label(at + (w * k) / 2, 20, name, { size: 14 }) + label(at + (w * k) / 2, y + (root * k) / 2 + 5, text(count), { size: w * k > 60 ? 18 : 13 });
    at += w * k;
  };
  block(root, GOLD, 'the number', t.number);
  if (third) block(third, GREEN, 'a third', t.share);
  block(a, CLAY, `${a} strips`, t.roots);
  return out + label(WIDE / 2, HIGH - 5, `${text(t.result)} in all, should be ${over(p.rule.given)}`, { size: 14, fill: 'var(--mark-ink)' });
}

export const FIGURE = { w: 320, h: 226 };

/** Why the rule works: the square with its strips, a step at a time. */
export function method(p: Problem, want = 2): { art: string; caption: string }[] {
  if (p.halfSwarm) return halfSwarmMethod(want);
  return p.rule.kind === 'subtracted' ? takenOff(p) : putOn(p);
}

function halfSwarmMethod(want: number) {
  const s = solve68(want);
  if (!s) throw new RangeError(`no exact answer when ${want} are left`);
  const x = 40, y = 26, S = 190, k = S / toNumber(s.root), w = toNumber(s.half) * k, rest = S - w;
  const f = frac(8, 9), share = toNumber(f) * S, taken = toNumber(s.coefficient) * k, left = S - share - taken;
  const b = top(s.dividedGiven), a = top(s.dividedCoefficient), half = top(s.half), corner = top(s.halfSquared), sum = top(s.sum), side = top(s.rootOfSum), root = over(s.root);
  const row = label(x + S / 2, 17, 'root of half'), beside = (yy: number, words: string, size = 14) => label(x + S + 8, yy, words, { anchor: 'start', size });
  const strip = toNumber(s.dividedGiven) / toNumber(s.root) * k;
  const strips = box(x + rest, y, w, S, solid(SAND)) + box(x, y + rest, S, w, solid(SAND));
  const cross = box(x + rest, y + rest, w, w, solid(CLAY)), inner = box(x, y, rest, rest, solid(WATER));
  const wSize = w < 45 ? 12 : 15, cSize = w < 45 ? 11 : 14;
  const widths = label(x + rest + w / 2, y + rest / 2 + 5, over(s.half), { size: wSize }) + label(x + rest / 2, y + rest + w / 2 + 5, over(s.half), { size: wSize });
  const n = Number(s.root.n), c = Math.round((S / n) * 1000) / 1000;
  const tick = (y1: number, y2: number) => `<line x1="${x + S + 1}" y1="${n1(y1)}" x2="${x + S + 10}" y2="${n1(y2)}" stroke="${INK}" stroke-width="1"/>`;
  return [
    {
      art: row + box(x, y, S, left, solid(WATER)) + box(x, y + left, S, taken, solid(SAND)) + box(x, y + S - share, S, share, solid(GREEN))
        + tick(y + left / 2, 28) + label(x + S + 13, 32, `${over(s.given)} left`, { anchor: 'start', size: 13 })
        + tick(y + left + taken / 2, 46) + label(x + S + 13, 50, `${over(s.coefficient)} row`, { anchor: 'start', size: 13 })
        + beside(y + S - share / 2 + 5, over(f)),
      caption: `<b>Work with half the swarm.</b> Halve the root (${top(s.coefficient)}) and ${want} left (${top(s.given)}). Set aside ${top(f)}; dividing the leftover ${top(s.unity)} gives <b>${a} rows and ${b} more</b>.`,
    },
    {
      art: row + box(x, y + strip, S, S - strip, solid(SAND)) + box(x, y, S, strip, solid(WATER)) + beside(y + strip / 2 + 5, `${over(s.dividedGiven)} left`) + label(x + S / 2, y + strip + (S - strip) / 2 + 5, `${over(s.dividedCoefficient)} rows`),
      caption: `<b>Remove ${a} rows.</b> Taking ${a} rows from the half-swarm square leaves ${b}.`,
    },
    {
      art: row + inner + strips + cross + widths + label(x + rest + w / 2, y + rest + w / 2 + 5, 'both', { size: cSize }),
      caption: `<b>Split into two strips.</b> Take one strip from the bottom and one from the side, each ${half} wide. They cross at the corner.`,
    },
    {
      art: row + inner + strips + cross + label(x + rest / 2, y + rest / 2 + 6, over(s.sum), { size: 18 }) + label(x + rest + w / 2, y + rest + w / 2 + 5, over(s.halfSquared), { size: cSize }) + label(x + rest / 2, y + rest / 2 + 26, `side ${over(s.rootOfSum)}`, { size: 14 }),
      caption: `<b>Add the overlap corner.</b> Corner = ${half} × ${half} = ${corner}. Inner square: ${b} + ${corner} = <b>${sum}</b>, side <b>${side}</b>.`,
    },
    {
      art: row + box(x, y, S, S, solid('#d3e8c0')) + rows(s.halfSwarm, s.halfSwarm, n, x, y, c, 'bee20') + `<path d="M${n1(x + rest)} ${y}V${y + S}M${x} ${n1(y + rest)}H${x + S}" stroke="var(--mark)" stroke-width="2" stroke-dasharray="5 4"/>` + beside(y + rest / 2 + 5, over(s.rootOfSum)) + beside(y + rest + w / 2 + 5, over(s.half)),
      caption: `<b>Rebuild and double.</b> Side = ${side} + ${half} = ${root}, so half is ${root} × ${root} = ${over(s.halfSwarm)}. Double it: <b>${over(s.swarm)} bees</b>.`,
    },
  ];
}

function takenOff(p: Problem) {
  const s = solve(p.rule), t = trial(p.rule, s.root), { unit } = p, fraction = p.rule.fraction;
  const x = 40, y = 26, S = 190, k = S / toNumber(s.root), w = toNumber(s.half) * k, rest = S - w, flock = unit === 'geese' ? 'flock' : 'quiver';
  const given = top(p.rule.given), b = top(s.dividedGiven), a = top(s.dividedCoefficient), half = top(s.half), corner = top(s.halfSquared), sum = top(s.sum), side = top(s.rootOfSum), root = over(s.root);
  const row = label(x + S / 2, 17, 'one row'), beside = (yy: number, words: string) => label(x + S + 8, yy, words, { anchor: 'start', size: 14 });
  const out: { art: string; caption: string }[] = [];
  if (fraction) {
    const share = toNumber(fraction) * S, taken = toNumber(p.rule.coefficient) * k, left = S - share - taken, f = top(fraction);
    out.push({
      art: row + box(x, y, S, left, solid(WATER)) + box(x, y + left, S, taken, solid(SAND)) + box(x, y + S - share, S, share, solid(GREEN))
        + beside(y + left / 2 + 5, `${over(p.rule.given)} left`) + beside(y + left + taken / 2 + 5, `${over(p.rule.coefficient)} rows`) + beside(y + S - share / 2 + 5, `${over(fraction)}`),
      caption: `<b>Clear the fraction.</b> Set aside ${f}; the remaining ${top(s.unity)} holds ${over(p.rule.coefficient)} rows and ${given}. Divide by ${top(s.unity)}: the whole ${flock} is <b>${a} rows and ${b} more</b>.`,
    });
  }
  const strip = toNumber(s.dividedGiven) / toNumber(s.root) * k;
  out.push({
    art: row + box(x, y + strip, S, S - strip, solid(SAND)) + box(x, y, S, strip, solid(WATER)) + beside(y + strip / 2 + 5, `${over(s.dividedGiven)} left`) + label(x + S / 2, y + strip + (S - strip) / 2 + 5, `${over(s.dividedCoefficient)} rows`),
    caption: fraction ? `<b>Remove ${a} rows.</b> Taking ${a} rows from the whole square leaves ${b}.`
      : `<b>Draw the square.</b> One row is the root. Take away ${a} rows, and ${b} ${unit} are left.`,
  });
  const strips = box(x + rest, y, w, S, solid(SAND)) + box(x, y + rest, S, w, solid(SAND));
  const cross = box(x + rest, y + rest, w, w, solid(CLAY)), inner = box(x, y, rest, rest, solid(WATER));
  const widths = label(x + rest + w / 2, y + rest / 2 + 5, over(s.half)) + label(x + rest / 2, y + rest + w / 2 + 5, over(s.half));
  out.push({
    art: row + inner + strips + cross + widths + label(x + rest + w / 2, y + rest + w / 2 + 5, 'both'),
    caption: `<b>Split into two strips.</b> Take one strip from the bottom and one from the side, each ${half} wide. They cross at the corner.`,
  }, {
    art: row + inner + strips + cross + label(x + rest / 2, y + rest / 2 + 6, over(s.sum), { size: 18 }) + label(x + rest + w / 2, y + rest + w / 2 + 5, over(s.halfSquared)) + label(x + rest / 2, y + rest / 2 + 26, `side ${over(s.rootOfSum)}`, { size: 14 }),
    caption: `<b>Add the overlap corner.</b> Corner = ${half} × ${half} = ${corner}. Inner square: ${b} + ${corner} = <b>${sum}</b>, side <b>${side}</b>.`,
  });
  const n = Number(s.root.n), c = S / n;
  out.push({
    art: row + box(x, y, S, S, solid(p.bands![0]!.fill)) + rows(s.answer, s.answer, n, x, y, Math.round(c * 1000) / 1000, p.bands![0]!.art) + `<path d="M${n1(x + rest)} ${y}V${y + S}M${x} ${n1(y + rest)}H${x + S}" stroke="var(--mark)" stroke-width="2" stroke-dasharray="5 4"/>` + beside(y + rest / 2 + 5, over(s.rootOfSum)) + beside(y + rest + w / 2 + 5, over(s.half)),
    caption: `<b>Put one strip back.</b> Side = ${side} + ${half} = ${root}, so the ${flock} is ${root} × ${root} = <b>${over(s.answer)} ${unit}</b>.${toNumber(s.root) === toNumber(p.rule.given) ? ` (${root} matching the leftover is coincidence.)` : ''}`,
  });
  return out;
}

function putOn(p: Problem) {
  const s = solve(p.rule), fraction = p.rule.fraction, r = toNumber(s.root), h = toNumber(s.half), a0 = toNumber(p.rule.coefficient);
  const extra = r * toNumber(fraction ?? 0), k = Math.min(190 / (r + h), 296 / (r + extra + a0)), x = 12, y = 26;
  const R = r * k, w = h * k, total = top(p.rule.given), b = top(s.dividedGiven), a = top(s.dividedCoefficient), half = top(s.half), corner = top(s.halfSquared), sum = top(s.sum), side = top(s.rootOfSum), root = over(s.root);
  const square = box(x, y, R, R, solid(GOLD)), name = label(x + R / 2, y + R / 2 + 5, 'the number'), across = label(x + R / 2, 17, 'the root');
  const out: { art: string; caption: string }[] = [];
  if (fraction) out.push({
    art: across + square + name + box(x + R, y, extra * k, R, solid(GREEN)) + label(x + R + (extra * k) / 2, y + R / 2 + 5, over(fraction)) + box(x + R + extra * k, y, a0 * k, R, solid(CLAY)) + label(x + R + (extra + a0 / 2) * k, 17, `${a0} strips`) + label(x, y + R + 24, `${over(p.rule.given)} in all`, { anchor: 'start' }),
    caption: `<b>Clear the third.</b> With a third added, the square is ${top(s.unity)} of itself. Divide everything by ${top(s.unity)}: the square and <b>${a} strips</b> make <b>${b}</b>.`,
  });
  out.push({
    art: across + square + name + box(x + R, y, 2 * w, R, solid(CLAY)) + label(x + R + w, 17, `${over(s.dividedCoefficient)} strips`) + label(x, y + R + 24, `${over(s.dividedGiven)} in all`, { anchor: 'start' }),
    caption: fraction ? `<b>Set up the strips.</b> The square plus ${a} strips make ${b}.` : `<b>Set up the strips.</b> The square plus ${a} strips as long as its side make ${b}.`,
  });
  const strips = box(x + R, y, w, R, solid(CLAY)) + box(x, y + R, R, w, solid(CLAY)) + label(x + R + w / 2, y + R / 2 + 5, over(s.half)) + label(x + R / 2, y + R + w / 2 + 5, over(s.half));
  const beside = (words: string) => label(x + R + w + 10, y + R / 2 + 5, words, { anchor: 'start', size: 14 });
  out.push({
    art: across + square + name + strips + box(x + R, y + R, w, w, empty),
    caption: `<b>Split the strips.</b> Move half to the bottom so two bands of width ${half} frame the square, leaving one empty corner.`,
  }, {
    art: across + square + name + strips + box(x + R, y + R, w, w, solid(GREEN)) + beside(`side ${over(s.rootOfSum)}`) + label(x + R + w + 10, y + R + w / 2 + 5, `+ ${over(s.halfSquared)}`, { anchor: 'start', size: 14 }),
    caption: `<b>Fill the corner.</b> Corner = ${half} × ${half} = ${corner}. Total square: ${b} + ${corner} = <b>${sum}</b>, side <b>${side}</b>.`,
  }, {
    art: label(x + R / 2, 17, root) + square + lines(x, y, r, r, k) + label(x + R / 2, y + R / 2 + 6, over(s.answer), { size: 18 }) + box(x + R, y, w, R, empty) + box(x, y + R, R + w, w, empty),
    caption: `<b>Subtract one band.</b> Side = ${side} − ${half} = ${root}, so the number is ${root} × ${root} = <b>${over(s.answer)}</b>.`,
  });
  return out;
}
