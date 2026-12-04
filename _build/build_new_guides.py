"""Builds ONLY the wave 3 guides (guides_content3.py) into guides/<slug>.html without touching the hub or other guides.
Run from _build:  python3 build_new_guides.py   (DRAFT: do not merge to main until Dan approves)"""
import build_guides as B
import guides_content3 as G3

B.DATE = "2026-12-04"
B.PUBLISHED = "2026-12-04T12:00:00-08:00"
B.MODIFIED = B.PUBLISHED
for a in G3.ARTICLES:
    a["table_before"] = G3.TABLE_BEFORE[a["slug"]]
    B.build_article(a)
    print("built", a["slug"])
