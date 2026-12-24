import { type Frac, floor, sub, toNumber } from '../maths/fraction.ts';

const NS = 'http://www.w3.org/2000/svg';
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export interface Place { x: number; y: number; gap: number; hole: number }

/** Where bee number k of a place sits: in rings, so that any number looks even. */
export function spot(p: Place, k: number): { x: number; y: number } {
  const r = Math.sqrt(p.hole ** 2 + p.gap ** 2 * k), a = k * GOLDEN_ANGLE;
  return { x: p.x + r * Math.cos(a), y: p.y + r * Math.sin(a) };
}

/** Bees that settle in rings around fixed places. A fraction of a bee is drawn as part of a bee. */
export function beeScene(svg: SVGSVGElement, places: readonly Place[], maxBees: number, size: number) {
  const layer = svg.querySelector('.bees')!;
  const sit = (p: Place, k: number) => {
    const { x, y } = spot(p, k);
    return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${size})`;
  };
  const make = (clip?: string) => {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'fly');
    const use = document.createElementNS(NS, 'use');
    use.setAttribute('href', '#bee');
    if (clip) use.setAttribute('clip-path', `url(#${clip})`);
    g.append(use);
    layer.append(g);
    return g;
  };

  const whole = Array.from({ length: maxBees }, () => make());
  const part = places.map((_, i) => {
    const id = `${svg.id}-part-${i}`;
    const clip = document.createElementNS(NS, 'clipPath');
    clip.id = id;
    const rect = document.createElementNS(NS, 'rect');
    rect.setAttribute('x', '-8'); rect.setAttribute('y', '-8'); rect.setAttribute('height', '16');
    clip.append(rect);
    layer.append(clip);
    return { rect, bee: make(id) };
  });

  return (counts: readonly Frac[]) => {
    let next = 0;
    counts.forEach((count, i) => {
      const n = floor(count);
      for (let k = 0; k < n; k++) {
        const bee = whole[next++]!;
        bee.style.transform = sit(places[i]!, k);
        bee.style.opacity = '1';
      }
      const rest = toNumber(sub(count, n));
      const { rect, bee } = part[i]!;
      rect.setAttribute('width', String(16 * rest));
      bee.style.transform = sit(places[i]!, n);
      bee.style.opacity = rest ? '1' : '0';
    });
    for (; next < maxBees; next++) whole[next]!.style.opacity = '0';
  };
}
