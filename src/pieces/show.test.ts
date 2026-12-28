import { describe, expect, it } from 'vitest';
import { frac } from '../maths/fraction.ts';
import { bees, html, spoken, spokenOf, text } from './show.ts';

describe('show formatting', () => {
  it('formats whole numbers, mixed fractions and negatives', () => {
    expect(text(0)).toBe('0');
    expect(text(6)).toBe('6');
    expect(text(frac(20, 3))).toBe('6²⁄₃');
    expect(text(frac(2, 3))).toBe('²⁄₃');
    expect(text(frac(-20, 3))).toBe('−6²⁄₃');
    expect(text(frac(-2, 3))).toBe('−²⁄₃');
  });

  it('formats html and screen-reader text cleanly', () => {
    const out = html(frac(20, 3));
    expect(out).toContain('6<span class="frac"');
    expect(spokenOf(out)).toBe('6 2/3');
    expect(html(5)).toBe('5');
    expect(bees(1)).toBe('1 bee');
    expect(bees(2)).toBe('2 bees');
    expect(spoken(0)).toBe('0');
    expect(spoken(6)).toBe('6');
    expect(spoken(frac(20, 3))).toBe('6 and 2/3');
    expect(spoken(frac(2, 3))).toBe('2/3');
    expect(spoken(frac(-20, 3))).toBe('−6 and 2/3');
    expect(spoken(frac(-2, 3))).toBe('−2/3');
  });

  it('formats numbers above 2^53 accurately without float precision loss (Finding #15)', () => {
    const big = 10n ** 25n + 1234567890123456789n;
    expect(text(big)).toBe(String(big));
    expect(text(frac(big * 3n + 2n, 3n))).toBe(`${big}²⁄₃`);
    expect(text(frac(-(big * 3n + 2n), 3n))).toBe(`−${big}²⁄₃`);
    expect(spokenOf(html(frac(big * 4n + 3n, 4n)))).toBe(`${big} 3/4`);
  });
});
