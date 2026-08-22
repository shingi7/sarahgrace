# Sarah Grace Foundation

The Sarah Grace Foundation website is a Quarto static site. The public domain is `https://sarahgracefoundation.org`.

## Build and verify

From the repository root:

```sh
quarto render
python3 scripts/check_site.py
```

The rendered site is written to `docs/`, which is the static publishing directory. A local preview can be opened with:

```sh
quarto preview
```

The source uses lightweight static assets, two display/body web fonts, and a small dependency-free script. The site presents the 2026 Community Care Drive as a developing campaign and preserves the 2025 Year-End Love Drive as a published initiative-plan archive. Neither section claims unverified outcomes.

The public contact route is `info@sarahgracefoundation.org`; no phone or messaging channel is published by the site.

The canonical domain is currently `.org`. Moving to `.com` later requires DNS and hosting configuration, plus a coordinated change to `CNAME`, `site-url`, canonical metadata, and redirects. DNS is intentionally not managed from this repository.
