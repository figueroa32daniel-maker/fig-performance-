"""Builds /red-light-therapy-placentia (new look, Dec 21, 2026).

This page has its own dark, cinematic look, asked for by Dan, so only the shared head, header and
footer come from build_pages. The body is redlight_body.html, the styles are assets/redlight.css and
the moving pictures are assets/redlight.js. Bump V when either of those changes.
Dan has given the number of wavelengths (8) but not which ones, the brand or the session length. Leave those out.
"""
import html, json, re
from pathlib import Path
from build_pages import page, pricing, BASE, SITE

SLUG = "red-light-therapy-placentia"
UPDATED = "2026-12-22"
V = 2
TITLE = "Red Light Therapy in Placentia, CA | Fig Performance"
H1 = "Red light therapy in Placentia, with the evidence left in"
DESC = "Red light therapy in Placentia with 8 wavelengths, included in every Fig Performance plan. See what trials found, what it costs and who should skip it."
D = "https://doi.org/"

faqs = [
    ("What is red light therapy?","Red light therapy shines red and near-infrared light on the skin. It is also called photobiomodulation, PBM, low-level light therapy or LLLT. It uses far less power than a surgical laser, so it does not cut tissue."),
    ("Does red light therapy help sore muscles?","It may, by a modest amount. Reviews published in 2025 and 2026 found soreness scores about 12 to 19 points lower than with a control or placebo. A stricter 2026 review found the benefit was not statistically significant, so treat it as promising, not proven."),
    ("Should I use red light before or after a workout?","The better-studied timing is before. The 2025 review that found less soreness looked at light used before exercise, and an earlier review of 13 trials found the most consistent results with that timing too."),
    ("What is the difference between red and near-infrared light?","Wavelength. Red light, around 660 nm, is visible. Near-infrared light, around 850 nm, is invisible, so a panel can look almost off while it is running. Longer wavelengths generally reach deeper, but most of the light is still absorbed near the surface."),
    ("How many wavelengths does the red light therapy at Fig Performance use?","Eight, in one panel. Each wavelength is a different color of light, and longer ones generally reach deeper into skin. The trials on this page each used their own devices and settings, so their results may not carry over exactly to any one panel."),
    ("Can red light therapy help me lose fat?","We do not use it for that. Fat loss at Fig Performance comes from strength training and nutrition, checked with an InBody scan."),
    ("How many sessions does it take?","There is no agreed number. In one skin trial, people had two sessions a week for 30 sessions. For exercise, a 2026 review concluded that the evidence is too thin to name an ideal dose."),
    ("Who should not use red light therapy?","Ask a doctor first if you have a light-sensitive condition such as lupus, take medicine that raises light sensitivity, are pregnant, have an implanted medical device or are being treated for a medical condition. People with darker skin tones should talk with a dermatologist first, because visible light can cause lasting dark spots."),
    ("Is red light therapy FDA approved?","Be careful with that phrase. Many devices are FDA cleared, which is different from approved. The American Academy of Dermatology notes that clearance does not tell you how well a device works."),
    ("Where can I find red light therapy near Fullerton, Yorba Linda or Brea?","Fig Performance, a private strength gym at 1284 E. Yorba Linda Blvd in Placentia, is close to all three and includes red light therapy with every training plan. It starts with a free 45-minute consult. Call or text (714) 396-7178."),
    ("How much does red light therapy cost in Placentia?","Nothing extra at Fig Performance. It is included for every client, along with vibration therapy. One-on-one training is $60 to $90 a session and semi-private training starts at $180 a month."),
]

sources = [
    ("Esnouf A, et al. Depth of penetration of an 850nm wavelength low level laser in human skin. Acupuncture & Electro-Therapeutics Research, 2007.",D+"10.3727/036012907815844165"),
    ("Lanzafame R. Light dosing and tissue penetration: it is complicated. Photobiomodulation, Photomedicine, and Laser Surgery, 2020.",D+"10.1089/photob.2020.4843"),
    ("Effects of photobiomodulation therapy on muscle strength and muscle endurance: a systematic review and meta-analysis. Journal of Integrative and Complementary Medicine, 2026.",D+"10.1177/27683605261488795"),
    ("Photobiomodulation as an adjunct to resistance training in older adults: a systematic review and meta-analysis. Photobiomodulation, Photomedicine, and Laser Surgery, 2026.",D+"10.1177/25785478261469320"),
    ("Wunsch A, Matuschka K. A controlled trial to determine the efficacy of red and near-infrared light treatment. Photomedicine and Laser Surgery, 2014.",D+"10.1089/pho.2013.3616"),
    ("Son Y, et al. Effects of photobiomodulation on multiple health outcomes: an umbrella review of randomized clinical trials. Systematic Reviews, 2025.",D+"10.1186/s13643-025-02902-3"),
    ("Effects of photobiomodulation, intermittent pneumatic compression and neuromuscular electrical stimulation on muscle recovery. Journal of Bodywork and Movement Therapies, 2025.",D+"10.1016/j.jbmt.2025.06.021"),
    ("Effects of different recovery and regeneration modalities on delayed-onset muscle soreness: a network meta-analysis. Frontiers in Bioengineering and Biotechnology, 2026.",D+"10.3389/fbioe.2026.1956053"),
    ("The effects of photobiomodulation on post-exercise muscle fatigue in physically active individuals. PeerJ, 2026.",D+"10.7717/peerj.22056"),
    ("Full body photobiomodulation therapy to induce faster muscle recovery in water polo athletes: preliminary results. Photobiomodulation, Photomedicine, and Laser Surgery, 2020.",D+"10.1089/photob.2020.4803"),
    ("The effects of whole-body photobiomodulation light-bed therapy on creatine kinase and salivary interleukin-6 in trained males. Frontiers in Sports and Active Living, 2020.",D+"10.3389/fspor.2020.00048"),
    ("American Academy of Dermatology. Red light therapy.","https://www.aad.org/public/cosmetic/safety/red-light-therapy"),
    ("Effect of phototherapy on exercise performance and markers of exercise recovery: a systematic review with meta-analysis. Lasers in Medical Science, 2015.",D+"10.1007/s10103-013-1465-4"),
]

faq_html = "\n".join(f"<details{' open' if i == 0 else ''}><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>" for i, (q, a) in enumerate(faqs))
src_html = "\n".join(f'<li id="s{i}"><a href="{u}">{html.escape(t)}</a></li>' for i, (t, u) in enumerate(sources, 1))
body = (Path(__file__).parent / "redlight_body.html").read_text().replace("%%FAQ%%", faq_html).replace("%%SRC%%", src_html)

out = page(SLUG, TITLE, DESC, H1, "", H1, "", [], "", faqs, "Red Light Therapy", updated=UPDATED,
           service_desc="Red light therapy with 8 wavelengths, for general wellness, included with every Fig Performance training plan.")
webpage = {
    "@context": "https://schema.org", "@type": "WebPage", "name": H1, "url": f"{BASE}/{SLUG}",
    "description": DESC, "dateModified": UPDATED,
    "author": {"@type": "Person", "name": "Daniel Figueroa", "jobTitle": "ACSM Certified Personal Trainer", "url": f"{BASE}/#coach"},
    "publisher": {"@id": f"{BASE}/#gym"},
    "citation": [u for _, u in sources],
}
out = out.replace(">body composition scans</a>", ">InBody scans</a>")
styles = re.search(r"/assets/styles\.css\?v=\d+", pricing)[0]
out = re.sub(r"/assets/styles\.css\?v=\d+", styles, out)
out = out.replace("</head>", f'''  <script type="application/ld+json">{json.dumps(webpage, ensure_ascii=False)}</script>
  <link rel="preload" href="/assets/fonts/big-shoulders-latin-600.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/redlight.css?v={V}">
  <script src="/assets/wavelength.js?v={V}" defer></script>
  <script src="/assets/redlight.js?v={V}" defer></script>
</head>''', 1)
start, end = out.index('<main id="main">') + len('<main id="main">'), out.index("</main>")
out = out[:start] + "\n" + body + out[end:]

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(out)
    print("wrote", len(out))
