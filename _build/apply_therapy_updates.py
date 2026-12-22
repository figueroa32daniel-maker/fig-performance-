"""Adds six sections to five live pages (approved by Dan Dec 22, 2026).

The text lives in therapy/updates/*.md as Dan approved it. Two of the pages are built from inbody/*.html, so the
section goes into that source and build_inbody.py must run after this. The other three live pages are newer than
their old builders (build_guides.py, build_new_guides4.py, build_post_redlight_vibration.py), so this edits the
live HTML. Do not re-run those builders for these pages. Running this script twice changes nothing.

Run: python3 apply_therapy_updates.py && python3 build_inbody.py
"""
import json
import re

from build_inbody import HERE, plain
from build_pages import SITE
from build_therapy_articles import GUIDES_V, SRC, block, inline

DATE, SHOWN = "2026-12-22", "Dec 22, 2026"
ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'


def parse(name):
    """First heading is the h2, the rest are h3s. Returns (heading, html, questions, sources)."""
    heading, body, faqs, sources = "", [], [], []
    for section in re.split(r"^## ", (SRC / "updates" / f"{name}.md").read_text().strip(), flags=re.M)[1:]:
        title, rest = section.split("\n", 1)
        chunks = [c for c in rest.strip().split("\n\n") if c]
        if title == "Common questions":
            faqs = [(q, inline(a)) for q, a in (re.match(r"\*\*(.+?)\*\* (.+)", c, re.S).groups() for c in chunks)]
        elif title == "Sources":
            sources = [inline(ln.split(". ", 1)[1]) for ln in chunks[1].split("\n")]
        else:
            if heading:
                body.append(f"<h3>{inline(title)}</h3>")
            heading = heading or title
            body += [block(c) for c in chunks]
    assert len(faqs) == 2 and sources, name
    return heading, "\n".join(body), faqs, sources


def source_list(sources):
    items = "".join(f"<li>{s}</li>" for s in dict.fromkeys(sources))
    return ('<h2 id="sources">Sources</h2>\n<p>These studies were found through PubMed, and we read the published '
            f"abstracts.</p>\n<ol>{items}</ol>\n")


def swap(text, old, new):
    assert text.count(old) == 1, (text.count(old), old[:80])
    return text.replace(old, new)


def add_to_schema(text, faqs):
    """Adds questions to the page's FAQPage data (or makes one) and moves dateModified."""
    def edit(m):
        data = json.loads(m[1])
        for node in data.get("@graph", [data]):
            if node.get("@type") == "FAQPage":
                node["mainEntity"] += questions
                found.append(1)
            if "dateModified" in node:
                node["dateModified"] = DATE
        return f'<script type="application/ld+json">{json.dumps(data, ensure_ascii=False)}</script>'
    questions = [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": plain(a)}} for q, a in faqs]
    found = []
    text = re.sub(r'<script type="application/ld\+json">(.*?)</script>', edit, text, flags=re.S)
    if not found:
        data = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": questions}
        text = text.replace("</head>", f'  <script type="application/ld+json">{json.dumps(data, ensure_ascii=False)}</script>\n</head>', 1)
    return text


def finish(path, text, faqs):
    text = add_to_schema(text, faqs)
    text = re.sub(r'(?:Updated )?<time datetime="[^"]*">[^<]*</time>', f'Updated <time datetime="{DATE}">{SHOWN}</time>', text, count=1)
    text = re.sub(r'(article:modified_time" content=")[^"]*', rf"\g<1>{DATE}", text)
    text = re.sub(r"/assets/guides\.css\?v=\d+", f"/assets/guides.css?v={GUIDES_V}", text)
    path.write_text(text)
    print("updated", path.name)


def add_faq_items(text, faqs):
    items = "".join(f'          <details class="faq-item">\n            <summary><span>{q}</span>{ICON}</summary>\n'
                    f'            <div class="faq-a"><p>{a}</p></div>\n          </details>\n' for q, a in faqs)
    return swap(text, '        </div>\n        <div class="consult-explainer">', items + '        </div>\n        <div class="consult-explainer">')


def recovery_guide():
    path = SITE / "guides/red-light-vibration-therapy-joint-recovery.html"
    text = path.read_text()
    if 'id="sources"' in text:
        return
    red, vib = parse("red-light-sore-muscles"), parse("vibration-sore-muscles")
    text = swap(text, '<h2 id="vibration">', f'<h2 id="red-sore">{red[0]}</h2>\n{red[1]}\n\n<h2 id="vibration">')
    # the vibration section replaces the short heading and paragraph that were there
    text, n = re.subn(r'<h2 id="vibration">.*?</h2>\n<p>There is some support\..*?</p>\n',
                      lambda m: f'<h2 id="vibration">{vib[0]}</h2>\n{vib[1]}\n<h3>Can it replace lifting?</h3>\n', text, flags=re.S)
    assert n == 1
    text = swap(text, "<p>But vibration is not training. In a ", "<p>No. Vibration is not training. In a ")
    text = swap(text, '<aside class="author-box"', source_list(red[3] + vib[3]) + '\n<aside class="author-box"')
    text = swap(text, '<li><a href="#vibration">Vibration</a></li>',
                '<li><a href="#red-sore">Red light and sore muscles</a></li><li><a href="#vibration">Vibration and sore muscles</a></li>')
    text = swap(text, '<li><a href="#start">Where to start</a></li>', '<li><a href="#start">Where to start</a></li><li><a href="#sources">Sources</a></li>')
    finish(path, add_faq_items(text, red[2] + vib[2]), red[2] + vib[2])


def over_40():
    path = SITE / "red-light-vibration-therapy-over-40.html"
    text = path.read_text()
    if 'id="order"' in text:
        return
    title, body, faqs, sources = parse("red-light-vibration-order")
    text = swap(text, '<h2 id="fig">', f'<h2 id="order">{title}</h2>\n{body}\n\n<h2 id="fig">')
    text = swap(text, '<p class="legal-contact">', source_list(sources).replace("These studies", "The studies on order") + '<p class="legal-contact">')
    text = swap(text, '<li><a href="#fig">', '<li><a href="#order">Which one goes first</a></li><li><a href="#fig">')
    text = swap(text, "How we use them at Fig Performance</a></li>", 'How we use them at Fig Performance</a></li><li><a href="#sources">Sources</a></li>')
    finish(path, add_faq_items(text, faqs), faqs)


def dexa():
    path = SITE / "guides/body-composition-scan-vs-dexa.html"
    text = path.read_text()
    if 'id="which"' in text:
        return
    title, body, faqs, sources = parse("inbody-vs-dexa")
    text = swap(text, '<h2 id="difference">', f'<h2 id="which">{title}</h2>\n{body}\n<h2 id="difference">')
    ask = "".join(f"<h3>{q}</h3><p>{a}</p>" for q, a in faqs)
    text = swap(text, '<h2 id="book">', f'<h2 id="questions">Common questions</h2>{ask}<h2 id="book">')
    text = swap(text, "</p></article>", "</p>" + source_list(sources) + "</article>")
    text = swap(text, '<li><a href="#difference">', f'<li><a href="#which">{title}</a></li><li><a href="#difference">')
    text = swap(text, '<li><a href="#book">', '<li><a href="#questions">Common questions</a></li><li><a href="#book">')
    text = swap(text, "Northern Orange County?</a></li>", 'Northern Orange County?</a></li><li><a href="#sources">Sources</a></li>')
    finish(path, text, faqs)


def inbody_guide(slug, name, before):
    path = HERE / f"{slug}.html"
    text = path.read_text()
    if "<h2>Sources</h2>" in text:
        return
    title, body, faqs, sources = parse(name)
    body = re.sub(r'<div class="[^"]*" tabindex="0" role="region" aria-label="Table"><table class="[^"]*">', '<div class="table-wrap"><table>', body)
    text = swap(text, before, f"<h2>{title}</h2>\n{body}\n\n{before}")
    text = swap(text, "</section>\n<div class=\"cta\">",
                "".join(f"<details><summary>{q}</summary><p>{a}</p></details>\n" for q, a in faqs)
                + "</section>\n" + source_list(sources).replace(' id="sources"', "") + '<div class="cta">')
    path.write_text(text)
    print("updated", path.name)


if __name__ == "__main__":
    recovery_guide()
    over_40()
    dexa()
    inbody_guide("how-accurate-is-an-inbody-scan", "inbody-wrong", "<h2>How to get readings you can trust</h2>")
    inbody_guide("how-to-prepare-for-an-inbody-scan", "inbody-before-after-workout", "<h2>Keep a short note</h2>")
