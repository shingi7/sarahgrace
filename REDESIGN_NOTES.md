# Redesign notes

## A living sanctuary of light

The site treats Sarah Grace’s life of service as a golden thread moving through a family, a community, and future generations. Full-viewport compositions, luminous orbital imagery, editorial scale, nonuniform content mosaics, and a dedicated Origins scroll narrative make the experience materially different from the previous document-style layout.

Design tokens are documented in `styles.css`: night `#06130D`, forest `#0B2418`, ivory `#FBF6EA`, paper `#F4EAD7`, sand `#E9D9BC`, gold `#CF9F35`, and champagne light `#F0D382`. Italiana provides the editorial display voice and DM Sans provides readable interface and body text.

## Routes and architecture

| Source | Public page |
| --- | --- |
| `index.qmd` | Home |
| `about.qmd` | About |
| `origins.qmd` | Origins |
| `services.qmd` | Programs |
| `contact.qmd` | Contact |

`assets/header.html` owns the skip link, living-light canvas, cursor aura, sticky header, navigation, mobile menu markup, and page links. `assets/footer.html` owns the only public contact route and the script include. Quarto’s custom page layout leaves each page’s single `main#main-content` in the QMD source. `assets/head.html` contains shared metadata and NGO JSON-LD without a telephone or postal-contact field.

## Motion and performance

The living-light canvas is a small, dependency-free progressive enhancement: it uses capped device-pixel ratio and density, pauses when the page is hidden, disables pointer-following on coarse pointers, and stops for reduced-motion users. `script.js` also handles navigation, current-page state, a small scroll header state, intersection reveals, story-thread progress, and the current year. Sections remain readable when JavaScript is disabled; reduced-motion users receive no essential animation.

The original `logo.png` and `assets/logo-hero.png` are retained. `assets/brand-mark.png` is a transparent crop of the botanical symbol used in orbital compositions and the compact navigation mark. The optimized logo derivative remains the social-preview fallback.

## Canonical domain and archive transparency

`CNAME` contains exactly `sarahgracefoundation.org`, and `.org` is used in site metadata and visible references. The 2026 Community Care Drive is presented as a campaign currently being developed; dates, locations, totals, and outcomes are explicitly deferred until verified. The Year-End Love Drive 2025 remains an archive of the published plan for Bulawayo on 13 December 2025, with a target group of 100–200 school-aged children. The site does not describe either initiative as completed without evidence.

## Commands

- `quarto render` — generate the static site in `docs/`.
- `python3 scripts/check_site.py` — inspect generated HTML for broken local links, missing landmarks and metadata, unsafe archive wording, and removed legacy features.
- `git diff --check` — check whitespace errors.
