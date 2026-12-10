"""Article: Strength training for tennis players over 40."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "strength-training-tennis-players-over-40"

body = f"""<p class="legal-intro">Tennis is a one-sided sport played on hard surfaces at an age when the body starts asking for more recovery time. After 40, the shoulder, elbow, knee and hip take more load per session and heal more slowly between sessions. Strength training doesn't fix that by itself, but it changes the math considerably.</p>

<p>Here's what happens to the tennis player's body after 40, what strength training addresses specifically, and what a program looks like in practice at a private studio in North Orange County.</p>

<h2 id="what-changes">What changes in the tennis player's body after 40</h2>
<p>Muscle mass declines after 40 at roughly 1 to 2 percent a year without resistance training. For a tennis player, that shows up in serve velocity, baseline power, and the ability to change direction quickly. The muscles that absorb landing impact, primarily the glutes, quadriceps, and hamstrings, weaken relative to what the sport demands.</p>
<p>The rotator cuff becomes a liability. After years of serving and overhead shots, the muscles of the shoulder, particularly the posterior rotator cuff and the muscles that stabilize the scapula, are often underdeveloped relative to the larger muscles doing the work. This imbalance is the most common path to shoulder pain in recreational tennis players over 40.</p>
<p>The lateral movement that tennis requires becomes more demanding as hip mobility and single-leg stability decline. Players compensate with their lower backs. That compensation is where chronic back pain in recreational tennis players usually starts.</p>
<p>Recovery slows as well. At 35, two matches in a weekend was no problem. At 50, the same two matches can mean four days of stiffness.</p>

{stats([("1-2%", "annual muscle mass loss after 40 without training"), ("70%", "of recreational tennis injuries are overuse, not acute"), ("90 days", "our results-or-refund window at Fig Performance")])}

<h2 id="what-training-does">What strength training does for tennis players over 40</h2>
<p>The goals for a tennis player in a strength program are specific: posterior chain strength, shoulder stability and balance, single-leg stability for lateral movements, rotational core power, and hip mobility.</p>
<p>Posterior chain work addresses the most common gap. Hip hinge patterns, primarily deadlift variations and Romanian deadlifts, train the glutes and hamstrings, the muscles that absorb impact and power groundstrokes from the lower body up. When these are strong, the lower back takes less load.</p>
<p>Shoulder work focuses on balance, not volume. The larger muscles of the shoulder already get plenty of work in tennis. The program adds rotator cuff strengthening, face pulls, band pull-aparts, and Y-T-W exercises to build the muscles that the sport ignores. This is what changes the injury risk profile.</p>
<p>Single-leg work builds lateral stability: Bulgarian split squats, single-leg Romanian deadlifts, lateral step-ups. These train the same movement pattern the sport uses, with progressive overload the sport doesn't provide.</p>
<p>Core work focuses on anti-rotation and rotational stability, not crunches. A tennis player generates power from the ground up and transfers it through the core. Training that transfer requires bracing under load, not just flexion.</p>

{callout("Strength priorities for tennis players over 40", "What the program targets", [
    "Posterior chain: glutes, hamstrings, spinal erectors",
    "Shoulder stability: rotator cuff balance and scapular control",
    "Single-leg stability: lateral power and landing mechanics",
    "Rotational core: bracing and power transfer, not just flexion",
    "Hip mobility through full, loaded range of motion"
])}

<h2 id="program">What a program looks like</h2>
<p>At Fig Performance, the first step is an InBody scan to establish baseline body composition, and a movement and strength assessment to identify the specific gaps. For a tennis player, Dan looks at single-leg stability side to side, hip mobility, and shoulder movement patterns before writing the program.</p>
<p>Most tennis-focused programs at Fig run two to three sessions a week, 50 minutes each, one-on-one with Dan. The program is designed around your tennis schedule, not the other way around. If you play Tuesdays and Thursdays, you train Mondays, Wednesdays, and optionally Saturdays.</p>
<p>Recovery tools at the studio include red light therapy, which accelerates cellular repair in the 24 to 72 hours after training, and vibration therapy, which reduces muscle stiffness and aids lymphatic drainage. For a recreational tennis player who wants to train and play without spending recovery days in between, these tools shorten the gap.</p>

{pullquote("The shoulder problem most tennis players have isn't the muscles they use most. It's the ones they never train.")}

<h2 id="start">Starting a program</h2>
<p>Fig Performance is a private one-on-one personal training studio at 1284 E. Yorba Linda Blvd in Placentia. Dan Figueroa, ACSM certified personal trainer and Precision Nutrition Level 1 certified nutrition coach, designs every program. No group classes, no waiting for equipment.</p>
<p>Personal training runs $60 to $90 a session, billed weekly or monthly. The free in-person consult includes an InBody body composition scan. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon.</p>
<p>Clients come from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County.</p>
{CTA}"""

faqs = [
    ("Does strength training help tennis players over 40?",
     "Yes. Strength training addresses the specific gaps that tennis creates over time: posterior chain weakness, shoulder instability, reduced single-leg stability, and limited hip mobility. Players who train consistently typically stay more injury-free, recover faster between sessions, and maintain power output longer into their 40s and 50s."),
    ("What exercises should tennis players focus on?",
     "Posterior chain movements (hip hinges, Romanian deadlifts), shoulder stability work (face pulls, rotator cuff exercises, band pull-aparts), single-leg movements (Bulgarian split squats, single-leg deadlifts), and anti-rotation core work. The specific program depends on your starting strength, mobility, and injury history."),
    ("How do I prevent tennis elbow with strength training?",
     "Tennis elbow is a tendinopathy of the extensor muscles of the forearm. Eccentric loading of the wrist extensors, combined with better technique and adequate recovery, is the most evidence-supported approach. A strength program also addresses the upstream contributing factors: shoulder weakness that shifts load to the elbow, and grip overuse from compensating for upper body fatigue."),
    ("Can I still play tennis while strength training?",
     "Yes. The program at Fig Performance is designed around your schedule. If you play three times a week, the training schedule fits around that. Recovery tools including red light therapy and vibration therapy shorten the time between training and feeling ready to play."),
    ("How long before I see results from strength training for tennis?",
     "Most clients notice changes in how they feel, primarily less stiffness and better energy through a full match, within the first 30 days. Measurable changes in body composition and strength typically show up clearly by 60 to 90 days. Fig Performance offers a results-or-refund window: if your InBody hasn't improved at 90 days, we refund you."),
    ("Where is Fig Performance located?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia, behind the Sherwin-Williams. We serve clients from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County."),
]

html = page(
    SLUG,
    "Strength Training for Tennis Players Over 40 | Fig Performance Placentia",
    "Strength training helps tennis players over 40 stay injury-free, recover faster and maintain power. Private training in Placentia. InBody tracking. Free consult.",
    "Strength Training for Tennis Players Over 40: Shoulder, Hip, and Posterior Chain",
    "Fitness After 40", "Tennis and Strength Training After 40",
    "What the tennis player's body needs after 40, and the program that delivers it.",
    [("what-changes", "What changes after 40"), ("what-training-does", "What strength training does for tennis players"),
     ("program", "What a program looks like"), ("start", "Starting a program")],
    body, faqs, "Strength Training for Tennis Players Over 40", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
