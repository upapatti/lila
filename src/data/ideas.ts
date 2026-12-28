/** Ideas that come back on several pages, for the page "Browse by idea". A page may stand under more than one. The grouping is ours. */
export interface Idea {
  id: string;
  name: string;
  /** The idea itself, in a sentence or two. */
  says: string;
  /** The page, and how the idea is used there. */
  pages: readonly (readonly [slug: string, how: string])[];
}

export const ideas: readonly Idea[] = [
  {
    id: 'guess', name: 'Guess and scale', says: 'When amounts grow in step—or one shrinks as the other grows—any trial or known ratio scales directly to the true answer.',
    pages: [
      ['bees', 'Try any swarm, heap of lotuses or pilgrim’s purse, then scale your guess to fit.'],
      ['zero', 'See what 1 ends as, and scale it up to 63.'],
      ['rule-of-three', 'More money buys more saffron; a larger measure fills fewer times; loans and shared profit scale in step.'],
      ['cistern', 'Times don’t add, but speeds do.'],
      ['gems', 'Only the ratio of the prices is fixed: pick any shared total and every gem’s price scales with it.'],
      ['gold', 'In mixing two kinds of gold, only the ratio of the weights is fixed; any multiplier scales both together.'],
    ],
  },
  {
    id: 'copy', name: 'Find a small copy', says: 'Triangles with the same angles are one shape in different sizes. So a small one measures a large one.',
    pages: [
      ['crossing-strings', 'Each string makes a large triangle, and a small copy that is as high as the crossing.'],
      ['needle', 'Slide one side in, and a small needle whose height you know measures the great one.'],
      ['whole-triangles', 'Enlarge one triangle until it fits the length you were given.'],
      ['lamp', 'The stick and its shadow are a small copy of a larger triangle, from the flame to the stick’s top.'],
      ['far-lamp', 'Two shadows measure a lamp that you can’t reach.'],
    ],
  },
  {
    id: 'cut', name: 'Cut it and move the pieces', says: 'Moving the pieces changes the shape, but not how much there is.',
    pages: [
      ['triangle', 'Two triangles slide, and one square becomes two.'],
      ['cut-the-field', 'Four equal sides, cut along the diagonals, become a rectangle.'],
      ['circle-and-ball', 'Thin slices of a circle lie down as a rectangle, very nearly.'],
      ['digging', 'A pit comes apart into a block, wedges and corners.'],
      ['growing-gifts', 'Level the stairs, and every day gets the same.'],
      ['stacked-sums', 'Two staircases make a rectangle.'],
      ['squares-and-cubes', 'Each cube is laid round the square before it.'],
    ],
  },
  {
    id: 'square', name: 'Open up a square', says: 'A square can be cut into smaller squares and rectangles. That turns a hard square into easy sums.',
    pages: [
      ['by-parts', 'Square a number piece by piece, then take the pieces off again to find a root.'],
      ['sum-and-difference', 'Take a small square out of a larger one. The rest makes a rectangle: as long as the two sides added, as wide as their difference.'],
      ['broken-bamboo', 'The same rectangle finds where the bamboo broke.'],
      ['peacock-and-snake', 'It is the bamboo again, lying down.'],
      ['lotus', 'And again, with the stalk under water.'],
      ['geese-and-arrows', 'Take strips from two sides of a square, and put back the corner taken twice.'],
      ['sum-of-legs', 'The square of the sum is four triangles more than the square of the diagonal. The square of the difference is four less.'],
      ['square-pairs', 'A rectangle of area 2, bent round a corner, is the border between two squares that differ by 2.'],
      ['two-shadows', 'Two differences of squares are equal, so sum times difference is equal too.'],
    ],
  },
  {
    id: 'right', name: 'Look for a right triangle', says: 'Any two of its sides give the third. Many figures hide one.',
    pages: [
      ['triangle', 'The rule itself, and why it is true.'],
      ['broken-bamboo', 'The standing part, the ground and the fallen part make one.'],
      ['peacock-and-snake', 'So do the pillar, the ground and the peacock’s path.'],
      ['lotus', 'The depth, the push sideways and the stalk make one under water.'],
      ['ape-and-tree', 'Two equal paths. One of them goes straight up, then down along the long side.'],
      ['sum-of-legs', 'You know the long side, and what the other two add up to.'],
      ['whole-triangles', 'Pick two numbers, and get one with exact sides.'],
      ['triangle-height', 'A line from the top makes two of them.'],
      ['two-diagonals', 'The second diagonal is the long side of one.'],
      ['chord-and-arrow', 'Half the string and a radius make one inside the circle.'],
      ['polygons', 'Right triangles give the sides of the shapes with three, four and eight equal sides.'],
      ['two-shadows', 'One stick is the upright of two of them.'],
    ],
  },
  {
    id: 'back', name: 'Go down, then climb back', says: 'Undo a long job one step at a time, or make it smaller until it is easy. Then come back the way you went.',
    pages: [
      ['working-backwards', 'The last step done is the first undone.'],
      ['pulveriser', 'Each division leaves the same question with smaller numbers.'],
      ['doubling', 'Divide 30 by 2, or subtract 1 when the number is odd, until you reach 0. Then climb back by squaring and doubling.'],
    ],
  },
  {
    id: 'same', name: 'Find what stays the same', says: 'When things are moved, given away or melted, something doesn’t change. Hold on to that.',
    pages: [
      ['gems', 'After the gifts, everyone has one of each kind, so take that set away.'],
      ['gold', 'Melting neither makes gold nor loses any.'],
      ['four-rods', 'The sides stay the same, but the area doesn’t.'],
      ['endless-answers', 'Add 15 to one number and 17 to the other, and the equation stays true.'],
      ['zero', 'Put a small number in place of two zeros. However small it is, the chain ends the same.'],
    ],
  },
  {
    id: 'enough', name: 'How much must you know?', says: 'Three sides settle a triangle. Other figures can still move, until you know one thing more.',
    pages: [
      ['triangle-height', 'Three sides are enough.'],
      ['four-rods', 'Four sides are not enough.'],
      ['two-diagonals', 'Four sides and one diagonal are enough.'],
      ['chord-and-arrow', 'Any two of string, arrow and circle give the third.'],
      ['far-lamp', 'One shadow is not enough. Two are, if you know how far the stick moved.'],
      ['crossing-strings', 'You aren’t told how far apart the bamboos are, and it doesn’t matter.'],
    ],
  },
  {
    id: 'count', name: 'Count without listing', says: 'Count the choices at each step, and you never need the whole list.',
    pages: [
      ['eight-doors', 'Choose in order, then divide by the orders that come to the same.'],
      ['arrangements', 'Every digit stands in every place equally often.'],
      ['digit-sum', 'Place four dividers in a row of beads.'],
      ['long-and-short', 'Every new syllable doubles the number of rhythms.'],
    ],
  },
  {
    id: 'exact', name: 'Find an exact answer', says: 'Sometimes a near answer won’t do. The numbers must be whole, or at least exact fractions, with no square roots.',
    pages: [
      ['pulveriser', 'Find a multiplier that makes a division leave remainder 0.'],
      ['endless-answers', 'One answer leads to all the others.'],
      ['whole-triangles', 'Right triangles whose sides are all exact, with no square roots. Fractions are allowed.'],
      ['square-pairs', 'Pick any number, and get a pair whose squares pass two tests exactly.'],
    ],
  },
  {
    id: 'near', name: 'Near enough, and how near', says: 'Some of the rules are not exact. These pages show how far out they are.',
    pages: [
      ['circle-and-ball', 'Two rules for the way round a circle: one for daily use, one finer.'],
      ['polygons', 'Seven numbers for the sides of shapes in a circle. One is exact.'],
      ['quick-chords', 'One short rule for the straight line across an arc.'],
      ['four-rods', 'The old rule for the area is right for only one shape.'],
      ['digging', 'Averaging the sides first finds too little earth.'],
      ['grain', 'A heap measured by walking round it.'],
    ],
  },
];
