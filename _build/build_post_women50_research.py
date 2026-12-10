"""Article: 2026 review of 126 studies on strength training for women over 50."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "strength-training-women-over-50-research"

body = f"""<p class="legal-intro">A 2026 systematic review looked at 126 studies and 4,019 women. Its finding: resistance training improved strength before and after menopause by roughly the same amount. Age was not what predicted results.</p>

<h2 id="what-review-found">What the 2026 review found</h2>
<p>Researchers pooled 126 studies with 4,019 women, average age about 51. Resistance training improved muscular strength with a standardized mean difference of 1.50 in premenopausal women and 1.46 in postmenopausal women. No significant difference between the two groups (<a href="https://doi.org/10.1016/j.jsams.2026.03.002">Journal of Science and Medicine in Sport, 2026</a>). Functional mass increased and fat mass decreased, again with no significant difference between groups.</p>
<p>In the meta-regressions, age, training duration, frequency and total number of sessions were not associated with outcomes. The authors recommend individualizing the program.</p>

{stats([("126 studies", "included in the 2026 systematic review"), ("4,019 women", "participants, average age about 51"), ("no significant difference", "in strength gains between pre and postmenopausal women")])}

<h2 id="protein">What about protein?</h2>
<p>A 2022 analysis of 74 randomized trials found that raising daily protein intake modestly increased lean mass in people doing resistance training. In adults 65 and older the effect showed up at 1.2 to 1.59 grams per kilogram of body weight per day. In younger adults, at 1.6 grams per kilogram or more (<a href="https://doi.org/10.1002/jcsm.12922">Journal of Cachexia, Sarcopenia and Muscle, 2022</a>). For a 150-pound woman, 1.6 grams per kilogram is about 109 grams a day. Talk to your doctor first if you have kidney disease.</p>

{callout("Practical numbers for women over 50", "Starting points, not guarantees", ["2 to 3 full-body sessions a week", "A squat pattern, a hinge, a press, a pull and a carry each session", "About 1.2 to 1.6 g of protein per kg of body weight", "Progress tracked with body composition data, not just the scale"])}

<h2 id="individual">Why individualization matters</h2>
<p>The review's finding that age did not explain results points to something worth taking seriously: a program built around your specific history, joints and goals is likely to work better than one designed for women over 50 in general. No single frequency or training duration explained the outcomes across 126 studies.</p>
<p>At Fig Performance in Placentia, every new client starts with a movement assessment, not a generic program. The assessment looks at what your hips, shoulders and knees actually do before we build anything. The program changes every four weeks because the body adapts in that window and adaptation is where progress stops.</p>

{pullquote("Age was not what predicted results. The program was.")}

<h2 id="inbody">Tracking what changes</h2>
<p>Progress photos and scale weight tell part of the story. <a href="/inbody-scan-placentia">InBody body composition scans</a> show muscle mass and body fat in numbers, by region. We re-scan every 30 days. If muscle is going up and fat is going down, the numbers will show it, and the program adjusts from there.</p>

<h2 id="serve">Where we train</h2>
<p>Fig Performance is at 1284 E Yorba Linda Blvd in Placentia. Clients come from <a href="/personal-trainer-fullerton">Fullerton</a>, <a href="/personal-trainer-brea">Brea</a>, <a href="/personal-trainer-anaheim-hills">Anaheim Hills</a> and throughout North Orange County. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon.
{CTA}"""

faqs = [
    ("Does strength training work after menopause?",
     "In this 2026 review of 126 studies, yes. Strength gains were similar in premenopausal and postmenopausal women, with no significant difference between the groups."),
    ("How often should women over 50 lift weights?",
     "The review found no single training frequency that explained results, so the right number depends on your recovery and schedule. Two to three sessions a week is a common and practical starting point."),
    ("Will strength training make women over 50 bulky?",
     "The review reported modest increases in functional mass, not large size changes. What it does not change is the basic physiology: women have much lower testosterone than men, which limits how much muscle size can be added."),
    ("What strength training exercises are best for women over 50?",
     "Compound movements that use multiple muscle groups: a squat pattern, a hip hinge like a deadlift or Romanian deadlift, a press, a pull, and a carry. These build functional strength and are what the reviewed studies generally used."),
    ("How is Fig Performance different from a standard gym?",
     "Every session is private and one on one. There are no group classes, no waiting for equipment, and the coach sees every rep. Progress is tracked with InBody body composition scans every 30 days."),
]

html = page(
    SLUG,
    "Strength Training for Women Over 50: What a 2026 Review Found | Fig Performance",
    "A 2026 review of 126 studies found strength training works similarly before and after menopause. What the numbers mean if you are over 50. Coach Dan, Placentia.",
    "Strength Training for Women Over 50: What a 2026 Review of 4,019 Women Found",
    "Research Review", "Strength Training After Menopause",
    "What 126 studies found, and what it means for your training in North OC.",
    [("what-review-found", "What the 2026 review found"), ("protein", "What about protein?"),
     ("individual", "Why individualization matters"), ("inbody", "Tracking what changes"),
     ("serve", "Where we train")],
    body, faqs, "Strength Training for Women Over 50", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
