import { describe, expect, it } from 'vitest';
import { corners, outside, words } from './drawn.ts';
import { FIGURE, HIGH, WIDE, drawing, goalText, guess, method, over, problems, size, spoken, spokenScene, startFor } from './geese-and-arrows.ts';

const settings = problems.flatMap((p) => Array.from({ length: p.high - p.low + 1 }, (_, i) => [p, p.low + i] as const));
const of = (entry: number) => problems.find((p) => p.entry === entry)!;
const said = (entry: number, root: number, want?: number) => words(guess(of(entry), root, want).words);
const steps = (entry: number, want?: number) => method(of(entry), want).map((s) => words(s.caption));
const bad = /NaN|undefined|Infinity|null/;
/** The corners of the birds, arrows, bees and parts of them, which drawn.ts doesn't read. */
const things = (svg: string): [number, number][] => [
  ...[...svg.matchAll(/<use href="#\w+" x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g)].map((m) => m.slice(1).map(Number)),
  ...[...svg.matchAll(/<svg x="([^"]+)" y="([^"]+)" [^>]*style="width:([^p]+)px;height:([^p]+)px"/g)].map((m) => m.slice(1).map(Number)),
].flatMap(([x, y, w, h]) => [[x!, y!], [x! + w!, y! + h!]] as [number, number][]);
const count = (svg: string) => ({ whole: [...svg.matchAll(/<use href="#\w+" x=/g)].length, cut: [...svg.matchAll(/<svg /g)].length, missing: [...svg.matchAll(/stroke-dasharray="3 2.5"/g)].length });

describe('the guess', () => {
  it('has the printed answer as its only right setting, and never opens on it', () => {
    for (const [entry, answer] of [[64, 16], [65, 961], [66, 144], [67, 100], [68, 72], [69, 576]] as const) {
      const p = of(entry);
      const right = settings.filter(([q, r]) => q === p && guess(q, r).right).map(([, r]) => p.halfSwarm ? 2 * r * r : r * r);
      expect(right).toEqual([answer]);
      expect(p.halfSwarm ? 2 * p.start ** 2 : p.start ** 2).not.toBe(answer);
    }
  });
  it('entry 64: says what happens to the geese', () => {
    expect(said(64, 6)).toBe('Too many geese. 21 walk ashore, and 15 stay in the water, not 2.');
    expect(said(64, 4)).toBe('✓ Solved! 16 geese. 14 walk ashore, and exactly 2 stay in the water.');
    expect(said(64, 2)).toBe('Too few geese. 4 geese are not enough, because 7 should go.');
    expect(said(64, 5)).toContain('And no goose can be cut up');
  });
  it('entry 68 (D13): stops at 2, 8, 18, ..., 288 and finds 72, 162 and 288 for 2, 9 and 20 left', () => {
    const p = of(68);
    const stops = Array.from({ length: p.high - p.low + 1 }, (_, i) => Number(size(p, p.low + i).match(/= (\d+)/)![1]));
    expect(stops).toEqual([2, 8, 18, 32, 50, 72, 98, 128, 162, 200, 242, 288]);
    for (const [want, expected] of [[2, 72], [9, 162], [20, 288]] as const) {
      const right = Array.from({ length: p.high }, (_, i) => i + 1).filter((r) => guess(p, r, want).right).map((r) => 2 * r * r);
      expect(right).toEqual([expected]);
      expect(goalText(p, want)).toContain(`only ${want} bees are left at the lotus`);
    }
    expect(said(68, 6, 2)).toBe('✓ Solved! 72 bees. 6 and 64 go to the jasmine, and exactly 2 stay at the lotus.');
    expect(said(68, 9, 2)).toBe('Too many bees. 9 and 144 go to the jasmine, and 9 stay at the lotus, not 2.');
    expect(said(68, 1, 2)).toContain('2 is not enough');
    expect(said(68, 2, 2)).toContain('And no bee can be cut up');
  });
  it('entry 68: every remainder opens on a guess that is not its answer', () => {
    const p = of(68);
    for (const want of p.wants!) expect(guess(p, startFor(p, want), want, true)).toMatchObject({ right: false, state: 'idle' });
    expect(p.wants!.map((want) => startFor(p, want))).toEqual([9, 12, 9]);
    for (const q of problems) if (q !== p) expect(startFor(q)).toBe(q.start);
  });
  it('opens calmly: what is there, and the goal', () => {
    const opens = (entry: number, want?: number) => { const p = of(entry), g = guess(p, startFor(p, want), want, true); expect(g.state).toBe('idle'); return words(g.words); };
    expect(opens(64)).toBe('With 36 geese, 21 walk ashore. That leaves 15. The goal is 2.');
    expect(opens(68)).toBe('With 162 bees, 9 and 144 go to the jasmine. That leaves 9 at the lotus. The goal is 2.');
    expect(opens(65)).toBe('676 + 234 = 910 tiles. The goal is 1240.');
    for (const p of problems) for (const want of p.wants ?? [2]) expect(opens(p.entry, want)).not.toMatch(/\b(too|not|try)\b/i);
  });
  it('the others', () => {
    expect(said(66, 12)).toBe('✓ Solved! 144 geese. 120 leave for the lake and 18 go to the forest, and exactly 6 stay in the water.');
    expect(said(67, 10)).toBe('✓ Solved! 100 arrows. 50 stop arrows and 40 stop the horses, and exactly 10 are left.');
    expect(said(67, 8)).toContain('none are left, not 10');
    expect(said(65, 31)).toBe('✓ Solved! 961 + 279 = 1240. The number is 961.');
    expect(said(69, 24)).toBe('✓ Solved! 576 + 192 + 432 = 1200. The number is 576.');
    expect(said(69, 27)).toBe('Too many tiles. 729 + 243 + 486 = 1458, not 1200.');
  });
  it('gives no answer away before it is found', () => {
    for (const p of problems) {
      const r = settings.find(([q, root]) => q === p && guess(q, root).right)![1];
      const answer = p.halfSwarm ? 2 * r * r : r * r;
      // In entry 67 the root happens to be 10, the number of arrows left, so only the answer itself is looked for.
      expect(p.goal + p.story).not.toMatch(new RegExp(`\\b${answer}\\b`));
    }
  });
});

describe('the drawing', () => {
  it('stays inside at every setting', () => {
    for (const [p, r] of settings) {
      const wants = p.wants ?? [2];
      for (const w of wants) {
        const d = drawing(p, r, w), where = `${p.entry}, ${r}, want ${w}`;
        expect(outside([...corners(d), ...things(d)], { x: 0, y: 0, w: WIDE, h: HIGH }), where).toEqual([]);
        expect(d + size(p, r) + spoken(p, r) + guess(p, r, w).words, where).not.toMatch(bad);
      }
    }
  });
  it('entry 68 (D13): puts root of half and 8/9 on the jasmine shrub and the rest at the lotus', () => {
    const d = drawing(of(68), 6, 2);
    expect(d).toContain('jasmine shrub');
    expect(d).toContain('Root of half:');
    expect(d).toContain('8/9 of the swarm:');
    expect(d).toContain('Left at the lotus:');
    expect(count(d).whole).toBe(72);
    expect(count(d).cut).toBe(0);
    expect(count(drawing(of(68), 5, 2)).cut).toBeGreaterThan(0);
  });
  it('draws every goose and arrow once, and rings for those that are not there', () => {
    for (const [p, r] of settings) if (p.bands) {
      const c = count(drawing(p, r)), t = guess(p, r);
      if (!/be cut up/.test(t.words) || t.words.includes('not enough')) expect(c.whole, `${p.entry}, ${r}`).toBe(r * r);
      else expect(c.cut, `${p.entry}, ${r}`).toBeGreaterThan(0);
      expect(c.missing > 0, `${p.entry}, ${r}`).toBe(t.words.includes('not enough'));
    }
  });
  it('keeps each part of the flock inside its own band', () => {
    for (const [p, r] of settings) if (p.bands) {
      const d = drawing(p, r);
      const bands = [...d.matchAll(/<rect x="0" y="([^"]+)" width="400" height="([^"]+)"/g)];
      expect(bands).toHaveLength(p.bands.length);
      // Each band's rect is followed by what stands in it.
      d.split('<rect x="0"').slice(1).forEach((part, i) => {
        const [y, h] = bands[i]!.slice(1).map(Number) as [number, number];
        expect(outside([...corners(part), ...things(part)], { x: 0, y, w: 400, h }), `${p.entry}, ${r}, band ${i}`).toEqual([]);
      });
    }
  });
});

describe('the method', () => {
  it('stays inside its drawing at every step', () => {
    for (const p of problems) for (const w of p.wants ?? [2]) for (const s of method(p, w)) {
      expect(outside([...corners(s.art), ...things(s.art)], { x: 0, y: 0, ...FIGURE }), `${p.entry} (${w}): ${words(s.caption)}`).toEqual([]);
      expect(s.art + s.caption).not.toMatch(bad);
    }
  });
  it('entry 64: 7/4, 49/16, 81/16, 9/4, 4 and 16', () => {
    const [a, b, c, d] = steps(64);
    expect(a).toContain('Take away  7/2 rows, and 2 geese are left');
    expect(b).toContain('each  7/4 wide');
    expect(c).toContain('2 +  49/16 =  81/16');
    expect(c).toContain('9/4');
    expect(d).toContain('9/4 +  7/4 = 4');
    expect(d).toContain('4 × 4 = 16 geese');
    expect([a, b, c].join()).not.toMatch(/\b16 geese/);
  });
  it('entry 66: 80/7 and 48/7, then 40/7, 44/7 and 144', () => {
    const s = steps(66).join(' ');
    for (const x of ['7/8', '80/7', '48/7', '40/7', '44/7', '12 × 12 = 144 geese']) expect(s).toContain(x);
  });
  it('entry 67: 8 and 20, then 4, 36, 6 and 100', () => {
    const s = steps(67).join(' ');
    for (const x of ['8 rows and 20 more', '4 × 4 = 16', '20 + 16 = 36', '6 + 4 = 10', '10 × 10 = 100 arrows']) expect(s).toContain(x);
  });
  it('entry 68: halves to 1/2 and 1, divides by 1/9 to 9/2 and 9, finds 36 and doubles to 72 (plus 9 -> 162, 20 -> 288)', () => {
    const s = steps(68, 2).join(' ');
    for (const x of ['1/9', '9/2 rows and 9 more', '9/4', '81/16', '225/16', '15/4', '6 × 6 = 36', '72 bees']) expect(s).toContain(x);
    expect(steps(68, 9).at(-1)).toContain('162 bees');
    expect(steps(68, 20).at(-1)).toContain('288 bees');
  });
  it('entries 65 and 69: the strips go on, and are taken off the side at the end', () => {
    const a = steps(65).join(' '), b = steps(69).join(' ');
    for (const x of ['1240 +  81/4 =  5041/4', '71/2 −  9/2 = 31', '31 × 31 = 961']) expect(a).toContain(x);
    for (const x of ['4/3', '27/2 strips make 900', '24 × 24 = 576']) expect(b).toContain(x);
  });
  it('writes top-heavy fractions as the book does, and speaks scenes without Unicode fractions', () => {
    expect([over(2), over({ n: 81n, d: 16n })]).toEqual(['2', '81/16']);
    for (const [p, r] of settings) expect(spokenScene(p, r)).not.toMatch(/[⁰-₉¹²³⁄½⅓⅔¼¾]/);
  });
});
