/** The 13 chapters of the 1817 translation. The titles are ours, in plain words; the entry ranges are the book's. */
export interface Chapter { n: number; first: number; last: number; title: string }
export const chapters: readonly Chapter[] = [
  { n: 1, first: 1, last: 8, title: 'Money, weights and measures' },
  { n: 2, first: 9, last: 46, title: 'Whole numbers, fractions and zero' },
  { n: 3, first: 47, last: 86, title: 'Finding the unknown number' },
  { n: 4, first: 87, last: 114, title: 'Interest, mixtures and combinations' },
  { n: 5, first: 115, last: 132, title: 'Series' },
  { n: 6, first: 133, last: 216, title: 'Triangles, four-sided figures and circles' },
  { n: 7, first: 217, last: 223, title: 'Digging: the volume of a hole' },
  { n: 8, first: 224, last: 227, title: 'Stacks of bricks' },
  { n: 9, first: 228, last: 232, title: 'Sawing timber' },
  { n: 10, first: 233, last: 237, title: 'Mounds of grain' },
  { n: 11, first: 238, last: 247, title: 'Shadows' },
  { n: 12, first: 248, last: 266, title: 'The pulveriser' },
  { n: 13, first: 267, last: 277, title: 'Arranging digits' },
];
export const chapterOf = (entry: number): Chapter => {
  const c = chapters.find((x) => entry >= x.first && entry <= x.last);
  if (!c) throw new RangeError(`no entry ${entry}`);
  return c;
};
