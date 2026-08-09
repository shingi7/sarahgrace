# Redesign notes

## The Golden Thread

The site treats Sarah Grace’s life of service as a thread that passes through a family, a community, and future generations. A small local SVG, ruled lists, chapter numbering, and restrained gold details carry the metaphor without turning it into a progress bar or a constant animation.

Design tokens are documented in `styles.css`: warm paper `#F7F1E5`, deeper paper `#EEDFC3`, cream `#FFF9EF`, forest `#163126`, ink `#1B211C`, muted text `#625F55`, decorative gold `#C89A3D`, dark accessible gold `#79551B`, terracotta `#A95338`, and sage `#78907A`. Typography uses the local system stacks requested in the brief.

## Routes and architecture

| Source | Public page |
| --- | --- |
| `index.qmd` | Home |
| `about.qmd` | Mission |
| `origins.qmd` | Sarah’s Story |
| `services.qmd` | Programs |
| `contact.qmd` | Get Involved |

`assets/header.html` owns the skip link, sticky header, navigation, mobile menu markup, and page links. `assets/footer.html` owns the footer and script include. Quarto’s custom page layout leaves each page’s single `main#main-content` in the QMD source. `assets/head.html` contains shared theme metadata and verified Organization JSON-LD.

## Motion and performance

The continuous sparkle canvas, full-screen vine raster, external font imports, and unused animation code were removed from the live build. `script.js` handles navigation, current-page state, a small scroll header state, intersection reveals, story-thread progress, and the current year. Sections remain readable when JavaScript is disabled; reduced-motion users receive no essential animation.

The original `logo.png` is retained untouched as the source asset. A proportional 360×540 derivative is used in the page and a 96×144 derivative is used for the favicon. The small `assets/golden-thread.svg` replaces the old vine PNG’s visual role. The optimized logo derivative is the available social-preview fallback because no separate raster compositor was present in the local toolchain.

## Canonical domain and archive transparency

`CNAME` contains exactly `sarahgracefoundation.org`, and `.org` is used in site metadata and visible references. The Year-End Love Drive 2025 is labeled as an archive of the published plan for Bulawayo on 13 December 2025, with a target group of 100–200 school-aged children. The site does not describe it as upcoming or completed and clearly states that verified outcomes, partner acknowledgements, and photographs are not yet included.

## Commands

- `quarto render` — generate the static site in `docs/`.
- `python3 scripts/check_site.py` — inspect generated HTML for broken local links, missing landmarks and metadata, unsafe archive wording, and removed legacy features.
- `git diff --check` — check whitespace errors.

