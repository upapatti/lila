import { describe, expect, it } from 'vitest';
import { frac, toNumber } from '../maths/fraction.ts';
import { heap } from '../maths/grain.ts';
import { corners, outside, words } from './drawn.ts';
import { BOOK, GUESS, LEANS, type Lean, ROOM, ROUND, SAME, SIZE, STEPS, amountAt, changed, choices, chosen, edgeOf, goals, grains, leanMethod, leaningHeaps, openHeap, openMethod, poured, ready, roundAt, sceneSpoken, waiting } from './grain.ts';

const BAD = /NaN|undefined|Infinity|null/;
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const rounds = range(ROUND.min, ROUND.max).map(roundAt), amounts = range(GUESS.min, GUESS.max).map(amountAt);
const none: Record<Lean, number> = { wall: 0, inner: 0, outer: 0 }, all: Record<Lean, number> = { wall: 1, inner: 1, outer: 1 };
/** Every corner of every shape, the points of every path, and the left and right ends of every label, about. */
const points = (svg: string) => [
  ...corners(svg),
  ...[...svg.matchAll(/<path d="M([^"]*)"/g)].flatMap(([, d]) => d!.split('L').map((p) => p.split(',').map(Number) as [number, number])),
  ...[...svg.matchAll(/<text x="([^"]*)" y="([^"]*)" text-anchor="(\w+)" font-size="(\d+)"[^>]*>([^<]*)</g)].flatMap(([, x, y, anchor, size, t]) => {
    const w = t!.length * Number(size) * 0.56, from = Number(x) - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0);
    return [[from, Number(y)], [from + w, Number(y)]] as [number, number][];
  }),
];
const texts = (svg: string) => [...svg.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1]);

describe('the open heap', () => {
  it('opens on Bhaskara’s 60 round, and not on the answer', () => {
    expect(roundAt(ROUND.start)).toBe(BOOK.round);
    expect(amounts).toContain(600);
    expect(amountAt(GUESS.start)).not.toBe(600);
    const first = goals.pour + ready(null) + texts(openHeap({ ...BOOK, lies: null, known: false })).join(' ');
    expect(first).toContain('60');
    expect(first).not.toMatch(/600|high|\b6\b/);
    expect(texts(openHeap({ ...BOOK, lies: null, known: false }))).toEqual(['60 cubits round', '1 solid cubit']);
  });
  it('has one right guess, and a wrong one never seems to reach the rope', () => {
    for (const a of amounts) {
      const said = poured(a);
      expect(said.right).toBe(a === 600);
      if (a === 600) continue;
      expect(words(said.words)).not.toMatch(/600|about 60 /);
      expect(said.words).toContain(a < 600 ? 'Pour more' : 'Pour less');
      expect(ready(a)).toContain(a < 600 ? 'too little' : 'too much');
    }
    expect(words(poured(500).words)).toContain('500 solid cubits reach only about 56 cubits around');
    expect(words(poured(700).words)).toContain('about 63 cubits around');
    expect(words(poured(600).words)).toBe('✓ Solved! 600 solid cubits (6 cubits high). Open Show the method or try leaning heaps next.');
    expect(sceneSpoken('open', 60, 'fine', null, true, none, false)).not.toMatch(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉⁄]/);
  });
  it('leaves a gap that can be seen after the nearest misses', () => {
    // The foot of the heap is the lowest corner of the shapes after the floor. At 375 px a unit is about 0.86 px.
    const right = (lies: number) => Math.max(...[...openHeap({ ...BOOK, lies, known: false }).matchAll(/<polygon points="([^"]*)" fill="rgb/g)].flatMap((m) => m[1]!.split(' ').map((p) => Number(p.split(',')[0]))));
    expect(right(600)).toBeCloseTo(330, 0);
    expect(right(600) - right(500)).toBeGreaterThan(7);
    expect(right(700) - right(600)).toBeGreaterThan(6);
  });
});

describe('the leaning heaps', () => {
  it('are Bhaskara’s 30, 15 and 45, and give nothing away before the choice', () => {
    expect(LEANS.map((p) => edgeOf(BOOK.round, p))).toEqual([frac(30), frac(15), frac(45)]);
    expect(choices).toEqual(['Wall, 30', 'Inner corner, 15', 'Outer corner, 45', 'All the same']);
    expect(waiting + goals.lean + texts(leaningHeaps(none, false)).join(' ')).not.toMatch(/60|300|150|450/);
  });
  it('are right only for all the same, and say 300, 150 and 450 only then', () => {
    LEANS.forEach((p, i) => {
      for (const tried of [[p], [...LEANS]]) {
        const said = chosen(i, tried);
        expect(said.right).toBe(false);
        expect(said.words).toContain('60 cubits around');
        expect(said.words).not.toMatch(/300|150|450/);
        expect(said.words).toContain(tried.length === 3 ? 'All three complete to 60' : 'larger than the others');
      }
    });
    expect(chosen(SAME, []).right).toBe(true);
    expect(words(chosen(SAME, []).words)).toBe('✓ Right! All three come from the same 60-cubit heap (600): half is 300, a quarter 150, three quarters 450.');
  });
  it('carry their three amounts once they are known', () => {
    expect(texts(leaningHeaps(all, true)).filter((t) => t!.includes('solid'))).toEqual(['300 solid cubits', '150 solid cubits', '450 solid cubits']);
    expect(texts(leaningHeaps({ ...all, inner: 0.99 }, false)).filter((t) => t!.startsWith('whole'))).toEqual(['whole: 60 round', 'whole: ?', 'whole: 60 round']);
  });
});

describe('other sizes and grains', () => {
  it('say the numbers of the maths', () => {
    const number = (x: { n: bigint; d: bigint }) => { const whole = x.n / x.d, rest = x.n % x.d; return rest ? `${whole} ${rest}/${x.d}` : String(whole); };
    for (const round of rounds) for (const grain of grains) {
      const h = heap(round, grain), said = words(changed(round, grain).words);
      expect(said).toContain(`(${number(h.height)} cubits)`);
      expect(said).toContain(`holds ${number(h.content)} solid cubits.`);
      // No sentence says “1 cubits”.
      expect(toNumber(h.height)).toBeGreaterThan(1);
    }
    expect(words(changed(60, 'fine').words)).toBe('A heap of fine grain, such as mustard seed is an eleventh as high as its base (5 5/11 cubits) and holds 545 5/11 solid cubits.');
  });
});

describe('the drawings', () => {
  it('stay inside for every guess, at every moment of the pour', () => {
    for (const a of amounts) for (const k of [0, 0.001, 0.3, 1]) {
      const art = openHeap({ ...BOOK, lies: a * k, known: false });
      expect(art).not.toMatch(BAD);
      expect(outside(points(art), SIZE), `${a}`).toEqual([]);
    }
  });
  it('stay inside for every size and grain', () => {
    for (const round of rounds) for (const grain of grains) {
      const art = openHeap({ round, grain, lies: null, known: true });
      expect(art).not.toMatch(BAD);
      expect(outside(points(art), SIZE), `${round} ${grain}`).toEqual([]);
    }
    for (const whole of [none, all, { ...none, outer: 0.4 }]) {
      const art = leaningHeaps(whole, whole === all);
      expect(art).not.toMatch(BAD);
      expect(outside(points(art), SIZE)).toEqual([]);
    }
  });
  it('stay inside in the method, which has a caption for every step', () => {
    for (const method of [openMethod, leanMethod]) for (const i of range(0, STEPS - 1)) {
      const m = method(i);
      expect(m.art + m.caption).not.toMatch(BAD);
      expect(outside(points(m.art), ROOM), `step ${i}`).toEqual([]);
    }
  });
  it('use letters of 14 or more', () => {
    const art = openHeap({ ...BOOK, lies: 1, known: true }) + leaningHeaps(all, true) + range(0, STEPS - 1).map((i) => openMethod(i).art + leanMethod(i).art).join('');
    for (const [, size] of art.matchAll(/font-size="(\d+)"/g)) expect(Number(size)).toBeGreaterThanOrEqual(14);
  });
  it('say in the method what the book prints', () => {
    expect(texts(leanMethod(0).art)).toEqual(['30 × 2 = 60', '15 × 4 = 60', '45 × 1¹⁄₃ = 60']);
    expect(texts(leanMethod(1).art)).toEqual(['600 ÷ 2 = 300', '600 ÷ 4 = 150', '600 ÷ 1¹⁄₃ = 450']);
    expect(words(openMethod(2).caption)).toContain('10 × 10 × 6 = 600');
    expect(words(leanMethod(2).caption)).toContain('5 × 5 × 3 = 75');
  });
});
