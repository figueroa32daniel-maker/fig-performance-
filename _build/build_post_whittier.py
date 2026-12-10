"""City page: Personal trainer near Whittier for adults over 40."""
from build_pages import page, SITE, CTA

DATE = "2026-12-10"
SLUG = "personal-trainer-whittier"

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

body = f"""<p class="legal-intro">Looking for a personal trainer near Whittier? Fig Performance is a private, one-on-one strength gym at 1284 E. Yorba Linda Blvd in Placentia, about 20 minutes east of Whittier on the 60 or Imperial Highway. It's built for adults over 40 who want to lose fat, build muscle, and see the results tracked on a body composition scan instead of guessed at from the scale.</p>

<h2 id="who">Who we help near Whittier</h2>
<p><a href="https://en.wikipedia.org/wiki/Whittier,_California">Whittier</a> sits on the LA/OC border, where the county changes but the traffic doesn't. The people who train at Fig Performance from the Whittier area are business owners, professionals and active adults in their 40s, 50s and 60s who have outgrown what the nearest big gym can offer. The pattern we hear most: "I'm doing everything right and nothing is changing." Usually something is changing, just not the number on the scale. We help them:</p>
<ul>
  <li><strong>Find out what's actually happening.</strong> An InBody scan separates fat from muscle, so you stop guessing whether the last several months of work did anything.</li>
  <li><strong>Lift heavier than "light weights."</strong> Muscle after 40 responds to progressive strength work, not endless cardio. <a href="/workout-plan-for-men-over-40">Here's how that looks for men over 40</a>, and <a href="/strength-training-for-women-over-50">for women over 50</a>.</li>
  <li><strong>Build strength for the life you have.</strong> Golf, hiking the Puente Hills, keeping up with family. Training is built around the back, hips and shoulders those lean on.</li>
</ul>

<h2 id="why">Why Whittier clients drive to Placentia</h2>
<p>Whittier has gyms, including bigger clubs along Whittier Blvd. What they don't have much of is a private floor where the only two people in the room are you and your coach. At Fig Performance there's no waiting for a squat rack, no being watched, and no coach splitting attention between four clients at once. Progress is measured on an InBody scan every month, so you know whether the program is working before you've spent a year on it.</p>

{SHARED_TRAIN}

{SHARED_PRICE}

<h2 id="start">How to start</h2>
<p>Book a free consult. You'll leave with your InBody numbers, an honest read on your strength, and a plan, before you commit to anything. If you'd rather read first, start with the <a href="/fitness-after-40">fitness after 40 guides</a>.</p>
<p>Prefer not to drive? <a href="/in-home-personal-training">In-home personal training</a> brings Coach Dan to your Whittier home or office. It's $150 a session, mileage included.</p>

<h2 id="visit">Getting here from Whittier</h2>
<p>From Whittier, take the 60 east to the Lemon Street or Euclid Avenue exit, or take Imperial Highway east through La Habra into Placentia. The drive is about 20 minutes depending on traffic. Fig Performance is at 1284 E. Yorba Linda Blvd, Placentia, CA 92870, behind the Sherwin-Williams. <a href="https://www.google.com/maps/search/?api=1&amp;query=Fig%20Performance%2C%201284%20E.%20Yorba%20Linda%20Blvd%2C%20Placentia%2C%20CA%2092870">Get directions from Whittier</a>.</p>
<p>The studio is staffed Monday to Friday, 5 AM to 8:30 PM, and Saturday, 5 AM to 12 PM. Closed Sunday.</p>
{CTA}"""

faqs = [
    ("Is there a personal trainer near Whittier for adults over 40?",
     "Yes. Fig Performance offers private one-on-one personal training for adults over 40 at 1284 E. Yorba Linda Blvd in Placentia, about 20 minutes east of Whittier on the 60 or Imperial Highway. Every session is with Coach Dan, an ACSM certified personal trainer."),
    ("How much does a personal trainer cost near Whittier?",
     "Personal training at Fig Performance is $60 to $90 a session, billed weekly or monthly, with a 3-month minimum. Where you land in that range depends on how often you train, and we give you the exact number at your free consult. The first consult and InBody scan are free."),
    ("Can a personal trainer come to my home in Whittier?",
     "Yes. In-home personal training brings Coach Dan to your home or office in Whittier. It's $150 a session, mileage included."),
    ("I've worked out for years but stopped seeing results. Can this help?",
     "Most of our clients have. The difference is one-on-one coaching with a real strength progression, and an InBody scan every few months so you can see fat and muscle change separately instead of guessing from the scale."),
    ("What if I have an old back, knee or shoulder issue?",
     "Plans are built around what your body can do today. Building strength around aches and joint discomfort, with your doctor's OK, is the approach here. Coach Dan has trained clients in their 60s and 70s with shoulder arthritis and past injuries. If you're under a doctor's care, check with your doctor first."),
]

toc = [("who", "Who we help near Whittier"), ("why", "Why clients drive to Placentia"),
       ("training", "What training looks like"), ("pricing", "Pricing"),
       ("start", "How to start"), ("visit", "Getting here from Whittier")]

html = page(
    SLUG,
    "Personal Trainer Near Whittier CA | Fig Performance Placentia",
    "Private one-on-one personal training near Whittier for adults over 40. Lose fat, build strength, track it with InBody scans. Free consult in Placentia.",
    "Personal Trainer Near Whittier CA for Adults Over 40 | Fig Performance",
    "Areas we serve", "Personal Trainer Near Whittier for Adults Over 40",
    "Private strength training in Placentia, about 20 minutes east of Whittier.",
    toc, body, faqs, "Personal Trainer Whittier", updated=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
