"""Builds /vibration-therapy-placentia (new look, Dec 21, 2026).

This page has its own dark, cinematic look, asked for by Dan, so only the shared head, header and
footer come from build_pages. The body is vibration_body.html, the styles are
assets/vibration.css. assets/vibration-film.js is the opening, assets/vibration-plate.js the sand, assets/vibration-scene.js
the figure, assets/vibration.js everything else. Bump V when any of those change.
The machine's brand, model and settings are left out on purpose until Dan gives them.
"""
import html, json, re
from pathlib import Path
from build_pages import page, pricing, BASE, SITE

SLUG = "vibration-therapy-placentia"
UPDATED = "2026-12-22"
V = 4
TITLE = "Vibration Therapy in Placentia: Does It Work? | Fig Performance"
H1 = "Vibration therapy in Placentia: what it does, and what it doesn’t"
DESC = "Vibration therapy in Placentia, included with Fig Performance training. See what research supports, who should skip it, and how platform settings work."

faqs = [
    ("What is vibration therapy?","Vibration therapy, also called whole-body vibration, means standing, sitting or exercising on a platform that shakes many times a second. Your muscles react to each movement to keep you steady."),
    ("Does vibration therapy work?","It depends on the goal. Reviews of clinical trials suggest it can ease soreness after hard exercise and lower the rate of falls in adults 50 and over. Evidence for back pain is weak, evidence for bone density is mixed, and it does not cause meaningful fat loss on its own."),
    ("Is 10 minutes on a vibration plate the same as a workout?","No. We found no reliable basis for claims that 10 minutes equals an hour of exercise. Treat it as a recovery tool or a light add-on to strength training."),
    ("Can a vibration plate help you lose weight?","Not on its own. A 2025 review of 20 trials with 585 people found no significant change in body weight or fat mass from vibration training alone."),
    ("Should you bend your knees on a vibration plate?","Yes. In a lab study, bending the knees reduced how much shaking reached the head at every speed tested. With straight legs at 20 and 25 Hz, the head shook harder than the platform."),
    ("How long should you stand on a vibration plate?","University Hospitals suggests starting with 5 to 10 minutes at a low setting. At Fig Performance, most clients use it for a few minutes after training."),
    ("Who should not use a vibration plate?","People who are pregnant, have a pacemaker or other implanted device, or had a recent injury or surgery should not use one. Ask a doctor first if you have a clotting disorder, a heart condition, high blood pressure, seizures, severe osteoporosis, migraines or vertigo."),
    ("Where can I get vibration therapy in Placentia, CA?","Fig Performance, a private strength studio at 1284 E. Yorba Linda Blvd in Placentia, includes vibration therapy with every training plan. One-on-one training is $60 to $90 a session and semi-private training starts at $180 a month."),
]

# Old links to these two answers on the previous version of the page keep working.
ANCHORS = {0: "what", 2: "ten-minutes"}

faq_html = "\n".join(
    f'<details{f" id={chr(34)}{ANCHORS[i]}{chr(34)}" if i in ANCHORS else ""}{" open" if i == 0 else ""}>'
    f"<summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>"
    for i, (q, a) in enumerate(faqs)
)
body = (Path(__file__).parent / "vibration_body.html").read_text().replace("%%FAQ%%", faq_html)

out = page(SLUG, TITLE, DESC, H1, "", H1, "", [], "", faqs, "Vibration Therapy", updated=UPDATED,
           service_desc="Whole-body vibration platform use for recovery, included with every Fig Performance training plan.")
webpage = {
    "@context": "https://schema.org", "@type": "WebPage", "name": H1, "url": f"{BASE}/{SLUG}",
    "description": DESC, "dateModified": UPDATED,
    "author": {"@type": "Person", "name": "Daniel Figueroa", "jobTitle": "ACSM Certified Personal Trainer", "url": f"{BASE}/#coach"},
    "publisher": {"@id": f"{BASE}/#gym"},
}
out = out.replace(">body composition scans</a>", ">InBody scans</a>")
styles = re.search(r"/assets/styles\.css\?v=\d+", pricing)[0]
out = re.sub(r"/assets/styles\.css\?v=\d+", styles, out)
out = out.replace("</head>", f'''  <script type="application/ld+json">{json.dumps(webpage, ensure_ascii=False)}</script>
  <link rel="preload" href="/assets/fonts/unbounded-latin-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/vibration.css?v={V}">
  <script src="/assets/vibration-film.js?v={V}" defer></script>
  <script src="/assets/vibration-plate.js?v={V}" defer></script>
  <script src="/assets/vibration-scene.js?v={V}" defer></script>
  <script src="/assets/vibration.js?v={V}" defer></script>
</head>''', 1)
start, end = out.index('<main id="main">') + len('<main id="main">'), out.index("</main>")
out = out[:start] + "\n" + body + out[end:]

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(out)
    print("wrote", len(out))
