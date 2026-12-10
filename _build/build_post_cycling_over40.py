"""Article: Strength training for cyclists over 40."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "strength-training-cyclists-over-40"

body = f"""<p class="legal-intro">Cycling is one of the best low-impact aerobic activities for adults over 40, and one of the most imbalanced. Hours on the saddle builds quad strength but leaves the posterior chain, upper back, and hip stabilizers severely undertrained. After 40, that imbalance translates to knee pain, neck and shoulder discomfort, and lower back problems, the three complaints that push riders off their bikes.</p>

<p>Strength training is what balances the equation. Here's what changes in a cyclist's body after 40, what training fixes, and what a program looks like in practice at a private studio in Placentia.</p>

<h2 id="what-changes">What changes in the cyclist's body after 40</h2>
<p>Cycling is quad-dominant. Hours in the saddle develop the quadriceps and hip flexors at the expense of the glutes, hamstrings, and hip external rotators. This imbalance, manageable at 30, becomes a source of knee pain and IT band tightness by the time most recreational cyclists reach their mid-40s.</p>
<p>Bone density doesn't improve from cycling. Unlike running, which is weight-bearing and loads the skeleton, cycling is non-impact. Research consistently shows that competitive cyclists have lower bone density than age-matched runners and even sedentary individuals in some studies. After 50, this matters. Strength training, particularly loaded exercises that stress the skeleton, is the most evidence-supported tool for maintaining bone density in cyclists.</p>
<p>Upper back weakness develops from the hunched position on the bike. The thoracic spine rounds, the shoulders protract, and the muscles of the upper back and scapular region weaken over years of that position. The result is neck pain, shoulder tension, and discomfort on longer rides.</p>
<p>Muscle mass declines after 40 at roughly 1 to 2 percent a year without resistance training. For a cyclist, this shows up as reduced power output per kilogram as lean mass drops.</p>

{stats([("3-8%", "bone density loss per decade in competitive cyclists vs. runners"), ("1-2%", "annual muscle loss after 40 without training"), ("90 days", "our results-or-refund window at Fig Performance")])}

<h2 id="what-training-does">What strength training does for cyclists over 40</h2>
<p>The goals for a cyclist in a strength program are clear: posterior chain development to balance quad dominance, upper back and scapular strength to counter the riding position, hip mobility through full range, and bone loading to address the bone density gap.</p>
<p>Deadlift variations and hip thrusts are the primary posterior chain tools. Romanian deadlifts and single-leg variations train the glutes and hamstrings directly. Hip thrusts are particularly effective for cyclists because they train the glutes through hip extension, the same pattern that generates power on the bike, without loading the spine in a way that tired riders find problematic.</p>
<p>Upper back work includes rows, face pulls, and lat pull-down variations. These build the muscles that cycling neglects and counter the postural changes that come from thousands of hours in the aero position.</p>
<p>Hip mobility work opens the range of motion that cycling shortens. The hip flexors shorten from sustained hip flexion in the saddle. Loaded hip hinge patterns, done progressively, restore the range the cycling position removes.</p>
<p>Loaded bone stress is a byproduct of proper strength training: squats, deadlifts, and other exercises that load the skeleton signal bone remodeling. For cyclists who train only on the bike, this stimulus is absent.</p>

{callout("Strength priorities for cyclists over 40", "What the program targets", [
    "Posterior chain: glutes, hamstrings to balance quad dominance",
    "Upper back and scapular strength for riding position",
    "Hip mobility through full, loaded range of motion",
    "Bone loading to address the cycling bone density gap",
    "Single-leg stability and knee tracking"
])}

<h2 id="program">What a program looks like</h2>
<p>At Fig Performance, the program starts with an InBody scan and a movement assessment. Dan looks at posterior chain strength relative to quad development, upper back mobility, and hip mobility before writing a plan. For cyclists, the most common finding is significant quad-to-posterior chain imbalance.</p>
<p>Most cycling-focused programs at Fig run two sessions a week, 50 minutes each, one-on-one with Dan. This is enough to produce clear strength adaptations without competing with time in the saddle. Sessions go on rest days or easy days on the bike.</p>
<p>Recovery tools at the studio include red light therapy to accelerate cellular repair between sessions, and vibration therapy to aid lymphatic drainage and reduce muscle stiffness after hard rides or training days.</p>

{pullquote("Cycling builds quads and nothing else. The muscles it ignores are the ones that protect the knee, the back, and the hip.")}

<h2 id="start">Starting a program</h2>
<p>Fig Performance is a private one-on-one personal training studio at 1284 E. Yorba Linda Blvd in Placentia. Dan Figueroa, ACSM certified personal trainer and Precision Nutrition Level 1 certified nutrition coach, designs every program. No group classes, no waiting for equipment.</p>
<p>Personal training runs $60 to $90 a session, billed weekly or monthly. The free in-person consult includes an InBody body composition scan. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon.</p>
<p>Clients come from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County.</p>
{CTA}"""

faqs = [
    ("Should cyclists do strength training?",
     "Yes. Strength training addresses what cycling can't: posterior chain development, upper back strength, bone loading, and hip mobility. Cyclists who add two strength sessions a week typically have less knee pain, fewer back problems, and maintain power output longer as they age."),
    ("Does cycling hurt bone density?",
     "Research on competitive cyclists shows lower bone density than age-matched runners and sometimes sedentary controls, particularly in the hip and spine. The mechanism is that cycling is non-impact and doesn't load the skeleton. Strength training, which does load bone, is the most direct fix for cyclists who want to protect their bone density after 40."),
    ("What strength exercises are best for cyclists?",
     "Hip thrusts and Romanian deadlifts for the posterior chain, rows and face pulls for the upper back, hip hinge movements for mobility, and single-leg variations for knee stability. The specific program depends on your starting strength, your cycling volume, and any existing knee or back issues."),
    ("How do I reduce knee pain from cycling?",
     "Cycling knee pain usually has two contributors: bike fit and muscle imbalances. On the muscle side, the most common issue is a quad-to-posterior-chain imbalance, where the quadriceps pull the kneecap without adequate glute and hamstring opposition. Strengthening the posterior chain and hip stabilizers addresses the imbalance. Talk to your doctor about any knee pain before starting a new program."),
    ("Can I still ride while doing strength training?",
     "Yes. The program at Fig Performance is built around your cycling schedule. Strength sessions go on easy or rest days. Most cyclists find that two sessions a week improves their comfort and performance on the bike within a few weeks."),
    ("Where is Fig Performance?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia, behind the Sherwin-Williams. We serve cyclists and active adults from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County."),
]

html = page(
    SLUG,
    "Strength Training for Cyclists Over 40 | Fig Performance Placentia",
    "Strength training helps cyclists over 40 protect their knees and back, build bone density, and balance quad dominance. Private training in Placentia. Free consult.",
    "Strength Training for Cyclists Over 40: Posterior Chain, Back, and Bone Density",
    "Fitness After 40", "Cycling and Strength Training After 40",
    "What cycling does to your body after 40, and the training that balances it.",
    [("what-changes", "What changes after 40"), ("what-training-does", "What strength training does for cyclists"),
     ("program", "What a program looks like"), ("start", "Starting a program")],
    body, faqs, "Strength Training for Cyclists Over 40", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
