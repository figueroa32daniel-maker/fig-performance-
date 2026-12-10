"""Article: Protein for muscle after 40 from 74-trial analysis."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "protein-build-muscle-after-40-research"

body = f"""<p class="legal-intro">In a 2022 analysis of 74 randomized trials, raising daily protein intake helped people doing resistance training gain a small amount of lean mass. The benefit showed up at 1.2 to 1.59 grams per kilogram per day in adults 65 and older, and at 1.6 grams per kilogram or more in younger adults.</p>

<h2 id="what-74-trials-found">What 74 trials found</h2>
<p>Researchers pooled 74 randomized trials in healthy, non-obese adults. Raising daily protein intake increased lean mass in people who were resistance training (standardized mean difference 0.22, moderate level of evidence). Lower-body strength gains were slightly higher at 1.6 grams per kilogram or more, though the evidence for that was rated low (<a href="https://doi.org/10.1002/jcsm.12922">Journal of Cachexia, Sarcopenia and Muscle, 2022</a>).</p>
<p>Important: most of the trials tested extra protein while people were resistance training. The finding applies to that combination. The analysis does not show what protein does for someone who is not lifting.</p>

{stats([("74 trials", "pooled in the 2022 analysis"), ("1.6 g/kg/day", "where the benefit showed up in adults under 65"), ("SMD 0.22", "lean mass increase, moderate certainty")])}

<h2 id="numbers">What the numbers look like in pounds</h2>
<p>Multiply your weight in pounds by 0.45 to get kilograms, then multiply by 1.6. For a 180-pound adult under 65, that is at least about 131 grams a day. For a 150-pound woman, about 109 grams. Treat 1.6 grams per kilogram as where the benefit showed up in these trials, not as a ceiling.</p>

{callout("Practical protein targets from 74 trials", "By age and body weight", ["Adults 65 and older: about 1.2 to 1.59 g per kg per day", "Adults under 65: 1.6 g per kg per day and up", "150 lb: about 109 g per day", "180 lb: about 131 g per day", "210 lb: about 152 g per day"])}

<h2 id="type">Does the type of protein matter?</h2>
<p>A 2024 network meta-analysis compared different protein supplements in middle-aged and older adults doing resistance training (<a href="https://doi.org/10.3390/nu16070941">Nutrients, 2024</a>). For people who struggle to reach their number from food, a shake is a practical tool. It is not required. Food sources work. The gap for most people is not which protein they eat but whether they hit the number consistently.</p>

{pullquote("Catching up at dinner rarely works. Distribute protein across all three meals.")}

<h2 id="hitting-the-number">How to hit the number</h2>
<p>Anchor every meal with a palm or two of protein: eggs, Greek yogurt, chicken, beef, fish, cottage cheese, legumes. Breakfast is where most people fall short, and catching up at dinner is harder than spreading the grams across meals. Dan's <a href="/meal-plan-for-weight-loss">free meal plan</a> lays out a full day with examples. Nutrition coaching is included with private training at Fig Performance, and the plan is built around foods you already eat.</p>

<h2 id="placentia">Working with a coach near Brea and Fullerton</h2>
<p>Fig Performance is in Placentia at 1284 E Yorba Linda Blvd, a few minutes from <a href="/personal-trainer-brea">Brea</a> and <a href="/personal-trainer-fullerton">Fullerton</a>. Every new client starts with an <a href="/inbody-scan-placentia">InBody body composition scan</a> so the nutrition plan starts from actual muscle mass and body fat numbers, not estimates.
{CTA}"""

faqs = [
    ("How much protein do you need to build muscle after 40?",
     "A 2022 analysis of 74 trials found the benefit for lean mass in adults under 65 showed up at 1.6 grams per kilogram of body weight per day. For adults 65 and older, the range was 1.2 to 1.59 grams per kilogram. For a 180-pound adult, 1.6 g/kg is about 131 grams a day."),
    ("Does high protein help with fat loss after 40?",
     "The 74-trial analysis focused on lean mass in people doing resistance training. Protein also affects satiety, which supports staying in a calorie deficit. The stronger evidence is for maintaining muscle while losing fat."),
    ("Is a protein shake necessary after 40?",
     "No. A shake is a practical tool if food alone leaves you short. Food sources work. The main challenge for most people is reaching their daily target consistently, not which source they use."),
    ("Is high protein safe with one kidney or kidney disease?",
     "Talk to your doctor. The analysis was done in healthy, non-obese adults. If you have kidney disease, your protein target should come from your medical team, not a population study."),
    ("Can protein alone build muscle after 40?",
     "In the trials reviewed, the lean mass gains came with resistance training. Protein alone, without lifting, is not what the analysis showed to work."),
]

html = page(
    SLUG,
    "Protein for Muscle After 40: What 74 Trials Found | Fig Performance",
    "A 2022 analysis of 74 randomized trials found how much protein helps adults over 40 build lean mass. Practical numbers by body weight. Coach Dan, Placentia.",
    "How Much Protein Do You Need to Build Muscle After 40? What 74 Trials Found",
    "Research Review", "Protein and Muscle After 40",
    "Practical targets from 74 randomized trials, by weight and age group.",
    [("what-74-trials-found", "What 74 trials found"), ("numbers", "What the numbers look like in pounds"),
     ("type", "Does the type of protein matter?"), ("hitting-the-number", "How to hit the number"),
     ("placentia", "Working with a coach near Brea and Fullerton")],
    body, faqs, "Protein to Build Muscle After 40", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
