"""Builds ONLY the wave 4 guides (guides_content4a/b/c.py) into guides/<slug>.html without touching the hub or other guides.
Run from _build:  python3 build_new_guides4.py   (DRAFT: do not merge to main until Dan approves)"""
import build_guides as B
import guides_content4a as A4
import guides_content4b as B4
import guides_content4c as C4

B.DATE = "2026-12-21"
B.PUBLISHED = "2026-12-21T12:00:00-08:00"
B.MODIFIED = B.PUBLISHED
ARTICLES = A4.ARTICLES + B4.ARTICLES + C4.ARTICLES
if __name__ == "__main__":
    for a in ARTICLES:
        assert len(a["meta_title"]) <= 60, (a["slug"], len(a["meta_title"]))
        assert len(a["meta_desc"]) <= 160, (a["slug"], len(a["meta_desc"]))
        B.build_article(a)
        print("built", a["slug"])
