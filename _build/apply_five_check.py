"""Dec 22, 2026: visible FAQ + matching FAQPage schema on three pages that had none, and a shorter title and
description on the semi-private page. Facts are only ones already on the site. Safe to run again."""
import html, json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
CARET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
FAQ = {
 "semi-private-personal-training.html": ("Semi-private training questions", [
  ("How many people are in a semi-private session?", "Three at most. Every session is 50 minutes and Coach Dan coaches it himself."),
  ("How is semi-private training different from a group fitness class?", "The group is 3 people at most, so there is time to correct your technique and pick the right weight for you. You also get your own training program in the app, nutrition guidance and a weekly body composition scan."),
  ("Can I join if I have never lifted weights?", 'Yes. Exercises are matched to what you can do now. If you have joint pain or want all of the coach\'s attention at first, <a href="/personal-training-placentia">one-on-one training</a> may be a better place to start. Dan will tell you which one fits at your free consult.'),
  ("What times can I train?", "Sessions are booked by appointment, Monday to Friday from 5 AM to 8:30 PM and Saturday from 5 AM to 12 PM. The studio is closed on Sunday."),
  ("Is there a contract?", "Plans have a 3-month minimum and no initiation fee. If you travel or need a break, you can pause with notice. Otherwise, missed sessions are still billed and don't carry over."),
 ]),
 "pricing.html": ("Pricing questions", [
  ("How much is a personal trainer in Placentia?", "At Fig Performance, one-on-one personal training is $60 to $90 per 50-minute session. Semi-private training in a group of 3 at most is $180 to $345 a month. Your exact rate is given in writing at the free consult."),
  ("Which costs less, private or semi-private training?", 'Semi-private. It starts at $180 a month for one session a week and is $225 a month for two. See <a href="/semi-private-personal-training">how semi-private training works</a>.'),
  ("Is there a sign-up fee or a long contract?", "There is no initiation fee. Both plans have a 3-month minimum, and you can pause with notice."),
  ("What does the free consult include?", 'It takes 45 minutes: a talk about your goals, a body composition scan, a workout assessment and a game plan. No credit card is needed. Hours, credentials and other details are on our <a href="/facts">facts page</a>.'),
 ]),
 "guides/personal-training-for-busy-professionals-orange-county.html": ("Questions from busy professionals", [
  ("Is there a personal trainer in Orange County for busy professionals who want to lose fat?", "Yes. Coach Dan Figueroa trains busy professionals over 40 at Fig Performance in Placentia. Plans combine strength training, a nutrition program and a weekly body composition scan, and sessions are booked by appointment."),
  ("Can I train before or after work?", "Yes. The studio is open Monday to Friday from 5 AM to 8:30 PM and Saturday from 5 AM to 12 PM."),
  ("What happens when I travel for work?", 'You can pause your plan with notice. Otherwise, missed sessions are still billed. While you're away, a <a href="/hotel-workout">hotel workout</a> keeps you moving.'),
  ("How many days a week do I need to train?", "Two sessions you can keep is a good place to start for most busy people. You can add more when your schedule allows."),
 ]),
}
def clean(s): return html.unescape(re.sub(r"<[^>]+>", "", s))
for f, (title, qa) in FAQ.items():
    p = ROOT / f; s = p.read_text()
    if 'id="faq-five"' in s: continue
    assert '"FAQPage"' not in s, f
    items = "\n".join(f'          <details class="faq-item">\n            <summary><span>{q}</span>{CARET}</summary>\n            <div class="faq-a"><p>{a}</p></div>\n          </details>' for q, a in qa)
    sec = f'\n    <section class="section" id="faq-five" aria-labelledby="faq-five-h">\n      <div class="container">\n        <h2 id="faq-five-h">{title}</h2>\n        <div class="faq-list">\n{items}\n        </div>\n      </div>\n    </section>\n  '
    ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": clean(a)}} for q, a in qa]}
    s = s.replace("</head>", '  <script type="application/ld+json">' + json.dumps(ld) + "</script>\n</head>", 1)
    assert s.count("</main>") == 1, f
    p.write_text(s.replace("</main>", sec + "</main>"))
p = ROOT / "semi-private-personal-training.html"; s = p.read_text()
old = "Semi-Private Personal Training in Placentia, CA | Fig Performance"
print("old title uses:", s.count(old))
s = s.replace(old, "Semi-Private Training in Placentia, CA | Fig Performance")
d = "Semi-private strength training in Placentia. 3 people at most, 50-minute sessions, weekly body scans. $180 to $345 a month. Book a free consult."
s = re.sub(r'(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*', lambda m: m[1] + d, s)
p.write_text(s)
