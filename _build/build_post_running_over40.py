"""Article: Strength training for runners over 40."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "strength-training-runners-over-40"

body = f"""<p class="legal-intro">Running is a high-impact, repetitive sport that taxes the same muscles and joints in the same direction, thousands of times per session, with no built-in resistance training. After 40, that repetition accumulates in predictable places: the knees, the hips, the IT band, the plantar fascia. Strength training is the most evidence-supported tool for changing that pattern.</p>

<p>Here's what changes in a runner's body after 40, what strength training addresses, and how a program works in practice at a private studio in Placentia.</p>

<h2 id="what-changes">What changes in the runner's body after 40</h2>
<p>Muscle mass declines after 40 at roughly 1 to 2 percent a year without resistance training. For a runner, the muscles that matter most are the glutes, hamstrings, and hip stabilizers, which control every landing and every push-off. When these weaken relative to what running demands, the knees and hips absorb what the muscles can't, and that's where injuries happen.</p>
<p>Collagen synthesis slows after 40. Tendons and connective tissue repair more slowly, which is why runners over 40 experience more tendinopathies (Achilles, patellar, plantar fascia) than younger runners who do the same mileage. Heavier loading through strength training, applied progressively, stimulates tendon remodeling in a way easy running doesn't.</p>
<p>Recovery time increases. Runs that required 24 hours to recover from at 35 require 48 at 50. Without strength work to maintain muscle quality, the body has fewer resources to draw on when mileage is high.</p>
<p>Running economy, the energy cost per mile at a given pace, tends to decline with age partly because of reduced leg spring stiffness. Strength training, particularly plyometric and heavy loaded work, maintains or improves running economy in masters runners.</p>

{stats([("1-2%", "annual muscle loss per decade after 40 without training"), ("56%", "of runners experience injury in a given year"), ("90 days", "our results-or-refund window at Fig Performance")])}

<h2 id="what-training-does">What strength training does for runners over 40</h2>
<p>The program for a runner targets four things: posterior chain strength to control landings and generate push-off, single-leg stability to absorb ground forces correctly, hip mobility and stability to protect the knee and IT band, and hip flexor strength (not just stretch) for stride mechanics.</p>
<p>Deadlift variations and hip thrusts train the glutes and hamstrings directly. These are the muscles that runners consistently underload because running strengthens the quadriceps more than the posterior chain. The imbalance is where most running injuries start.</p>
<p>Single-leg work is the core of a runner's program: single-leg Romanian deadlifts, pistol squat progressions, and Bulgarian split squats. Running is a single-leg sport. Training it in the weight room with progressive overload is how you stay uninjured through high mileage.</p>
<p>Hip stability work, including lateral band walks, clamshells, and hip hinge patterns, addresses the most common biomechanical contributor to runner's knee and IT band syndrome: a hip that drops and rotates inward on each landing step.</p>
<p>Heavy loaded training, two to three times a week, maintains the leg spring stiffness and tendon health that running mileage alone can't sustain after 40.</p>

{callout("Strength priorities for runners over 40", "What the program targets", [
    "Posterior chain: glutes, hamstrings, spinal erectors",
    "Single-leg stability and landing mechanics",
    "Hip stability for knee and IT band protection",
    "Tendon load through progressive heavy training",
    "Running economy through leg spring maintenance"
])}

<h2 id="program">What a program looks like</h2>
<p>At Fig Performance, the program starts with an InBody scan and a movement assessment. Dan looks at single-leg stability side to side, hip mobility, and landing mechanics before writing a plan. For a runner, the most common findings are posterior chain weakness and poor hip stability on the dominant side.</p>
<p>Most running-focused programs run two strength sessions a week, 50 minutes each. This is enough to produce significant strength gains without competing with running mileage for recovery. Dan schedules sessions on easy or rest days to avoid stacking hard efforts.</p>
<p>Thinzar trained at Fig Performance and took her hip thrust from 55 lb to 135 lb in about six weeks. The posterior chain loading that produces numbers like those is the same training that changes how a runner's hips and knees handle mileage.</p>

{pullquote("Thinzar went from 55 lb to 135 lb on the hip thrust in six weeks. That's the posterior chain runners need.")}

<h2 id="start">Starting a program</h2>
<p>Fig Performance is a private one-on-one personal training studio at 1284 E. Yorba Linda Blvd in Placentia. Dan Figueroa, ACSM certified personal trainer and Precision Nutrition Level 1 certified nutrition coach, designs every program. No group classes, no waiting for equipment.</p>
<p>Personal training runs $60 to $90 a session, billed weekly or monthly. The free in-person consult includes an InBody body composition scan. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon.</p>
<p>Clients come from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County.</p>
{CTA}"""

faqs = [
    ("Does strength training help runners over 40?",
     "Yes. Strength training addresses the specific gaps running creates: posterior chain weakness, reduced single-leg stability, hip instability, and declining tendon health. Runners who add two strength sessions a week typically have fewer injuries, faster recovery, and better running economy compared to those who run only."),
    ("How often should runners strength train?",
     "Two sessions a week is enough for most runners to see meaningful strength gains without competing with running for recovery. Sessions go on easy days or rest days. At Fig Performance, the program is built around your running schedule, not the other way around."),
    ("What exercises should runners focus on?",
     "Single-leg movements (single-leg deadlifts, Bulgarian split squats), hip hinge exercises (Romanian deadlifts, hip thrusts), hip stability work (lateral band movements, clamshells), and step-up variations. The posterior chain, which running underloads relative to the quadriceps, is the priority."),
    ("Can strength training reduce running injuries?",
     "Research supports strength training as an injury prevention strategy for runners, particularly for knee pain, IT band issues, and tendinopathies. The mechanism is a stronger posterior chain and better hip stability, which reduces the load on the knee and the stress on tendons. Talk to your doctor about any existing injury before starting a program."),
    ("What is running economy and can strength training improve it?",
     "Running economy is the energy cost of running at a given pace. Better running economy means running faster at the same effort, or the same speed with less effort. Heavy strength training maintains leg spring stiffness, which is a key contributor to running economy and tends to decline with age. Studies of masters runners show strength training improves or maintains economy even as mileage stays the same."),
    ("Where is Fig Performance?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia, behind the Sherwin-Williams. We serve runners and active adults from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County."),
]

html = page(
    SLUG,
    "Strength Training for Runners Over 40 | Fig Performance Placentia",
    "Strength training helps runners over 40 stay injury-free, recover faster and run stronger. Private training in Placentia. InBody tracking. Free consult.",
    "Strength Training for Runners Over 40: Posterior Chain, Single-Leg, and Hip Stability",
    "Fitness After 40", "Running and Strength Training After 40",
    "What running does to your body after 40, and the training that keeps you on the road.",
    [("what-changes", "What changes after 40"), ("what-training-does", "What strength training does for runners"),
     ("program", "What a program looks like"), ("start", "Starting a program")],
    body, faqs, "Strength Training for Runners Over 40", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
