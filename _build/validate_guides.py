"""Validation for /guides pages (this site has no npm build, so this is the equivalent gate).
Run from repo root or _build:  python3 validate_guides.py"""
import html as H, json, re, sys
from pathlib import Path
SITE = Path(__file__).resolve().parent.parent
G = SITE / "guides"
BASE = "https://www.figperformance.com"
bad = 0


def fail(f, msg):
    global bad
    bad += 1
    print(f"FAIL {f}: {msg}")


def txt(s):
    return re.sub(r"\s+", " ", H.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def resolves(href):
    p = href.split("#")[0].split("?")[0]
    if p in ("", "/"):
        return True
    p = p.rstrip("/")
    return any((SITE / (p.lstrip("/") + ext)).exists() for ext in (".html", "/index.html", "")) and not (SITE / p.lstrip("/")).is_dir() or (SITE / p.lstrip("/") / "index.html").exists()


for f in sorted(G.glob("*.html")):
    d = f.read_text()
    name = f.name
    is_index = name == "index.html"
    # --- head
    t = re.search(r"<title>(.*?)</title>", d).group(1)
    desc = re.search(r'<meta name="description" content="(.*?)">', d).group(1)
    t, desc = H.unescape(t), H.unescape(desc)
    if not (45 <= len(t) <= 60): fail(name, f"title length {len(t)}: {t}")
    if len(desc) > 160: fail(name, f"description length {len(desc)}")
    slug = "guides" if is_index else f"guides/{f.stem}"
    if f'<link rel="canonical" href="{BASE}/{slug}">' not in d: fail(name, "canonical")
    for tag in ('property="og:title"', 'property="og:description"', 'property="og:url"', 'property="og:image"', 'name="twitter:card"', 'name="twitter:title"', 'name="twitter:description"'):
        if tag not in d: fail(name, f"missing {tag}")
    if d.count("<h1") != 1: fail(name, "h1 count")
    # --- json-ld
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', d, flags=re.S)
    head = d[:d.index("</head>")]
    if len(blocks) != 1 or head.count("application/ld+json") != 1: fail(name, f"expected exactly 1 ld+json block in head, found {len(blocks)}")
    try:
        ld = json.loads(blocks[0])
    except Exception as e:
        fail(name, f"JSON-LD does not parse: {e}"); continue
    types = {n["@type"] for n in ld["@graph"]}
    # --- FAQ
    faq_vis = [(txt(q), txt(a)) for q, a in re.findall(r'<summary><span>(.*?)</span>.*?<div class="faq-a"><p>(.*?)</p></div>', d, flags=re.S)]
    faq_ld = [(n["name"], n["acceptedAnswer"]["text"]) for n in next(x for x in ld["@graph"] if x["@type"] == "FAQPage")["mainEntity"]]
    if faq_vis != faq_ld: fail(name, "FAQ schema does not match visible FAQ word for word")
    if not (2 <= len(faq_vis) <= 4 if is_index else 3 <= len(faq_vis) <= 4): fail(name, f"FAQ count {len(faq_vis)}")
    if not is_index:
        for q, a in faq_vis:
            n = len(a.split())
            if not (50 <= n <= 100): fail(name, f"FAQ answer {n} words: {q}")
        if not {"Article", "FAQPage", "BreadcrumbList", "Organization"} <= types: fail(name, f"graph types {types}")
        art = next(x for x in ld["@graph"] if x["@type"] == "Article")
        for k in ("headline", "description", "datePublished", "dateModified", "mainEntityOfPage", "author", "publisher"):
            if k not in art: fail(name, f"Article missing {k}")
        if art["author"]["jobTitle"] != "Owner & Head Personal Trainer" or art["publisher"] != {"@id": f"{BASE}/#organization"}: fail(name, "author/publisher")
        bc = next(x for x in ld["@graph"] if x["@type"] == "BreadcrumbList")["itemListElement"]
        if [b["name"] for b in bc][:2] != ["Home", "Guides"] or len(bc) != 3: fail(name, "breadcrumb")
        # --- structure
        cap = txt(re.search(r'<p class="answer-capsule">(.*?)</p>', d, flags=re.S).group(1))
        if not (45 <= len(cap.split()) <= 60): fail(name, f"capsule {len(cap.split())} words")
        if d.index('class="answer-capsule"') < d.index("<h1"): fail(name, "capsule above h1")
        if d.count("<table") != 1 or "<thead>" not in d or "<tbody>" not in d: fail(name, "table structure")
        art_html = re.search(r'<article class="legal-body">(.*?)</article>', d, flags=re.S).group(1)
        h2s = re.findall(r"<h2[^>]*>(.*?)</h2>", art_html, flags=re.S)
        if not all(txt(h).endswith("?") for h in h2s): fail(name, f"non-question H2: {[txt(h) for h in h2s if not txt(h).endswith('?')]}")
        prose = re.sub(r'<div class="guide-table.*?</div>', "", art_html, flags=re.S)
        prose = re.sub(r'<aside class="author-box.*?</aside>', "", prose, flags=re.S)
        n_prose = len(txt(prose).split()) + len(cap.split())
        n_total = len(txt(art_html).split()) + len(cap.split()) + sum(len(q.split()) + len(a.split()) for q, a in faq_vis)
        if not (700 <= n_total <= 900): fail(name, f"total words {n_total} (capsule + article + table + author box + FAQ); prose alone {n_prose}")
        links = set(re.findall(r'href="(/[^"]*)"', art_html))
        for need in ("/pricing", "/personal-training-placentia"):
            if need not in links: fail(name, f"missing link {need}")
        if not any(l.startswith("/personal-trainer-") for l in links): fail(name, "no regional landing page link")
        if not any(l.startswith("/guides/") for l in links): fail(name, "no link to another /guides article")
        for need in ("1284 E. Yorba Linda Blvd", "(714) 396-7178", "Daniel Figueroa", "ACSM Certified", "Precision Nutrition Level 1"):
            if need not in art_html: fail(name, f"author box missing {need}")
        print(f"ok  {name}: total {n_total}w (prose {n_prose}w), title {len(t)}c, desc {len(desc)}c, capsule {len(cap.split())}w, prose {n_prose}w, faq {[len(a.split()) for q,a in faq_vis]}")
    # --- dashes (Dan's style rule); en dash allowed only inside the requested H1
    body_txt = re.sub(r"<script.*?</script>", "", d, flags=re.S)
    if "—" in body_txt or "&mdash;" in body_txt: fail(name, "em dash")
    # --- every internal link resolves
    for href in set(re.findall(r'href="(/[^"#?]*)', d)):
        if href.startswith("//") or href.startswith("/assets") or href.startswith("/api") or href == "/shop": continue
        h = href.rstrip("/")
        ok = (SITE / (h.lstrip("/") + ".html")).exists() or (SITE / h.lstrip("/") / "index.html").exists() or (SITE / h.lstrip("/")).is_file() or h == ""
        if not ok: fail(name, f"broken internal link {href}")
print("RESULT:", "FAILED" if bad else "all checks passed", f"({bad} problems)")
sys.exit(1 if bad else 0)
