"""Article: Strength training and high blood pressure research."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "strength-training-high-blood-pressure-over-40"

AHA = "https://www.heart.org/en/healthy-living/fitness/fitness-basics/strength-and-resistance-training-exercise"
CORNELISSEN = "https://pubmed.ncbi.nlm.nih.gov/21659143/"
GORDON = "https://pubmed.ncbi.nlm.nih.gov/15090095/"
CDC = "https://www.cdc.gov/bloodpressure/about.htm"
PESCATELLO = "https://journals.lww.com/acsm-msse/Fulltext/2004/03000/Exercise_and_Hypertension.26.aspx"

def a(href, text):
    return f'<a href="{href}" target="_blank" rel="noopener noreferrer">{text}</a>'

body = f"""<p class="legal-intro">High blood pressure is one of the most common health conditions in adults over 40, and one of the most underestimated. It doesn't hurt. It doesn't slow you down in any obvious way. It accumulates. The {a(CDC, "CDC estimates")} that nearly half of American adults have hypertension, and the majority don't have it controlled. Strength training has clear evidence behind it as one of the lifestyle interventions that moves the numbers.</p>

<p>This is what the research shows about strength training and blood pressure, and what it looks like in practice at a private training studio in Placentia, CA, with doctor approval.</p>

<h2 id="what-research-shows">What the research shows</h2>
<p>A landmark meta-analysis by {a(CORNELISSEN, "Cornelissen and Smart (2013)")} reviewed 93 randomized controlled trials and found that aerobic training reduced systolic blood pressure by an average of 3.5 mmHg and diastolic by 2.5 mmHg in people with elevated blood pressure. Dynamic resistance (strength) training reduced systolic by 1.8 mmHg and diastolic by 3.2 mmHg. Both are meaningful reductions at a population level.</p>
<p>The {a(PESCATELLO, "American College of Sports Medicine position stand on exercise and hypertension")} recommends that adults with hypertension perform most days of the week aerobic exercise supplemented by resistance training two to three days a week. The two modalities work through different mechanisms and produce additive effects when combined.</p>
<p>The {a(AHA, "American Heart Association")} supports resistance training as part of a comprehensive exercise program for cardiovascular health. Dynamic resistance training, the kind performed with weights rather than isometric holds, produces the most favorable results for blood pressure.</p>
<p>Strength training also addresses several of the upstream contributors to hypertension: insulin resistance, body fat, arterial stiffness, and sympathetic nervous system overactivation. It's not a drug replacement, but the evidence is clear that it's one of the most accessible lifestyle levers available.</p>

{stats([("3.5 mmHg", "average systolic reduction from aerobic training"), ("3.2 mmHg", "average diastolic reduction from resistance training"), ("48%", "of American adults have hypertension (CDC)")])}

<h2 id="mechanisms">How strength training affects blood pressure</h2>
<p>Strength training lowers blood pressure through several mechanisms. The acute response during exercise is a significant rise in blood pressure, which is temporary and expected. Over time, regular training produces adaptations that lower resting blood pressure.</p>
<p>Vascular stiffness decreases with regular resistance training. Arterial walls become more compliant, which reduces the pressure the heart works against. {a(GORDON, "Gordon et al.")} found reduced arterial stiffness in hypertensive adults after a strength training program.</p>
<p>Sympathetic nervous system activity, which drives blood pressure elevation in response to stress, decreases in regular exercisers. This is the same mechanism that reduces the cortisol stress response in trained individuals.</p>
<p>Body composition improvements reduce blood pressure through adipose tissue reduction, improved insulin sensitivity, and reduced inflammation, all of which are contributors to sustained hypertension. Fat mass reduction produces blood pressure reduction even without changes in medication.</p>
<p>The InBody scan at Fig Performance tracks visceral fat level directly. Visceral fat is the metabolically active fat most strongly linked to cardiovascular risk and hypertension. Dan's target for clients is a visceral fat level under 6.</p>

{callout("What strength training does for blood pressure", "The mechanisms", [
    "Reduces arterial stiffness over time",
    "Lowers resting sympathetic nervous system activity",
    "Reduces visceral fat, a primary driver of hypertension",
    "Improves insulin sensitivity, which reduces vascular inflammation",
    "Combined with aerobic training, produces additive blood pressure reduction"
])}

<h2 id="training-safely">Training safely with high blood pressure</h2>
<p>People with high blood pressure can and do train safely with appropriate modifications. Talk to your doctor before starting a strength program if your blood pressure is uncontrolled or if you're on blood pressure medications, since some medications affect heart rate response to exercise.</p>
<p>Dan builds programs around what clients can do safely. For anyone with cardiovascular considerations, that means starting with moderate loads, controlled breathing through every repetition (never holding the breath, which spikes blood pressure), and intensity that stays within safe ranges. Progress is slow and deliberate. The program doesn't skip any of this.</p>
<p>The free consult at Fig Performance is a conversation, not a sales pitch. If Dan's program isn't the right fit for where someone is medically, he says so.</p>

{pullquote("Strength training is not a blood pressure medication. It is one of the most accessible lifestyle interventions that moves the numbers.")}

<h2 id="start">Starting a program</h2>
<p>Fig Performance is a private one-on-one personal training studio at 1284 E. Yorba Linda Blvd in Placentia. Dan Figueroa, ACSM certified personal trainer and Precision Nutrition Level 1 certified nutrition coach, designs every program. No group classes, no waiting for equipment.</p>
<p>Personal training runs $60 to $90 a session, billed weekly or monthly. The free in-person consult includes an InBody body composition scan. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon.</p>
{CTA}"""

faqs = [
    ("Can strength training lower blood pressure?",
     f"Research supports dynamic resistance training as a blood pressure-lowering intervention. A 2013 meta-analysis of 93 trials found average systolic reductions of around 1.8 mmHg and diastolic reductions of around 3.2 mmHg from resistance training in people with elevated blood pressure. The American College of Sports Medicine recommends combining aerobic and resistance training for hypertension management. Talk to your doctor before starting a program."),
    ("Is strength training safe with high blood pressure?",
     "With appropriate modifications, yes. The key factors are controlled breathing through every repetition, moderate starting loads, and working within safe intensity ranges. Some blood pressure medications affect exercise heart rate response, so a conversation with your doctor before starting is important. At Fig Performance, programs for anyone with cardiovascular considerations are built conservatively and progress slowly."),
    ("What type of exercise is best for high blood pressure?",
     "The American College of Sports Medicine recommends most days of aerobic exercise combined with resistance training two to three days a week for adults with hypertension. The two types work through different mechanisms and produce additive effects. Dynamic resistance training (weights, not isometric holds) produces the most favorable blood pressure results of the strength training types."),
    ("How long does it take strength training to lower blood pressure?",
     "Studies typically see measurable blood pressure reductions after 8 to 12 weeks of consistent training. The magnitude depends on starting blood pressure, training consistency, and other lifestyle factors including diet and sleep. Reductions are modest but meaningful, and they add to the effect of aerobic training when both are done consistently."),
    ("Does weight loss from training reduce blood pressure?",
     "Yes. Fat mass reduction, particularly visceral fat, is one of the most reliable non-pharmacological blood pressure interventions. The InBody scan at Fig Performance tracks visceral fat level every month. Improvements in body composition typically produce improvements in blood pressure and metabolic markers over the same timeframe."),
    ("Where is Fig Performance?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia. We serve clients from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County."),
]

html = page(
    SLUG,
    "Strength Training and High Blood Pressure Over 40 | Fig Performance",
    "What the research shows about strength training and blood pressure after 40. Private training in Placentia with doctor-approved programs. Free consult.",
    "Strength Training and High Blood Pressure Over 40: What the Research Shows",
    "Research", "Strength Training and High Blood Pressure",
    "The research on resistance training and hypertension, and what it looks like in practice.",
    [("what-research-shows", "What the research shows"), ("mechanisms", "How strength training affects blood pressure"),
     ("training-safely", "Training safely with high blood pressure"), ("start", "Starting a program")],
    body, faqs, "Strength Training High Blood Pressure Over 40", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
