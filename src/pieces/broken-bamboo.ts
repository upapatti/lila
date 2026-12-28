/** The broken bamboo, entries 147 and 148: the break to drag, and the squares that show why the rule works. */
import { type Num, frac, sign, sub, toNumber } from '../maths/fraction.ts';
import { breakOf, judge, landing } from '../maths/broken-bamboo.ts';
import { html as stacked, spoken as spokenNum, text } from './show.ts';

type Point = readonly [number, number];

/** A bamboo and the ground from root to mark, in cubits. The break moves in steps of one part of a cubit out of `parts`. */
export interface Choice { bamboo: number; ground: number; parts: number; /** The first break, counted in those steps. It is always wrong. */ start: number }
/** The first is Bhaskara's (148). The others are ours. */
export const choices: readonly Choice[] = [
  { bamboo: 32, ground: 16, parts: 1, start: 5 },
  { bamboo: 32, ground: 24, parts: 1, start: 13 },
  { bamboo: 18, ground: 12, parts: 1, start: 2 },
  { bamboo: 10, ground: 5, parts: 4, start: 6 },
];
/** The slider's last step. The first is 1. */
export const last = (c: Choice) => c.bamboo * c.parts - 1;

/** Where the root stands in the 400 by 296 drawing, and how tall the whole bamboo is drawn. */
export const X = 100, Y = 262, TALL = 236;
/** The step that a dragged break stands for, kept on the bamboo. */
export const breakAt = (y: number, c: Choice) => Math.min(last(c), Math.max(1, Math.round(((Y - y) / TALL) * c.bamboo * c.parts)));

/** Keeps 3 and 3/4 on one line. */
const together = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const html = (x: Num) => together(stacked(x));
const unitOf = (x: Num) => (sign(sub(x, 1)) > 0 ? 'cubits' : 'cubit');
const cubits = (x: Num) => together(`${stacked(x)} ${unitOf(x)}`);
export const setting = (c: Choice) => `Bamboo: ${c.bamboo} cubits · Ground mark: ${c.ground} cubits from the root`;
/** For screen readers, which stumble over small fractions. */
export const spoken = (at: number, c: Choice) => `${spokenNum(frac(at, c.parts))} ${unitOf(frac(at, c.parts))}`;
/** Live screen-reader summary of both parts of the bamboo. */
export function sceneSpoken(at: number, c: Choice): string {
  const h = frac(at, c.parts), l = landing(c.bamboo, h);
  return `Standing ${spokenNum(h)} ${unitOf(h)}, fallen ${spokenNum(l.fallen)} ${unitOf(l.fallen)}. Ground mark at ${c.ground} cubits.`;
}

export function guess(at: number, c: Choice, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const h = frac(at, c.parts), l = landing(c.bamboo, h), j = judge(c.bamboo, c.ground, h);
  const right = j === 'on';
  if (idle && !right) {
    const how = j === 'past' ? `lands past the ${c.ground}-cubit mark. Drag or slide the break higher.`
      : `lands short of the ${c.ground}-cubit mark. Drag or slide the break lower.`;
    return { right, state: 'idle', words: `Break at ${cubits(h)}: the tip ${how}` };
  }
  return {
    right,
    state: right ? 'right' : 'wrong',
    words: {
      air: `The top part (${cubits(l.fallen)}) is too short to reach the ground${l.on === 'air' ? `—its tip hangs ${cubits(l.gap)} up` : ''}. Move the break lower.`,
      root: `Both parts are ${cubits(h)}, so the top folds straight down to the root. Move the break lower.`,
      short: 'Not far enough—the tip lands short of the mark. Move the break lower.',
      past: 'Too far—the tip lands past the mark. Move the break higher.',
      on: `✓ Solved! The break is <b>${cubits(h)}</b> up, and the fallen part is ${cubits(l.fallen)} long. Open Show the method below.`,
    }[j],
  };
}

/** The leaning least that is drawn, so that a part hanging straight down can be seen beside the stem. */
const LEAN = 15;

/** The bamboo at one break, for drawing only. */
export function drawing(at: number, c: Choice) {
  const unit = TALL / c.bamboo, up = (at / c.parts) * unit, long = TALL - up;
  const air = judge(c.bamboo, c.ground, frac(at, c.parts)) === 'air';
  const reach = air ? 0 : Math.sqrt(long * long - up * up);
  const dx = Math.max(reach, Math.min(LEAN, long / 2)), drop = Math.sqrt(long * long - dx * dx);
  const top: Point = [X, Y - up], tip: Point = [X + dx, top[1] + drop];
  const along: Point = [dx / long, drop / long];
  const middle: Point = [(top[0] + tip[0]) / 2 + along[1] * (long < 30 ? 36 : 20), (top[1] + tip[1]) / 2 - along[0] * 17 + 5];
  /** The joints, every eighth of the bamboo, as short strokes across each part. */
  const joints: [Point, Point][] = [];
  for (let i = 1; i < 8; i++) {
    const s = (i * TALL) / 8;
    if (Math.abs(s - up) < 6) continue;
    if (s < up) joints.push([[X - 4, Y - s], [X + 4, Y - s]]);
    else {
      const p: Point = [top[0] + along[0] * (s - up), top[1] + along[1] * (s - up)];
      joints.push([[p[0] - along[1] * 3.5, p[1] + along[0] * 3.5], [p[0] + along[1] * 3.5, p[1] - along[0] * 3.5]]);
    }
  }
  return {
    top, tip, air, joints,
    whole: [X, Y - TALL] as Point,
    mark: [X + c.ground * unit, Y] as Point,
    /** The path of the tip as it fell. */
    swing: `M${X} ${Y - TALL}A${long} ${long} 0 0 1 ${tip}`,
    /** How far the top part is turned from upright, for its leaves. */
    turn: 180 - (Math.atan2(dx, drop) * 180) / Math.PI,
    standingLabel: [X - 12, Math.min(Y - 4, Y - up / 2 + 5)] as Point,
    fallenLabel: middle,
    airLabel: [tip[0] + 24, Math.min(tip[1] + 20, Y - 12)] as Point,
    standing: text(frac(at, c.parts)), unit: unitOf(frac(at, c.parts)),
    fallen: text(landing(c.bamboo, frac(at, c.parts)).fallen),
  };
}

export const STEPS = 4;

/**
 * Note 2 to 147 as a picture. The square of the fallen part, less the square of the standing part, leaves a bent strip.
 * Cut in two and laid out, it is as long as the whole bamboo and as wide as the difference of the parts.
 */
export function squares(c: Choice, step: number): { art: string; caption: string } {
  const b = breakOf(c.bamboo, c.ground)!;
  const k = 280 / c.bamboo, long = toNumber(b.fallen) * k, up = toNumber(b.standing) * k, wide = toNumber(b.difference) * k;
  const x = 20, y = 34;
  const box = (bx: number, by: number, w: number, h: number, look: string) => `<rect x="${bx}" y="${by}" width="${w}" height="${h}" ${look}/>`;
  const label = (tx: number, ty: number, words: string, anchor = 'middle', size = 14) => `<text x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="var(--ink)" stroke="#fff" stroke-width="4" paint-order="stroke">${words}</text>`;
  const strip = 'fill="#f0c27a" stroke="var(--ink)"', other = 'fill="#e79b62" stroke="var(--ink)"';
  const done = step === STEPS - 1;
  let art = '';
  if (step === 0) {
    art += box(x, y + wide, up, up, 'fill="#d5e3b4" stroke="var(--ink)"') + box(x, y, long, wide, strip) + box(x + up, y + wide, wide, up, other);
    art += label(x + long / 2, y - 8, 'fallen part') + label(x + up / 2, y + wide + up / 2 + 5, 'standing', 'middle', 13);
  } else {
    art += box(x, y, long, wide, strip) + box(x + long, y, up, wide, other);
    art += step === 1
      ? box(x + up, y + wide, wide, up, 'fill="none" stroke="#8d8a63" stroke-dasharray="4 4"')
        + `<path d="M${x + up + wide} ${y + wide + up / 2}Q${x + long + up / 2} ${y + wide + up / 2} ${x + long + up / 2} ${y + wide + 4}" fill="none" stroke="#8d8a63" stroke-width="1.5" stroke-dasharray="3 3"/>`
        + `<polygon points="${x + long + up / 2 - 4},${y + wide + 9} ${x + long + up / 2 + 4},${y + wide + 9} ${x + long + up / 2},${y + wide + 2}" fill="#8d8a63"/>`
      : '';
    art += label(x + long / 2, y - 8, done ? `fallen ${text(b.fallen)}` : 'fallen part') + label(x + long + up / 2, y - 8, done ? `standing ${text(b.standing)}` : 'standing');
    art += label(x + 140, y + wide / 2 + 5, step === 1 ? text(b.square) : `${c.bamboo} × ${text(b.difference)}`);
    // The short side is what the division finds, so it gets its own number.
    if (step > 1) art += label(x + 274, y + wide / 2 + 5, text(b.difference), 'end');
    if (done) {
      // The two parts one above the other: they differ by the width of the strip.
      const under = y + wide + 14;
      art += box(x, under, long, 18, strip) + box(x, under + 22, up, 18, other) + box(x + up, under + 22, wide, 18, 'fill="none" stroke="#8d8a63" stroke-dasharray="4 4"');
      art += label(x + up / 2, under + 14, text(b.fallen)) + label(x + up / 2, under + 36, text(b.standing)) + label(x + up + wide / 2, under + 36, text(b.difference));
    }
  }
  const caption = [
    `<b>Compare the squares.</b> In this right triangle, removing the standing square from the fallen square leaves the ground’s square:<br>${c.ground} × ${c.ground} = <b>${html(b.square)}</b>.`,
    `<b>Straighten the L-strip.</b> Cut and turn one arm end to end. Together the two arms match the whole bamboo, <b>${c.bamboo}</b>, with the same area (${html(b.square)}).`,
    `<b>Find the strip’s width.</b> Divide area by length: ${html(b.square)} ÷ ${c.bamboo} = <b>${html(b.difference)}</b>. The fallen part is ${cubits(b.difference)} longer.`,
    `<b>Find both parts.</b> Sum is ${c.bamboo}, difference is ${html(b.difference)}.<br>Fallen: (${c.bamboo} + ${html(b.difference)}) ÷ 2 = <b>${html(b.fallen)}</b>.<br>Standing: (${c.bamboo} − ${html(b.difference)}) ÷ 2 = <b>${html(b.standing)}</b>.`,
  ][step]!;
  return { art, caption };
}
/** The height of the squares' drawing, enough for the largest square. */
export const roomFor = (c: Choice) => Math.ceil(34 + (toNumber(breakOf(c.bamboo, c.ground)!.fallen) * 280) / c.bamboo + 8);
