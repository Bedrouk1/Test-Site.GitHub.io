#!/usr/bin/env python3
"""Dependency-free quality checks for the public Bedox website."""
from __future__ import annotations

from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://bedrouk1.github.io/Test-Site.GitHub.io"
CORE_PAGES = (
    "index.html",
    "services.html",
    "projects.html",
    "insights.html",
    "contact.html",
    "ml-academy.html",
    "admin.html",
)
PUBLIC_PAGES = CORE_PAGES[:-1]
errors: list[str] = []
warnings: list[str] = []


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: list[str] = []
        self.refs: list[tuple[str, str]] = []
        self.canonical: str | None = None
        self.description = False
        self.viewport = False
        self.noindex = False
        self.h1_count = 0
        self.title_count = 0
        self._in_title = False
        self.title_text = ""

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        a = dict(attrs)
        if a.get("id"):
            self.ids.append(a["id"] or "")
        for attr in ("href", "src"):
            value = a.get(attr)
            if value:
                self.refs.append((attr, value))
        if tag == "link" and "canonical" in (a.get("rel") or "").lower().split():
            self.canonical = a.get("href")
        if tag == "meta":
            name = (a.get("name") or "").lower()
            if name == "description" and (a.get("content") or "").strip():
                self.description = True
            if name == "viewport":
                self.viewport = True
            if name == "robots" and "noindex" in (a.get("content") or "").lower():
                self.noindex = True
        if tag == "h1":
            self.h1_count += 1
        if tag == "title":
            self.title_count += 1
            self._in_title = True
        if tag == "a" and a.get("target") == "_blank":
            rel = set((a.get("rel") or "").lower().split())
            if not {"noopener", "noreferrer"} & rel:
                warnings.append("External-tab link should include rel=noopener: " + str(a.get("href")))

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self._in_title = False

    def handle_data(self, data: str) -> None:
        if self._in_title:
            self.title_text += data


def parse_page(path: Path) -> PageParser:
    parser = PageParser()
    try:
        parser.feed(path.read_text(encoding="utf-8"))
        parser.close()
    except Exception as exc:
        errors.append(f"{path.relative_to(ROOT)}: HTML parsing failed: {exc}")
    return parser


def page_path_from_url(current: Path, raw_url: str) -> tuple[Path, str]:
    parts = urlsplit(raw_url)
    fragment = unquote(parts.fragment)
    if parts.scheme or parts.netloc:
        return current, ""
    raw_path = unquote(parts.path)
    if not raw_path:
        return current, fragment
    if raw_path.startswith("/"):
        # GitHub Pages project sites live under /Test-Site.GitHub.io/.
        raw_path = raw_path.lstrip("/")
    target = (ROOT / current.parent / raw_path).resolve()
    if target.is_dir() or raw_path.endswith("/"):
        target = target / "index.html"
    return target, fragment


parsed: dict[Path, PageParser] = {}
for name in CORE_PAGES:
    page = ROOT / name
    if not page.is_file():
        errors.append(f"Missing required page: {name}")
        continue
    parser = parse_page(page)
    parsed[page.resolve()] = parser
    counts = Counter(parser.ids)
    duplicates = sorted(key for key, count in counts.items() if count > 1)
    if duplicates:
        errors.append(f"{name}: duplicate IDs: {', '.join(duplicates)}")
    if not parser.viewport:
        errors.append(f"{name}: missing viewport meta tag")
    if name != "admin.html":
        expected = SITE + ("/" if name == "index.html" else "/" + name)
        if parser.canonical != expected:
            errors.append(f"{name}: canonical URL must be {expected}")
        if not parser.description:
            errors.append(f"{name}: missing meta description")
        if parser.h1_count != 1:
            errors.append(f"{name}: expected exactly one h1, found {parser.h1_count}")
        if parser.title_count != 1 or not parser.title_text.strip():
            errors.append(f"{name}: missing or duplicate page title")
    elif not parser.noindex:
        errors.append("admin.html: admin page must remain noindex")

# Check every local file reference and every same-page/cross-page fragment.
for page, parser in parsed.items():
    for attr, raw in parser.refs:
        target, fragment = page_path_from_url(page, raw)
        parts = urlsplit(raw)
        if parts.scheme or parts.netloc:
            continue
        if not target.is_file():
            errors.append(f"{page.relative_to(ROOT)}: broken {attr} reference: {raw}")
            continue
        if fragment and target.suffix.lower() == ".html":
            target_parser = parsed.get(target.resolve())
            if target_parser is None:
                target_parser = parse_page(target)
                parsed[target.resolve()] = target_parser
            if fragment not in set(target_parser.ids):
                errors.append(f"{page.relative_to(ROOT)}: missing anchor #{fragment} in {target.relative_to(ROOT)}")

# Check all project-site URLs in the sitemap.
sitemap_path = ROOT / "sitemap.xml"
try:
    root = ET.parse(sitemap_path).getroot()
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locations = [node.text or "" for node in root.findall(".//sm:loc", ns)]
    if not locations:
        errors.append("sitemap.xml: no URL entries found")
    for location in locations:
        if not location.startswith(SITE + "/"):
            errors.append(f"sitemap.xml: stale or foreign URL: {location}")
            continue
        target, _ = page_path_from_url(ROOT / "index.html", location[len(SITE):])
        if target.is_dir():
            target = target / "index.html"
        if not target.is_file():
            errors.append(f"sitemap.xml: URL does not map to a file: {location}")
except Exception as exc:
    errors.append(f"sitemap.xml: invalid XML or missing file: {exc}")

robots_path = ROOT / "robots.txt"
if robots_path.is_file():
    robots = robots_path.read_text(encoding="utf-8")
    if f"Sitemap: {SITE}/sitemap.xml" not in robots:
        errors.append("robots.txt: Sitemap directive does not point to the current Bedox sitemap")
else:
    errors.append("Missing robots.txt")

# Keep the removed storefront from reappearing in the active site.
if (ROOT / "store.html").exists():
    errors.append("store.html must remain removed from the Bedox site")
for name in PUBLIC_PAGES:
    content = (ROOT / name).read_text(encoding="utf-8")
    if "store.html" in content.lower():
        errors.append(f"{name}: stale storefront link remains")
academy = (ROOT / "ml-academy.html").read_text(encoding="utf-8")
if 'href="academy.html"' in academy:
    errors.append("ml-academy.html: mobile/footer navigation still points to the legacy academy page")
if 'src="assets/js/i18n.js' in academy:
    errors.append("ml-academy.html: legacy global translator should not override the academy's native language switch")

# A lightweight CSS structural check for every stylesheet.
for css in ROOT.rglob("*.css"):
    if ".git" in css.parts:
        continue
    source = css.read_text(encoding="utf-8")
    if source.count("{") != source.count("}"):
        errors.append(f"{css.relative_to(ROOT)}: unbalanced CSS braces")

if warnings:
    print("WARNINGS")
    for warning in warnings:
        print(" - " + warning)
if errors:
    print("FAIL — Bedox site quality check")
    for error in errors:
        print(" - " + error)
    sys.exit(1)
print(f"PASS — checked {len(CORE_PAGES)} core pages, local references, anchors, sitemap, robots.txt, and CSS structure.")
