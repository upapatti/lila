/** For tests: checks that everything in a drawing is a real number and inside it. */
export interface Box { x: number; y: number; w: number; h: number }

/** The corners of every rect, circle, line, polygon and text in a piece of SVG. */
export function corners(svg: string): [number, number][] {
  const out: [number, number][] = [];
  for (const [, tag, rest] of svg.matchAll(/<(rect|circle|line|polygon|text)\b([^>]*)>/g)) {
    const at = (name: string) => Number(new RegExp(` ${name}="([^"]*)"`).exec(rest!)?.[1] ?? NaN);
    if (tag === 'rect') out.push([at('x'), at('y')], [at('x') + at('width'), at('y') + at('height')]);
    else if (tag === 'circle') out.push([at('cx') - at('r'), at('cy') - at('r')], [at('cx') + at('r'), at('cy') + at('r')]);
    else if (tag === 'line') out.push([at('x1'), at('y1')], [at('x2'), at('y2')]);
    else if (tag === 'text') out.push([at('x'), at('y')]);
    else out.push(...(/points="([^"]*)"/.exec(rest!)?.[1] ?? '').split(' ').map((p) => p.split(',').map(Number) as [number, number]));
  }
  return out;
}
/** The points that are not real numbers, or lie outside the box. */
export const outside = (points: readonly (readonly [number, number])[], { x, y, w, h }: Box) =>
  points.filter(([a, b]) => !(a >= x - 0.01 && a <= x + w + 0.01 && b >= y - 0.01 && b <= y + h + 0.01));

/** The words of some HTML, without the marks or the fractions drawn for the eye. */
export const words = (html: string) => html.replace(/<span class="frac"[^>]*><span>\d+<\/span><span>\d+<\/span><\/span>/g, '').replace(/<[^>]+>/g, '');
