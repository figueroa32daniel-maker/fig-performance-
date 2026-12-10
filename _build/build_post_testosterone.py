"""Article: Testosterone and strength training for men over 40 in Placentia."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "testosterone-strength-training-men-over-40"

body = f"""<p class="legal-intro">Testosterone declines gradually after 30, and the effect compounds through your 40s and 50s. For most men, the symptoms don't announce themselves clearly. The weight goes on a little easier, the muscle comes back a little slower, and energy is less consistent than it used to be.</p>

<p>What most men don't realize: strength training is one of the best-studied tools for supporting natural testosterone production. The relationship isn't magic, and it isn't a replacement for a conversation with your doctor, but the evidence is clear and the mechanism is well understood.</p>

<h2 id="decline">What happens after 40</h2>
<p>Testosterone production peaks in the late teens and early 20s, then drops about 1 percent a year from roughly age 30. By 40, most men have lost 10 to 15 percent of their peak. By 50, that doubles. The drop isn't catastrophic for most men, but it shifts the body's default setting: toward fat storage, away from muscle retention, and toward slower recovery.</p>
<p>Cortisol compounds it. Sustained work stress, poor sleep, and high-volume low-reward activity all raise cortisol, which works against testosterone. The relationship between the two hormones is roughly oppositional: chronic cortisol elevation suppresses testosterone production.</p>

{stats([("~1%/year", "approximate testosterone decline from age 30"), ("6-8 weeks", "time to see hormonal changes from resistance training"), ("3x/week", "training frequency supported by the research")])}

<h2 id="training-effect">How strength training affects testosterone</h2>
<p>Resistance training stimulates an acute testosterone response in the hours after a session. Over weeks and months of consistent training, it supports the body's hormonal environment more broadly by reducing body fat (particularly visceral fat, which converts testosterone to estrogen), improving insulin sensitivity, and reducing baseline cortisol.</p>
<p>The effect is not unlimited. Training volume that becomes chronically stressful has the opposite effect. Overtraining raises cortisol and suppresses recovery hormones. The goal is enough stimulus to drive adaptation without exceeding your capacity to recover.</p>
<p>Compound movements trained with significant load produce the strongest acute response: squat patterns, deadlift patterns, presses, rows. Isolation work has its place in a program but doesn't drive the same systemic effect.</p>

{callout("What the research supports", "Strength training for men over 40", [
    "Compound movements: squat, deadlift, press, row patterns",
    "Moderate to heavy load: 70-85% of your max, 4-8 reps",
    "Three to four sessions a week with structured recovery",
    "Adequate protein: 0.7 to 1.0 g per pound of body weight",
    "Sleep prioritized: 7 to 9 hours for hormonal recovery"
])}

<h2 id="body-composition">The body composition link</h2>
<p>Body fat — particularly visceral fat, the fat stored around the organs — contains aromatase, an enzyme that converts testosterone to estrogen. The more visceral fat, the higher the conversion rate. Reducing body fat directly improves the hormonal environment, independent of anything else.</p>
<p>This is why body composition measurement matters for men over 40. A scale tells you weight. An InBody body composition scan reads muscle mass and body fat by region, including visceral fat. At Fig Performance, every client starts with an InBody scan and re-scans every 30 days. The data drives the program, not how you feel on a given week.</p>

{pullquote("The same program that builds muscle also improves the hormonal environment. That's not an accident.")}

<h2 id="jonathan">What it looks like in practice</h2>
<p>Jonathan, 43, came in with a stiff back, shoulder pain, and a history of letting training slide. He'd quit golf because bending over hurt. After 90 days of structured private training at Fig Performance, he was Jefferson curling 135 lb and back on the golf course.</p>
<p>His program wasn't complicated. It was consistent, progressive, and designed around what his body could actually handle at the start. The recovery tools helped: red light therapy to bring down post-session soreness, vibration therapy for stiffness and lymphatic clearance. He didn't have to feel wrecked after every workout to make progress.</p>

<h2 id="when-to-see-a-doctor">When to talk to your doctor</h2>
<p>If you have symptoms of clinically low testosterone — persistent fatigue, significant changes in mood, low libido, or difficulty building any muscle with consistent training — that's a conversation for your doctor. A simple blood panel checks your testosterone levels, and if the numbers are genuinely low, there are medical options.</p>
<p>Strength training supports your hormonal environment. It doesn't replace medical treatment when medical treatment is what you need.</p>

<h2 id="program">Starting a program</h2>
<p>Fig Performance is a private one-on-one training studio in Placentia. Dan Figueroa, ACSM certified personal trainer and Precision Nutrition Level 1 certified nutrition coach, designs every program. No group classes, no waiting for equipment.</p>
<p>Personal training runs $60 to $90 a session, billed weekly or monthly. The free in-person consult includes an InBody scan. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon. Early morning spots fill first.</p>
{CTA}"""

faqs = [
    ("Does strength training increase testosterone in men over 40?",
     "Resistance training produces an acute testosterone response after each session and supports the hormonal environment over time by reducing body fat, improving insulin sensitivity, and lowering baseline cortisol. The effect is real but not unlimited, and it works within your body's natural range, not beyond it."),
    ("What type of training is best for testosterone after 40?",
     "Compound movements trained at moderate to heavy loads — squats, deadlifts, presses, rows — produce the strongest hormonal response. Three to four sessions a week with adequate recovery is well supported. Overtraining raises cortisol and reverses the effect."),
    ("Why does belly fat affect testosterone levels?",
     "Visceral fat, stored around the organs, contains aromatase, an enzyme that converts testosterone to estrogen. Higher body fat means higher conversion. Strength training combined with a calorie-managed diet reduces visceral fat and improves the hormonal environment directly."),
    ("Should I see a doctor about testosterone before starting training?",
     "If you have symptoms of clinically low testosterone — persistent fatigue, significant mood changes, low libido — a blood panel is a good first step. Strength training supports natural production, but it doesn't replace medical treatment when levels are genuinely below normal."),
    ("What is an InBody scan and why does it matter for men over 40?",
     "An InBody body composition scan reads your muscle mass and body fat by region, including visceral fat. At Fig Performance, every client starts with a baseline scan and re-scans every 30 days so the program adjusts to real data, not guesses."),
    ("Where is Fig Performance located?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia. We serve clients from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County."),
]

html = page(
    SLUG,
    "Testosterone and Strength Training for Men Over 40 | Fig Performance",
    "Strength training supports natural testosterone production in men over 40. Private one-on-one training in Placentia. InBody tracking, red light therapy. Free consult.",
    "What Men Over 40 Should Know About Testosterone and Strength Training",
    "Fitness After 40", "Men's Strength Training",
    "How the hormonal environment changes after 40, and what training does about it.",
    [("decline", "What happens after 40"), ("training-effect", "How strength training affects testosterone"),
     ("body-composition", "The body composition link"), ("jonathan", "What it looks like in practice"),
     ("when-to-see-a-doctor", "When to talk to your doctor"), ("program", "Starting a program")],
    body, faqs, "Testosterone and Strength Training for Men Over 40", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
