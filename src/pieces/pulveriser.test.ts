import { describe, expect, it } from 'vitest';
import { pulveriser } from '../maths/pulveriser.ts';
import { BIG, FAR, type Question, TRIES, WIDE, dots, drawing, guess, inWords, method, offer, plotSpoken, reach } from './pulveriser.ts';
import { corners, outside, words } from './drawn.ts';

const ask = (a: number, b: number, c: number) => {
  const q: Question = { a, b, c }, result = pulveriser(a, b, c);
  return { q, result, steps: method(q, result) };
};

let seed = 1817;
const rand = (lo: number, hi: number) => { seed = (seed * 48271) % 2147483647; return lo + (seed % (hi - lo + 1)); };
const cases: [number, number, number][] = [
  [221, 195, 65], [100, 63, 90], [100, 63, -90], [60, 13, 16], [60, 13, -16], [5, 3, 23], [5, 3, -23], [5, 13, 0], [5, 13, 65],
  [3, 5, -23], [3, 5, 23], [1, 5, -7], [1, 5, 7], [3, 5, -20], [1, 2, 3],
  [221, 195, 64], [1, 1, 0], [999, 1, 5], [1, 999, -999], [999, 998, 1], [610, 377, 1], [7, 7, -7],
  ...Array.from({ length: 300 }, (): [number, number, number] => [rand(1, 999), rand(1, 999), rand(-999, 999)]),
];

const pair = (s: { top: { pair: { multiplier: number; quotient: number } } | null }) => [s.top?.pair.multiplier, s.top?.pair.quotient];
const texts = (art: string) => [...art.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map((m) => words(m[1]!));

describe('the method in steps', () => {
  it('entry 253: six steps, the column 1, 7, 5, 0, then 35 and 40, then 5 and 6', () => {
    const { q, result, steps } = ask(221, 195, 65), said = steps.map((s) => words(s.caption));
    expect(steps).toHaveLength(6);
    expect(inWords(q, result, steps[2]!)).toBe('The questions, from the top: 221 × blank + 65 = 195 × blank; 17 × blank + 5 = 15 × blank; 2 × blank + 5 = 15 × blank; 2 × 0 + 5 = 1 × 5. The column at the side: 1, 7, 5, 0.');
    expect(said[3]).toContain('7 × 5 + 0 = 35');
    expect(said[3]).toContain('1 × 35 + 5 = 40');
    expect(inWords(q, result, steps[3]!)).toContain('17 × 35 + 5 = 15 × 40; 2 × 35 + 5 = 15 × 5; 2 × 0 + 5 = 1 × 5.');
    expect(pair(steps[4]!)).toEqual([5, 6]);
    expect(steps[4]!.top!.notes).toEqual(['35 − 2 × 15 = 5', '40 − 2 × 17 = 6']);
    expect(said[5]).toContain('221 × 5 + 65 = 1170 = 195 × 6');
  });
  it('entry 255: 18 and 30; entry 256: 45 and 70; entry 257: 11 and 52, or 2 and 8 taken away', () => {
    expect(pair(ask(100, 63, 90).steps.at(-1)!)).toEqual([18, 30]);
    expect(pair(ask(100, 63, -90).steps.at(-1)!)).toEqual([45, 70]);
    const odd = ask(60, 13, 16), away = ask(60, 13, -16);
    expect(odd.steps.map((s) => inWords(odd.q, odd.result, s)).at(-1)).toContain('column at the side: 4, 1, 1, 1, 1, 16, 0.');
    expect(pair(odd.steps.at(-1)!)).toEqual([11, 52]);
    expect(pair(away.steps.at(-1)!)).toEqual([2, 8]);
    expect(words(away.steps.at(-2)!.caption)).toContain('already solves subtracting 16');
  });
  it('handles cuts === 0, negative multiplier in positive, and odd-column subtractive cases cleanly', () => {
    const pos = ask(3, 5, 23), sub = ask(3, 5, -23);
    expect(pair(pos.steps.at(-1)!)).toEqual([4, 7]);
    expect(words(pos.steps.at(-2)!.caption)).toContain('5 − 11 = −6 and 3 − 2 = 1.');
    expect(words(pos.steps.at(-2)!.caption)).toContain('Add 5 and 3 together so neither is below 0: 4 and 7.');
    expect(pair(sub.steps.at(-1)!)).toEqual([11, 2]);
    expect(words(sub.steps.at(-2)!.caption)).toContain('subtracting 23, matching this puzzle: 11 and 2.');

    const zeroAdd = ask(1, 5, 7), zeroSub = ask(1, 5, -7), small = ask(1, 2, 3), cipherSub = ask(3, 5, -20);
    for (const run of [zeroAdd, zeroSub, small, cipherSub]) {
      for (const s of run.steps) expect(words(s.caption)).not.toMatch(/0 times|Subtract together/);
    }
    expect(pair(zeroAdd.steps.at(-1)!)).toEqual([3, 2]);
    expect(words(zeroAdd.steps.at(-2)!.caption)).toContain('5 − 7 = −2 and 1 − 0 = 1.');
    expect(pair(zeroSub.steps.at(-1)!)).toEqual([7, 0]);
    expect(words(zeroSub.steps.at(-2)!.caption)).toContain('subtracting 7, matching this puzzle: 7 and 0.');
    expect(pair(small.steps.at(-1)!)).toEqual([1, 2]);
    expect(words(small.steps.at(-2)!.caption)).toContain('2 − 3 = −1 and 1 − 0 = 1.');
    expect(pair(cipherSub.steps.at(-1)!)).toEqual([10, 2]);
    expect(words(cipherSub.steps.at(-2)!.caption)).toContain('5 − 0 = 5 and 3 − 4 = −1.');

    for (const [a, b, c] of cases) {
      for (const s of ask(a, b, c).steps) {
        const text = `${words(s.caption)} ${(s.top?.notes ?? []).join(' ')}`;
        expect(text, `${a},${b},${c}`).not.toMatch(/− −|\+ −|-\d|\b0 times/);
      }
    }
  });
  it('entry 260: the question answers itself at once', () => {
    const { steps } = ask(5, 13, 65);
    expect(steps).toHaveLength(2);
    expect(words(steps[0]!.caption)).toContain('5 × 0 + 65 = 13 × 5');
  });
  it('entry 248: one step that says why there is no answer, and no ladder', () => {
    const { q, result, steps } = ask(221, 195, 64);
    expect(steps).toHaveLength(1);
    expect(words(steps[0]!.caption)).toContain('13 divides both 221 and 195');
    expect(drawing(q, result, steps[0]!, null)).toBeNull();
  });
  it('is concise: <=36 words per step and <=7 steps for book cases, <=8 for any others', () => {
    for (const [a, b, c] of [[221, 195, 65], [100, 63, 90], [100, 63, -90], [60, 13, 16], [60, 13, -16], [BIG.a, BIG.b, BIG.c]] as const) {
      const { steps } = ask(a, b, c);
      expect(steps.length).toBeLessThanOrEqual(7);
      for (const s of steps) expect(words(s.caption).split(/\s+/).filter((w) => /[a-z\d]/i.test(w)).length, words(s.caption)).toBeLessThanOrEqual(36);
    }
    for (const [a, b, c] of cases) expect(ask(a, b, c).steps.length).toBeLessThanOrEqual(8);
  });
  it('says only true sums at every step, in the caption and on the rungs, and ends on the answer', () => {
    const minus = (w: string) => Number(w.replace('−', '-'));
    for (const [a, b, c] of cases) {
      const { q, result, steps } = ask(a, b, c), where = `${a}, ${b}, ${c}`;
      for (const s of steps) {
        const said = `${words(s.caption)} ${inWords(q, result, s)}`;
        expect(said, where).not.toMatch(/NaN|undefined|Infinity|null/);
        for (const [m, l, x, sign, add, r, y] of said.matchAll(/(\d+) × (−?\d+) ([+−]) (\d+) = (\d+) × (−?\d+)/g)) if (Number(l) * minus(x!) + (sign === '+' ? 1 : -1) * Number(add) !== Number(r) * minus(y!)) throw new Error(`${where}: ${m}`);
        for (const [m, l, x, add, y] of said.matchAll(/(\d+) × (\d+) \+ (\d+) = (\d+)\b(?! ×)/g)) if (Number(l) * Number(x) + Number(add) !== Number(y)) throw new Error(`${where}: ${m}`);
        for (const [m, long, by, short, over] of said.matchAll(/(\d+) = (\d+) × (\d+) \+ (\d+)/g)) if (Number(long) !== Number(by) * Number(short) + Number(over)) throw new Error(`${where}: ${m}`);
        for (const [m, l, r, y] of `${said} ${s.top?.notes?.join(' ') ?? ''}`.matchAll(/(?<![×\d] ?)(?<!\d)(\d+) − (−?\d+) = (−?\d+)/g)) if (Number(l) - minus(r!) !== minus(y!)) throw new Error(`${where}: ${m}`);
      }
      if (result.kind === 'impossible') continue;
      expect(guess(q, result.answer.multiplier).right).toBe(true);
      expect(pair(steps.at(-1)!)).toEqual([result.answer.multiplier, result.answer.quotient]);
      expect(words(steps.at(-1)!.caption)).toContain(`Multiplier ${result.answer.multiplier} works.`);
    }
  });
});

describe('trying numbers', () => {
  it('finds every answer of the book on the slider, but not ours', () => {
    for (const [a, b, c] of cases.slice(0, 5)) expect(ask(a, b, c).result).toMatchObject({ kind: 'solved' });
    for (const [a, b, c] of cases.slice(0, 5)) { const { q, result } = ask(a, b, c); expect(result.kind === 'solved' && result.answer.multiplier <= reach(q, result)).toBe(true); }
    for (let x = 0; x <= FAR; x++) expect(guess(BIG, x).right).toBe(false);
    const { result } = ask(BIG.a, BIG.b, BIG.c);
    expect(result).toMatchObject({ answer: { multiplier: 230, quotient: 285 } });
    expect(result.kind === 'solved' && result.divisions).toHaveLength(4);
  });
  it('offers our big question once the answer is found, or after a few tries', () => {
    const { q, result } = ask(221, 195, 65), ours = ask(BIG.a, BIG.b, BIG.c), far = ask(999, 998, 1);
    expect(offer(q, result, 1, 1)).toBeNull();
    expect(offer(q, result, 5, 2)?.button).toBe(true);
    expect(offer(q, result, 9, TRIES)?.button).toBe(true);
    expect(offer(q, result, 5, 2)?.words).toContain('trial and error works');
    expect(offer(q, result, 9, TRIES)?.words).toContain('Trying one by one gets slow');
    const never = ask(6, 4, 3);
    expect(offer(never.q, never.result, 1, TRIES - 1)).toBeNull();
    expect(offer(never.q, never.result, 7, TRIES)).toEqual({ words: 'Still no remainder 0? Open Show the method below to see why.', button: false });
    expect(offer(ours.q, ours.result, 1, 1)).toMatchObject({ button: false });
    expect(offer(far.q, far.result, 1, 1)?.words).toContain('past the slider’s range');
    for (const [a, b, c] of cases) { const x = ask(a, b, c); if (x.result.kind === 'solved' && x.result.answer.multiplier > reach(x.q, x.result)) expect(offer(x.q, x.result, 1, 1)?.words).toContain('past the slider’s range'); }
  });
});

describe('the drawings', () => {
  it('keep the whole ladder inside at every step, with the size unchanged', () => {
    for (const [a, b, c] of cases) {
      const { q, result, steps } = ask(a, b, c), sizes = new Set<number>();
      steps.forEach((s, i) => {
        const d = drawing(q, result, s, steps[i - 1] ?? null);
        if (!d) return;
        sizes.add(d.h);
        expect(outside(corners(d.art), { x: 0, y: 0, w: WIDE, h: d.h }), `${a}, ${b}, ${c}`).toEqual([]);
        expect(d.art).not.toMatch(/NaN|undefined|Infinity|null/);
      });
      expect(sizes.size).toBeLessThanOrEqual(1);
    }
  });
  it('writes the column of entry 253 down the side: 1, 7, 5, 0', () => {
    const { q, result, steps } = ask(221, 195, 65), all = texts(drawing(q, result, steps[2]!, steps[1]!)!.art);
    const side = [...drawing(q, result, steps[2]!, steps[1]!)!.art.matchAll(/<text x="352" y="([\d.]+)"[^>]*>(\d+)</g)].sort((x, y) => Number(x[1]) - Number(y[1])).map((m) => Number(m[2]));
    expect(side).toEqual([1, 7, 5, 0]);
    expect(all).toContain('17 = 1 × 15 + 2');
    expect(all).toContain('15 = 7 × 2 + 1');
  });
  it('keep every dot inside, at both ends of the slider', () => {
    for (const [a, b, c] of cases) {
      const { q, result } = ask(a, b, c), max = reach(q, result);
      for (const x of [0, 1, max]) expect(outside(corners(dots(q, [0, 1, max], x, max)), { x: 0, y: 0, w: 400, h: 158 }), `${a}, ${b}, ${c}`).toEqual([]);
    }
  });
});

describe('a guess', () => {
  it('is right, leaves a remainder, or is below zero', () => {
    const q = { a: 100, b: 63, c: -90 };
    expect(guess(q, 45)).toEqual({ right: true, state: 'right', words: '✓ Solved! 100 × 45 − 90 = 4410 = 70 × 63 (remainder 0). Multiplier 45 works. Open Show the method below.' });
    expect(guess(q, 1, true).state).toBe('idle');
    expect(guess(q, 1).words).toBe('100 × 1 − 90 = 10. Divided by 63, the remainder is 10. Try another multiplier.');
    expect(guess(q, 0)).toEqual({ right: false, state: 'wrong', words: '100 × 0 − 90 = −90. That is below 0. Try a bigger multiplier.' });
    expect(plotSpoken(q, 1)).toBe('Multiplier 1: 100 × 1 − 90 = 10. Remainder when divided by 63 is 10.');
  });
});
