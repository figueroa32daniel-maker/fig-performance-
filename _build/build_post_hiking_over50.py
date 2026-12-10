"""Article: Strength training for hikers over 50 in North OC."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "strength-training-hikers-over-50-north-oc"

body = f"""<p class="legal-intro">Hiking is deceptively demanding. The climbs load the quadriceps, hip flexors, and glutes hard. The descents load the knees in a way flat-ground walking never does. After 50, both directions get harder without a strength foundation built for it. The result for many hikers is knee pain on the way down, fatigue on the way up, and slower recovery the day after.</p>

<p>Strength training changes what hiking feels like after 50. Here's what changes in the body, what training targets, and what a program looks like for hikers in North Orange County.</p>

<h2 id="what-changes">What changes in the hiker's body after 50</h2>
<p>Muscle mass declines after 40 at roughly 1 to 2 percent a year without resistance training. For a hiker, that shows up as less leg strength on sustained climbs, reduced ability to absorb the impact of descending, and longer recovery after a long day on the trail.</p>
<p>Single-leg stability, one of the most important capacities for trail hiking, decreases with age if it isn't trained. Uneven terrain requires the ability to stabilize and generate force from one leg at a time. When single-leg stability drops, hikers compensate with their hips and lower backs, which is where chronic pain in older hikers typically starts.</p>
<p>Hip mobility decreases as well. High steps over rocks, wide lateral moves across switchbacks, and long step-overs all require hip mobility. Stiff hips shift the load to the knees and lower back.</p>
<p>Bone density becomes a consideration after 50. Falls on a trail are more consequential when bone density is low. Strength training, particularly loaded exercises that place stress on the skeleton, is one of the most effective things available for maintaining bone density after menopause and in older men.</p>

{stats([("1-2%", "annual muscle loss per decade without training after 40"), ("30%", "of hiking injuries involve the knee"), ("90 days", "our results-or-refund window at Fig Performance")])}

<h2 id="what-training-does">What strength training does for hikers over 50</h2>
<p>The program for a hiker targets four things: leg strength for sustained climbing, single-leg stability and control for descent, hip mobility through loaded ranges, and core strength for carrying a pack and navigating uneven ground.</p>
<p>Leg press, goblet squat, and step-up variations build the quad and glute strength that powers the ascent. For descent, the more important training is eccentric loading: controlling the lowering phase of a squat, single-leg step-downs, and loaded descent patterns that train the knees to absorb impact rather than transmit it. This is the work most hikers skip, and it's the work that most directly reduces knee discomfort on the way down.</p>
<p>Single-leg exercises are the backbone of a hiker's program: Bulgarian split squats, single-leg Romanian deadlifts, lateral step-ups. These train the same movement patterns trails demand, with progressive overload the trail doesn't provide.</p>
<p>Hip mobility work includes loaded hip hinge movements that take the hip through its full range, addressing the stiffness that makes high steps difficult. Dan's approach is gradual: lighter loads, greater range of motion, then heavier loads through that range.</p>

{callout("Strength priorities for hikers over 50", "What the program targets", [
    "Quad and glute strength for sustained climbing",
    "Eccentric knee control for descent load",
    "Single-leg stability for uneven terrain",
    "Hip mobility through loaded range of motion",
    "Core stability for carrying weight on the trail"
])}

<h2 id="trails">Hikers in North Orange County</h2>
<p>The trails that bring people into the studio include Chino Hills State Park, Weir Canyon in Anaheim Hills, Santiago Oaks Regional Park in Orange, Carbon Canyon, and the Fullerton Loop. These trails range from moderate to strenuous, and all of them have enough elevation change to expose the gaps that come with age.</p>
<p>Sam, 70, trains at Fig Performance and deadlifts 135 lb. He came in with limited lower body strength and built up steadily over months. The same strength that lets him hit those numbers is the same strength that makes long hikes on uneven terrain manageable in his 70s.</p>

{pullquote("Sam is 70. He deadlifts 135 lb. The strength that gets him there is the same strength that keeps hikers on the trail.")}

<h2 id="recovery">Recovery between hikes</h2>
<p>Fig Performance has two recovery tools most gyms near Placentia don't offer: red light therapy and vibration therapy.</p>
<p>Red light therapy uses specific wavelengths of light to accelerate cellular repair in the 24 to 72 hours after a strenuous outing. For a hiker who wants to train and get back on the trail quickly, it shortens recovery time without adding load.</p>
<p>Vibration therapy aids lymphatic drainage and reduces muscle stiffness. The lymphatic system clears metabolic waste from muscle tissue but has no pump of its own. Vibration drives that clearing without adding to your training load.</p>

<h2 id="start">Starting a program</h2>
<p>Fig Performance is a private one-on-one personal training studio at 1284 E. Yorba Linda Blvd in Placentia. Dan Figueroa, ACSM certified personal trainer and Precision Nutrition Level 1 certified nutrition coach, designs every program. No group classes, no waiting for equipment.</p>
<p>Personal training runs $60 to $90 a session, billed weekly or monthly. The free in-person consult includes an InBody body composition scan. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon.</p>
<p>Clients come from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, Villa Park, and throughout North Orange County.</p>
{CTA}"""

faqs = [
    ("Does strength training help with hiking after 50?",
     "Yes. Strength training builds the quad and glute strength needed for sustained climbing, the eccentric knee control needed for safe descents, and the single-leg stability that trail hiking demands. Hikers who train consistently typically have less knee discomfort, better energy through long hikes, and faster recovery the day after."),
    ("What exercises are best for hikers over 50?",
     "Single-leg movements (Bulgarian split squats, single-leg deadlifts, lateral step-ups), eccentric loading patterns for the knees (slow-lowering squats, step-downs), hip hinge exercises for the posterior chain, and loaded hip mobility work. The specific program depends on your current strength, mobility, and any existing knee or hip issues."),
    ("How do I reduce knee pain when hiking downhill?",
     "Downhill knee pain in hikers is usually a load absorption problem: the muscles designed to control descent aren't strong enough to do it without putting stress on the joint. Eccentric training, specifically exercises that focus on controlling the lowering phase under load, is the most direct fix. Building quad and glute strength reduces the load the knee has to handle on its own. Talk to your doctor about any knee pain before starting a new program."),
    ("Where do people near Anaheim Hills or Yorba Linda hike?",
     "Common trails for North OC hikers include Weir Canyon in Anaheim Hills, Chino Hills State Park, Santiago Oaks Regional Park in Orange, Carbon Canyon in Brea, and the Fullerton Loop. Each has enough elevation change to test leg strength and single-leg stability."),
    ("Can I hike while strength training?",
     "Yes. The program at Fig Performance is built around your schedule. If you hike on weekends, training days go on weekdays. Recovery tools including red light therapy and vibration therapy are available at the studio to shorten the time between training and feeling ready to hike."),
    ("Where is Fig Performance?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia, behind the Sherwin-Williams. We serve hikers and active adults from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County."),
]

html = page(
    SLUG,
    "Strength Training for Hikers Over 50 | Fig Performance North OC",
    "Strength training helps hikers over 50 climb stronger, descend with less knee pain, and recover faster. Private training in Placentia. Free consult.",
    "Strength Training for Hikers Over 50: Knees, Legs, and Trail Fitness",
    "Fitness After 50", "Hiking and Strength Training After 50",
    "What the trail demands from your body after 50, and the training that meets it.",
    [("what-changes", "What changes after 50"), ("what-training-does", "What strength training does for hikers"),
     ("trails", "Hikers in North Orange County"), ("recovery", "Recovery between hikes"), ("start", "Starting a program")],
    body, faqs, "Strength Training for Hikers Over 50", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
