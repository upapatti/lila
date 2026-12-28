/**
 * The catalog of 43 interactive pages, ordered by group and dependencies. See docs/BUILD.md.
 */
export type Interaction =
  /** Sharing a whole. */ | 'share'
  /** Stepping through a method. */ | 'steps'
  /** Dragging a figure. */ | 'figure'
  /** Building with tiles or layers. */ | 'tiles'
  /** Choosing and arranging. */ | 'choose'
  /** A proportion table. */ | 'proportion';
/** The colours are in `src/layouts/themes.css`, and each has a scene in `src/scenes/`. */
export type Theme = 'garden' | 'mill' | 'court' | 'lake' | 'leaf' | 'market' | 'field' | 'dusk';
/** Difficulty tier shown in the catalog; each group sorts core pages before deeper challenges. */
export type Level = 'core' | 'deeper';

export interface PageInfo {
  slug: string;
  title: string;
  /** The one idea, in the words the home page will show. */
  blurb: string;
  /** Catalog group: 1 puzzles, 2 geometry, 3 pulveriser and counting, 4 series, 5 arithmetic, trade, solids and shadows. 0 is the original three pages. */
  part: 0 | 1 | 2 | 3 | 4 | 5;
  level: Level;
  type: Interaction;
  theme: Theme;
  entries: readonly number[];
  /** What is on screen at the start, with Bhaskara's numbers. */
  start: string;
  /** Why the rule works, in short. */
  why: string;
  /** Where the book gives or discusses a reason. Without it, look in the notes before calling the reason ours. */
  reasonIn?: string;
  /** Slips in the text, limits of the rule, and things to say plainly. */
  traps: readonly string[];
  /** Pages whose maths or drawing this one reuses. They come earlier in the list. */
  uses?: readonly string[];
}

const to = (first: number, last: number): number[] => Array.from({ length: last - first + 1 }, (_, i) => first + i);

export const catalog: readonly PageInfo[] = [
  // Pilots
  {
    slug: 'bees', title: 'The swarm of bees', part: 0, level: 'core', type: 'share', theme: 'garden', entries: to(50, 54),
    blurb: 'Part of a swarm lands on three flowers, and one bee stays in the air. Guess the size of the swarm, then scale your guess.',
    start: 'A guess of 30 bees, which leaves 2 where 1 should be left (54). Then the heap of lotuses (52) and the pilgrim’s purse (53).',
    why: 'Every part grows in step with the whole, so a wrong guess can be scaled. When fractions are taken from what remains, each bar shrinks with the remainder.',
    traps: ['In 53 each part is taken from what remains, not from the whole. In 52 every part is of the whole.', 'Supposition fails as soon as a root is taken.'],
  },
  {
    slug: 'triangle', title: 'The right triangle', part: 0, level: 'core', type: 'figure', theme: 'court', entries: to(133, 138),
    blurb: 'Drag the sides, then slide two triangles—without turning them—to see why the rule works.',
    start: 'Upright 4, side 3 (136).',
    why: 'Four copies and a small square make the square on the diagonal, and slide into the squares on the legs.', reasonIn: 'Vija-ganita 146 and 147',
    traps: ['The proof is in the Vija-ganita, not here.', '1817 prints 23520000 for 13520000 in 138.', 'The root in 138 is only near.'],
  },
  {
    slug: 'pulveriser', title: 'The pulveriser', part: 0, level: 'deeper', type: 'steps', theme: 'mill', entries: [...to(248, 258), 260],
    blurb: 'Find the whole number that makes a division leave remainder 0.',
    start: '221 times what, plus 65, divides by 195 (253).',
    why: 'Each division swaps the question for the same one with smaller numbers.', reasonIn: 'Krishna’s notes to the Vija-ganita',
    traps: ['Two pages of our 1817 scan are missing, so 249 to 255 follow 1893 (O4).', '1817 prints 131 for 171 in 256.', 'With an odd number of quotients the answer must be turned round.'],
  },

  // Part 1. Puzzles
  {
    slug: 'working-backwards', title: 'Working backwards', part: 1, level: 'core', type: 'steps', theme: 'mill', entries: to(47, 49),
    blurb: 'A number goes through nine changes and ends up as 2. Undo one change at a time to find where it started.',
    start: 'The chain of 49, ending in 2, with the first number hidden. It is 28.',
    why: 'Each step has one step that undoes it, and the last one done is the first undone.',
    traps: ['1817 says three quarters “of the quotient” in 49; it is of the product.', 'Undoing “less a third” means adding a half, not a third. This is the step people miss.', 'A square has two roots. The book takes the positive one.'],
  },
  {
    slug: 'sum-and-difference', title: 'Two hidden numbers', part: 1, level: 'core', type: 'tiles', theme: 'leaf', entries: to(55, 58),
    blurb: 'You know what two numbers add up to and how far apart they are. Cut a strip in two to find both.',
    start: 'Two bars that total 101 and differ by 25 (56): 38 and 63.',
    why: 'Add the difference to the shorter bar and the two are equal. For 57, a difference of squares is an L-shape that unfolds into a rectangle: sum by difference.', reasonIn: 'Vija-ganita 148, for the L-shape (note 3 to 57)',
    traps: ['If one of the total and the difference is odd and the other even, the answers have halves.', 'The last line of 58 belongs to the next section.'],
  },
  {
    slug: 'square-pairs', title: 'Squares, minus one', part: 1, level: 'deeper', type: 'steps', theme: 'leaf', entries: to(59, 61),
    blurb: 'Pick any number, and three recipes turn it into a pair whose squares, added or subtracted, are one more than a square.',
    start: 'A hunt for the number that goes with 3/2, then with 9/4. It is 1 both times (59-60).',
    why: 'With 1 as the smaller number, one check can’t fail, and the other needs two squares that differ by 2. A rectangle of area 2, bent round a corner, is the border between them. In the third recipe the larger square is 1 and two more squares, and the smaller is twice the product of their roots.', reasonIn: 'note 1 to 61, signed Rang., for the third recipe. The border and its rectangle are drawn in Vija-ganita 148. Using them on this problem is ours. Vija-ganita 194 solves it another way, by the affected square',
    traps: ['Many answers are fractions. Only the third recipe gives whole numbers for every whole pick.', 'The first recipe goes below zero for picks under about 0.354 (ours).'],
  },
  {
    slug: 'geese-and-arrows', title: 'Geese, arrows and roots', part: 1, level: 'core', type: 'share', theme: 'lake', entries: to(62, 69), uses: ['bees'],
    blurb: 'Some geese walk ashore, counted by the square root of the flock. One pair stays in the water. How big is the flock?',
    start: 'The flock in entry 64: 7/2 of its root walk away and 2 stay. There are 16. Also the bees of entry 68 (72).',
    why: 'The flock is a square. Take strips from two sides, and put back the corner taken twice.', reasonIn: 'note 3 to 62',
    traps: ['65 and 69 add the root, so half the multiplier is subtracted at the end.', '1817 says “the numerator” for “the fraction” in the rule (62).', '67 is a battle. Keep the retelling plain.', 'Entry 68 works with half the swarm.'],
  },

  // Part 2. Geometry
  {
    slug: 'broken-bamboo', title: 'The broken bamboo', part: 2, level: 'core', type: 'figure', theme: 'field', entries: [147, 148], uses: ['triangle'],
    blurb: 'The wind snaps a bamboo so its tip touches the ground. Drag the break to hit the mark, then see why a right triangle solves it.',
    start: 'A bamboo of 32 cubits, its tip 16 from the root. Drag the break. It is 12 up.',
    why: 'The two pieces add up to 32. The square of 16 is their sum times their difference, which gives the difference.', reasonIn: 'the notes to 147',
    traps: ['The tip must land nearer than the bamboo is long.', 'A note in 1817 has a slip, corrected in `editions`.'],
  },
  {
    slug: 'peacock-and-snake', title: 'The peacock and the snake', part: 2, level: 'core', type: 'figure', theme: 'court', entries: [149, 150], uses: ['broken-bamboo'],
    blurb: 'A snake glides for its hole and a peacock swoops from the pillar, just as fast. Where do they meet?',
    start: 'A pillar of 9 cubits, and the snake 27 away. They meet 12 from the hole.',
    why: 'It is the bamboo again, lying down: the snake’s path and the peacock’s are equal, so the hypotenuse and one leg add up to 27.', reasonIn: 'note 2 to 147, which note 2 to 149 points back to',
    traps: ['Both travel the same distance, 15. Say that the peacock flies straight to the meeting point.', 'The snake must start farther off than the pillar is high.', 'In 1817 the question leaves out the height, 9. It is in the statement.'],
  },
  {
    slug: 'lotus', title: 'The lotus in the lake', part: 2, level: 'core', type: 'figure', theme: 'lake', entries: to(151, 153), uses: ['broken-bamboo'],
    blurb: 'The wind pushes a lotus over until it slips under the water. How deep is the lake?',
    start: 'Half a cubit of lotus above the water, and it goes under 2 cubits away. The depth is 15/4.',
    why: 'The stalk keeps its length. The square of 2 is the sum of stalk and depth times their difference, which is the half cubit.', reasonIn: 'note 2 to 147, which note 2 to 151 points back to',
    traps: ['A span is half a cubit.', 'The stalk is taken as straight, turning about its root.'],
  },
  {
    slug: 'ape-and-tree', title: 'The two apes', part: 2, level: 'core', type: 'figure', theme: 'field', entries: [154, 155], uses: ['triangle'],
    blurb: 'One ape climbs down and walks to the pond. The other leaps up and slides straight there. How high is the leap if both go equally far?',
    start: 'A tree of 100 cubits and a pond 200 away. Drag the leap. It is 50.',
    why: 'Set the two paths equal and square: the square of the leap cancels, and one division is left.', reasonIn: 'Vija-ganita 126, which sets up the equation, and the 1893 editor’s algebra under 154',
    traps: ['The leap is straight up, and is part of the second path.', 'The notes of 1817 give no reason. Vija-ganita 126 goes from the equation to 50 without the steps. The figure of squares and strips is ours.'],
  },
  {
    slug: 'sum-of-legs', title: 'The diagonal and the sum', part: 2, level: 'core', type: 'figure', theme: 'court', entries: to(156, 158), uses: ['triangle'],
    blurb: 'You know the diagonal, and only the total of the two legs. Four triangles in a square give them back.',
    start: 'Diagonal 17, legs that total 23 (157): 8 and 15.',
    why: 'Twice the square of the diagonal is the square of the sum plus the square of the difference. The triangle page’s figure shows half of it. Four more triangles around the outside make the square of the sum.', reasonIn: 'note 3 to 156',
    traps: ['When the difference is given (158), the root is the sum, as note 3 to 156 says. So take the difference from the root, not the root from the difference.', 'The sum must be more than the diagonal, and at most √2 times it.', 'The words and the figure of 157 name the legs differently.'],
  },
  {
    slug: 'whole-triangles', title: 'Exact triangles', part: 2, level: 'core', type: 'figure', theme: 'court', entries: to(139, 146), uses: ['triangle'],
    blurb: 'Pick any two numbers and get a right triangle whose sides are all exact, with no square roots. Then fit one to a side you are given.',
    start: 'Picks of 1 and 2, which give 4, 3 and 5 (146). Then the side 12 (141) and the hypotenuse 85 (143).',
    why: 'The square of p² + q² is the square of p² − q² plus the square of 2pq. The rules of 139, 142 and 144 enlarge such a triangle. The rule of 140 splits the square of the side into a sum times a difference.', reasonIn: 'the notes to 139, 142, 144 and 145, and the Vija-ganita, 148 and 150',
    traps: ['A pick of 1 makes the rule of 139 divide by zero, and equal picks in 145 leave no side.', 'A note to 139 has a slip in 1817.', '143 and 144 give the same triangles with the legs swapped.', '146 names the legs the other way round from the rule in 145.', 'Two of the five rules start from a side and two from the hypotenuse. Lead with 145, and keep the rest short.'],
  },
  {
    slug: 'crossing-strings', title: 'Where the strings cross', part: 2, level: 'core', type: 'figure', theme: 'field', entries: [159, 160],
    blurb: 'Two bamboos, with a string from the foot of each to the tip of the other. Move them apart and watch the crossing.',
    start: 'Bamboos of 15 and 10 cubits. The strings cross at 6, however far apart they stand.',
    why: 'Two pairs of similar triangles share the crossing. The distance cancels.', reasonIn: 'the working of 160 and its note 1',
    traps: ['Guess first: most people expect the crossing to move down as they part.', 'The ground is ours to choose: the book tries 5, 10 and 15.'],
  },
  {
    slug: 'triangle-height', title: 'The height of a triangle', part: 2, level: 'core', type: 'figure', theme: 'court', entries: to(163, 166), uses: ['triangle'],
    blurb: 'Three sides are enough. Drop a line from the top, find where it lands, and get the exact area.',
    start: 'Base 14, sides 13 and 15 (165): parts 5 and 9, height 12, area 84.',
    why: 'The height belongs to two right triangles. The difference of their squares gives the two parts of the base.', reasonIn: 'note 4 to 164',
    traps: ['With sides 10, 17 and base 9 (166) the line falls outside, and the part is negative. This is the best moment on the page.', '163 and 164 are one rule in two verses, under one Sanskrit heading.'],
  },
  {
    slug: 'four-rods', title: 'Four rods', part: 2, level: 'core', type: 'figure', theme: 'mill', entries: [161, 162, ...to(167, 172)], uses: ['triangle-height'],
    blurb: 'Join four rods at the ends and push. The sides stay the same, but the area doesn’t.',
    start: 'Rods of 14, 13, 9 and 12, hinged. The old rule gives √19800, about 141; at the book’s height of 12 the area is 138.',
    why: 'Three rods lock into one shape. Four can lean, so they need a height or a diagonal too.', reasonIn: 'the prose after 169 and 170, for four sides. That three sides fix a triangle is in the 1893 edition (page 96)',
    traps: ['The old rule is exact for a triangle, but for four sides it gives only the largest area the rods can hold (ours).', 'One rod as long as the others together makes no figure (161).', '172 calls the asker “a blundering devil”, and the one who answers worse. Quote it, and don’t say whom it is aimed at.', 'Colebrooke’s and Banerji’s names for four-sided figures differ.'],
  },
  {
    slug: 'cut-the-field', title: 'Cutting up a field', part: 2, level: 'core', type: 'tiles', theme: 'field', entries: to(173, 177), uses: ['four-rods'],
    blurb: 'Pull a corner until four equal sides meet. Then cut the field and move the pieces to find its true area.',
    start: 'Four sides of 25 with a diagonal of 30 (176): the other is 40 and the area 600.',
    why: 'Two diagonals that cross squarely cut a leaning square into four right triangles, which fill half an oblong. Level sides cut into an oblong and triangles.', reasonIn: 'the working of 177, for level sides. For the second diagonal, the 1893 edition (page 98)',
    traps: ['Half the product of the diagonals holds here because they cross at right angles.', 'The figure of 177 has the true area 198; the rough rule gives about 250.', 'Lengths other than the book’s often need a near root.'],
  },
  {
    slug: 'two-diagonals', title: 'Two diagonals', part: 2, level: 'deeper', type: 'figure', theme: 'court', entries: to(178, 189), uses: ['triangle-height', 'four-rods'],
    blurb: 'Fix one diagonal of a four-sided figure and everything else is fixed: the other diagonal, the heights and the area.',
    start: 'Sides 68, 51, 40 and base 75 with the diagonal 77 (178 to 184): the other is 85, the area 3234.',
    why: 'The diagonal cuts the figure into two triangles, and each has its own height. The other diagonal spans both heights.', reasonIn: 'note 4 to 181',
    traps: ['77 is assumed by the book, not found.', '1817 has a wrong digit in 179: the height is 308/5.', 'A diagonal has limits (183): at most 91 here. The book’s lower limit, about 15.1, is too low. Below about 17.5 the figure is dented (ours). The rule still holds, but the other diagonal runs outside, so stop the slider there.', 'In 187 to 189 the same sides take 63 and 56, or 32 and about 76 22/25.', 'With 77 the old rule happens to be right too. Move the diagonal to see it fail.'],
  },
  {
    slug: 'needle', title: 'The needle', part: 2, level: 'deeper', type: 'figure', theme: 'court', entries: to(193, 200), uses: ['two-diagonals', 'crossing-strings'],
    blurb: 'Two sides of a figure meet in a point high above it. A small copy, whose height you know, tells you how high.',
    start: 'Base 300, flanks 195 and 260, uprights 189 and 224 (193). The needle is 6048/17 high, and the small one inside it 189, on a base of 159 3/8.',
    why: 'A line through the top of one side, parallel to the other, cuts off a small needle of the same shape. One proportion leads to the great one.', reasonIn: 'note 2 to 198, for the needle. For the crossings, the 1893 edition (pages 112 and 113)',
    traps: ['The longest problem in the chapter. Lead with the needle. The crossings have a section of their own, one at a time.', 'If the flanks are parallel there is no needle.', '1817 has a wrong digit in 198: the part is 1536/17.', 'The editions word the scale differently: 1817 says Brahmegupta’s numbers are reduced to fifths here, 1893 that they are increased five-fold. The sides are five times those of 187. Counted in fifths, 60 is 300, so both may mean the same (ours).'],
  },
  {
    slug: 'circle-and-ball', title: 'The circle and the ball', part: 2, level: 'core', type: 'tiles', theme: 'mill', entries: to(201, 205),
    blurb: 'Roll a wheel, cut it into slices, and lay them out. The same numbers cover a ball and fill it.',
    start: 'A circle 7 across (202): round it 21 1239/1250, or roughly 22.',
    why: 'Thin slices of a circle, pointing down and up in turn, come close to an oblong: half the way round by half the way across.', reasonIn: 'note 3 to 203, and note 4 to 201 for 3927/1250',
    traps: ['3927/1250 is too large by about 1 part in 428,000, and 22/7 by about 1 in 2,500 (ours).', '1817 has lost two noughts in 205: the fraction is 2423/5000.', 'The rough ball in 205 is the same rule with 22/7 put in (note 2 to 205).', 'Note 4 to 201 has rough numbers. Work them again before using them. That a ball’s surface is four circles is not proved here.', 'Verse 206 is shared with the next page.'],
  },
  {
    slug: 'chord-and-arrow', title: 'The chord and the arrow', part: 2, level: 'core', type: 'figure', theme: 'court', entries: to(206, 208), uses: ['triangle'],
    blurb: 'A bow, its string and its arrow. Know any two of string, arrow and circle, and find the third.',
    start: 'A circle 10 across and a chord of 6 (208). The arrow is 1.',
    why: 'Half the chord, the rest of a radius, and a radius make a right triangle. For the arrow the note uses one twice that size.', reasonIn: 'note 2 to 206',
    traps: ['The arrow is the shorter piece. The rest of the diameter answers the same rule.', 'The chord cannot be longer than the diameter.'],
  },
  {
    slug: 'polygons', title: 'Shapes inside a circle', part: 2, level: 'deeper', type: 'figure', theme: 'court', entries: to(209, 212), uses: ['chord-and-arrow'],
    blurb: 'Seven numbers give the side of every shape from the triangle to the nine-sided figure. How good are they?',
    start: 'A circle 2000 across (212): the six-sided figure has sides of exactly 1000.',
    why: 'Six equal triangles fill the hexagon (ours). Ganesa gets the triangle, square and octagon from right triangles. The other three need the sine.', reasonIn: 'note 2 to 209, for 3, 4, 6 and 8 sides',
    traps: ['Only the number for six sides is exact. Those for seven and nine are the worst, about 11 too small in 120000 (ours).', 'The proofs in the note fail for 5, 7 and 9, and its words for the pentagon don’t give the printed number (O5). Don’t use them.'],
  },
  {
    slug: 'quick-chords', title: 'Quick chords', part: 2, level: 'core', type: 'figure', theme: 'court', entries: to(213, 216), uses: ['chord-and-arrow'],
    blurb: 'Three chords of a circle are known without a rule. Bend one curve through them, and see if the others fit.',
    start: 'Radius 120 with arcs of 1 to 9 eighteenths (214): chords 42, 82, 120, up to 240.',
    why: 'Ours: the arc times the rest is 0 at both ends and greatest halfway, like the chord. Scale it to fit halfway, then divide by a little more away from there, so that it fits at a sixth too.', reasonIn: 'note 2 to 213: its proportion is the rule, but it doesn’t say why a square is added',
    traps: ['A near rule. It is never out by more than about 1/600 of the diameter, but small chords come out up to 1.9% too long (ours).', 'The note treats the circle as a triangle, and that doesn’t hold.', 'The rule gives 225 15/41 for the seventh chord. The book prints 226.', 'Going back from a rounded chord (216) gives the arc only to the nearest whole number.'],
  },

  // Part 3. The rest of the pulveriser, and counting
  {
    slug: 'endless-answers', title: 'Endless answers', part: 3, level: 'deeper', type: 'steps', theme: 'mill', entries: [259, ...to(261, 263)], uses: ['pulveriser'],
    blurb: 'An equation balances. Take something off one side. What must come off the other?',
    start: '17 × 35 + 5 = 15 × 40, five times the answer for 1 (263): 7 and 8. Take 15 off the 35, and find what must come off the 40. The smallest pair is 5 and 6.',
    why: 'Multiplying the whole sum by 5 keeps it true. Adding the divisor to the multiplier adds the dividend to the quotient.', reasonIn: 'Krishna’s notes to the Vija-ganita (64 and 71). The editor of the 1893 edition gives them in algebra. The notes to the Lilavati give none',
    traps: ['Both must be cut down the same number of times. That rule (258) is filed with the pulveriser, but its example, 259, is here, so explain it here.', 'In 259 one quotient is −6. 1817 prints the minus sign as a dot over the 6 the first time, and leaves it out the second time.', '261 has a rule found in only one copy of the text.'],
  },
  {
    slug: 'eight-doors', title: 'Eight doors, six tastes', part: 3, level: 'core', type: 'choose', theme: 'court', entries: [...to(110, 112), 114],
    blurb: 'A palace has eight doors. In how many ways can you open one, two, three, or all of them?',
    start: 'Eight doors, all shut (114). By ones 8, by twos 28, by threes 56: 255 ways in all.',
    why: 'Ours: choose in order, then divide by the number of orders that give the same choice.', reasonIn: 'no 1817 note. Note 2 to 110 only says that Ganesa finds no proof and that Ranganatha explains it by summing progressions. The editor of 1893 gives a reason by factorials after 113 (page 63), and finds 255 as 2^8 less 1 after 114',
    traps: ['255 leaves out the palace with every door shut.', 'The rule is one running product, not a triangle of numbers. Any triangle on the page is ours.'],
  },
  {
    slug: 'arrangements', title: 'Every arrangement', part: 3, level: 'core', type: 'choose', theme: 'leaf', entries: [...to(267, 273)],
    blurb: 'Shuffle digit tiles to make every number they can. Then add all of those numbers without listing them.',
    start: 'Tiles 3, 9 and 8 (268): 6 numbers, which add up to 4440.',
    why: 'Each digit stands in each place equally often, so every column adds up to the same. Tiles that look alike cancel some orders.', reasonIn: 'the 1893 edition, in square brackets after 267 and 270. The 1817 notes give none, and how the orders are counted is ours',
    traps: ['1817 has a wrong digit in 268: the sum is 2463999975360.', '273 doesn’t say that its six digits are all different. The rule (272) does, so the page must.', 'Never list all 40320 numbers.', 'Two like tiles (271) must look the same after a swap.', '269 gives Sambhu’s ten hands and Hari’s four. Name the gods with care.', '267 to 271 have no Sanskrit in our scan (O2).'],
  },
  {
    slug: 'digit-sum', title: 'Digits that make 13', part: 3, level: 'core', type: 'choose', theme: 'leaf', entries: [274, 275], uses: ['eight-doors'],
    blurb: 'How many five-digit numbers have no zeros and digits that add up to 13? Place four dividers to count them all.',
    start: 'Thirteen beads in a row with four dividers (275): 495 numbers.',
    why: 'Thirteen beads have twelve gaps, and four of them are chosen.', reasonIn: 'the 1893 edition, in square brackets after 274: a row of ones, some of them marked to start a digit. The beads and dividers are our picture of it',
    traps: ['It holds only when the sum is less than the places plus 9. For five places and 14, it gives 715 where there are 710 (ours).', 'The book doesn’t say that zeros are left out, but the count needs it, and note 3 to 275 lists none.'],
  },

  // Part 4. Series and metres
  {
    slug: 'stacked-sums', title: 'Sums of sums', part: 4, level: 'core', type: 'tiles', theme: 'leaf', entries: [115, 116],
    blurb: 'Stack 1, 2, 3 and so on into a staircase, then stack the staircases.',
    start: 'The steps 1 to 9 (116): they add up to 45, and the sums to 165.',
    why: 'Two staircases fit into an oblong. The stacked ones fill a sixth of a block 9 by 10 by 11 (ours).', reasonIn: 'note 5 to 115, for the first: Ganesa by the middle number, Camalacara (quoted by Ranganatha) by the reversed order. For the second Ganesa says there is no proof but acceptance',
    traps: ['The block for the second sum is ours. Three of the six piles are mirror images, as drawn. For last numbers 2 to 6 no packing does without them (all tried).', 'Piles of bricks for these sums are older: Brahmagupta 12.19 and 12.20, with Chaturveda’s note.'],
  },
  {
    slug: 'squares-and-cubes', title: 'Squares and cubes', part: 4, level: 'core', type: 'tiles', theme: 'leaf', entries: [117, 118], uses: ['stacked-sums'],
    blurb: 'Add up the cubes from 1 on and you always land on a square.',
    start: 'Squares and cubes of 1 to 9 (118): 285 and 2025.',
    why: 'Each cube can be laid as an L-shape round the square before it. Two sides of that square have room for all the layers but one. Three sets of the squares fill an oblong.', reasonIn: 'nowhere for either rule. The L in tiles is in Vīja-gaṇita 149, but not for cubes. That use and the oblong are ours',
    traps: ['No note gives a reason, and the 1893 edition adds only formulas.', 'An even cube needs one of its layers cut in half.', 'The rule for the cubes is “pronounced by the ancients” (117).', 'Lead with the cubes. The squares are the second step.', 'Both rules are in Brahmagupta 12.20. Chaturveda’s notes there count piles of bricks for the last number 5, without a reason.'],
  },
  {
    slug: 'growing-gifts', title: 'A bigger gift each day', part: 4, level: 'core', type: 'tiles', theme: 'market', entries: to(119, 126), uses: ['stacked-sums', 'bees'],
    blurb: 'Four coins on the first day and five more each day after. Level the stairs to add them up.',
    start: '4 on the first day, 5 more each day, for 15 days (120): 585.',
    why: 'The first and last days average the same as every other pair, so the whole is the middle day times the number of days.', reasonIn: 'note 1 to 119 (Súr. &c.), for the last day; note 5 to 115 (Ganesa), for the middle times the number; the prose after 121, for an even number of days. The levelling is Chaturveda’s, on Brahmagupta 12.17 (1817, pages 290 and 291), and so is the equation for the days, on 12.18 (page 292). Note 5 to 125 only names the completed square. The 1893 editor proves all four rules by algebra',
    traps: ['An even number of days has no middle day (121).', 'The king’s march (124) grows by 22/7 a day. That is not π.', 'Finding the days (125) needs a square root, and most numbers give no whole day (ours).', 'The rule for the increase is unnumbered, after 123.', 'Note 5 to 125 has “c. 8” for Brahmagupta’s chapter 18, a misprint.'],
  },
  {
    slug: 'doubling', title: 'Doubling every day', part: 4, level: 'core', type: 'steps', theme: 'market', entries: to(127, 129),
    blurb: 'Two shells today, four tomorrow. Reach day 30 in a handful of steps by squaring.',
    start: '2 cowries, doubled for 30 days (128): 2147483646 shells.',
    why: 'Squaring doubles the number of steps, so 30 is reached by halving down and climbing back. The sum is the next gift less the first, divided by the multiplier less one.', reasonIn: 'note 3 to 127, signed Gan., for the squaring. Neither edition gives a reason for the sum',
    traps: ['Guess first, then show the money table: 104857 nishkas and more.', 'With a multiplier of 1 the rule divides by zero.', 'The notes are followed from the last back to the first.'],
  },
  {
    slug: 'long-and-short', title: 'Long and short', part: 4, level: 'core', type: 'choose', theme: 'leaf', entries: [113, ...to(130, 132)], uses: ['eight-doors', 'doubling'],
    blurb: 'Six syllables, each long or short. Tap out every rhythm a line of verse can have.',
    start: 'A gayatri line of six syllables (113): 64 rhythms, 20 of them with three long.',
    why: 'Each syllable doubles the number of rhythms. Counting by long syllables is choosing which ones are long.', reasonIn: 'note 3 to 130 (Ganesa and others), for the doubling and the kinds of stanza. For counting by long syllables, the 1893 editor, after 113',
    traps: ['132 splits stanzas into all lines alike, alternate lines alike, and unlike: 256, 65280 and 4294901760. The smaller kinds are taken out of the larger.', '“Unlike” is all the rest, so two neighbouring lines may still be alike (1893, page 74). Note 2 to 130 says “all four dissimilar”.', 'Six syllables is the gayatri of four lines. The sacred gayatri has three lines of eight (note 5 to 113).', 'Real metres fix most syllables. The count is of every pattern, not of poems.'],
  },

  // Part 5. Arithmetic, trade, solids and shadows
  {
    slug: 'by-parts', title: 'Multiply by parts', part: 5, level: 'core', type: 'tiles', theme: 'leaf', entries: [...to(14, 16), ...to(18, 22)],
    blurb: 'Cut a rectangle where you like and the pieces still add up. Squares and square roots work the same way.',
    start: '135 by 12, cut as 8 + 4 (16): 1620. Then 297 squared as 294 × 300 + 9 (20).',
    why: 'The area of a rectangle doesn’t change when it is cut. A square root takes the same pieces off again.', reasonIn: 'note 7 to 18, signed Rang., and the tiles of Vīja-gaṇita 149, for the square of two parts. The 1893 editor gives algebra for the products and squares. The strips are ours.',
    traps: ['The working of 135 × 20 less eight times (16) has “multiplier” for “multiplicand” in 1817.', 'The root method (21) works by pairs of places. Show it last, on 88209.', 'One stroke in note 3 to 21 is misprinted: over the 9 of 49 it should be upright.'],
  },
  {
    slug: 'zero', title: 'What zero does', part: 5, level: 'core', type: 'steps', theme: 'leaf', entries: to(44, 46), uses: ['working-backwards'],
    blurb: 'Add it, multiply by it, divide by it. See where Bhāskara’s zero agrees with ours, and where it doesn’t.',
    start: 'The puzzle in 46 that ends in 63, with the answer 14.',
    why: 'Bhaskara keeps “times zero” written beside the number in case a division by zero follows, and then takes the number as unchanged. With any small number in place of the two zeros the answer is the same, but at zero itself today’s arithmetic gives no value.', reasonIn: 'note 5 to 44 (Ganesa and Ranganatha), for calling a number divided by zero infinite. Note 6 to 44 says only how the kept zero is written. For striking the zeros out: none in the Lilavati or its notes. The solution to Vija-ganita 136 says they vanish because they are equal, and the 1893 edition, in square brackets after 45, says the rule is not accurate. The small number and the limit are ours',
    traps: ['14 works only if multiplying and dividing by zero cancel.', 'The question about ten subtracts zero in 1817 and 1893, but it should divide, as Taylor (1816, page 29) and the Sanskrit do (D9).', 'The Lilavati itself writes 10/0 and does not call it infinite. The Vija-ganita (15) and the commentators do.', 'Striking zeros out can mislead: in Vija-ganita 136 it gives 2, where a small number gives 5.'],
  },
  {
    slug: 'rule-of-three', title: 'The rule of three', part: 5, level: 'core', type: 'proportion', theme: 'market', entries: [...to(70, 78), 89, 93],
    blurb: 'If this much costs that, what does the rest cost? Then try a smaller scoop, a loan and a shared profit.',
    start: 'Saffron: 2½ palas for 3/7 of a nishka, and 9 nishkas to spend (71). Also grain (78), a loan (89) and three traders (93).',
    why: 'Two amounts keep the same ratio, or the same product. Ask first which one it is, and what the percentage or share belongs to.', reasonIn: 'notes 3 and 5 to 75 (Gangadhara and Suryadasa), for which way two of the cases go. Note 2 to 92 for sharing a pool',
    traps: ['76 prices an enslaved girl by her age. Say so in the sources, and use the grain measures of 78 or the ox for the piece (D6).', 'Bring the first and last terms to the same unit (73).', 'Price by age is the book’s assumption, not a law.', 'A valla is 3 guñjas (Taylor 1816, page 1; 1893 Sanskrit), not 2 as misprinted in 1817 (D9).'],
  },
  {
    slug: 'cistern', title: 'Four fountains', part: 5, level: 'core', type: 'share', theme: 'lake', entries: [94, 95],
    blurb: 'Four fountains fill a cistern at four speeds. Open them all. How long does it take?',
    start: 'A day, a half, a third and a sixth of a day (95). Together, 1/12 of a day.',
    why: 'Times don’t add, but speeds do: 1 + 2 + 3 + 6 cisterns a day.', reasonIn: 'the 1893 edition, in square brackets; the second wording in note 2 to 94, which is unsigned',
    traps: ['Guess first. People tend to average the times.', 'The flow is taken as steady.', 'Note 2 to 94 reports four commentaries, which differ about the kind of proportion behind the rule.'],
  },
  {
    slug: 'gems', title: 'The gift of gems', part: 5, level: 'core', type: 'share', theme: 'market', entries: [99, 100],
    blurb: 'Four jewellers each give one gem to each of the others, and find they are equally rich. What is each gem worth?',
    start: '8 rubies, 10 sapphires, 100 pearls and 5 diamonds (100). Prices 24, 16, 1 and 96.',
    why: 'After the gifts each has one of every kind. Take that set away, and what is left must be equal.', reasonIn: 'Bhāskara’s Vīja-gaṇita, entry 111; note 2 to 99, signed Rang.',
    traps: ['Only the ratio of the prices is fixed. The book chooses 96.', 'A jeweller with only as many gems as there are people has nothing left after the set, so the rule has nothing to divide by.'],
  },
  {
    slug: 'gold', title: 'Mixing gold', part: 5, level: 'core', type: 'share', theme: 'mill', entries: to(101, 109), uses: ['rule-of-three'],
    blurb: 'Melt lumps of different fineness together. Balance them on a beam to find the number that is hidden.',
    start: '10, 4, 2 and 4 mashas of fineness 13, 12, 11 and 10 (102): the mix is 12.',
    why: 'Weight times fineness measures the gold, and melting neither makes nor loses any. So the lumps balance at the fineness of the mix.', reasonIn: 'note 5 to 101, unsigned, only names the grounds: supposition and the inverse rule of three. The 1893 edition after 101 compares fineness with price. The balance is ours',
    traps: ['The wanted fineness must lie between the two (108).', 'Refining takes weight away, but no gold (103).', 'Four rules in one page: show one balance, and let people choose what is hidden. 107 is told in words.', '109 has endless answers. Only the ratio is fixed.', 'In 105 the plain average happens to give the right answer (ours).', 'The text never calls 16 pure.'],
  },
  {
    slug: 'digging', title: 'How much earth?', part: 5, level: 'core', type: 'tiles', theme: 'field', entries: to(217, 223),
    blurb: 'A well with sloping sides. Cut it into blocks and wedges to see how much was dug out.',
    start: '12 by 10 at the mouth, half that at the bottom, 7 deep (222): 490 cubits.',
    why: 'The third area is four times the area halfway down, so the three make six mean areas. The pit comes apart into a middle block, four wedges and four corners.', reasonIn: 'the 1893 edition after 221, for the cut; note 3 to 221, for the area halfway down. Why a corner is a third is ours: note 4 to 221 gives a proportion, but not why there should be three',
    traps: ['Averaging the sides (217) is only near: for this well it gives 472½ (ours).', 'A pointed solid is a third of the straight one (221). That is stated, not shown, in both editions.', 'The round pit uses both circle rules, near and rough (223).'],
    uses: ['circle-and-ball'],
  },
  {
    slug: 'grain', title: 'The heap of grain', part: 5, level: 'core', type: 'tiles', theme: 'field', entries: to(233, 237), uses: ['digging'],
    blurb: 'Walk round a heap of grain and you know how much is in it, even when it leans in a corner.',
    start: 'Coarse grain, 60 cubits around (234): 6 high, 600 cubits.',
    why: 'A heap is a cone. Against a wall it is half of one, in a corner a quarter, and round an outer corner three quarters.', reasonIn: 'note 1 to 235, unsigned, for the walls and corners; the 1893 edition after 233, for the sixth of the way round; note 4 to 233, Gaṇeśa’s, for the rough circle',
    traps: ['The rule takes the way round as three times the way across, so it gives about 4.7% too much for a cone of that height (ours).', 'The heights, a tenth, an eleventh and a ninth, are rules of thumb for how grain settles.', 'Don’t use the two rules in note 5 to 233 (O3).'],
  },
  {
    slug: 'lamp', title: 'Lamp and shadow', part: 5, level: 'core', type: 'figure', theme: 'dusk', entries: to(240, 244), uses: ['rule-of-three'],
    blurb: 'A stick, a lamp and a shadow. Move one, and work out another.',
    start: 'A stick of 12 fingers, 3 cubits from a flame 3½ cubits high (241). The shadow is 12 fingers.',
    why: 'The shadow and the stick make a small copy of the triangle from the lamp down to the stick’s top.', reasonIn: 'note 2 to 240 and note 4 to 242',
    traps: ['A cubit is 24 fingers. The book mixes the two.', 'The flame must be higher than the stick.', 'The lamp height is measured to the flame, less the stick.'],
  },
  {
    slug: 'far-lamp', title: 'The far lamp', part: 5, level: 'core', type: 'figure', theme: 'dusk', entries: [245, 246], uses: ['lamp'],
    blurb: 'You can’t get to the lamp, but you can move the stick and measure two shadows.',
    start: 'Shadows of 8 and 12 fingers, with the stick moved 2 cubits (246). The flame is 6½ cubits up.',
    why: 'The two shadows are to each other as the distances of their tips from the lamp.', reasonIn: 'the prose of 246, as two rules of three. Similar triangles: the 1893 edition',
    traps: ['Between the tips is 52 fingers: 48 moved, plus 12, less 8. With 48 the rule gives the way to the stick, not to the tip.', '246 ends in praise of the rule of three. Quote it.'],
  },
  {
    slug: 'two-shadows', title: 'Two shadows', part: 5, level: 'deeper', type: 'figure', theme: 'dusk', entries: [238, 239], uses: ['lamp', 'triangle'],
    blurb: 'One stick casts two shadows. You know how much the shadows differ, and how much the slanting lines to their tips differ. Find both shadows.',
    start: 'Differences of 19 and 13, with a stick of 12 (239): shadows 45/2 and 7/2.',
    why: 'Both triangles stand on the same upright. The difference of the shadows times their sum equals the difference of the slanting lines times theirs, so the shadows hold as many 13s as the lines hold 19s. The larger that number, the taller the stick, and one number gives a stick of 12.', reasonIn: 'note 4 to 238, by Gaṇeśa, as far as the two equal products. From there he uses algebra. Counting in 13s and 19s, and the growing stick, are ours',
    traps: ['1817 subtracts the wrong way round. Taylor (1816, page 104) and 1893 have it right, and the answer needs that (D9).', '576 is four times the square of 12, so another stick changes it.', 'The difference of the shadows is always the larger. Otherwise there is no answer.'],
  },
];

/** Entries that the chapter reader covers in words only, with the reason. */
export const wordsOnly: readonly { entries: readonly number[]; why: string }[] = [
  { entries: to(1, 13), why: 'Opening verses, tables of units, the names of the places, and plain adding and taking away.' },
  { entries: [17], why: 'Ordinary division. The page on multiplying by parts divides its product back.' },
  { entries: to(23, 28), why: 'Cubes and cube roots by digits: the same idea as squares, with much longer work.' },
  { entries: to(29, 43), why: 'School rules for fractions. The other pages use them all the time.' },
  { entries: to(79, 86), why: 'Compound proportion and barter: the rule of three applied several times with one division at the end.' },
  { entries: [87, 88, 90, 91], why: 'Simple interest rules and equal-interest shares. The main trap (entry 89) is on the rule of three page.' },
  { entries: [92, 96, 97, 98], why: 'Joint-pool partnership rule and purchase-and-sale ratios. Entry 93 is on the rule of three page.' },
  { entries: to(190, 192), why: 'Joining two enlarged right triangles into a cyclic quadrilateral. The rule of 190 omits the cyclic condition (noted in 1893).' },
  { entries: to(224, 232), why: 'Bricks and sawing: a multiplication or two and a change of units. 231 says only that wages are settled by agreement.' },
  { entries: [247], why: 'A remark on the rule of three.' },
  { entries: [264], why: 'A planet’s place from the last remainder. It is the pulveriser five times over, and needs astronomy first.' },
  { entries: [265, 266], why: 'Several multipliers at once: add them, and the remainders, and it is the pulveriser again. The answer must still be checked against each condition.' },
  { entries: [276, 277], why: 'Closing verses.' },
];

/** The interactive pages. */
export const pages: readonly PageInfo[] = catalog;
export const pageFor = (entry: number): PageInfo | undefined => pages.find((p) => p.entries.includes(entry));

/** How the catalog groups the pages. Each group runs from core pages to deeper challenges, preserving `uses` order. */
const moved: Record<string, PageInfo['part']> = { bees: 1, triangle: 2, pulveriser: 3, 'by-parts': 3, zero: 3 };
const names = { 1: 'Puzzles', 2: 'Triangles and other figures', 3: 'Whole numbers and counting', 4: 'Series', 5: 'Trade, solids and shadows' } as const;
const blurbs = {
  1: 'Undo a chain of steps, scale a trial swarm, and find hidden numbers.',
  2: 'Right triangles, snapped bamboos, four-sided fields, circles and chords.',
  3: 'Mental multiplication, zero, counting choices, and the pulveriser.',
  4: 'Stacked sums, cubes, growing gifts, doubling, and verse rhythms.',
  5: 'Proportions, cisterns, mixing gold, pits, grain heaps, and shadows.',
} as const;
/** Easiest entry points that open their group ahead of the rest. */
const ahead = ['working-backwards', 'by-parts', 'zero'];
const rank = (p: PageInfo) => (p.level === 'deeper' ? 2 : ahead.includes(p.slug) ? 0 : 1);
export const groups = ([1, 2, 3, 4, 5] as const)
  .map((part) => ({
    part,
    name: names[part],
    blurb: blurbs[part],
    pages: pages.filter((p) => (moved[p.slug] ?? p.part) === part).sort((a, b) => rank(a) - rank(b)),
  }))
  .filter((g) => g.pages.length);

/** Where a newcomer starts: three pages of different kinds. */
export const startHere: readonly PageInfo[] = ['bees', 'broken-bamboo', 'working-backwards'].map((slug) => pages.find((p) => p.slug === slug)!);
const ordered = groups.flatMap((g) => g.pages);
/** The page before this one, in the order of the groups. The first one has none. */
export function prevPage(slug: string): PageInfo | undefined {
  const at = ordered.findIndex((p) => p.slug === slug);
  return at <= 0 ? undefined : ordered[at - 1];
}
/** The page after this one, in the order of the groups. The last one has none. */
export function nextPage(slug: string): PageInfo | undefined {
  const at = ordered.findIndex((p) => p.slug === slug);
  return at < 0 ? undefined : ordered[at + 1];
}
/** Where a page sits in its group (1-based index and total), for wayfinding. */
export function positionOf(slug: string): { group: string; part: 1 | 2 | 3 | 4 | 5; index: number; total: number } | undefined {
  for (const g of groups) {
    const at = g.pages.findIndex((p) => p.slug === slug);
    if (at >= 0) return { group: g.name, part: g.part, index: at + 1, total: g.pages.length };
  }
  return undefined;
}
