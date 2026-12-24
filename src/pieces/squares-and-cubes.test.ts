import { describe, expect, it } from 'vitest';
import { pour, wrap } from '../maths/squares-and-cubes.ts';
import { corners, outside, words } from './drawn.ts';
import { BOARD, FIRST, ROOM, SHOWN, SIZE, STEPS, caption, drawing, frames, guess, layers, run, sideAt, sizes, squares } from './squares-and-cubes.ts';

const answers: Record<number, number> = { 5: 15, 6: 21, 9: 45 };
const sides = (n: number) => Array.from({ length: frames[n]!.max - frames[n]!.min + 1 }, (_, i) => frames[n]!.min + i);
const steps = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Where a group that slides into place starts from. */
const starts = (art: string) => [...art.matchAll(/--dx:(-?[\d.]+)px;--dy:(-?[\d.]+)px[^>]*>(.*?)<\/g>/g)].flatMap(([, dx, dy, inner]) => corners(inner!).map(([x, y]) => [x + Number(dx), y + Number(dy)] as const));

describe('the frame', () => {
  it('starts on the cubes of entry 118, but not on the answer', () => {
    expect(FIRST).toBe(9);
    for (const n of sizes) { const { start } = frames[n]!, g = guess(n, start), d = drawing(n, start).art; expect(g.right).toBe(false); expect(g.words).not.toMatch(/\d/); expect(d).not.toContain(`>${answers[n]}<`); expect(sides(n)).toContain(start); }
  });
  it('stays inside the drawing at every side, and while it moves', () => {
    for (const n of sizes) for (const s of sides(n)) {
      const d = drawing(n, s);
      expect(outside([...corners(d.art), d.handle, ...starts(d.art)], SIZE)).toEqual([]);
      expect(d.art).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
  it('is right at one side only', () => {
    for (const n of sizes) expect(sides(n).filter((s) => guess(n, s).right)).toEqual([answers[n]]);
    expect(words(guess(9, 45).words)).toMatch(/45 × 45 = 2025 small cubes.*1 \+ 2 \+ … \+ 9 = 45/);
    expect(words(guess(5, 15).words)).toContain('1 + 2 + … + 5 = 15');
  });
  it('draws every small cube once, and as many red or pale places as there are', () => {
    const area = (art: string, mark: string) => [...art.matchAll(/width="([\d.]+)" height="([\d.]+)"[^>]*data-(\w+)/g)].filter((m) => m[3] === mark).reduce((a, m) => a + Number(m[1]) * Number(m[2]), 0);
    for (const n of sizes) for (const s of sides(n)) {
      const { art } = drawing(n, s), p = pour(n, s), unit = area(art, 'frame') / (s * s);
      if (s === answers[n]) { expect(art).not.toMatch(/data-(over|empty)/); continue; }
      expect(area(art, 'small') / unit / p.total).toBeCloseTo(1, 1);
      const ring = p.over ? corners(/<polygon[^>]*data-over\/>/.exec(art)![0]) : [];
      expect(Math.abs(ring.reduce((a, [x, y], i) => a + x * ring[(i + 1) % ring.length]![1] - y * ring[(i + 1) % ring.length]![0], 0)) / 2 / unit / 10).toBeCloseTo(p.over / 10, 0);
      expect(area(art, 'empty') / unit / 10).toBeCloseTo(p.empty / 10, 0);
    }
  });
  it('counts places along rows', () => {
    for (let i = 0; i < 1000; i++) {
      const w = 1 + Math.floor(Math.random() * 60), a = Math.floor(Math.random() * 2000), b = a + Math.floor(Math.random() * 900), got = new Set<number>();
      const tiles = run(a, b, w);
      expect(tiles.length).toBeLessThanOrEqual(3);
      for (const t of tiles) for (let y = t.y; y < t.y + t.h; y++) for (let x = t.x; x < t.x + t.w; x++) { if (x >= w) throw new Error('past the end of a row'); got.add(y * w + x); }
      expect([got.size, tiles.reduce((s, t) => s + t.w * t.h, 0)]).toEqual([b - a, b - a]);
      if (b > a) expect([Math.min(...got), Math.max(...got)]).toEqual([a, b - 1]);
    }
  });
  it('keeps the handle away from the gap or the red cubes of a near miss', () => {
    for (const n of sizes) for (const by of [-1, 1]) {
      const { art, handle } = drawing(n, answers[n]! + by);
      const marked = [...art.matchAll(/<(?:rect|polygon)[^>]*data-(?:over|empty)\/>/g)].flatMap((m) => corners(m[0]));
      expect(marked.length).toBeGreaterThan(0);
      for (const [, y] of marked) expect(handle[1] - y).toBeGreaterThan(20);
    }
  });
  it('reads a dragged handle back', () => {
    for (const n of sizes) { for (const s of sides(n)) expect(sideAt(n, drawing(n, s).handle[0])).toBe(s); expect([sideAt(n, -999), sideAt(n, 999)]).toEqual([frames[n]!.min, frames[n]!.max]); }
  });
});

describe('cube by cube', () => {
  it('stays inside the drawing, and while the layers move', () => {
    for (const s of steps(9)) { const art = layers(s); expect(outside([...corners(art), ...starts(art)], ROOM)).toEqual([]); expect(art).not.toMatch(/NaN|undefined|Infinity/); }
  });
  it('draws each layer of the cube, and a cut one as two halves', () => {
    for (const s of steps(9)) {
      const at = [...layers(s).matchAll(/data-layer="(\d+)"/g)].map((m) => Number(m[1]));
      expect(new Set(at).size).toBe(s + 1);
      expect(at.length).toBe(s + 1 + (wrap(s + 1).cut ? 1 : 0));
    }
  });
  it('says the running sums of note 2 to 118, and which cubes need a cut', () => {
    const all = [1, 9, 36, 100, 225, 441, 784, 1296, 2025];
    for (const s of steps(9)) if (s) { const c = words(caption(9, s)); expect(c).toContain(`= ${all[s]}.`); expect(c).toContain(`room for ${s} of the ${s + 1} layers`); expect(c.includes('cut in half')).toBe(s % 2 === 1); }
    expect(words(caption(9, 8))).toContain('45 × 45 = 2025. The next cube fits too, and so on for ever: 45 + 45 = 90, which is 9 × 10.');
    expect(caption(9, 4)).not.toContain('for ever');
    expect(words(caption(5, 4))).toContain('15 + 15 = 30, which is 5 × 6');
  });
  it('says how much each side takes when a layer is cut', () => {
    expect(words(caption(9, 1))).toMatch(/1 \+ 1 = 2 long. That is 1 × 2.*Each side takes half a layer, so one layer is cut in half/);
    expect(words(caption(9, 3))).toMatch(/6 \+ 6 = 12 long. That is 3 × 4.*Each side takes 1 1\/2 layers/);
  });
  it('marks the two sides that the layers lie along', () => { for (const s of steps(9)) expect((layers(s).match(/data-side/g) ?? []).length).toBe(s ? 2 : 0); });
});

describe('three sets of squares', () => {
  it('stays inside the drawing', () => { for (const s of steps(STEPS)) expect(outside(corners(squares(s).art), BOARD)).toEqual([]); });
  it('goes through the numbers of the rule, and gives the answer only at the end', () => {
    const all = steps(STEPS).map((s) => words(squares(s).caption) + words(squares(s).art));
    expect(all[0]).toContain('9 + 1 + 9 = 19');
    expect(all[2]).toMatch(/19 ÷ 3 = 6 1\/3.*which is 45.*× 45 = 285/);
    for (const s of [0, 1]) expect(all[s]).not.toMatch(/285|45/);
  });
  it('marks the strips of the square that is shown', () => { expect(squares(1).art.match(/stroke-width="2.6"/g)!.length).toBe(SHOWN); expect(squares(1).art.match(/data-strip/g)!.length).toBe(45); });
});
