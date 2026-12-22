"""Builds /inbody-scan-placentia and its five guides (new look, Dec 21, 2026).

These pages have their own near-black analyzer look, asked for by Dan, so only the shared head, header and
footer come from build_pages. Text lives in inbody/<slug>.html and the styles in inbody/inbody.css, which is nested
and is compiled to assets/inbody.css with esbuild (npx, needs Node). The FAQ schema is read from the <details> on
each page, so the two always match.
assets/inbody-scan.js draws the two bodies from assets/inbody-figures.js (picture data). assets/inbody.js runs the
panel, slider and gallery, and assets/inbody-mode.js the dark and light switch. Bump V when any of those change.
"""
import html, json, re, subprocess
from pathlib import Path
from build_pages import page, pricing, BASE, SITE

HERE = Path(__file__).parent / "inbody"
PUBLISHED = "2026-12-21"
UPDATED = {"inbody-scan-placentia": "2026-12-22", "how-accurate-is-an-inbody-scan": "2026-12-22",
           "how-to-prepare-for-an-inbody-scan": "2026-12-22"}  # the rest: PUBLISHED
V = 2
HOME = "inbody-scan-placentia"
PAGES = {  # slug: (title, description, breadcrumb)
    HOME: ("InBody Scan in Placentia, CA | Fig Performance",
           "Free InBody scan in Placentia with your first consult. See what it measures, how accurate it is against DEXA, how to prepare and how to read your results.", "InBody Scan"),
    "what-is-an-inbody-scan": ("What Is an InBody Scan? | Fig Performance",
           "An InBody scan estimates your body fat, muscle and water in about a minute. Here is what it measures, what it is good for and who should skip it.", "What Is an InBody Scan?"),
    "how-does-an-inbody-scan-work": ("How Does an InBody Scan Work? | Fig Performance",
           "An InBody scan sends a weak electrical current through your hands and feet and estimates body composition from the resistance. Here is how that works.", "How an InBody Scan Works"),
    "how-accurate-is-an-inbody-scan": ("How Accurate Is an InBody Scan? | Fig Performance",
           "An InBody scan is a good estimate and a very good tracker, but it is not exact. Here is what moves the numbers and how to get readings you can trust.", "InBody Accuracy"),
    "how-to-prepare-for-an-inbody-scan": ("How to Prepare for an InBody Scan | Fig Performance",
           "Scan at the same time of day, with similar food and fluids, and skip hard exercise first. A short checklist for InBody readings you can compare.", "Prepare for an InBody Scan"),
    "how-to-read-inbody-results": ("How to Read InBody Results | Fig Performance",
           "Start with skeletal muscle mass, body fat mass and how they changed since your last scan. Here is what each section of an InBody result sheet shows.", "Read InBody Results"),
}
STUDIES = ["https://doi.org/10.3389/fspor.2025.1644082", "https://doi.org/10.1002/jcsm.70273", "https://doi.org/10.1177/21501319261459756"]
styles = re.search(r"/assets/styles\.css\?v=\d+", pricing)[0]
plain = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s))).strip()


def build(slug):
    title, desc, crumb = PAGES[slug]
    updated = UPDATED.get(slug, PUBLISHED)
    home = slug == HOME
    body = (HERE / f"{slug}.html").read_text()
    h1 = plain(re.search(r"<h1>(.*?)</h1>", body, re.S)[1])
    faqs = [(plain(q), a.strip()) for q, a in re.findall(r"<details[^>]*><summary>(.*?)</summary><p>(.*?)</p></details>", body, re.S)]
    out = page(slug, title, desc, h1, "", h1, "", [], "", faqs, crumb, updated=updated,
               **({"service_desc": "InBody body composition scan, free with the first consult at Fig Performance."} if home
                  else {"kind": "article", "published": PUBLISHED}))
    out = out.replace(">body composition scans</a>", ">InBody scans</a>")
    out = re.sub(r"/assets/styles\.css\?v=\d+", styles, out)
    ld = ""
    if home:
        terms = [{"@type": "DefinedTerm", "name": plain(t), "description": plain(d)}
                 for t, d in re.findall(r"<dt>(.*?)</dt><dd>(.*?)</dd></div>", body[body.index('class="gloss"'):body.index('class="ask')], re.S)]
        for x in ({"@type": "WebPage", "name": h1, "url": f"{BASE}/{slug}", "description": desc, "dateModified": updated, "citation": STUDIES,
                   "author": {"@type": "Person", "name": "Daniel Figueroa", "jobTitle": "ACSM Certified Personal Trainer", "url": f"{BASE}/#coach"},
                   "publisher": {"@id": f"{BASE}/#gym"}},
                  {"@type": "DefinedTermSet", "name": "InBody terms in plain language", "url": f"{BASE}/{slug}#glossary", "hasDefinedTerm": terms}):
            ld += f'  <script type="application/ld+json">{json.dumps({"@context": "https://schema.org", **x}, ensure_ascii=False)}</script>\n'
    js = ["inbody-figures", "inbody-scan", "inbody"] if home else []
    out = out.replace("</head>", ld + f'  <link rel="preload" href="/assets/fonts/geist-latin-var.woff2" as="font" type="font/woff2" crossorigin>\n'
        f'  <script src="/assets/inbody-mode.js?v={V}"></script>\n  <link rel="stylesheet" href="/assets/inbody.css?v={V}">\n'
        + "".join(f'  <script src="/assets/{j}.js?v={V}" defer></script>\n' for j in js) + "</head>", 1)
    nav = [("#accuracy", "Accuracy"), ("#watch", "Videos"), ("#studio-h", "The studio"), ("#guides", "Guides"), ("#glossary", "Glossary"), ("#faq-h", "Questions")] if home else \
          [("/" + s, "InBody scans" if s == HOME else PAGES[s][2]) for s in PAGES]
    links = "".join(f'<a href="{u}"{" aria-current=" + chr(34) + "page" + chr(34) if u == "/" + slug else ""}>{t}</a>' for u, t in nav)
    bar = f'<div class="ib-bar"><div class="w"><nav aria-label="On this page">{links}</nav><button class="mode" id="ib-mode" type="button" hidden>Light mode</button></div></div>'
    if not home:
        bar = bar.replace("On this page", "InBody guides")
        body = f'<div class="page"><article>{body}</article></div>'
    start, end = out.index('<main id="main">') + len('<main id="main">'), out.index("</main>")
    out = out[:start] + f'\n<div class="ib{" home" if home else ""}">{bar}\n{body}</div>\n' + out[end:]
    (SITE / f"{slug}.html").write_text(out)
    print(slug, len(out), len(faqs), "questions")


if __name__ == "__main__":
    subprocess.run(["npx", "--yes", "esbuild", str(HERE / "inbody.css"), "--target=safari15.4,chrome100,firefox100", "--external:/assets/*",
                    "--bundle", "--minify-whitespace", f"--outfile={SITE / 'assets/inbody.css'}"], check=True)
    for s in PAGES:
        build(s)
