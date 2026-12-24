# Līlāvatī: contributor & agent rules

An interactive static website for Bhāskara II's *Līlāvatī* (c. 1150 CE), pairing interactive problems with Bhāskara's rules, proofs, and a 13-chapter reader covering all 277 entries.

## References
- `docs/DECISIONS.md` — settled architecture, editorial rules, known text caveats, and open scholarly questions (`O1`–`O5`)
- `docs/BUILD.md` — building or revising an interactive page
- `docs/TRANSCRIBE.md` — checking or editing the English corpus (`text/`)
- `docs/SANSKRIT.md` — proofreading or editing the Sanskrit corpus (`text/sanskrit/`)

## Architecture & correctness
- **Pure maths first:** exact whole numbers and fractions (`src/maths/fraction.ts`) following Bhāskara's steps, separate from UI, tested against every printed number plus independent random and out-of-domain cases.
- **Testable pieces:** pure state, wording, and SVG geometry live in `src/pieces/<slug>.ts` (tested without a browser); `.astro` scripts stay thin glue over `src/pieces/controls/`. Never compute arithmetic outside tested `src/maths/` functions.
- **Compiled corpora:** never edit `text/N.json` or `text/sanskrit/*.json` by hand; rebuild with `npm run text:build` or `npm run sanskrit:build`.
- **No memory or silent fixes:** cite entry numbers and draw historical English wording through `<Source>` from `text/`. Watch for JBIG2 digit swaps in the 1817 scan—verify doubtful numbers against exact arithmetic and Banerji (1893). Never compose or silently restore Sanskrit verses (disclosed emendations require documentation; see `D8` in `docs/DECISIONS.md`).
- **Honest attribution and limits:** distinguish Bhāskara, commentators, Banerji (1893), and our own explanations; show error sizes where rules are approximate or restricted; label unattested stories (such as the daughter story) as legend with their source.

## Interactive design bar
- One idea per page, immediately clear within five seconds, starting on Bhāskara's own numbers.
- Show *why* the rule works (a newcomer should be able to explain it in two sentences after playing).
- Lock `<Reveal>` only on genuine prediction/surprise pieces; keep open sandboxes unlocked with a quiet `nudge` cue.
- Support touch, mouse, keyboard, 200% text zoom, reduced motion, and text equivalents for every SVG.

## Verification
- Run `npm run check` before finishing (and `npm run look` whenever pages, styles, or pieces change).
- Keep `src/data/pages.ts`, `src/data/ideas.ts`, and `src/data/topics.ts` in sync when routes or topics change.
- Do not commit, push, or publish unless explicitly asked.
