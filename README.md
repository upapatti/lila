# Līlāvatī

An interactive static website for Bhāskara II's *Līlāvatī* (c. 1150 CE), built with Astro, TypeScript, KaTeX, and plain SVG. Each interactive page pairs a problem as Bhāskara posed it with a direct-manipulation piece, his rule, and an explanation of why the rule works, alongside a 13-chapter scholarly reader covering all 277 entries.

Live site: https://upapatti.github.io/lila/

## What is in the site

- **43 interactive pages** across five groups (36 Core, 7 Deeper) and 11 mathematical ideas (`/ideas/`), each built on pure, exact-arithmetic TypeScript functions tested against Bhāskara's printed numbers.
- **13-chapter reader** (`/book/` and `/book/1`–`/book/13`) covering all 277 entries with plain-English summaries, H. T. Colebrooke's 1817 wording checked against H. C. Banerji's 1893 edition, commentator attribution, and Devanāgarī verses from Banerji's 1893 appendix (AI-transcribed and metre-checked, collapsed by default pending human Sanskrit proofreading).

## Commands

Requires Node.js 22.23.4+.

```sh
npm install              # install dependencies
npm run dev              # start local dev server at http://localhost:4321/
npm run check            # verify English & Sanskrit corpora, type-check .ts/.astro, run tests, and build
npm run build            # build static site into dist/
npm run preview          # preview the built site locally
npm run look             # Playwright check in local Chrome at 375, 1024 and 1280 px
npm run text:build       # rebuild text/*.json from English readings and notes
npm run sanskrit:build   # rebuild text/sanskrit/*.json from Sanskrit readings and notes
```

To build for a subpath deployment, set `SITE_URL` and `SITE_BASE`:

```sh
SITE_URL=https://upapatti.github.io SITE_BASE=/lila npm run build
```

## Layout

- `src/maths/` — pure exact-arithmetic modules (bigints and fractions) and Vitest suites
- `src/pieces/` — pure piece state/SVG modules, tests, shared controls (`controls/`), and `.astro` components
- `src/pages/` — 43 interactive pages, `/`, `/ideas/`, `/about/`, `/book/`, and `/404`
- `src/data/` — page catalog (`pages.ts`), mathematical ideas (`ideas.ts`), chapters (`chapters.ts`), reader topics (`topics.ts`), and subpath link helper (`link.ts`)
- `src/layouts/` and `src/scenes/` — shared page layout, themes, `<Source>` wording display, and SVG artwork
- `src/text/` — corpus compilers, formatting helpers, and Sanskrit metre checker
- `text/` — compiled English (`text/*.json`) and Sanskrit (`text/sanskrit/*.json`) corpora, dual readings, notes, and `metre.csv`
- `docs/` — architecture/editorial decisions (`DECISIONS.md`) and guides (`BUILD.md`, `TRANSCRIBE.md`, `SANSKRIT.md`)
- `scripts/` — Playwright visual/a11y checker (`look.mjs`), readability and corpus-hash check (`readability-check.mjs`, with its baseline and hashes), scan setup (`setup.sh`), page renderer (`page.sh`), and `SHA256SUMS`

## Source editions and optional PDF scans

- **H. T. Colebrooke (1817)**, *Algebra, with Arithmetic and Mensuration, from the Sanscrit of Brahmegupta and Bháscara* — base English translation and numbering (entries 1–277 across 13 chapters). [Internet Archive (`algebrawitharith00brahuoft`)](https://archive.org/details/algebrawitharith00brahuoft)
- **Haran Chandra Banerji (1893)**, *Colebrooke's Translation of the Lílávatí, with Notes* — used to check digits and wording, to supply entries 249–255 where printed pages 114–115 are missing from the 1817 scan, and as the source for the Sanskrit verses in its appendix. [Internet Archive (`in.ernet.dli.2015.91778`)](https://archive.org/details/in.ernet.dli.2015.91778)
- **John Taylor (1816)**, *Lilawati* — consulted on specific passages as an independent translation. [Internet Archive (`lilavatiatreatiseonarithmeticandmenustrationjohntaylor1816_96_I`)](https://archive.org/details/lilavatiatreatiseonarithmeticandmenustrationjohntaylor1816_96_I)

The reference PDF scans are **not** tracked in git and are not needed for `npm run dev`, `npm run check`, or `npm run build`. To inspect page images locally with `scripts/page.sh` or run `npm run text:scan`, download the Colebrooke 1817 and Banerji 1893 PDFs into `tmp_files/sources/` as `colebrooke1817.pdf` and `banerji1893.pdf`, then run `scripts/setup.sh` to verify them against `scripts/SHA256SUMS`.

## Known gaps

- **Human Sanskrit proofreading (`O2`):** the Devanāgarī verses have been metre-checked but not yet proofread by a human Sanskrit scholar, and entries 267–271 require a second printed edition.
- **Physical device & screen-reader testing:** touch dragging has been verified under Chrome touch emulation; real-phone and screen-reader testing is ongoing.
- See [`docs/DECISIONS.md`](docs/DECISIONS.md) for open scholarly questions (`O1`–`O5`) and [`CHANGELOG.md`](CHANGELOG.md) for release notes.

## License

- **Code:** [MIT License](LICENSE).
- **Original prose, SVG illustrations, and web pages:** [CC BY-SA 4.0](LICENSE-CONTENT.md).
- **Historical editions (1816, 1817, 1893):** Public domain; no rights are claimed over historical quotations or transcriptions.
- **Third-party components:** Verbatim notices for KaTeX and bundled KaTeX fonts are in [`public/third-party-licenses.txt`](public/third-party-licenses.txt).
