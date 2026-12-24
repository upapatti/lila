# Changelog

All notable changes to this project will be documented in this file.

## [0.1.0] - 2026-12-24

Initial public release of Līlāvatī.

### Added
- **43 interactive pages** across five thematic groups (36 Core, 7 Deeper) and 11 mathematical ideas (`/ideas/`), built on pure exact-arithmetic TypeScript modules (`src/maths/`), browserless piece/SVG logic (`src/pieces/`), and plain SVG illustrations.
- **13-chapter scholarly reader** (`/book/` and `/book/1`–`/book/13`) covering all 277 entries:
  - Complete English text from H. T. Colebrooke (1817), cross-checked against H. C. Banerji (1893) and John Taylor (1816), with exact arithmetic verification and speaker attribution.
  - Devanāgarī verses for 272 of 277 entries from Banerji's 1893 appendix (AI-transcribed and metre-checked, collapsed by default pending human Sanskrit proofreading; entries 267–271 are missing from the 1893 scan).
- **Static build & verification tooling:** Astro + KaTeX static site configured for GitHub Pages subpath deployment (`SITE_URL` / `SITE_BASE`), `npm run check` (English/Sanskrit corpus checks, `.ts` + `.astro` type-checking, Vitest suites, production build), and `npm run look` (Playwright visual/keyboard/ARIA checks at 375 px and 1280 px).
- **Licensing and documentation:** MIT for original code (`LICENSE`), CC BY-SA 4.0 for original prose and SVG illustrations (`LICENSE-CONTENT.md`), public-domain historical editions, `CITATION.cff`, bundled KaTeX/font notices in `public/third-party-licenses.txt`, and reference guides in `docs/`.
