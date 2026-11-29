"""Article: Creatine after 40. DRAFT for Dan's review (Nov 28 2026), preview branch only.
Sources checked on PubMed: Sharifian 2025 (doi 10.1186/s11556-025-00384-9), Burke 2023
(doi 10.3390/nu15092116), Wang 2024 (doi 10.3390/nu16213665)."""
from build_pages import page, SITE, CTA, callout, stats

DATE = "2026-11-28"
SLUG = "creatine-after-40"

body = f"""<p class="legal-intro">Creatine is one of the most studied supplements in fitness, and it is now showing up in every feed aimed at adults over 40. Does it work at our age, and is it worth the money? Short answer: it helps a little when you are already lifting, it will not replace training, and most of the research was done on younger men. Here is what the studies actually found.</p>

<h2 id="works">Does creatine work after 40?</h2>
<p>A 2025 review pooled 20 trials with 1,093 older adults, about two thirds of them women. Taking creatine while exercising raised the heaviest weight people could lift by about 2 kg and lowered body fat percentage by about half a point, compared with exercise plus a placebo (<a href="https://doi.org/10.1186/s11556-025-00384-9" target="_blank" rel="noopener noreferrer">Sharifian et al., 2025</a>). Those are real but modest gains. Total bone density did not change in a way the researchers could detect.</p>
<p>In other words, creatine plus a training program beat the training program alone, by a small margin. The training did most of the work.</p>

<h2 id="muscle">Will it build muscle?</h2>
<p>Slightly. A 2023 meta-analysis looked at 10 trials that measured muscle size directly with MRI, CT or ultrasound. The pooled effect was very small, and the range of likely results touched zero. Muscle thickness differed by only about 0.1 to 0.16 cm between creatine and placebo groups, and the benefit looked a little smaller in older adults than in younger ones (<a href="https://doi.org/10.3390/nu15092116" target="_blank" rel="noopener noreferrer">Burke et al., 2023</a>).</p>
{callout("What the research says", "Creatine plus lifting, compared with lifting alone", ["Strength: a small gain in older adults", "Body fat: a small drop of about half a percentage point", "Muscle size: very small, may be close to zero", "Bone density: no clear change"])}

<h2 id="evidence">What the studies do not tell us</h2>
<ul>
  <li><strong>Most subjects were younger men.</strong> A 2024 review of adults under 50 covered 23 studies, almost all of them with men. Women showed no significant strength gain in that review, but only about 50 women were studied (<a href="https://doi.org/10.3390/nu16213665" target="_blank" rel="noopener noreferrer">Wang et al., 2024</a>).</li>
  <li><strong>Results vary a lot between trials.</strong> The effects above are averages.</li>
  <li><strong>Trials are short.</strong> Most last weeks to months, not years.</li>
</ul>
{stats([("20", "trials in the older adult review"), ("1,093", "older adults studied"), ("About 2 kg", "extra lift with creatine and training")])}

<h2 id="who">Who might consider it</h2>
<p>Creatine makes the most sense for someone who already lifts two to three times a week, eats enough protein and wants a small extra edge. If you are not training yet, start there. No supplement makes up for a program, and the same is true for protein, which matters more. See <a href="/how-much-protein-after-40">how much protein you need after 40</a> before you buy anything.</p>
<p>If you have kidney disease, take prescription medication or are pregnant, talk with your doctor first. Doses and product quality vary, and this page is not a recommendation to start any supplement.</p>

<h2 id="training">What matters more than a supplement</h2>
<p>Lifting heavy enough, regularly, with a plan that gets harder over time, is what protects and builds muscle after 40. If you want help with that, <a href="/personal-training-placentia">personal training in Placentia</a> is built around exactly that, and the <a href="/inbody-scan-placentia">InBody scan</a> shows whether your muscle is going up or down. For the bigger picture, read about <a href="/muscle-loss-after-40">muscle loss after 40</a> or go back to the <a href="/fitness-after-40">fitness after 40 guide</a>.</p>
<p>Fig Performance is run by Coach Dan Figueroa, an ACSM certified personal trainer and a Precision Nutrition Level 1 certified nutrition coach. He is not a registered dietitian or a doctor, and this page is general information, not medical advice.</p>
{CTA}"""

faqs = [
    ("Is creatine safe after 40?",
     "For most healthy adults the research has not shown major problems, but safety depends on your health. If you have kidney disease or take medication, ask your doctor before starting."),
    ("How long until creatine works?",
     "The trials ran for weeks to months, and the gains were small. Expect a modest change in strength alongside consistent lifting, not a quick transformation."),
    ("Does creatine work for women over 40?",
     "Older adults in the 2025 review were about two thirds women, and the combined result was a small benefit. Studies of younger adults include very few women, so the evidence is thinner."),
    ("Will creatine help me lose fat?",
     "Only a little. The older adult review found about a half point drop in body fat percentage with creatine and exercise. Training, protein and your overall eating matter far more."),
    ("Do I need creatine to build muscle?",
     "No. Lifting with progressive overload and enough protein builds muscle without it. Creatine is an optional small add-on."),
]

html = page(
    SLUG,
    "Creatine After 40: What Research Shows | Fig Performance",
    "Does creatine work after 40? What 3 recent meta-analyses found on strength, muscle and body fat in adults, plus who should skip it. Placentia, CA coach.",
    "Creatine After 40: What the Research Shows",
    "Fitness after 40", "Does Creatine Work After 40?",
    "What the latest research says about strength, muscle and body fat, and who it is for.",
    [("works", "Does it work?"), ("muscle", "Will it build muscle?"), ("evidence", "What studies miss"),
     ("who", "Who might consider it"), ("training", "What matters more")],
    body, faqs, "Creatine after 40", kind="article", published=DATE, updated=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
