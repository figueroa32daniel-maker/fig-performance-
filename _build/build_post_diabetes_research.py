"""Article: Strength training and type 2 diabetes research."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "strength-training-type-2-diabetes-over-40"

ADA = "https://diabetes.org/diabetes/treatment-care/health-fitness/exercise"
SIGAL = "https://pubmed.ncbi.nlm.nih.gov/16929846/"
DUNSTAN = "https://pubmed.ncbi.nlm.nih.gov/12351479/"
CASTANEDA = "https://pubmed.ncbi.nlm.nih.gov/12351470/"
CDC_DM = "https://www.cdc.gov/diabetes/data/statistics-report/index.html"

def a(href, text):
    return f'<a href="{href}" target="_blank" rel="noopener noreferrer">{text}</a>'

body = f"""<p class="legal-intro">Strength training is not a treatment for type 2 diabetes, and nothing in this article should substitute for your doctor's guidance. What it is: one of the most evidence-supported lifestyle interventions for managing blood glucose, reducing insulin resistance, and improving body composition in adults with type 2 diabetes or prediabetes. The {a(ADA, "American Diabetes Association")} includes resistance training in its exercise recommendations for a reason.</p>

<p>Here's what the research shows, and what a strength program looks like in practice for adults over 40 with diabetes or metabolic concerns.</p>

<h2 id="scale">The scale of the problem</h2>
<p>The {a(CDC_DM, "CDC estimates")} that 37.3 million Americans have diabetes, with the large majority having type 2. Another 96 million have prediabetes. After 40, the risk increases significantly as insulin sensitivity naturally declines and body composition shifts toward more fat and less muscle without active intervention.</p>
<p>Type 2 diabetes is characterized by insulin resistance: the body's cells don't respond normally to insulin, so glucose accumulates in the blood. The contributing factors include excess visceral fat, sedentary behavior, and loss of muscle mass, all of which are directly modifiable through exercise.</p>

{stats([("37.3M", "Americans with diabetes (CDC)"), ("96M", "Americans with prediabetes (CDC)"), ("1-2%", "annual muscle loss per decade after 40 without training")])}

<h2 id="what-research-shows">What the research shows</h2>
<p>A landmark study by {a(SIGAL, "Sigal et al. in the Annals of Internal Medicine (2007)")} compared aerobic training, resistance training, and combined training in adults with type 2 diabetes. The combined group achieved the greatest reduction in HbA1c (the three-month average blood glucose marker) at 0.97 percentage points. The resistance-only group reduced HbA1c by 0.38 percentage points. The aerobic-only group reduced it by 0.51 percentage points. Both modalities work, and they work better together.</p>
<p>{a(DUNSTAN, "Dunstan et al.")} studied progressive resistance training in older adults with type 2 diabetes and found significant improvements in glycemic control and body composition over 12 months. The resistance training group also reduced their cardiovascular risk profile.</p>
<p>{a(CASTANEDA, "Castaneda et al.")} found that high-intensity progressive resistance training reduced HbA1c, reduced visceral fat, and reduced medication requirements in a controlled trial of adults with type 2 diabetes. The training was supervised and progressed systematically, which is a consistent feature of studies that show the largest effects.</p>

<h2 id="mechanisms">How strength training affects blood glucose and insulin sensitivity</h2>
<p>Muscle tissue is the largest site of insulin-stimulated glucose uptake in the body. When you have more muscle, you have more capacity to remove glucose from the bloodstream after meals. This is why muscle mass is so directly connected to metabolic health.</p>
<p>Strength training stimulates glucose uptake through two pathways: insulin-dependent (the normal pathway that improves with better insulin sensitivity) and insulin-independent (the contraction-stimulated GLUT4 pathway that works even with insulin resistance). The insulin-independent pathway is active during and immediately after exercise, which is why exercise reduces blood glucose in the short term regardless of insulin function.</p>
<p>Visceral fat reduction from strength training reduces insulin resistance over time. Visceral fat (fat stored around the organs) secretes inflammatory compounds that impair insulin signaling. As visceral fat declines, insulin sensitivity improves. The InBody scan at Fig Performance tracks visceral fat level monthly. Dan's target for clients is under 6.</p>

{callout("What strength training does for metabolic health", "The mechanisms", [
    "Increases muscle mass, the primary site of glucose uptake",
    "Stimulates insulin-independent glucose disposal during exercise",
    "Reduces visceral fat, which secretes insulin-disrupting inflammatory compounds",
    "Improves insulin sensitivity over time with consistent training",
    "Reduces HbA1c when combined with aerobic training"
])}

<h2 id="training-safely">Training with type 2 diabetes: what to know</h2>
<p>People with type 2 diabetes can and do train safely. The American Diabetes Association recommends that adults with diabetes check blood glucose before and after exercise, particularly when starting a new program, and understand how their medications interact with exercise-induced blood glucose changes.</p>
<p>Dan builds programs around what clients can do safely and in coordination with their medical team. For anyone with metabolic conditions, the program starts conservatively, monitors closely, and progresses deliberately. The InBody scan provides monthly data on body composition changes, and Dan adjusts the program based on that data.</p>
<p>The free consult at Fig Performance is a conversation. If someone's medical situation requires a different approach or medical clearance first, Dan says so directly.</p>

{pullquote("Muscle tissue is where blood sugar goes after meals. The more muscle you have, the more capacity you have to clear it.")}

<h2 id="start">Starting a program</h2>
<p>Fig Performance is a private one-on-one personal training studio at 1284 E. Yorba Linda Blvd in Placentia. Dan Figueroa, ACSM certified personal trainer and Precision Nutrition Level 1 certified nutrition coach, designs every program. No group classes, no waiting for equipment.</p>
<p>Personal training runs $60 to $90 a session, billed weekly or monthly. The free in-person consult includes an InBody body composition scan that tracks visceral fat level and body composition. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon.</p>
<p>Clients come from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County.</p>
{CTA}"""

faqs = [
    ("Can strength training help with type 2 diabetes?",
     "Research supports strength training as an effective tool for improving glycemic control in adults with type 2 diabetes. Studies show reductions in HbA1c from resistance training alone, and larger reductions when combined with aerobic exercise. The mechanisms include increased muscle mass for glucose uptake, improved insulin sensitivity, and visceral fat reduction. This is not medical advice; talk to your doctor before starting a program."),
    ("Does resistance training lower blood sugar?",
     "Yes, through two mechanisms. During exercise, muscle contractions stimulate glucose uptake directly, independent of insulin. This is why exercise lowers blood glucose even in people with insulin resistance. Over time, regular resistance training improves insulin sensitivity, reduces visceral fat, and increases muscle mass, all of which improve long-term blood glucose regulation."),
    ("How often should someone with type 2 diabetes strength train?",
     "The American Diabetes Association recommends resistance training two to three days a week as part of a combined exercise program. Studies showing the largest HbA1c reductions used supervised, progressive programs. At Fig Performance, the program is designed around your schedule and health situation with appropriate starting loads and careful progression."),
    ("Is it safe to strength train with diabetes?",
     "With appropriate precautions, yes. The American Diabetes Association recommends monitoring blood glucose before and after exercise, understanding how medications interact with exercise, and carrying a fast-acting carbohydrate source. At Fig Performance, programs for anyone with metabolic conditions start conservatively and progress carefully. Talk to your doctor first."),
    ("What is the connection between visceral fat and type 2 diabetes?",
     "Visceral fat, the fat stored around the organs rather than under the skin, releases inflammatory compounds that impair insulin signaling. High visceral fat is one of the strongest predictors of insulin resistance and type 2 diabetes risk. Strength training reduces visceral fat over time, which is part of why it improves insulin sensitivity. The InBody scan at Fig Performance tracks visceral fat level monthly."),
    ("Where is Fig Performance?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia. We serve clients from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County."),
]

html = page(
    SLUG,
    "Strength Training and Type 2 Diabetes Over 40 | Fig Performance",
    "What the research shows about strength training for blood glucose, insulin resistance and visceral fat in adults over 40. Private training in Placentia. Free consult.",
    "Strength Training and Type 2 Diabetes Over 40: What the Research Shows",
    "Research", "Strength Training and Type 2 Diabetes",
    "The research on resistance training and metabolic health, and what it looks like in practice.",
    [("scale", "The scale of the problem"), ("what-research-shows", "What the research shows"),
     ("mechanisms", "How strength training affects blood glucose"), ("training-safely", "Training with type 2 diabetes"),
     ("start", "Starting a program")],
    body, faqs, "Strength Training Type 2 Diabetes Over 40", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
