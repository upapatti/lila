import { describe, expect, it } from 'vitest';
import { add, equal, frac } from '../maths/fraction.ts';
import { corners, outside, words } from './drawn.ts';
import {
  BIN, FIGURE, FIRST, LARGE, LEFT, LOAN_SLIDER, LOAN_WRONG, MOST, NEW, OLD, PROFIT93, PURSE, S, SHARES_SLIDER, SHOP, SMALL, STEPS, TRAPS, WIDE, X,
  answer, bin, bought, boughtSpoken, buy, grainSpoken, guess, heapsAt, loanAsk, loanLentAt, loanOutput, loanScene, loanSpoken, loanSteps, loanVerdict,
  measureAt, method, picks, saffronSpoken, sharesAsk, sharesIsFair, sharesOutput, sharesRates, sharesScene, sharesSplit, sharesSpoken, sharesSteps, sharesSummary, sharesTotals, sharesVerdict, shop, trapTabs, turned,
} from './rule-of-three.ts';

const heaps = Array.from({ length: MOST }, (_, i) => i + 1), sizes = Array.from({ length: LARGE - SMALL + 1 }, (_, i) => SMALL + i);

describe('the saffron', () => {
  it('shows the price in 71, and is right only when all the money is spent', () => {
    expect(bought(1)).toBe('2¹⁄₂ palas in 1 heap');
    expect(boughtSpoken(1)).toBe('2 and 1/2 palas in 1 heap');
    expect(saffronSpoken(1)).not.toMatch(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉⁄]/);
    expect(words(guess(1).words)).toBe('2 1/2 palas cost  3/7 of a nishka. You still have 8 4/7 to spend—buy more saffron.');
    expect(guess(FIRST, true).state).toBe('idle');
    const right = heaps.filter((h) => guess(h).right);
    expect(right).toEqual([21]);
    expect(equal(buy(21).cost, PURSE)).toBe(true);
    expect(FIRST).not.toBe(21);
    expect(words(guess(21).words)).toBe('✓ Solved! 52 1/2 palas cost 9 nishkas (21 heaps). Open Show the working below.');
    expect(bought(21)).toBe('52¹⁄₂ palas in 21 heaps');
    expect(words(guess(22).words)).toContain('3/7 over budget');
    expect(words(guess(7).words)).toContain('17 1/2 palas cost 3 nishkas.');
  });
  it('draws inside its box, and the handle goes back to its own amount', () => {
    for (const h of heaps) {
      const d = shop(h);
      expect(outside(corners(d.art), SHOP), `${h}`).toEqual([]);
      expect(heapsAt(d.handle[0])).toBe(h);
    }
    expect([heapsAt(-50), heapsAt(900)]).toEqual([1, MOST]);
    // Both strips end on the same line: 7 heaps are 3 coins long.
    expect((X + 7 * S - X) / 3).toBeCloseTo((S * 7) / 3);
  });
  it('works in the order of the book', () => {
    const all = Array.from({ length: STEPS }, (_, i) => method(i));
    for (const step of all) expect(outside(corners(step.art), FIGURE)).toEqual([]);
    const [, times, divide, check] = all.map((step) => words(step.caption));
    expect(times).toContain('2 1/2 × 9 = 22 1/2');
    expect(divide).toContain('22 1/2 ÷  3/7 = 52 1/2 palas');
    expect(check).toContain('21 heaps');
    expect(check).toContain('52 palas, 2 karshas');
  });
});

describe('the grain', () => {
  it('waits for a guess, and says nothing until the wall has been at 5', () => {
    for (const s of sizes) expect(answer(null, s, false).right).toBe(false);
    for (const { key } of picks) {
      expect(answer(key, OLD, false).right).toBe(false);
      expect(answer(key, NEW, true).right).toBe(key === 'more');
      expect(words(answer(key, NEW, true).words)).toContain('fills 140 times (5 × 140 = 700 āḍhakas, matching 7 × 100 = 700).');
      expect(words(answer(key, 10, true).words)).toContain('10 × 70 = 700');
    }
    expect(words(answer('more', 6, false).words)).toContain('fills 116 2/3 times. Keep moving the wall to 5.');
    expect(grainSpoken(6)).not.toMatch(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉⁄]/);
  });
  it('draws the same area at every width, inside its box', () => {
    const area = (size: number) => [...bin(size).art.matchAll(/width="([\d.]+)" height="([\d.]+)" fill="#(?:e3b95c|f0d28a)"/g)].reduce((t, m) => t + Number(m[1]) * Number(m[2]), 0);
    for (const s of sizes) {
      expect(outside(corners(bin(s).art), BIN), `${s}`).toEqual([]);
      expect(area(s)).toBeCloseTo(area(OLD), 3);
      expect(measureAt(bin(s).handle[0])).toBe(s);
    }
    expect([measureAt(LEFT), measureAt(LEFT + 99 * WIDE)]).toEqual([SMALL, LARGE]);
  });
  it('multiplies by the first and divides by the last (note 2 to 74)', () => {
    const [, by, into, not] = turned().map(words);
    expect(by).toContain('100 × 7 = 700');
    expect(into).toContain('700 ÷ 5 = 140');
    expect(not).toContain('100 × 5 ÷ 7 = 71 3/7');
  });
});

const loanStops = Array.from({ length: LOAN_SLIDER.max - LOAN_SLIDER.min + 1 }, (_, i) => LOAN_SLIDER.min + i);
const shareStops = Array.from({ length: SHARES_SLIDER.max - SHARES_SLIDER.min + 1 }, (_, i) => SHARES_SLIDER.min + i);

describe('two trade traps (entries 89 and 93)', () => {
  it('offers two non-empty tab labels for entry 89 and entry 93', () => {
    expect(trapTabs.map((t) => t.key)).toEqual(['loan', 'shares']);
    for (const tab of trapTabs) expect(tab.name.trim().length).toBeGreaterThan(0);
    expect(loanAsk).toContain('1000');
    expect(sharesAsk).toContain('51, 68, 85');
  });

  it('entry 89 loan: starts at the 60%-off trap (400) and is right only at 625', () => {
    expect(equal(LOAN_WRONG, 400)).toBe(true);
    expect(equal(loanLentAt(LOAN_SLIDER.first), LOAN_WRONG)).toBe(true);
    expect(loanOutput(LOAN_SLIDER.first)).toBe('400 coins');

    const first = loanVerdict(LOAN_SLIDER.first, true);
    expect(first.right).toBe(false);
    expect(first.state).toBe('idle');
    expect(words(first.words)).toContain('Subtracting 60% of 1000 gives 400');
    expect(words(first.words)).toContain('400, which earns only 240—returning 640 (360 short)');

    const rightStops = loanStops.filter((s) => loanVerdict(s).right);
    expect(rightStops).toEqual([25]);
    expect(equal(loanLentAt(25), 625)).toBe(true);
    expect(words(loanVerdict(25).words)).toContain('625 earns 375, returning 1000');
    expect(words(loanVerdict(25).words)).toContain('1000 ÷  8/5 = 625');

    expect(words(loanVerdict(40).words)).toContain('lending 1000 earns 600, returning 1600');
    expect(words(loanVerdict(20).words)).toContain('Too low: 500 earns 300');
    expect(words(loanVerdict(30).words)).toContain('Too high: 750 earns 450');
  });

  it('entry 89 loan: draws inside its box at every stop, with spoken text and both methods', () => {
    for (const stop of loanStops) {
      expect(outside(corners(loanScene(stop)), TRAPS), `loan stop ${stop}`).toEqual([]);
      expect(loanSpoken(stop)).toContain(`lent ${loanLentAt(stop).n}`);
    }
    const [byProd, bySup, trap] = loanSteps().map(words);
    expect(byProd).toContain('100 × 1000 ÷ 160 = 625');
    expect(byProd).toContain('60 × 1000 ÷ 160 = 375');
    expect(bySup).toContain('1000 ÷  8/5 = 625');
    expect(trap).toContain('400, which earns only 240 and comes back as 640');
  });

  it('entry 93 fair shares: starts at equal gains (32, 32, 32) and is fair only at (24, 32, 40)', () => {
    expect(equal(PROFIT93, 96)).toBe(true);
    expect(sharesSplit(SHARES_SLIDER.first)).toEqual([frac(32), frac(32), frac(32)]);
    expect(sharesTotals(SHARES_SLIDER.first)).toEqual([frac(83), frac(100), frac(117)]);
    expect(sharesOutput(SHARES_SLIDER.first)).toBe('32 coins');
    expect(sharesSummary(SHARES_SLIDER.first)).toBe('Gains: 32, 32, 32 · Shares: 83, 100, 117');

    const opening = sharesVerdict(SHARES_SLIDER.first, true);
    expect(opening.right).toBe(false);
    expect(opening.state).toBe('idle');
    expect(words(opening.words)).toContain('Equal gains (32 each)');
    expect(words(opening.words)).toContain('32/51');
    expect(words(opening.words)).toContain('32/85');

    const fairStops = shareStops.filter((s) => sharesIsFair(s));
    expect(fairStops).toEqual([12]);
    expect(shareStops.filter((s) => sharesVerdict(s).right)).toEqual([12]);
    expect(sharesSplit(12)).toEqual([frac(24), frac(32), frac(40)]);
    expect(sharesTotals(12)).toEqual([frac(75), frac(100), frac(125)]);
    expect(sharesRates(12)).toEqual([frac(8, 17), frac(8, 17), frac(8, 17)]);
    expect(words(sharesVerdict(12).words)).toContain('8/17');
    expect(words(sharesVerdict(12).words)).toContain('75, 100 and 125');

    // Past fair shares, the third trader's coin earns more than the first's.
    expect(words(sharesVerdict(10).words)).toContain('Not level yet: trader 3 earns  44/85 per coin');
    expect(words(sharesVerdict(10).words)).toContain('20/51 for trader 1');
  });

  it('entry 93 fair shares: keeps total profit 96, draws inside its box at every stop, and explains both book ways', () => {
    for (const stop of shareStops) {
      const [a, b, c] = sharesSplit(stop);
      expect(equal(add(add(a, b), c), PROFIT93), `profit sum at ${stop}`).toBe(true);
      expect(outside(corners(sharesScene(stop)), TRAPS), `shares stop ${stop}`).toEqual([]);
      expect(sharesSpoken(stop)).toContain('first trader put in 51');
    }
    const [poolStep, way1, way2, trap] = sharesSteps().map(words);
    expect(poolStep).toContain('51 + 68 + 85 = 204');
    expect(way1).toContain('75, 100 and 125');
    expect(way1).toContain('24, 32 and 40');
    expect(way2).toContain('300 − 204 = 96');
    expect(way2).toContain('8/17');
    expect(trap).toContain('32/51');
    expect(trap).toContain('32/85');
  });
});
