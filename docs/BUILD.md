# Building or revising a page

All 43 interactive pages in `src/data/pages.ts` are live. Use this guide when adding a new interactive page or revising an existing one.

`src/data/pages.ts` defines each page's entries, single idea, interaction type, explanation of why the rule works, and known traps in the text. If the catalog ever contradicts `text/`, stop and resolve the discrepancy first.

## Files for a page
For a page with slug `broken-bamboo`:
- `src/maths/broken-bamboo.ts` and `src/maths/broken-bamboo.test.ts` — pure exact arithmetic and tests
- `src/pieces/broken-bamboo.ts` and `src/pieces/broken-bamboo.test.ts` — pure state, captions, and SVG geometry/tests
- `src/pieces/BrokenBamboo.astro` — thin UI wiring
- `src/pages/broken-bamboo.astro` — the page
- `src/scenes/BrokenBamboo.astro` — only if the page needs a new scene
- `src/scenes/cards/broken-bamboo.astro` — small card illustration for `/ideas/` and `/` (must not reveal the answer; the build requires one, with earlier pages living in `src/scenes/CardArt.astro`)

Reuse shared infrastructure rather than duplicating it: fractions and roots in `src/maths/`, controls in `src/pieces/controls/`, layout and `<Source>` in `src/layouts/`, themes in `src/layouts/themes.css`, and compiled corpus data in `text/`.

## Steps
1. **Read the corpus:** inspect the relevant entries in `text/N.json` (text, notes, `editions`, and `open`). Never build a page from memory or raw PDF OCR.
2. **Second reading of the maths:** have an independent reader read only those entries (and page images if needed) and list Bhāskara's steps in order, every printed number, commentator remarks, and where the rule fails or is approximate. Settle every discrepancy before coding.
3. **Maths first:** write pure functions using exact whole numbers and fractions (`src/maths/fraction.ts`) following Bhāskara's steps. Return numbers/structured results, never prose, and signal invalid or unsolvable inputs cleanly.
4. **Tests:** check every number printed in the book (citing the entry), test random valid cases against an independent method, and test out-of-domain or unsolvable inputs.
5. **The piece:** keep the `<script>` in `.astro` thin, wiring shared controls to `src/pieces/<slug>.ts` so wording and geometry are tested without a browser (`npm run typecheck` checks `.astro` frontmatter, templates, and scripts too). Use `src/pieces/drawn.ts` to verify that every coordinate is finite and within bounds at the smallest, initial, and largest settings.
6. **The page:** follow the section order below.
7. **Browser check:** run `npm run look` (which uses local Chrome at 375 px and 1280 px) to catch script errors, missing assets, horizontal overflow, overlap/clipping, heading/ARIA errors, and unreachable controls. Manually exercise locked controls, Check/Reveal flows, keyboard navigation, 200% text zoom, and reduced motion, and inspect screenshots in `tmp_files/look/`.
8. **Fresh-reader test:** have someone unfamiliar with the implementation play the page before opening any source and explain in two sentences why the rule works. If they cannot, simplify and clarify the interaction. Then verify every number, citation, and speaker attribution.

## Page structure (in order)
1. **The problem:** retold in plain modern English, defining only terms the reader needs (such as a cubit). State plainly if dated content was replaced or omitted (D6 in `docs/DECISIONS.md`).
2. **The piece:** opens with Bhāskara's own numbers already on screen; the reader interacts or guesses before seeing the answer. Credit and entry numbers sit directly under the first piece.
3. **The rule:** one concise paragraph.
4. **Why it works:** identify whose reason it is (Bhāskara here, Bhāskara in the *Vīja-gaṇita*, a named commentator, Banerji 1893, or ours). For approximate rules or restricted domains, show where and by how much they deviate.
5. **The solution in words:** numbers computed directly from `src/maths/`.
6. **Colebrooke's translation (1817) and sources:** rendered via `<Source>` (`src/layouts/Source.astro`) with entry numbers (`first: 1` shows only the opening paragraph). Never type historical English wording by hand. Cite printed page numbers rather than PDF page numbers (in 1817 chapter 6, PDF page minus 96). Check cross-references to Brahmagupta or the *Vīja-gaṇita* in the 1817 scan and check Banerji's 1893 notes before claiming no proof is given. Note misprints that affect the page.

Previous/Next navigation and group position are generated automatically from `src/data/pages.ts`.

## The six interaction types
| Type | Example |
|---|---|
| Sharing a whole | `bees` |
| Stepping through a method | `pulveriser` |
| Dragging a figure | `triangle` |
| Building with tiles or layers | series, stacks, solids |
| Choosing and arranging | combinations, permutations |
| Proportion table | `rule-of-three`, trade, interest |

Use the shared controls in `src/pieces/controls/` (connected via `src/pieces/controls/controls.ts`):

| Control | Purpose | Helper |
|---|---|---|
| `Slider` | Slider with minus and plus buttons | `slider` |
| `NumberField` | Whole-number input with validation feedback | `numberFields` |
| `StepThrough` | Stepped caption with Back and Next | `stepThrough` |
| `Verdict`, `Reveal` | Guess feedback and answer/proof disclosure | `verdict`, `reveal` |
| `DragPoint` | Draggable SVG handle (pair with a slider for keyboard access) | `dragPoint` |

Standard `<Reveal>` labels (`what`) are `"Show the method"`, `"Show why it works"`, or `"Show the working"`. For prediction/surprise pieces, lock `<Reveal>` with `enable(false)` and pass the unlock condition in `locked` so the button stays in place without layout shift; for open exploration sandboxes, keep `<Reveal>` unlocked with a quiet `nudge` cue. Use custom `show`/`hide` labels only when the button directly toggles something in the drawing.

## Piece rules
- One idea per piece. No arithmetic outside tested `src/maths/` functions (except SVG layout coordinates).
- Works by touch, mouse, and keyboard; every slider has minus and plus buttons; animations pause under `prefers-reduced-motion`; everything drawn has a text equivalent.
- Keep piece CSS scoped to the piece.
- Plain SVG only—no external fonts, image files, or extra libraries.

## Review checklist
1. `npm run check` and `npm run look` both pass.
2. Manually check 375 px and 1280 px viewports: first five seconds, slider extremes, keyboard-only navigation, 200% text zoom, and reduced motion.
3. Verify every number, claim, and attribution against `text/`.
4. Keep `src/data/pages.ts`, `src/data/ideas.ts`, and `src/data/topics.ts` updated.
