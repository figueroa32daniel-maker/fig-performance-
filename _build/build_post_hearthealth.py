"""DRAFT (not approved): strength training and heart health. Do not merge or publish until Dan approves."""
import sys
from build_pages import page, SITE, CTA, callout

DATE = "2026-12-02"
SLUG = "strength-training-heart-health"
AHA = "https://doi.org/10.1161/CIR.0000000000001189"
MOMMA = "https://doi.org/10.1136/bjsports-2021-105061"
LIU = "https://doi.org/10.1249/MSS.0000000000001822"
EDW = "https://doi.org/10.1136/bjsports-2022-106503"

def a(u, t): return f'<a href="{u}" target="_blank" rel="noopener noreferrer">{t}</a>'

body = f"""<p class="legal-intro">Yes, strength training is good for your heart. The American Heart Association says resistance training is a safe and effective way to improve cardiovascular health in adults with and without heart disease ({a(AHA, "AHA scientific statement, 2023")}). You do not have to give up cardio. You just should not skip the weights.</p>

<h2 id="evidence">What the research shows</h2>
<p>A review of 16 prospective studies found that muscle-strengthening activity was linked to a 10 to 17 percent lower risk of death from any cause, cardiovascular disease, total cancer and diabetes ({a(MOMMA, "Momma 2022, British Journal of Sports Medicine")}). The benefit was biggest at about 30 to 60 minutes a week. These are observational studies, so they show a link, not proof of cause.</p>
<p>A study of 12,591 adults with an average age of 47 found that lifting once a week, or under an hour a week in total, was linked to roughly 40 to 70 percent lower risk of cardiovascular events than no lifting, independent of aerobic exercise ({a(LIU, "Liu 2019, Medicine and Science in Sports and Exercise")}). Lifting more than that did not lower risk further. More was not better.</p>

<h2 id="bp">Blood pressure</h2>
<p>A meta-analysis of 270 randomized trials with 15,827 people compared exercise types. Dynamic resistance training lowered resting blood pressure by about 4.6 points systolic and 3.0 diastolic. Isometric exercise, such as wall squats and hand grips, lowered it the most, about 8.2 systolic and 4.0 diastolic ({a(EDW, "Edwards 2023, British Journal of Sports Medicine")}).</p>
<p>If you take blood pressure medication or have been told your pressure is high, check with your doctor before changing your training. Straining and holding your breath can spike pressure, so we breathe through every rep.</p>

<h2 id="how">How much do you need?</h2>
<p>The AHA notes that fewer than one in three US adults gets the recommended two days a week of resistance training ({a(AHA, "AHA statement")}). Two full-body sessions a week is a solid target. The research above suggests the first hour a week does the most work.</p>
{callout("Start here", "A simple heart-friendly week", [
  "Two full-body strength days, 30 to 45 minutes each.",
  "Squat or leg press, a push, a pull and a hinge on each day.",
  "Stop each set with two or three good reps left.",
  "Add easy walking or cycling on the other days.",
  "Breathe out on the effort. Never hold your breath."])}

<h2 id="safe">Who should get cleared first</h2>
<p>Talk to your doctor before starting if you have known heart disease, uncontrolled high blood pressure, chest pain or dizziness with effort, or you have had a recent cardiac event. Everyone else can start light and build.</p>

{CTA}"""

faqs = [
 ("Is strength training good for your heart?", "Yes. The American Heart Association describes resistance training as safe and effective for cardiovascular health in adults with and without heart disease."),
 ("How often should I lift for heart health?", "Two days a week is the standard target. In one large study, even one session a week was linked to lower cardiovascular risk than none."),
 ("Does lifting weights lower blood pressure?", "On average, yes. A 270-trial meta-analysis found dynamic resistance training lowered resting blood pressure by about 4.6 over 3.0 points, and isometric work lowered it more."),
 ("Is cardio or strength training better for your heart?", "You need both. Studies of people who did both found lower risk than either alone, so combine them rather than choosing."),
 ("Can lifting weights be dangerous for my heart?", "For most people it is safe when you breathe through each rep and use a sensible load. If you have heart disease or very high blood pressure, get medical clearance first."),
]

html = page(SLUG,
  "Strength Training and Heart Health: The Research | Fig",
  "Is strength training good for your heart? What research says about lifting, blood pressure and cardiovascular risk, and how much you need each week.",
  "Strength Training and Heart Health: What the Research Says",
  "Fitness after 40", "Strength Training and Heart Health",
  "What the research says about lifting, blood pressure and your heart, and how much you actually need.",
  [("evidence","The research"),("bp","Blood pressure"),("how","How much"),("safe","Get cleared first")],
  body, faqs, "Strength Training and Heart Health", kind="article", published=DATE)

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else str(SITE / f"{SLUG}.html")
    open(out, "w").write(html); print("wrote", out, len(html))
