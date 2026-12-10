"""Article: Private personal training vs group fitness after 40, citing supervision research."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "private-vs-group-training-after-40"

body = f"""<p class="legal-intro">Private training or group fitness? For adults over 40, there is one finding worth knowing: in the only controlled trial that compared supervised and unsupervised lifting, the coached group lifted heavier and got stronger. The gap was not motivation. It was load.</p>

<h2 id="what-research">What the supervision research actually found</h2>
<p>In a 12-week trial, 20 moderately trained men lifted under direct trainer supervision or followed the same program alone. The supervised group moved heavier loads in the later weeks, raised weights faster, and finished with greater squat and bench press strength (<a href="https://doi.org/10.1097/00005768-200006000-00023">Mazzetti et al., Medicine and Science in Sports and Exercise, 2000</a>). The plan was identical for both groups. Coaching was the only variable.</p>
<p>The limits: small sample, men averaging about 25 years old, published in 2000. It says nothing directly about adults over 40, and nothing about group classes. I include it because it measured the mechanism: load progression climbed faster when a trainer watched.</p>

{stats([("12 weeks", "how long the supervision trial ran"), ("heavier loads", "what coached lifters moved vs self-directed"), ("1 controlled trial", "how many directly compared supervised and unsupervised lifting")])}

<h2 id="home-training">Does home training without supervision work?</h2>
<p>It can, with limits. A meta-analysis of 13 randomized trials in older adults found that unsupervised home exercise improved balance but showed no significant difference from control groups for upper body strength (<a href="https://doi.org/10.1177/1099800421989439">Biological Research for Nursing, 2021</a>). Home programs have a role, and that role is not building upper body strength in a proven way.</p>

<h2 id="individual-not-age">What matters more than the format</h2>
<p>A 2026 systematic review of 126 studies and 4,019 women found that resistance training improved strength in both premenopausal and postmenopausal women by a similar amount. Age, training frequency and program length were not associated with outcomes (<a href="https://doi.org/10.1016/j.jsams.2026.03.002">Journal of Science and Medicine in Sport, 2026</a>). What that tells us: individualization matters more than strict age-based rules. A program built around your joints, your history and your loads beats one designed for everyone.</p>

{callout("What to look for in any format", "The question is not private vs group", ["Is someone watching your reps?", "Does someone adjust the load based on what they see?", "Does your program change every 4 to 8 weeks?", "Can someone notice when a shoulder or knee is off?"])}

<h2 id="placentia">How it works at Fig Performance</h2>
<p>Sessions at Fig are private and one on one, in a studio in Placentia at 1284 E Yorba Linda Blvd. The coach's attention stays on your lifts for the full session, no rotation, no waiting. We start with a movement assessment: what your hips, shoulders and knees actually do, not what you hope they do. The program changes every four weeks so the body keeps responding.</p>
<p>Progress gets tracked four ways: your lifting numbers each session, fasted weigh-ins, monthly photos, and <a href="/inbody-scan-placentia">InBody body composition scans</a> that show muscle mass and body fat by region in numbers, not estimates.</p>

{pullquote("A crowded class cannot see your reps. We can.")}

<h2 id="serve">Who we work with</h2>
<p>Clients come from Placentia, <a href="/personal-trainer-yorba-linda">Yorba Linda</a>, <a href="/personal-trainer-fullerton">Fullerton</a>, <a href="/personal-trainer-brea">Brea</a>, <a href="/personal-trainer-anaheim-hills">Anaheim Hills</a> and throughout North Orange County. Early morning slots fill fast. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon.
{CTA}"""

faqs = [
    ("Is private personal training better than group fitness for beginners over 40?",
     "The research supports coached, progressive lifting. A beginner learns faster with someone watching and adjusting the load. That is the case for private training. No study has compared private and group training directly in adults over 40, so a promise that it is proven would be overselling the evidence."),
    ("How long before I would notice a difference from strength training?",
     "The supervision study ran 12 weeks and saw strength differences by then. Most clients notice changes in energy, strength and body composition within 8 to 12 weeks of consistent training."),
    ("Does group fitness count after 40?",
     "Quality varies. The question is how much individual attention your reps get. A small group with a coach who sees every set can work. A crowded class where no one adjusts your load is a different situation."),
    ("What is the first step at Fig Performance?",
     "A free in-person consult that includes an InBody body composition scan. You get a baseline for muscle mass and body fat before the program starts, so progress is tracked in numbers."),
]

html = page(
    SLUG,
    "Private vs Group Fitness After 40: What the Research Shows | Fig Performance",
    "What the supervision research says about private training vs group fitness for adults over 40. One study, two key findings, and what it means for training in Placentia.",
    "Private Training vs Group Fitness After 40: What the Research Actually Shows",
    "Fitness After 40", "Research Review",
    "What one controlled trial found, where the evidence runs out, and what matters most.",
    [("what-research", "What the supervision research found"), ("home-training", "Does home training work?"),
     ("individual-not-age", "What matters more than the format"), ("placentia", "How it works at Fig Performance"),
     ("serve", "Who we work with")],
    body, faqs, "Private Training vs Group Fitness After 40", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
