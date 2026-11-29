"""Case study: Joanna. Written Nov 29 2026 from Dan's own testimonial text (pasted in chat), used
in substance. Dan confirmed Joanna agreed to be named and to the photo being used.
Dan (Nov 29) gave her age, 41, her own words (used verbatim as the quote), and that she is a hybrid client: one in-person session a week, the rest online. At Dan's request the weight labels on the photo were converted from kg to lb (103 kg to 227 lb, 55 kg to 121 lb) and the caption says so. Her own records are in kilograms (103 kg to 55 kg, photos dated
14.01.2025 and 09.10.2026), so the page shows both units: 227 lb to 121 lb, 106 lb lost in 21 months.
The photograph labels were converted by us (see the figcaption), nothing else was changed.
No employer name (Dan said only the corporate medical device industry)."""
import sys
from pathlib import Path
from PIL import Image
from build_pages import page, SITE, CTA, stats, pullquote
from build_case_studies import review

SLUG = "case-studies/joanna"
PHOTO = SITE / "assets" / "case-studies" / "joanna.jpg"
with Image.open(PHOTO) as im:
    W, H = im.size
sizes = "(min-width: 760px) 700px, 92vw"

photo = f"""<figure class="case-photo">
  <picture>
    <source type="image/webp" srcset="/assets/case-studies/joanna-480.webp 480w, /assets/case-studies/joanna.webp 960w" sizes="{sizes}">
    <img src="/assets/case-studies/joanna.jpg" srcset="/assets/case-studies/joanna-480.jpg 480w, /assets/case-studies/joanna.jpg 960w" sizes="{sizes}" width="{W}" height="{H}" loading="lazy" decoding="async" alt="Joanna, Fig Performance client: progress photos, before on the left and after on the right">
  </picture>
  <figcaption>Before and after, shared with Joanna&rsquo;s permission. Joanna tracks in kilograms (103 kg and 55 kg), so the weight labels on the photo were converted to pounds. Dates are day.month.year. Individual results vary.</figcaption>
</figure>
"""

body = """<p class="legal-intro">Joanna, 41, works in the corporate medical device industry, in a job built from back-to-back meetings, hard deadlines, business travel and schedules that change without warning. At 227 pounds she decided something had to change. Over 21 months she lost 106 pounds.</p>

<h2 id="results">The numbers</h2>
""" + stats([("106 lb", "lost"), ("227 to 121 lb", "103 kg to 55 kg"), ("21 months", "start to finish")]) + "\n" + photo + """
<h2 id="start">Where she started</h2>
<p>Her days revolved around early morning calls, long hours at a desk and eating on the go. Looking after herself kept sliding to the bottom of the list, one busy week at a time.</p>
<p>It was not a lack of ambition or discipline. She had built a successful career. What she had not done was apply that same structure to her health and fitness.</p>
<p>She did not want another restrictive diet or a temporary fix. She wanted a way of living that fit around her career instead of fighting it.</p>

<h2 id="changed">What we changed</h2>
<p>The plan was structured strength training, better nutritional habits and accountability, plus learning how to stay consistent in her busiest weeks. Instead of chasing perfection, she focused on making better decisions one day at a time.</p>
<p>Joanna is a hybrid client: one in-person session a week in Placentia, and online coaching the rest of the week. All of it was built to fit around her calendar, not the other way around. See <a href="/personal-training-placentia">personal training in Placentia</a> and <a href="/online-personal-trainer">online coaching</a>.</p>

<h2 id="now">Where she is now</h2>
<p>Twenty-one months in, she is 106 pounds lighter. The number on the scale is not the whole story. She made herself a priority without giving up her professional ambitions.</p>
""" + pullquote("I was always putting my career first and my health second. Between meetings, deadlines, and traveling for work, there was never a perfect time to start. Finding a personal training program in Placentia that could work around my busy schedule was exactly what I needed. Losing 106 pounds taught me that I didn't have to choose between being successful in my career and feeling confident in my own skin.", "Joanna, 41") + """

<h2 id="why">Why this one worked</h2>
<p>A demanding career does not have to come at the expense of your health. It takes a strategy that works around your life, not the other way around. If your calendar is the reason nothing has stuck, read about <a href="/strength-training-for-weight-loss">strength training for weight loss</a> or see how other busy clients did it, like <a href="/case-studies/greg">Greg</a> and <a href="/case-studies/karen">Karen</a>.</p>
""" + review(5) + """<h2 id="more">Other client stories</h2>
<ul><li><a href="/case-studies/rosa">Rosa, 43</a>: 205 to 169 lb in 11 months</li><li><a href="/case-studies/ray">Ray, 64</a>: 218 to 183 lb in 10 months</li><li><a href="/case-studies/greg">Greg, 55</a>: 232 to 205 lb in 8 months</li></ul>
<p><a href="/case-studies">All the case studies</a>, or <a href="/personal-training-placentia">how one-on-one training works</a>. Individual results vary.</p>

""" + CTA

faqs = [
    ("Can you lose weight with a demanding job and a lot of travel?",
     "Many of our clients do. The plan is built around your schedule, with training and nutrition habits that still work in your busiest weeks, instead of a program that needs a quiet calendar."),
    ("Can training fit around meetings, deadlines and travel?",
     "Yes. Joanna trains in person once a week and online the rest of the week, so her plan travels with her. Individual results vary."),
    ("Do I need to follow a strict diet?",
     "No. Joanna did not want a restrictive diet. The focus was better nutritional habits, accountability and consistency, one day at a time."),
    ("How do I start?",
     "Book the free consultation: InBody scan, movement assessment and a recommended program, with no obligation afterwards."),
]

html = page(
    SLUG,
    "Joanna, 41: 106 Pounds Lost in 21 Months | Fig Performance",
    "Joanna, 41, a busy medical device professional, lost 106 lb in 21 months with structured strength training, better habits and accountability.",
    "Joanna, 41: 106 Pounds Lost in 21 Months",
    "Case study",
    "A demanding career, 227 pounds, and a plan that fit around both.",
    "Joanna is 41 and lost 106 pounds in 21 months without a restrictive diet. Here is what changed.",
    [("results", "The numbers"), ("start", "Where she started"), ("changed", "What we changed"),
     ("now", "Where she is now"), ("why", "Why it worked"), ("reviews", "A client review"), ("more", "Other stories")],
    body, faqs, "Joanna's case study")

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else str(SITE / f"{SLUG}.html")
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    open(out, "w").write(html)
    print("wrote", out, len(html))
