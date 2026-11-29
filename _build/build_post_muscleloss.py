"""Article: Muscle loss after 40. DRAFT for Dan's review (Nov 28 2026), preview branch only.
Sources checked on PubMed: Xu 2025 (doi 10.3390/nu17091504), Zeng 2025 (doi 10.3389/fpubh.2025.1718720),
Naddafha 2026 (doi 10.1080/15502783.2026.2743880), Jiang and Villareal 2025 (doi 10.2337/dbi25-0001)."""
from build_pages import page, SITE, CTA, callout, stats

DATE = "2026-11-28"
SLUG = "muscle-loss-after-40"

body = f"""<p class="legal-intro">Muscle loss after 40 is real, but it is not a sentence. Sarcopenia is the medical term for losing muscle mass and strength with age, and it affects how you move, how your body handles fat and how independent you stay later on. The research is clear on what slows it down: lifting weights, enough protein and staying active. Here is what recent studies found.</p>

<h2 id="lifting">Lifting is the main tool</h2>
<p>A 2025 review pooled 29 randomized trials with 1,622 middle-aged and older adults who had both excess fat and low muscle. Exercise lowered body fat percentage by about 2.8 points and waist size by about 2 cm. It also raised grip strength by about 2.4 kg and walking speed by about 0.19 meters per second. Programs that mixed resistance and aerobic work did better than resistance alone for fat loss and function (<a href="https://doi.org/10.3390/nu17091504" target="_blank" rel="noopener noreferrer">Xu et al., 2025</a>).</p>
<p>A separate review of 11 studies in women over 60 reached a similar answer. Resistance training was the most consistent way to add lean mass and strength, and adding supplements did not give a clear extra benefit (<a href="https://doi.org/10.3389/fpubh.2025.1718720" target="_blank" rel="noopener noreferrer">Zeng et al., 2025</a>).</p>
{callout("What helped most", "Findings from the 29 trial review", ["Body fat percentage: down about 2.8 points", "Grip strength: up about 2.4 kg", "Walking speed: up about 0.19 m/s", "Mixed training beat resistance alone for fat and function"])}

<h2 id="protein">Protein supports the lifting</h2>
<p>A 2026 review of body recomposition, meaning gaining muscle while losing fat, found that progressive resistance training with higher protein intake is the most consistent strategy. The ranges discussed were about 1.6 to 2.4 grams per kilogram a day. The authors also noted that gains are still possible in older adults when training is supervised and protein is enough (<a href="https://doi.org/10.1080/15502783.2026.2743880" target="_blank" rel="noopener noreferrer">Naddafha et al., 2026</a>). Most people do not need the top of that range, so see our guide on <a href="/how-much-protein-after-40">how much protein you need after 40</a> to find a sensible number for you.</p>

<h2 id="weightloss">Losing weight without losing muscle</h2>
<p>Cutting calories alone lowers lean mass and bone density along with fat. A 2025 clinical review explains that progressive resistance training during weight loss reduces that loss, and that combining resistance and aerobic training gives the best results for body composition and function (<a href="https://doi.org/10.2337/dbi25-0001" target="_blank" rel="noopener noreferrer">Jiang and Villareal, 2025</a>). The same reasoning applies if you take a GLP-1 medication. Read <a href="/glp-1-muscle-loss">how to protect muscle on a GLP-1</a> for details.</p>
{stats([("29", "trials in the main review"), ("1,622", "adults studied"), ("2 days a week", "minimum resistance training guideline")])}

<h2 id="measure">How to know if you are losing muscle</h2>
<p>The scale cannot tell you. A body composition scan can show muscle and fat separately, so you can see whether the weight you lose is fat. An <a href="/inbody-scan-placentia">InBody scan</a> is one way to track this, and our <a href="/body-composition-glossary">body composition glossary</a> explains the terms. If muscle is dropping while the scale drops, that is the signal to eat more protein and train harder.</p>

<h2 id="start">Where to start</h2>
<p>Two days a week of resistance work covering your major muscle groups is the minimum the World Health Organization suggests, and that line comes from the same clinical review above. Add walking or other cardio, and keep protein steady across your meals. If you want a plan, start with the guide for <a href="/strength-training-for-women-over-40">women over 40</a> or <a href="/workout-plan-for-men-over-40">men over 40</a>, or go to <a href="/personal-training-placentia">personal training in Placentia</a> for one on one coaching. The <a href="/fitness-after-40">fitness after 40 guide</a> has the full picture.</p>
<p>Fig Performance is run by Coach Dan Figueroa, an ACSM certified personal trainer and a Precision Nutrition Level 1 certified nutrition coach. He is not a registered dietitian or a doctor. This page is general information, not medical advice. If you have a medical condition, check with your doctor before changing your training or eating.</p>
{CTA}"""

faqs = [
    ("What is sarcopenia?",
     "Sarcopenia is the gradual loss of muscle mass and strength that comes with age. It can start in midlife, and it is linked to weaker function and a higher chance of falls later."),
    ("Can you rebuild muscle after 40?",
     "Yes. Studies of middle-aged and older adults show that resistance training adds strength and lean mass, especially with enough protein and good recovery."),
    ("How often should I lift to keep muscle?",
     "The World Health Organization suggests resistance training for major muscle groups on at least 2 days a week. Many people do better with 2 to 3 sessions that get harder over time."),
    ("Is cardio enough to stop muscle loss?",
     "Cardio helps your heart and fat loss, but resistance training is the main tool for muscle. The best results in the research came from combining both."),
    ("Do supplements prevent muscle loss?",
     "In the reviews above, supplements added little beyond exercise. Training and enough protein from food come first."),
]

html = page(
    SLUG,
    "Muscle Loss After 40: What Research Shows | Fig Performance",
    "How to slow muscle loss after 40 with lifting, protein and cardio. What recent research found and where to start, from a Placentia, CA personal trainer.",
    "Muscle Loss After 40: What the Research Shows",
    "Fitness after 40", "How to Stop Muscle Loss After 40",
    "What recent studies found about lifting, protein and holding onto muscle as you age.",
    [("lifting", "Lifting is the main tool"), ("protein", "Protein supports it"), ("weightloss", "Losing weight, not muscle"),
     ("measure", "How to measure it"), ("start", "Where to start")],
    body, faqs, "Muscle loss after 40", kind="article", published=DATE, updated=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
