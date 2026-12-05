"""Builds the /guides hub: every article in guides_content.py (wave 1) and guides_content2.py (wave 2),
plus guides/index.html. Output goes to guides/<slug>.html (Vercel cleanUrls serves /guides/<slug>).
Run from _build:  python3 build_guides.py
DRAFT for Dan's review: nothing here is merged to main until he approves (see CLAUDE.md)."""
import html as H, json, re, sys
from build_pages import page, SITE, BASE
import guides_content as G1
try:
    import guides_content2 as G2
    ARTICLES = G1.ARTICLES + G2.ARTICLES
except ImportError:
    ARTICLES = G1.ARTICLES

PUBLISHED = "2026-11-28T22:00:00-08:00"
MODIFIED = PUBLISHED
DATE = "2026-11-28"
ORG_ID = f"{BASE}/#organization"
PERSON_ID = f"{BASE}/daniel-figueroa#person"
OUT = SITE / "guides"
OUT.mkdir(exist_ok=True)

ORG = {
    "@type": "Organization", "@id": ORG_ID, "name": "Fig Performance", "url": f"{BASE}/",
    "logo": f"{BASE}/assets/logo.png",
    "address": {"@type": "PostalAddress", "streetAddress": "1284 E. Yorba Linda Blvd", "addressLocality": "Placentia",
                "addressRegion": "CA", "postalCode": "92870", "addressCountry": "US"},
    "telephone": "+1-714-396-7178",
}
AUTHOR = {"@type": "Person", "@id": PERSON_ID, "name": "Daniel Figueroa", "jobTitle": "Owner & Head Personal Trainer",
          "url": f"{BASE}/daniel-figueroa"}


def table_html(t):
    head = "".join(f'<th scope="col">{c}</th>' for c in t["head"])
    rows = ""
    for r in t["rows"]:
        rows += f'<tr><th scope="row">{r[0]}</th>' + "".join(f"<td>{c}</td>" for c in r[1:]) + "</tr>"
    if t["head"][0] == "":
        head = '<th scope="col"><span class="sr-only">Category</span></th>' + head[len('<th scope="col"></th>'):]
    return (f'<div class="guide-table" role="region" aria-label="{H.escape(t["caption"])}" tabindex="0">'
            f'<table class="price-table compare-table"><caption>{H.escape(t["caption"])}</caption>'
            f'<thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>')


AUTHOR_BOX = """<aside class="author-box" aria-label="About the author">
  <p class="author-box-label">Written by</p>
  <p class="author-box-name"><a href="/daniel-figueroa">Daniel Figueroa</a></p>
  <p>Owner of Fig Performance. ACSM Certified Personal Trainer and Precision Nutrition Level 1 Coach. Not a registered dietitian or a doctor; this page is general information, not medical advice.</p>
  <p><strong>Free consultation and InBody scan</strong><br>Fig Performance, 1284 E. Yorba Linda Blvd, Placentia, CA 92870<br><a href="tel:+17143967178">(714) 396-7178</a> &middot; Mon to Fri 5 AM to 8:30 PM, Sat 5 AM to 12 PM</p>
  <a class="btn btn-primary" href="/#consult">Book a free consultation</a>
</aside>"""


def words(htmlfrag):
    t = re.sub(r"<[^>]+>", " ", htmlfrag)
    return len(H.unescape(t).split())


def graph(a, url, faqs):
    return {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "Article", "@id": f"{url}#article", "headline": a["h1"], "description": a["meta_desc"],
             "datePublished": PUBLISHED, "dateModified": a.get("modified", MODIFIED), "mainEntityOfPage": {"@type": "WebPage", "@id": url},
             "url": url, "image": f"{BASE}/assets/og-image.jpg", "author": AUTHOR, "publisher": {"@id": ORG_ID}},
            ORG,
            {"@type": "FAQPage", "@id": f"{url}#faq", "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in faqs]},
            {"@type": "BreadcrumbList", "@id": f"{url}#breadcrumb", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{BASE}/"},
                {"@type": "ListItem", "position": 2, "name": "Guides", "item": f"{BASE}/guides"},
                {"@type": "ListItem", "position": 3, "name": a["h1"], "item": url}]},
        ],
    }


def finish(doc, ld, url, published=True, extra_css=True):
    # one server-rendered @graph block in <head>, replacing the three blocks page() writes
    doc = re.sub(r'\n  <script type="application/ld\+json">.*?</script>', "", doc, flags=re.S)
    block = f'  <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n'
    doc = doc.replace("</head>", block + "</head>", 1)
    doc = doc.replace('<link rel="stylesheet" href="/assets/editorial.css?v=5">',
                      '<link rel="stylesheet" href="/assets/editorial.css?v=5">\n  <link rel="stylesheet" href="/assets/guides.css?v=1">', 1)
    if published:
        doc = doc.replace('<meta property="og:type" content="website">', '<meta property="og:type" content="article">', 1)
        doc = doc.replace('  <meta property="og:locale"',
                          f'  <meta property="article:published_time" content="{PUBLISHED}">\n  <meta property="article:modified_time" content="{MODIFIED}">\n'
                          '  <meta property="article:author" content="https://www.figperformance.com/daniel-figueroa">\n  <meta property="og:locale"', 1)
    return doc


def build_article(a):
    url = f"{BASE}/guides/{a['slug']}"
    body = a["body"]
    marker = f'<h2 id="{a["table_before"]}">'
    assert marker in body, (a["slug"], marker)
    body = body.replace(marker, table_html(a["table"]) + "\n" + marker, 1)
    body = body + "\n" + AUTHOR_BOX
    faqs = a["faqs"]
    doc = page(f"guides/{a['slug']}", a["meta_title"], a["meta_desc"], a["h1"], a["kicker"], a["h1"], a["capsule"],
               a["toc"], body, faqs, a["h1"], kind="article", published=DATE, updated=a.get("modified", MODIFIED)[:10])
    # answer capsule directly under the H1
    doc = doc.replace(f'<p class="legal-meta">{a["capsule"]}</p>', f'<p class="answer-capsule">{a["capsule"]}</p>', 1)
    assert 'class="answer-capsule"' in doc
    doc = finish(doc, graph(a, url, faqs), url)
    if a.get("modified"):
        doc = doc.replace(f'article:modified_time" content="{MODIFIED}"', f'article:modified_time" content="{a["modified"]}"')
    (OUT / f"{a['slug']}.html").write_text(doc)
    return doc


def build_index():
    items = "".join(
        f'<li class="guide-card-item"><h3><a href="/guides/{a["slug"]}">{H.escape(a["h1"])}</a></h3><p>{H.escape(a["summary"])}</p>'
        f'<a class="guide-read" href="/guides/{a["slug"]}">Read the guide</a></li>' for a in ARTICLES)
    body = (f'<p class="legal-intro">Straight answers on strength training, recovery, body composition and cost for adults over 40 in Placentia and North Orange County. '
            f'Every guide leads with the answer, cites its research, and comes from Daniel Figueroa, ACSM Certified Personal Trainer and Precision Nutrition Level 1 Coach.</p>'
            f'<h2 id="all">All guides</h2><ul class="guide-list">{items}</ul>'
            f'<h2 id="more">Looking for more?</h2><p>The <a href="/fitness-after-40">fitness after 40 library</a> has every other article, and <a href="/pricing">pricing</a> and '
            f'<a href="/personal-training-placentia">personal training in Placentia</a> explain how coaching works.</p>' + AUTHOR_BOX)
    faqs = [("Who writes the Fig Performance guides?",
             "Every guide is written by Daniel Figueroa, owner of Fig Performance, an ACSM Certified Personal Trainer and Precision Nutrition Level 1 Coach. He is not a registered dietitian or a doctor, so the guides are general education and cite published research where they make health claims."),
            ("Are these guides medical advice?",
             "No. They are general information about training, recovery and nutrition. If you have a medical condition, an injury, or take medication, check with your doctor before changing your exercise or eating. Your free consultation at Fig Performance also includes a movement assessment so your program fits your body.")]
    url = f"{BASE}/guides"
    doc = page("guides", "Guides: Strength, Recovery and Cost | Fig Performance",
               "Answer-first guides on strength training, GLP-1 muscle loss, recovery, InBody scans and personal training cost for adults 40+ in Placentia, CA and North OC.",
               "Fig Performance Guides", "Guides", "Guides for Strength and Longevity After 40",
               "Answer-first guides for adults over 40 in Placentia and North Orange County.",
               [("all", "All guides"), ("more", "More")], body, faqs, "Guides", kind="service")
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": f"{url}#page", "name": "Fig Performance Guides", "url": url,
         "description": "Answer-first guides on strength training, recovery and cost for adults over 40 in North Orange County.",
         "publisher": {"@id": ORG_ID}, "mainEntity": {"@id": f"{url}#list"}},
        ORG,
        {"@type": "ItemList", "@id": f"{url}#list", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "url": f"{BASE}/guides/{a['slug']}", "name": a["h1"]} for i, a in enumerate(ARTICLES)]},
        {"@type": "FAQPage", "@id": f"{url}#faq", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in faqs]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{BASE}/"},
            {"@type": "ListItem", "position": 2, "name": "Guides", "item": url}]},
    ]}
    doc = finish(doc, ld, url, published=False)
    (OUT / "index.html").write_text(doc)


if __name__ == "__main__":
    for a in ARTICLES:
        a.setdefault("table_before", None)
    # section the comparison table sits before
    for a in ARTICLES:
        if not a.get("table_before"):
            a["table_before"] = getattr(G1, "TABLE_BEFORE", {}).get(a["slug"]) or \
                (getattr(sys.modules.get("guides_content2"), "TABLE_BEFORE", {}) if "guides_content2" in sys.modules else {}).get(a["slug"])
    for a in ARTICLES:
        build_article(a)
        print("built", a["slug"])
    build_index()
    print("built guides/index")
