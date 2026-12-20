"""Builds assets/search-index.json for the site-wide client-side search box.

Walks the published HTML pages, pulls <title>, the meta description and the
clean URL (Vercel cleanUrls strips .html; index.html maps to "/"), and skips
private/utility pages. Run from the repo root: python3 _build/build_search_index.py
"""
import html
import json
import re
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent

# Utility, private, or non-content pages: never show these in search results.
SKIP = {
    "404.html", "thanks.html", "signed.html", "sign.html", "manage.html",
    "inbox.html", "free-guides.html",
}
SKIP_DIRS = {"_build", "api", "assets", "design-system", "case-studies", ".git", ".claude"}

TITLE_RE = re.compile(r"<title>(.*?)</title>", re.S | re.I)
DESC_RE = re.compile(r'<meta\s+name="description"\s+content="(.*?)"', re.S | re.I)
NOINDEX_RE = re.compile(r'<meta\s+name="robots"\s+content="[^"]*noindex', re.I)


def clean_url(path: Path) -> str:
    rel = path.relative_to(SITE).as_posix()
    if rel == "index.html":
        return "/"
    if rel.endswith(".html"):
        rel = rel[: -len(".html")]
    return "/" + rel


def unescape(s: str) -> str:
    return html.unescape(s).strip()


def main():
    entries = []
    for path in sorted(SITE.rglob("*.html")):
        rel_parts = path.relative_to(SITE).parts
        if any(part in SKIP_DIRS for part in rel_parts):
            continue
        if path.name in SKIP:
            continue
        html = path.read_text(encoding="utf-8", errors="ignore")
        if NOINDEX_RE.search(html):
            continue
        m = TITLE_RE.search(html)
        if not m:
            continue
        title = unescape(re.sub(r"\s*\|\s*Fig Performance.*$", "", m.group(1)))
        d = DESC_RE.search(html)
        desc = unescape(d.group(1)) if d else ""
        entries.append({"title": title, "desc": desc, "url": clean_url(path)})

    out = SITE / "assets" / "search-index.json"
    out.write_text(json.dumps(entries, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {len(entries)} pages to {out}")


if __name__ == "__main__":
    main()
