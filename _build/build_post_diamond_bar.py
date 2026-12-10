"""City page: Personal trainer near Diamond Bar for adults over 40."""
from build_pages import page, SITE, CTA

DATE = "2026-12-10"
SLUG = "personal-trainer-diamond-bar"

SHARED_TRAIN = """<h2 id="training">What training looks like</h2>
<ol>
  <li><strong>Free consult and InBody scan.</strong> About an hour: body fat, muscle and visceral fat, a movement and strength assessment, and your goals.</li>
  <li><strong>Your plan.</strong> Two or more 50-minute sessions a week, one-on-one with Coach Dan, plus a simple <a href="/nutrition-coaching-placentia">nutrition plan</a> built from foods you already eat.</li>
  <li><strong>Recover.</strong> Clients use <a href="/red-light-therapy-placentia">red light therapy</a> and <a href="/vibration-therapy-placentia">vibration therapy</a> as part of the routine.</li>
  <li><strong>Re-scan.</strong> The <a href="/inbody-scan-placentia">InBody</a> shows what changed. Then we adjust. Scan. Plan. Train. Recover. Re-scan.</li>
</ol>
<p>Coach Dan Figueroa is an ACSM certified personal trainer and a Precision Nutrition Level 1 certified nutrition coach. Every session is with him. No hand-offs to a junior trainer.</p>"""

SHARED_PRICE = """<h2 id="pricing">Pricing</h2>
<p>Personal training is $60 to $90 a session, billed weekly or monthly, with a 3-month minimum. Your exact rate depends on how often you train, and we give you the number at your free consult. Semi-private small-group training starts at $180 a month. See <a href="/pricing">plans and pricing</a> or the <a href="/personal-training-cost-placentia">personal training cost guide</a>.</p>"""

body = f"""<p class="legal-intro">Looking for a personal trainer near Diamond Bar? Fig Performance is a private, one-on-one strength gym at 1284 E. Yorba Linda Blvd in Placentia, about 15 minutes west on the 60 from Diamond Bar. It's built for adults over 40 who want structured, one-on-one strength training with real body composition tracking, not a gym membership that goes unused.</p>

<h2 id="who">Who we help near Diamond Bar</h2>
<p><a href="https://en.wikipedia.org/wiki/Diamond_Bar,_California">Diamond Bar</a> sits at the intersection of the 60 and 57, where LA County meets Orange County, in the foothills of the Puente Hills. The people Fig Performance is built for in this area are professionals, executives, and business owners in their 40s, 50s and 60s, often with demanding commutes, who want their training time to actually count. The pattern we hear most: "I'm putting in the time and nothing is changing." Usually something is changing, just not the number on the scale. We help them:</p>
<ul>
  <li><strong>Find out what's actually happening.</strong> An InBody scan separates fat from muscle, so you stop guessing whether the last several months worked.</li>
  <li><strong>Build strength for real life.</strong> Golf at one of Diamond Bar's nearby courses, hiking the Tres Hermanos or Chino Hills trails, keeping up with a full calendar. Training is built around the back, hips and shoulders those activities lean on.</li>
  <li><strong>Train early, before the commute.</strong> The studio is open at 5 AM on weekdays and Saturdays. A 50-minute session before the 60 gets busy is what makes it happen for clients on tight schedules.</li>
</ul>

<h2 id="why">Why Diamond Bar clients drive to Placentia</h2>
<p>Diamond Bar has a few gyms and fitness studios, but private one-on-one training with body composition tracking is a different category. At Fig Performance, the only people on the floor are you and your coach. No waiting, no crowd, no splitting attention between clients. Progress is measured on an InBody scan every month, so the program is adjusted based on data, not on how you feel about the mirror.</p>

{SHARED_TRAIN}

{SHARED_PRICE}

<h2 id="start">How to start</h2>
<p>Book a free consult. You'll leave with your InBody numbers, an honest read on your strength, and a plan, before you commit to anything. If you'd rather read first, start with the <a href="/fitness-after-40">fitness after 40 guides</a>.</p>
<p>Prefer not to drive? <a href="/in-home-personal-training">In-home personal training</a> brings Coach Dan to your Diamond Bar home or office. It's $150 a session, mileage included.</p>

<h2 id="visit">Getting here from Diamond Bar</h2>
<p>From Diamond Bar, take the 60 west toward Pomona and exit at Euclid Avenue or Lemon Street heading south, or continue west to the 57 south and pick up Lincoln Ave east toward Placentia. The drive is roughly 15 to 20 minutes depending on traffic. Fig Performance is at 1284 E. Yorba Linda Blvd, Placentia, CA 92870, behind the Sherwin-Williams. <a href="https://www.google.com/maps/search/?api=1&amp;query=Fig%20Performance%2C%201284%20E.%20Yorba%20Linda%20Blvd%2C%20Placentia%2C%20CA%2092870">Get directions from Diamond Bar</a>.</p>
<p>The studio is staffed Monday to Friday, 5 AM to 8:30 PM, and Saturday, 5 AM to 12 PM. Closed Sunday.</p>
{CTA}"""

faqs = [
    ("Is there a personal trainer near Diamond Bar for adults over 40?",
     "Yes. Fig Performance offers private one-on-one personal training for adults over 40 at 1284 E. Yorba Linda Blvd in Placentia, about 15 to 20 minutes west of Diamond Bar on the 60. Every session is with Coach Dan, an ACSM certified personal trainer."),
    ("How much does a personal trainer cost near Diamond Bar?",
     "Personal training at Fig Performance is $60 to $90 a session, billed weekly or monthly, with a 3-month minimum. Where you land in that range depends on how often you train, and we give you the exact number at your free consult. The first consult and InBody scan are free."),
    ("Can a personal trainer come to my home in Diamond Bar?",
     "Yes. In-home personal training brings Coach Dan to your home or office in Diamond Bar. It's $150 a session, mileage included."),
    ("I commute on the 60. Can I train before work?",
     "Yes. The studio opens at 5 AM on weekdays and Saturdays. Many clients from the Diamond Bar and Pomona Valley area train early specifically to beat the 60 and 57 traffic. Early spots are popular, so book your consult soon."),
    ("What if I have old injuries?",
     "Plans are built around what your body can do today. Building strength around aches and joint discomfort, with your doctor's OK, is the approach. Coach Dan has trained clients in their 60s and 70s with past injuries and joint issues. Check with your doctor first if you're under their care."),
]

toc = [("who", "Who we help near Diamond Bar"), ("why", "Why clients drive to Placentia"),
       ("training", "What training looks like"), ("pricing", "Pricing"),
       ("start", "How to start"), ("visit", "Getting here from Diamond Bar")]

html = page(
    SLUG,
    "Personal Trainer Near Diamond Bar CA | Fig Performance Placentia",
    "Private one-on-one personal training near Diamond Bar for adults over 40. Lose fat, build strength, track it with InBody scans. Free consult in Placentia.",
    "Personal Trainer Near Diamond Bar CA for Adults Over 40 | Fig Performance",
    "Areas we serve", "Personal Trainer Near Diamond Bar for Adults Over 40",
    "Private strength training in Placentia, about 15 minutes from Diamond Bar on the 60.",
    toc, body, faqs, "Personal Trainer Diamond Bar", updated=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
