import { describe, expect, it } from 'vitest';
import { frac } from '../maths/fraction.ts';
import { BOTTOM, ROOM, SIZE, STEPS, answers, apart, bottomAt, bottomWords, drawing, goal, guess, method, solve, spokenScene, truth, unlocks } from './digging.ts';
import { spoken } from './show.ts';
import { corners, outside, words } from './drawn.ts';

const BAD = /NaN|undefined|Infinity|null/;
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const stops = range(BOTTOM.min, BOTTOM.max);
/** The left and right ends of every label, about. */
const labels = (svg: string) => [...svg.matchAll(/<text x="([^"]*)" y="([^"]*)" text-anchor="(\w+)" font-size="(\d+)"[^>]*>([^<]*)</g)].flatMap(([, x, y, anchor, size, t]) => {
  const w = t!.length * Number(size) * 0.58, from = Number(x) - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0);
  return [[from, Number(y)], [from + w, Number(y)]] as [number, number][];
});

describe('the guess', () => {
  it('opens on the well of 222, and gives nothing away before the guess is right', () => {
    expect(bottomWords(BOTTOM.start)).toBe('6 by 5');
    for (const answer of [null, 1, 2]) {
      const g = guess(BOTTOM.start, answer);
      expect(g.right).toBe(false);
      expect(words(g.words)).not.toMatch(/490|472|17/);
    }
    expect(drawing(BOTTOM.start, false)).not.toMatch(/490|472/);
    expect(goal).not.toMatch(/\d/);
  });
  it('says 490 against 472 1/2 for the right answer', () => {
    const g = guess(BOTTOM.start, 0);
    expect(g.right).toBe(true);
    expect(words(g.words)).toBe('Yes, the pit. It holds 490 cubits, and the box only 472 1/2. The box is 17 1/2 short. All of that goes missing at the four corners.');
  });
  it('unlocks the numbers only for a right guess about a pit that slopes', () => {
    for (const at of stops) for (const answer of [null, 0, 1, 2]) expect(unlocks(at, answer)).toBe(answer === 0 && at < 4);
    for (const at of stops) expect(words(guess(at, null).words)).not.toMatch(/280|210|367|328|490|472|647|643|840/);
    expect(words(guess(4, 2).words)).toContain('Now make the bottom smaller and guess again.');
    expect(guess(4, 2, true).words).not.toContain('guess again');
    expect(guess(2, 0, true).words).toMatch(/^The pit holds/);
  });
  it('has one right answer for every bottom', () => {
    for (const at of stops) expect(answers.map((_, i) => guess(at, i).right)).toEqual(answers.map((_, i) => i === truth(at)));
    expect(stops.map(truth)).toEqual([0, 0, 0, 0, 2]);
  });
  it('misses a quarter for a point, and nothing for straight sides', () => {
    expect(solve(0)).toMatchObject({ pit: { content: frac(280) }, box: { content: frac(210) }, short: frac(70) });
    expect(words(guess(0, 0).words)).toContain('70 short, a quarter of the pit.');
    expect(words(guess(4, 2).words)).toContain('Both hold 840 cubits.');
    expect(bottomWords(0)).toBe('a point');
    expect(bottomAt(4)).toEqual({ length: frac(12), breadth: frac(10) });
  });
});

describe('the drawings', () => {
  it('stay inside at every setting and step', () => {
    for (const at of stops) for (const known of [false, true]) {
      const art = drawing(at, known);
      expect(art).not.toMatch(BAD);
      expect(outside([...corners(art), ...labels(art)], SIZE), `${at}`).toEqual([]);
    }
    for (const i of range(0, STEPS - 1)) {
      const m = method(i);
      expect(m.art + m.caption).not.toMatch(BAD);
      if (i === 0) continue; // Here the pieces are moved after they are drawn.
      expect(outside([...corners(m.art), ...labels(m.art)], ROOM), `step ${i}`).toEqual([]);
    }
  });
  it('keep the moved pieces inside too', () => {
    const art = method(0).art, moved = [...art.matchAll(/<g [^>]*translate\((-?[\d.]+)px,(-?[\d.]+)px\)[^>]*>(.*?)<\/g>/g)];
    expect(moved).toHaveLength(9);
    for (const [, dx, dy, inner] of moved) expect(outside(corners(inner!).map(([x, y]) => [x + Number(dx), y + Number(dy)] as const), ROOM)).toEqual([]);
    expect(outside(labels(art), ROOM)).toEqual([]);
  });
  it('show the three pieces of a corner’s block apart, each running to the same corner', () => {
    // Each piece shows two or three faces. The shared point is 3 units along, at the front, 7 down.
    const solids = [190, 258, 326].map((x) => ({ x, tip: [x + 3 * 14, 90 + 7 * 14] as const }));
    const faces = [...method(1).art.matchAll(/<polygon[^>]*>/g)].map((m) => corners(m[0])).filter((f) => f.every(([x]) => x >= 190));
    solids.forEach(({ x, tip }, i) => {
      const own = faces.filter((f) => f.every(([a]) => a >= x - 0.01 && a <= x + 3.75 * 14 + 0.01));
      expect(own.length, `piece ${i}`).toBeGreaterThanOrEqual(2);
      expect(own.filter((f) => f.some(([a, b]) => Math.abs(a - tip[0]) < 0.01 && Math.abs(b - tip[1]) < 0.01)).length, `piece ${i}`).toBeGreaterThanOrEqual(2);
    });
    expect(solids.reduce((n, { x }) => n + faces.filter((f) => f.every(([a]) => a >= x - 0.01 && a <= x + 52.51)).length, 0)).toBe(faces.length);
  });
  it('take the pit apart into a block, four wedges and four corners', () => {
    const kinds = apart({ x: 0, y: 0, unit: 10 }, [30, 30]).map((p) => p.kind);
    expect(['block', 'wedge', 'corner'].map((k) => kinds.filter((x) => x === k).length)).toEqual([1, 4, 4]);
  });
});

it('the method says the numbers of 222 in order', () => {
  const said = range(0, STEPS - 1).map((i) => words(method(i).caption));
  expect(said[0]).toContain('6 × 5 × 7 = 210');
  expect(said[0]).toContain('Here that block is 105 for all four, so each wedge holds 52 1/2, and the four hold 210.');
  expect(said[1]).toContain('a third of 52 1/2, which is 17 1/2, and the four hold 70.');
  expect(said[2]).toContain('210 + 210 + 70 = 490');
  expect(said[2]).toContain('13 1/8 in place of 17 1/2. Four times that gap is the missing 17 1/2.');
  expect(said[3]).toMatch(/120.*30.*18 × 15 = 270.*420.*70, and 70 × 7 = 490/);
  for (const at of stops) expect(bottomWords(at, spoken) + spokenScene(at, true)).not.toMatch(/[⁰-₉¹²³⁄½⅓⅔¼¾]/);
});
