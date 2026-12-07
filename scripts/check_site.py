#!/usr/bin/env python3
"""Static checks for the site: local references, duplicate ids, img alt and rel attributes."""

from __future__ import annotations

import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
PAGES = [ROOT / "index.html", ROOT / "404.html"]
PAGES += sorted(p for p in ROOT.glob("*/index.html") if "vendor" not in p.parts)

SKIP_SCHEMES = {"http", "https", "mailto", "tel", "data", "javascript", "ftp"}


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: list[str] = []
        self.refs: list[tuple[str, str]] = []
        self.images_without_alt: list[str] = []
        self.blank_links_without_noopener: list[str] = []
        self.has_title = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        data = dict(attrs)
        if "id" in data:
            self.ids.append(data["id"] or "")
        if tag == "title":
            self.has_title = True
        if tag == "img" and "alt" not in data:
            self.images_without_alt.append(data.get("src", "<sin src>"))
        if tag == "a":
            href = data.get("href") or ""
            if data.get("target") == "_blank":
                rel = (data.get("rel") or "").split()
                if "noopener" not in rel:
                    self.blank_links_without_noopener.append(href)
            if href:
                self.refs.append(("href", href))
        if tag in {"img", "script", "source"} and data.get("src"):
            self.refs.append(("src", data["src"]))
        if tag == "link" and data.get("href"):
            self.refs.append(("href", data["href"]))


def resolve(page: Path, raw: str) -> Path | None:
    parts = urlsplit(raw)
    if parts.scheme in SKIP_SCHEMES or parts.netloc or raw.startswith("#") or not raw:
        return None
    path = unquote(parts.path)
    if not path:
        return None
    target = ROOT / path.lstrip("/") if path.startswith("/") else page.parent / path
    target = target.resolve()
    if raw.endswith("/") or target.is_dir():
        target = target / "index.html"
    return target


def main() -> int:
    errors: list[str] = []
    for page in PAGES:
        if not page.exists():
            errors.append(f"{page.relative_to(ROOT)}: no existe")
            continue
        parser = PageParser()
        parser.feed(page.read_text(encoding="utf-8"))
        rel_page = page.relative_to(ROOT)

        duplicates = sorted({i for i in parser.ids if parser.ids.count(i) > 1})
        if duplicates:
            errors.append(f"{rel_page}: IDs duplicados: {', '.join(duplicates)}")
        for src in parser.images_without_alt:
            errors.append(f"{rel_page}: <img> sin alt: {src}")
        for href in parser.blank_links_without_noopener:
            errors.append(f"{rel_page}: target=_blank sin rel=noopener: {href}")
        if not parser.has_title:
            errors.append(f"{rel_page}: falta <title>")

        for attr, raw in parser.refs:
            target = resolve(page, raw)
            if target is not None and not target.exists():
                errors.append(f"{rel_page}: {attr} roto -> {raw}")

    if errors:
        print(f"{len(errors)} problema(s):\n")
        for error in errors:
            print(f"  - {error}")
        return 1

    print(f"OK: {len(PAGES)} páginas revisadas, sin problemas.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
