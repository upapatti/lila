import { describe, expect, it } from 'vitest';
import { frac, toNumber } from '../maths/fraction.ts';
import { shadowOf, toFingers } from '../maths/lamp.ts';
import { corners, outside, words } from './drawn.ts';
import { DISTANCE, FIGURE, G, HALVES, MARK, QUARTERS, STEPS, type State, VIEW, cubits, flameAt, goal, markAt, method, opening, rayEnd, scene, spoken, spokenCubits, verdict } from './lamp.ts';

const span = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const first = opening('shadow'), second = opening('flame');
const free: State[] = span(DISTANCE.min, DISTANCE.max).flatMap((distance) => span(HALVES.min, HALVES.max).map((h) => ({ ask: 'shadow' as const, lit: true, distance, flame: frac(h, HALVES.parts), mark: null })));
const marks = span(1, MARK.max).map((m) => ({ ...first, mark: m * MARK.step })), flames = span(QUARTERS.min, QUARTERS.max).map((q) => ({ ...second, flame: frac(q, QUARTERS.parts) }));
const every: State[] = [...free, ...[...marks, ...flames].flatMap((s) => [s, { ...s, lit: true }])];
const said = (s: State) => words(verdict(s).words);

describe('the shadow', () => {
  it('entry 241: opens on 12 fingers, 3 cubits and 7/2, unlit, on a wrong mark', () => {
    expect([toNumber(toFingers(G)), first.distance, toNumber(first.flame), first.lit]).toEqual([12, 3, 3.5, false]);
    expect(verdict({ ...first, lit: true }).right).toBe(false);
    expect(HALVES.start / HALVES.parts).toBe(toNumber(first.flame));
  });
  it('is right at 12 fingers only, and close at 10 and 14', () => {
    expect(verdict(first)).toMatchObject({ right: false, state: 'idle' });
    const lit = marks.map((s) => ({ ...s, lit: true }));
    expect(lit.filter((s) => verdict(s).right).map((s) => s.mark)).toEqual([12]);
    expect(lit.filter((s) => said(s).startsWith('Close')).map((s) => s.mark)).toEqual([10, 14]);
    expect(verdict({ ...first, lit: true, mark: 12 })).toMatchObject({ right: true, state: 'right' });
    expect(said({ ...first, lit: true, mark: 12 })).toBe('✓ Right, the shadow is 12 fingers, as long as the stick, but only because the flame is 3 cubits away and also 3 above the stick’s top. The ray falls as steeply after the stick as before it.');
    expect(spoken(first)).toContain('3 and 1/2 cubits up');
  });
  it('gives no answer away while the lamp is out', () => {
    for (const s of marks) if (s.mark !== 12) {
      expect(`${goal(s)} ${said(s)} ${spoken(s).replace('12 fingers long', '')}`).not.toMatch(/\b12\b/);
      expect(scene(s).match(/12 fingers/g)).toHaveLength(1); // the stick
    }
  });
  it('moves with the stick: 4, 8, 12 and 16 fingers at 1, 2, 3 and 4 cubits, so its first length was a coincidence', () => {
    const at = free.filter((s) => toNumber(s.flame) === 3.5);
    expect(at.map((s) => toNumber(toFingers(shadowOf(G, s.distance, s.flame)!.shadow)))).toEqual([4, 8, 12, 16]);
    expect(at.map((s) => /(longer|shorter|as long)/.exec(said(s))![0])).toEqual(['shorter', 'shorter', 'as long', 'longer']);
  });
  it('says so when the shadow has no end, only with the flame level with the stick', () => {
    for (const s of [...free, ...flames.map((f) => ({ ...f, lit: true }))]) expect(said(s).includes('no end')).toBe(toNumber(s.flame) === 0.5);
    expect(method(free[0]!, 0)).toBeNull();
  });
  it('says when the shadow runs out of the picture', () => {
    for (const s of free) {
      const shadow = shadowOf(G, s.distance, s.flame)?.shadow;
      if (shadow) expect(said(s).includes('out of the picture')).toBe(VIEW.x + (s.distance + toNumber(shadow)) * VIEW.unit > VIEW.w);
    }
  });
});

describe('the height of the flame', () => {
  it('entry 243: is right at 11/4 only, and starts elsewhere', () => {
    const lit = flames.map((s) => ({ ...s, lit: true }));
    expect(lit.filter((s) => verdict(s).right).map((s) => toNumber(s.flame))).toEqual([2.75]);
    expect(toNumber(second.flame)).not.toBe(2.75);
    expect(said({ ...second, lit: true, flame: frac(11, 4) })).toContain('✓ Right, 2 3/4 cubits. The ray falls 12 fingers over the 16 of the shadow. At the same slope it falls 2 1/4 cubits over the 3');
  });
  it('sends the flame the right way', () => {
    for (const s of flames.map((f) => ({ ...f, lit: true }))) {
      const h = toNumber(s.flame);
      if (h > 0.5 && h !== 2.75) expect(said(s)).toContain(h < 2.75 ? 'Raise' : 'Lower');
    }
  });
});

describe('the drawings', () => {
  it('stay inside with real numbers, at every setting', () => {
    for (const s of every) {
      const art = scene(s, true);
      expect(outside(corners(art), { x: 0, y: 0, w: VIEW.w, h: VIEW.h }), `${s.ask} ${s.distance} ${toNumber(s.flame)} ${s.mark}`).toEqual([]);
      expect(art + said(s) + spoken(s) + goal(s)).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
  it('the ray is straight and passes exactly through the stick’s top', () => {
    for (const s of free) {
      const h = toNumber(s.flame), reach = shadowOf(G, s.distance, s.flame)?.shadow, [x, y] = rayEnd(VIEW, 0.5, s.distance, h, reach ? toNumber(reach) : null);
      const slope = (y - (VIEW.y - h * VIEW.unit)) / (x - VIEW.x);
      expect(VIEW.y - h * VIEW.unit + slope * s.distance * VIEW.unit).toBeCloseTo(VIEW.y - 0.5 * VIEW.unit, 6);
      if (x < VIEW.w) expect(y).toBe(VIEW.y);
    }
  });
  it('a dragged pin or flame is read back as its step, and stops at the ends', () => {
    for (const m of span(1, MARK.max)) expect(markAt(VIEW.x + (3 + (m * MARK.step) / 24) * VIEW.unit, 3)).toBe(m);
    for (const q of span(QUARTERS.min, QUARTERS.max)) expect(flameAt(VIEW.y - (q / 4) * VIEW.unit)).toBe(q);
    expect([markAt(-900, 3), markAt(9000, 3), flameAt(9000), flameAt(-900)]).toEqual([1, MARK.max, QUARTERS.min, QUARTERS.max]);
  });
  it('the method’s two triangles have one shape and stay inside', () => {
    for (const s of [...free, ...flames]) for (const i of span(0, STEPS - 1)) {
      const m = method(s, i);
      if (!m) { expect(toNumber(s.flame)).toBe(0.5); continue; }
      expect(outside(corners(m.art), { x: 0, y: 0, w: FIGURE.w, h: FIGURE.h }), `${s.distance} ${toNumber(s.flame)} ${i}`).toEqual([]);
      expect(m.art + m.caption).not.toMatch(/NaN|undefined|Infinity|null/);
      const ratio = [...m.art.matchAll(/<polygon points="([^"]*)"/g)].map(([, p]) => { const [[, a], [b, c], [d]] = p!.split(' ').map((q) => q.split(',').map(Number)) as [number[], number[], number[]]; return (c! - a!) / (d! - b!); });
      expect(ratio).toHaveLength(i === 0 ? 1 : 2);
      if (i) expect(ratio[0]! / ratio[1]!).toBeCloseTo(1, 1);
    }
  });
});

describe('the method in words', () => {
  const steps = (s: State) => span(0, STEPS - 1).map((i) => words(method(s, i)!.caption));
  it('entry 241: 7/2 − 1/2 = 3, then 1/2 × 3 ÷ 3 = 1/2, 12 fingers', () => {
    const m = steps(first);
    expect(m[1]).toContain('3 1/2 −  1/2 = 3');
    expect(m[3]).toContain('divide by the 3 up:');
    expect(m[3]).toContain('1/2 × 3 ÷ 3 =  1/2 cubit. That is 12 fingers');
  });
  it('entry 243: 1/2 × 3 ÷ 2/3 = 9/4, and 1/2 more is 11/4, whatever the guess', () => {
    for (const s of flames) {
      const m = steps(s);
      expect(m[2]).toContain('1/2 × 3 ÷  2/3 = 2 1/4');
      expect(m[3]).toContain('2 1/4 +  1/2 = 2 3/4 cubits');
    }
  });
  it('one cubit or less is singular', () => {
    expect([cubits(1), cubits(frac(1, 2)), cubits(frac(3, 2))].map((w) => w.split(' ')[1])).toEqual(['cubit', 'cubit', 'cubits']);
    expect([spokenCubits(2, 2), spokenCubits(7, 2)]).toEqual(['1 cubit', '3.5 cubits']);
  });
});
