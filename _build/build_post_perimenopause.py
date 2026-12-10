"""Article: Perimenopause and strength training in Placentia."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "perimenopause-strength-training-placentia"

body = f"""<p class="legal-intro">Perimenopause starts, on average, in the mid-40s, though for some women it begins earlier. The transition can run several years before the final menstrual period. For many women, it's the point where fat accumulates faster, muscle becomes harder to maintain, and energy becomes less predictable.</p>

<p>Strength training is one of the most well-studied interventions for the physiological changes of perimenopause. It doesn't stop the transition, but it changes what your body does during it and what you have on the other side.</p>

<h2 id="what-changes">What changes during perimenopause</h2>
<p>Estrogen fluctuates during perimenopause before declining permanently after menopause. Those fluctuations affect muscle protein synthesis, bone density, fat distribution, sleep, insulin sensitivity, and mood. The result is a body that responds differently to the same effort that worked in your 30s.</p>
<p>Fat tends to shift toward the abdomen during perimenopause. Bone density loss accelerates. Muscle mass declines faster than before 40 if you're not actively working against it. These are not signs that something is broken. They're the biology of the transition, and they respond to the right training stimulus.</p>

{stats([("3-5 years", "average length of the perimenopause transition"), ("1-2% per year", "bone density loss rate during perimenopause"), ("2026 review", "126 studies, 4,019 women on strength training benefits for women over 50")])}

<h2 id="what-training-does">What strength training does during perimenopause</h2>
<p>Progressive resistance training preserves and builds muscle tissue even as estrogen declines. It's one of the few interventions with consistent evidence for maintaining muscle mass through the perimenopausal transition.</p>
<p>Bone responds to load. High-impact and heavy resistance exercise is among the most effective stimuli for maintaining bone mineral density. The LIFTMOR trial, a supervised program of 30 minutes twice a week, produced measurable spine and hip bone density improvements in postmenopausal women over eight months. The loading matters more than the duration.</p>
<p>Strength training also builds muscle around the joints and supports body composition through the metabolic changes of perimenopause. It won't eliminate the hormonal transition, but it changes what that transition does to your body.</p>

{callout("What a program for perimenopause looks like", "Research-backed framework", [
    "2 to 3 strength sessions per week, full body or upper/lower split",
    "Compound movements: squat and hinge patterns, press, row",
    "Progressive overload: add reps or weight over time, track it",
    "Protein: 0.7 to 1.0 g per pound of body weight, every day",
    "Sleep and recovery: 7 to 9 hours, treated as a training variable"
])}

<h2 id="adriana">What it looks like in practice</h2>
<p>Adriana, 48, came to Fig Performance in a period of significant body composition change. In her first month of structured one-on-one training with nutrition guidance, she lost 10 pounds. The scale moved, but the program was designed around body composition, not weight: her InBody scan tracked the breakdown of fat loss versus muscle retention throughout.</p>

{pullquote("The scale isn't the right tool. Body composition tells you what's actually happening.")}

<h2 id="program-design">Why private training works here</h2>
<p>Perimenopause is not one experience. Sleep disruption varies, energy is not consistent, joint sensitivity fluctuates. A group class runs at one pace regardless of how you're doing that week. A private program adjusts.</p>
<p>At Fig Performance, sessions are private, one on one, 50 minutes with Dan Figueroa — ACSM certified personal trainer and Precision Nutrition Level 1 certified nutrition coach. The program changes every four to six weeks so the body doesn't plateau. InBody scans every 30 days track body composition in numbers: muscle mass, body fat, where both are sitting.</p>
<p>Red light therapy and vibration therapy are included in semi-private sessions and available to all clients. Red light therapy accelerates cellular repair and reduces post-session soreness. Vibration therapy clears metabolic waste from muscle tissue and reduces stiffness. Both matter when recovery is slower and you're managing more than just training.</p>

<h2 id="nutrition">The nutrition side</h2>
<p>Protein is the most important nutritional variable during perimenopause. Muscle protein synthesis becomes less efficient with declining estrogen, which means you need more dietary protein to maintain the same anabolic signal. Dan's target for most clients is 0.7 to 1.0 g per pound of body weight daily, spread across meals, not stacked into one.</p>
<p>Dan's nutrition philosophy is 80/20: about 80 percent nutrient-dense food, 20 percent food you enjoy. It's sustainable, and sustainability is what makes the difference over the years the transition spans.</p>

<h2 id="start">Get started</h2>
<p>Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia. Personal training runs $60 to $90 a session. The free in-person consult includes an InBody scan and a conversation about your program, your goals, and your situation. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon.</p>
{CTA}"""

faqs = [
    ("Does strength training help during perimenopause?",
     "Yes. Progressive resistance training is well supported for maintaining muscle mass, slowing bone density loss, and improving body composition during the perimenopausal transition. The hormonal changes of perimenopause reduce the efficiency of muscle protein synthesis, which makes consistent training more important, not less."),
    ("How often should I strength train during perimenopause?",
     "Two to three sessions a week of full-body or upper/lower resistance training is well supported. Progressive overload matters: the program should get harder over time, not stay the same. Dan designs programs at Fig Performance that change every four to six weeks so the body continues responding."),
    ("Does strength training affect bone density during perimenopause?",
     "Yes. Heavy resistance training and high-impact exercise are among the most effective stimuli for maintaining bone mineral density. Bone responds to load. Walking and swimming do not load bone enough to build it. A supervised strength training program is a meaningful tool for perimenopausal bone health."),
    ("What is an InBody scan and how does it help?",
     "An InBody body composition scan reads your muscle mass and body fat by region. During perimenopause, the scale often stays similar while body composition shifts — fat increases, muscle decreases. The InBody makes those changes visible in numbers so the program can target what's actually happening."),
    ("How much protein do I need during perimenopause?",
     "Research supports 0.7 to 1.0 g per pound of body weight daily during perimenopause. Estrogen decline reduces the efficiency of muscle protein synthesis, so adequate protein intake becomes more important. Dan designs nutrition plans around foods clients already eat, targeting protein at every main meal."),
    ("Where is Fig Performance in Placentia?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia, behind the Sherwin-Williams. We serve clients from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and Villa Park. The free consult includes an InBody scan."),
]

html = page(
    SLUG,
    "Perimenopause and Strength Training in Placentia | Fig Performance",
    "Strength training during perimenopause preserves muscle, slows bone loss, and supports body composition. Private training in Placentia with InBody tracking. Free consult.",
    "Perimenopause and Strength Training: What the Research Says and What to Do",
    "Women's Health After 40", "Perimenopause Strength Training",
    "How the body changes in perimenopause, and why strength training is the most effective response.",
    [("what-changes", "What changes during perimenopause"), ("what-training-does", "What strength training does"),
     ("adriana", "What it looks like in practice"), ("program-design", "Why private training works here"),
     ("nutrition", "The nutrition side"), ("start", "Get started")],
    body, faqs, "Perimenopause Strength Training", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
