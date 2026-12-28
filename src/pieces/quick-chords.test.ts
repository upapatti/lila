import { describe, expect, it } from 'vitest';
import { corners, outside, words } from './drawn.ts';
import { CX, CY, FITS, GAP_HIGH, HIDDEN, HIGH, HOW, HOW_HIGH, LAST, MOST, PRINTED, ROUND_HIGH, arcAt, arcSpoken, bendSpoken, bending, circle, gaps, guesses, how, judge, method, missed, over, said, spoken, wide, worst } from './quick-chords.ts';
import { frac } from '../maths/fraction.ts';

const BAD = /NaN|undefined|Infinity|null/;
const ARCS = PRINTED.map((_, i) => i + 1), BENDS = Array.from({ length: MOST + 1 }, (_, i) => i);
const labels = (svg: string) => [...svg.matchAll(/<text x="([^"]*)" y="([^"]*)" text-anchor="(\w+)" font-size="(\d+)"[^>]*>([^<]*)</g)].flatMap(([, x, y, anchor, size, t]) => {
  const w = wide(t!, Number(size)), from = Number(x) - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0);
  return [[from, Number(y)], [from + w, Number(y)]] as [number, number][];
});
/** Every point of the curves, which are paths of straight pieces. */
const curves = (svg: string) => [...svg.matchAll(/<path d="M([^"AHZ]*)"/g)].flatMap(([, d]) => d!.split('L').map((p) => p.split(',').map(Number) as [number, number]));
const inside = (svg: string, h: number) => {
  expect(outside([...corners(svg), ...labels(svg), ...curves(svg)], { x: 0, y: 0, w: 400, h })).toEqual([]);
  expect(svg).not.toMatch(BAD);
};

describe('bending the curve', () => {
  it('stays inside at every bend, with the hidden chords hidden, rising and shown', () => {
    for (const at of BENDS) for (const grown of [null, 0, 0.5, 1]) inside(bending(at, grown), HIGH);
  });
  it('hides the seven chords of the problem that need a rule', () => {
    expect(HIDDEN).toEqual([1, 2, 4, 5, 6, 7, 8]);
    for (const at of BENDS) {
      expect(bending(at, null).match(/>\?</g)).toHaveLength(7);
      expect(bending(at, 1)).not.toContain('>?<');
      expect(bending(at, 1).match(/<rect/g)).toHaveLength(10);
    }
  });
  it('starts 13 1/3 too high, and meets the posts at one setting only', () => {
    expect(over(0)).toEqual(frac(40, 3));
    expect(missed(0)).toBe('about 13.3 too high');
    expect(missed(FITS - 1)).toBe('about 2.4 too high');
    expect(missed(MOST)).toBe('about 14.7 too low');
    for (const at of BENDS) {
      expect(missed(at) === 'touches all three').toBe(at === FITS);
      expect(judge(at, null).right).toBe(at === FITS);
      expect(judge(at, null).words).toContain(at < FITS ? 'too high' : at > FITS ? 'too low' : 'touches all three');
    }
  });
  it('draws the gap at the posts at its own size', () => {
    for (const at of BENDS) {
      const gap = [...bending(at, null).matchAll(/<line x1="80" y1="([^"]*)" x2="80" y2="([^"]*)"/g)].map((m) => Number(m[1]) - Number(m[2]));
      if (at === FITS) expect(gap).toEqual([]);
      else expect(gap[0]).toBeCloseTo((Number(over(at).n) / Number(over(at).d)) * 0.76, 1);
    }
  });
  it('then every one of the nine is within 0.4, and only at that bend', () => {
    expect(worst(FITS).arc).toBe(1);
    expect(worst(FITS).by).toBeCloseTo(0.3863, 4);
    for (const at of BENDS) if (at !== FITS) expect(worst(at).by).toBeGreaterThan(2);
    for (const { key } of guesses) {
      expect(judge(FITS, key).right).toBe(true);
      expect(words(judge(FITS, key).words)).toContain('to about 0.4 at worst, in a circle 240 across');
      expect(judge(0, key).right).toBe(false);
    }
    expect(judge(FITS, 'miss').words).toContain('42, 82, 120, 154, 184, 208, 226, 236 and 240');
  });
  it('gives nothing away before the guess', () => {
    for (const at of BENDS) expect(judge(at, null).words).not.toMatch(/0\.4|42|seven/);
  });
});

describe('the method', () => {
  const steps = Array.from({ length: HOW }, (_, i) => how(i)), said = steps.map((s) => words(s.caption));
  it('keeps every picture inside, in five short steps', () => {
    expect(HOW).toBeLessThanOrEqual(5);
    for (const s of steps) inside(s.art, HOW_HIGH);
    for (const s of said) { expect(s).not.toMatch(BAD); expect(s.split(' ').length).toBeLessThanOrEqual(45); }
  });
  it('says the numbers it draws, and they are true', () => {
    expect(said[0]).toContain('At arc 3 it is 45');
    expect(said[1]).toContain('divide every product by 81 and multiply by 240');
    expect(said[2]).toContain('At arc 3 the curve gives 133 1/3, but the chord is 120');
    expect(45 * 240 / 81).toBeCloseTo(400 / 3, 9);
    expect(said[3]).toContain('Arc 3 needs 90, not 81: 45 × 240 ÷ 90 = 120. The extra 9 is a quarter of 6 × 6');
    expect(45 * 240 / 90).toBe(120);
    expect(said[4]).toContain('four 81s plus the whole square, here 36');
    expect(steps[4]!.art).toContain('− 45');
    expect(4 * 81 + 36).toBe(5 * 81 - 45);
    expect(4 * 90).toBe(5 * 81 - 45);
  });
  it('draws the gap as much larger as it says', () => { inside(gaps(), GAP_HIGH); expect(gaps()).toContain('200 times taller'); });
});

describe('the nine arcs', () => {
  it('stays inside at every arc, and dragging to the handle gives the same arc', () => {
    for (const a of ARCS) {
      const d = circle(a);
      inside(d.art, ROUND_HIGH);
      expect(arcAt(...d.handle)).toBe(a);
    }
    expect([arcAt(-50, CY + 40), arcAt(999, CY + 40), arcAt(CX - 80, CY), arcAt(CX + 80, CY)]).toEqual([1, LAST, 1, LAST]);
  });
  it('entry 214 in words, with the seventh chord', () => {
    expect(words(said(1))).toBe('For arc 1 the rule gives 42 6/97. The true chord is about 41.68, so the rule is about 0.39 too long. The book prints 42.');
    expect(words(said(3))).toBe('For arc 3 the rule gives 120. The true chord is 120 too, and so is the book’s.');
    expect(words(said(7))).toContain('225 15/41. The true chord is about 225.53, so the rule is about 0.16 too short. The book prints 226, though the rule’s number is nearer to 225.');
    expect(spoken(1)).toBe('1 of 18 parts');
  });
  it('entry 213: the steps for an arc of 1', () => {
    expect(method(1).map(words).join(' ')).toMatch(/18 − 1 = 17\..*1 × 17 = 17\..*= 324\. Take a quarter, 81, and multiply by five: 405\..*405 − 17 = 388\..*17 × 960 = 16320\..*16320 ÷ 388 = 42 6\/97\./);
    for (const a of ARCS) expect(method(a).join()).not.toMatch(BAD);
  });
  it('speaks scenes without Unicode fractions', () => {
    expect(bendSpoken(0, null)).toContain('about 13.3 too high');
    expect(bendSpoken(FITS, 'fit')).toContain('about 0.4 at arc 1');
    expect(arcSpoken(1)).toBe('Arc 1 of 18 on a circle 240 across. Rule chord: 42 and 6/97. True chord: about 41.68. Book: 42.');
    expect(arcSpoken(3)).toContain('Rule chord: 120. True chord: 120.');
  });
});
