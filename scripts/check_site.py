#!/usr/bin/env python3
"""Small standard-library QA check for the generated Sarah Grace site."""

from __future__ import annotations

import html
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"


class SiteParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.tags: list[str] = []
        self.links: list[tuple[str, str]] = []
        self.sources: list[tuple[str, str]] = []
        self.images: list[dict[str, str | None]] = []
        self.titles: list[str] = []
        self.meta: list[dict[str, str]] = []
        self.headings: list[tuple[str, str]] = []
        self.text_parts: list[str] = []
        self._current_heading: list[str] | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.tags.append(tag)
        data = {key: value or "" for key, value in attrs}
        if tag == "a":
            self.links.append((data.get("href", ""), data.get("class", "")))
        if tag in {"script", "img", "link"} and data.get("src"):
            self.sources.append((tag, data["src"]))
        if tag in {"img"}:
            self.images.append(data)
        if tag == "meta":
            self.meta.append(data)
        if tag == "title":
            self._current_heading = []
        if tag in {"h1", "h2", "h3"}:
            self._current_heading = []

    def handle_endtag(self, tag: str) -> None:
        if tag == "title" and self._current_heading is not None:
            self.titles.append("".join(self._current_heading).strip())
            self._current_heading = None
        if tag in {"h1", "h2", "h3"} and self._current_heading is not None:
            self.headings.append((tag, "".join(self._current_heading).strip()))
            self._current_heading = None

    def handle_data(self, data: str) -> None:
        self.text_parts.append(data)
        if self._current_heading is not None:
            self._current_heading.append(data)


def local_target(path: Path, value: str) -> Path | None:
    value = html.unescape(value).strip()
    if not value or value.startswith("#"):
        return None
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc:
        return None
    target = parsed.path
    if not target:
        return None
    return (path.parent / target).resolve()


def main() -> int:
    errors: list[str] = []
    if not DOCS.is_dir():
        errors.append("missing docs/ output directory")
        print_errors(errors)
        return 1

    cname = ROOT / "CNAME"
    docs_cname = DOCS / "CNAME"
    expected_domain = "sarahgracefoundation.org"
    for location in (cname, docs_cname):
        if not location.exists() or location.read_text(encoding="utf-8").strip() != expected_domain:
            errors.append(f"{location.relative_to(ROOT)} must contain exactly {expected_domain}")

    pages = sorted(DOCS.glob("*.html"))
    if len(pages) != 5:
        errors.append(f"expected five generated page HTML files, found {len(pages)}")

    forbidden = re.compile(
        r"sparkle-canvas|vanta|three\.js|gsap|formspree",
        re.I,
    )
    for page in pages:
        source = page.read_text(encoding="utf-8")
        parser = SiteParser()
        parser.feed(source)
        relative = page.relative_to(ROOT)
        body_text = " ".join(parser.text_parts)

        if not parser.titles or not parser.titles[0]:
            errors.append(f"{relative}: missing title")
        descriptions = [item.get("content", "") for item in parser.meta if item.get("name", "").lower() == "description"]
        if not descriptions or not descriptions[0].strip():
            errors.append(f"{relative}: missing meta description")
        h1s = [text for tag, text in parser.headings if tag == "h1"]
        if len(h1s) != 1:
            errors.append(f"{relative}: expected one h1, found {len(h1s)}")
        for image in parser.images:
            if "alt" not in image:
                errors.append(f"{relative}: image missing alt attribute")
        for landmark in ("header", "main", "footer"):
            if landmark not in parser.tags:
                errors.append(f"{relative}: missing {landmark} landmark")
        if 'href="#main-content"' not in source:
            errors.append(f"{relative}: missing skip link")
        canonical = [
            item.get("href", "")
            for item in parser.meta
            if item.get("property", "").lower() == "og:url"
        ]
        canonical += re.findall(r'<link[^>]+rel="canonical"[^>]+href="([^"]+)"', source, re.I)
        if any(".com" in value.lower() or not value.lower().startswith("https://sarahgracefoundation.org") for value in canonical):
            errors.append(f"{relative}: canonical metadata does not use the .org domain")
        if forbidden.search(source):
            errors.append(f"{relative}: removed animation or form feature still referenced")
        if re.search(r"upcoming.{0,80}year-end love drive|year-end love drive.{0,80}upcoming", body_text, re.I):
            errors.append(f"{relative}: 2025 initiative is labeled upcoming")
        if re.search(
            r"2026.{0,120}(?:successful|success story|served|distributed)|"
            r"(?:successful|success story|served|distributed).{0,120}2026",
            body_text,
            re.I,
        ):
            errors.append(f"{relative}: unverified 2026 outcome language found")
        if "info@sarahgracefoundation.org" not in source:
            errors.append(f"{relative}: foundation email route missing")
        if re.search(r"href\s*=\s*['\"](?:[^'\"]*(?:donate|checkout|stripe|paypal|payment)[^'\"]*)['\"]", source, re.I):
            errors.append(f"{relative}: fake donation or payment link found")
        for href, _ in parser.links:
            if not href or href.strip() in {"#", "javascript:void(0)", "javascript:;"}:
                errors.append(f"{relative}: empty link")
            target = local_target(page, href)
            if target and not target.exists():
                errors.append(f"{relative}: missing local link target {href}")
        for tag, src in parser.sources:
            target = local_target(page, src)
            if target and not target.exists():
                errors.append(f"{relative}: missing local {tag} target {src}")

    if errors:
        print_errors(errors)
        return 1
    print(f"PASS: checked {len(pages)} generated pages and deployment files")
    return 0


def print_errors(errors: list[str]) -> None:
    print("SITE CHECK FAILED", file=sys.stderr)
    for error in errors:
        print(f"- {error}", file=sys.stderr)


if __name__ == "__main__":
    raise SystemExit(main())
