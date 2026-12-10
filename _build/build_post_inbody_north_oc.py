"""Article: InBody scan guide for North Orange County."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "inbody-scan-north-orange-county"

body = f"""<p class="legal-intro">An InBody scan gives you a breakdown of your body composition: muscle mass, body fat percentage, and fat distribution by region, all in a single reading that takes under two minutes. For anyone over 40 who is trying to get stronger, lose fat, or both, it's the data point the scale doesn't give you.</p>

<p>Fig Performance in Placentia offers InBody scans to all clients, included with every training program. Here's what the scan measures, what the numbers mean, and who it's useful for.</p>

<h2 id="what-it-measures">What an InBody scan measures</h2>
<p>InBody uses bioelectrical impedance analysis (BIA): a low-level electrical current passes through the body, and the resistance it meets in different tissues tells the machine how much of your body is water, muscle, and fat. The analysis is segmental, meaning it reads each limb and your trunk separately, not just a single whole-body number.</p>
<p>A standard InBody report includes:</p>
<ul>
<li>Skeletal muscle mass (total and by segment)</li>
<li>Body fat mass (total and by segment)</li>
<li>Body fat percentage</li>
<li>Visceral fat level (fat stored around the organs)</li>
<li>BMR (basal metabolic rate): the calories your body uses at rest</li>
<li>Lean body mass</li>
<li>Body water: intracellular and extracellular</li>
</ul>

{stats([("Under 2 minutes", "time for a standard InBody scan"), ("Segmental analysis", "reads each limb and trunk separately"), ("Every 30 days", "how often we re-scan at Fig Performance")])}

<h2 id="why-it-matters">Why body composition matters more than weight</h2>
<p>Weight is a single number that tells you how much you weigh. It doesn't tell you how much of that is muscle and how much is fat, and it doesn't tell you whether you're gaining muscle while losing fat — which is what a good training program produces.</p>
<p>Someone can lose 10 pounds on the scale while losing muscle and barely touching fat, if the program and nutrition aren't designed right. Someone else can stay the same weight while adding 4 pounds of muscle and losing 4 pounds of fat, and the scale shows nothing. The InBody sees both outcomes. The scale doesn't.</p>
<p>Visceral fat is the most medically significant reading on the scan. Visceral fat — stored around the organs, not under the skin — is the fat associated with metabolic disease, cardiovascular risk, and insulin resistance. Dan's target for clients is a visceral fat level under 6. That number shows up on the scan.</p>

{callout("What the scan tells you that the scale doesn't", "Four things the InBody sees", [
    "Whether you're losing fat, muscle, or both",
    "Your visceral fat level (the fat around your organs)",
    "Side-to-side muscle imbalances between limbs",
    "Your resting metabolic rate, so the nutrition plan starts from real data"
])}

<h2 id="at-fig">InBody scans at Fig Performance</h2>
<p>Fig Performance is a private one-on-one personal training studio at 1284 E. Yorba Linda Blvd in Placentia. Every new client starts with a free InBody scan at the initial consult. That's your baseline: muscle mass, body fat, visceral fat level, and BMR. The program is designed around those numbers.</p>
<p>Clients re-scan every 30 days. The changes are on a screen in front of you. If fat is coming down and muscle is holding or growing, the program is working. If the composition isn't shifting the way it should, the program changes before another month passes.</p>

{pullquote("The numbers don't lie. Progress is in the data, not the feeling.")}

<h2 id="north-oc">Who comes to Fig Performance from North OC</h2>
<p>Fig Performance draws clients from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and Villa Park. For anyone in North Orange County looking for body composition tracking as part of a structured training program, it's the nearest private studio with InBody built into every session.</p>
<p>There's no extra charge for the scan. It's included in every training program. The free initial consult also includes the scan and a conversation about your goals and what your numbers show.</p>

<h2 id="scan-guidelines">How to get an accurate InBody reading</h2>
<p>The scan reads body water, which shifts based on what you've eaten and drunk. For the most consistent reading:</p>
<ul>
<li>Scan at the same time of day each time (early morning, fasted, is the most consistent)</li>
<li>Be well hydrated on a normal day — but skip the scan right after a heavy meal or intense workout</li>
<li>Don't scan right after a sauna or hot bath</li>
<li>Remove shoes and socks; the scan uses hand and foot electrodes</li>
</ul>

<h2 id="start">Get your first scan</h2>
<p>The free consult at Fig Performance includes an InBody scan, a training assessment, and a conversation about what a program here would look like for you. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon. Personal training runs $60 to $90 a session, with semi-private starting at $180 a month.</p>
{CTA}"""

faqs = [
    ("What does an InBody scan measure?",
     "An InBody scan uses bioelectrical impedance to measure skeletal muscle mass, body fat mass, body fat percentage, visceral fat level, lean body mass, basal metabolic rate, and segmental readings for each limb and your trunk. It takes under two minutes."),
    ("Is InBody accurate?",
     "InBody is widely used in clinical and research settings and produces consistent readings when scan conditions are consistent. For tracking changes over time — the main use case in a training program — it is reliable. Single readings can vary by a few percentage points based on hydration; that's why we scan at the same time under the same conditions each month."),
    ("How often should I do an InBody scan?",
     "At Fig Performance, clients re-scan every 30 days. That interval is enough time for meaningful changes in body composition to show up in the data, and frequent enough to catch problems early and adjust the program."),
    ("Where can I get an InBody scan in Placentia or North Orange County?",
     "Fig Performance at 1284 E. Yorba Linda Blvd in Placentia offers InBody scans included with every training program. The free initial consult includes a scan. We serve clients from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County."),
    ("Is there a cost for the InBody scan at Fig Performance?",
     "The InBody scan is included with every training program and in the free initial consult. There is no additional charge for the scan."),
    ("What is a good InBody visceral fat score?",
     "InBody rates visceral fat on a scale of 1 to 20. Dan's target for clients is under 6, which corresponds to a low-risk level. Scores above 10 are associated with elevated metabolic and cardiovascular risk. The scan gives you your number and how it moves over time."),
]

html = page(
    SLUG,
    "InBody Scan in North Orange County | Fig Performance Placentia",
    "InBody body composition scans included with every training program at Fig Performance in Placentia. Serving Yorba Linda, Fullerton, Brea and North OC. Free consult.",
    "InBody Scan in North Orange County: What It Measures and Why It Matters",
    "Body Composition", "InBody Scan Guide",
    "Muscle mass, body fat, visceral fat — the numbers that tell you what the scale doesn't.",
    [("what-it-measures", "What an InBody scan measures"), ("why-it-matters", "Why body composition matters more than weight"),
     ("at-fig", "InBody scans at Fig Performance"), ("north-oc", "Who comes from North OC"),
     ("scan-guidelines", "How to get an accurate reading"), ("start", "Get your first scan")],
    body, faqs, "InBody Scan North Orange County", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
