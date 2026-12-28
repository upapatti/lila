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
7. **Browser check:** run `npm run look` (which uses local Chrome at 375 px and 1280 px, with a glance at 1024×768 and 375×667) to catch script errors, missing assets, horizontal overflow, overlap/clipping, drawings taller than the screen or that jump when the script starts, heading/ARIA errors, and unreachable controls. Manually exercise locked controls, Check/Reveal flows, keyboard navigation, 200% text zoom, and reduced motion, and inspect screenshots in `tmp_files/look/`.
8. **Fresh-reader test:** have someone unfamiliar with the implementation play the page before opening any source and explain in two sentences why the rule works. If they cannot, simplify and clarify the interaction. Then verify every number, citation, and speaker attribution.

## Page structure (in order)
1. **The problem & goal:** retold in plain Grade 6–7 English (≤2 sentences hook + 1 bold imperative `.goal` sentence ≤15 words; words above the piece ≤40 before the goal and ≤55 with it on `core`, ≤50 and ≤65 on `deeper`). Gloss unfamiliar historical units inline above the piece (≤8 words). Keep dated content out of open Layer 1 prose (`D6`, `D15`).
2. **The piece:** opens with Bhāskara's own numbers and a neutral opening `<Verdict>` (no pre-touch scolding). Tall-scene pieces use `.piece.split` on wide screens (`>= 60rem`) so the SVG fills its full column width with zero empty whitespace while controls and `<Verdict>` sit beside it above the fold at `1280×800` (and stack full-bleed on phones at `375×812`). Parameter editors and target-changers sit below `<Reveal>` inside `<details>Change the puzzle</details>`. A single-line `.credit` (plus a static `"From the book: Chapter N, entry M"` link) sits directly under the piece.
3. **Bhāskara’s rule:** one concise card (numbered list if ≥3 sequential operations, zero ambiguous pronouns). On locked prediction pages (`D11`), wrap inside a static collapsed `<details>` (`"Read Bhāskara’s rule without playing"`).
4. **Why it works:** lead directly with the visual/mathematical reason (≤60-word opening paragraph — never `"The book gives no reason..."`). State any restricted domain or approximation error size in plain words right after. End with a 1-clause positive attribution cue pointing to `<Source>`.
5. **The solution in words (collapsed `<details>`):** exact numbers computed directly from `src/maths/`, with KaTeX notation kept inside `<details>`.
6. **Sources, proof credits & Colebrooke’s 1817 translation (`<Source>`):** verbatim historical English drawn via `<Source>` (`first: 1` shows only the opening paragraph; never type historical English wording by hand), followed by full provenance: printed page numbers rather than PDF page numbers (in 1817 chapter 6, PDF page minus 96), silent 1817 notes, Banerji 1893 algebra, named commentators, *Vīja-gaṇita* / Brahmagupta cross-references, `D6` omission logs, `D9` misprints, `O1`–`O5` open questions, vocabulary bridges (such as *"Colebrooke’s oblong is our rectangle"*), and `"is ours"` inventories.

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

Standard `<Reveal>` labels (`what`) are `"Show the method"`, `"Show why it works"`, or `"Show the working"` (with `"Hide why it works"` when open). For prediction/surprise pieces, lock `<Reveal>` with `enable(false)` and pass the unlock condition in `locked` so the button stays in place without layout shift; for open exploration sandboxes, keep `<Reveal>` unlocked with secondary styling until first interaction/solve and a piece-specific `nudge` cue (never bare `nudge`). Use custom `show`/`hide` labels only when the button directly toggles something in the drawing.

## Piece rules
- One idea per piece. No arithmetic outside tested `src/maths/` functions (except SVG layout coordinates).
- Microcopy budgets: `<Verdict>` ≤20 words (3 states: neutral `idle`, directional `wrong` where monotone, `right` with `✓` + left border + next cue); `<StepThrough>` captions ≤25 words (30 words max on `deeper`), 1–2 sentences, bold 2–4 word action lead, standalone clear with motion off.
- Works by touch, mouse, and keyboard; every slider has minus and plus buttons (disabled at `min`/`max`); animations pause under `prefers-reduced-motion`; everything drawn has a text equivalent.
- Screen-reader parity: every `aria-hidden="true"` interactive SVG has a live `.sr` state summary; use `spoken()` from `src/pieces/show.ts` (never `text()` Unicode fractions) in `aria-valuetext` and `.sr` regions; `<DragPoint>` uses `r="26"` (≥44 px on 375 px phone) with static directional chevrons that dismiss on first `pointerdown`.
- Optional motion isolation: motion upgrades land in separate, independently reversible `motion/*` PRs after prose/UX passes fresh-reader testing, with a unit test verifying `D13` invariants across ~20 intermediate frames and instant `prefers-reduced-motion` endpoints.
- Keep piece CSS scoped to the piece.
- Plain SVG only—no external fonts, image files, or extra libraries.

## Review checklist
1. `npm run check` and `npm run look` both pass.
2. Manually check 375 px and 1280 px viewports: first five seconds, slider extremes, keyboard-only navigation, 200% text zoom, and reduced motion.
3. Verify every number, claim, and attribution against `text/`.
4. Keep `src/data/pages.ts`, `src/data/ideas.ts`, and `src/data/topics.ts` updated.
5. Readability & 5-second test: `npm run readability:check` passes (after removing retired words or long sentences, lower its baseline with `-- --lower`; it never goes up), and a new verdict or spoken helper is listed in `src/pieces/verdict-sweep.test.ts`; a newcomer aged 11–14 can identify the goal within 5 seconds, make the first move without prompting, and explain why the rule works in two sentences.
