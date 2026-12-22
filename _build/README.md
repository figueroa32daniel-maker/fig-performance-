# Fig Performance site builders

These scripts generate the guide, service and city pages. `_build/` is excluded from the Vercel deploy (see `.vercelignore`). Run every script from this folder: `cd _build && python3 build_x.py`. Each script writes its page into the repo root and pulls the header and footer from `pricing.html`.

- `build_pages.py`: `page()` template, InBody page, CSS version
- `build_articles.py`: fitness-after-40 hub and older articles
- `build_post_*.py`: one file per article written from Coach Dan's answers
- `build_cities.py`, `build_local.py`, `build_cost.py`, `build_vibration.py`, `build_redlight.py`, `build_nutrition.py`, `build_press.py`: service and local pages
- `build_inbody.py`: /inbody-scan-placentia and its five guides, from the files in `inbody/` (needs Node)
- `build_therapy_articles.py`: the red light, vibration and InBody scan articles, from the approved text in `therapy/`. Not linked from the home page (Dan, Dec 21, 2026)
- `apply_therapy_updates.py`: six sections Dan approved Dec 22, 2026, from `therapy/updates/`, added to five pages that were already live. Three of those pages are newer than their old builders, so do not re-run `build_guides.py`, `build_new_guides4.py` or `build_post_redlight_vibration.py` for them. Run `build_inbody.py` after it
- `*.md`: Dan's raw answers and notes for the articles

## Publishing a new article

1. Copy `build_post_muscle60.py` to `build_post_<slug>.py`. Add 3 key takeaways for the slug to `TAKEAWAYS` in `build_pages.py`, and use `callout()`, `pullquote()` and `stats()` where they fit (see `design-system/fig-performance/pages/articles.md`). Write the article from Dan's own answers. Use `kind="article"` and `published="YYYY-MM-DD"`.
2. Run it. Add the article to:
   - the hub at `fitness-after-40` (in `build_articles.py`)
   - the homepage guides strip (`#guides` in `index.html`), if it's a top article
   - `sitemap.xml`
   - `llms.txt` under "Guides for adults over 40"
   - the press page guide list (in `build_press.py`)
3. Link it from 1 or 2 related existing pages.
4. Commit and push to `main`. Vercel deploys automatically.
5. Check that the page is live, then submit the new and changed URLs to IndexNow through OpenSEO (project `c4ee5ca3-9866-446a-899b-10dc25096a6b`).

## Rules from Dan (never break these)

- Never publish an article until Dan has reviewed it and approved it. He adds his own suggestions to every article first. Drafts go in the article plan doc (Claude Docs project 1a4c49c4-7f9b-466c-bf63-1d21fa93dc1e) for his review.

- Prices: use only what the website already shows. Two offers (Dan, Nov 24 2026): one-on-one personal training is $60 to $90 a session, billed weekly or monthly, 3-month minimum, with the exact rate set per client at the free consult and given in writing; semi-private small-group training starts at $180 a month (then $225, $279, $345 for 2x, 3x, 4x a week). There is no membership and no open gym. Never publish a single per-session figure, a monthly tier table or a pay-in-full discount: the range covers them. Online coaching is $249 a month as a 3-month program ($747), or $697 paid in full.
- Never mention Crunch on Dan's own marketing, except the sourced price comparison on the cost guide.
- No "$150 value" claims.
- The 12 extra reviews are "client reviews" from people Dan coached before Fig Performance. Never call them text-message reviews.
- Never invent client stories, numbers or quotes. Use first names only, and only ones Dan has given.
- Dan is an ACSM certified personal trainer and a Precision Nutrition Level 1 certified nutrition coach. He is not a registered dietitian.
- Hours: Mon–Fri 5 AM–8:30 PM, Sat 5 AM–12 PM, closed Sunday.
- Publish only from this repo. A deploy from any other tool wipes these pages (this happened on Nov 1, 2026).

## After re-running builders (added Nov 28, 2026)

The PubMed paragraphs, city answer paragraphs and "Updated Nov 28" dates on 8 pages were added straight to the HTML. Re-running their builders erases them. After any re-run, run `cd _build && python3 apply_research_patch.py` (safe to run twice). Do NOT re-run `build_post_glp1.py`: its output is older than the live GLP-1 page (it lacks the author link and schema updates), so rebuild it from the live page first. The two new pages, `build_post_creatine.py` and `build_post_muscleloss.py`, are fully built by their scripts.
