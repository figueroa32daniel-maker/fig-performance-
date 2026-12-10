"""Article: GLP-1 muscle loss research, 2026 meta-analysis of 15,782 people."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "glp-1-muscle-loss-research"

body = f"""<p class="legal-intro">A 2026 meta-analysis of 20 randomized trials and 15,782 people found that lean mass made up about 25 to 35 percent of the weight lost on GLP-1 and related medications. Adding resistance training brought that share down to about 17.5 percent. I am a personal trainer, and your prescriber is the one who handles the medication side. Use this to start that conversation.</p>

<h2 id="meta-analysis">What the 2026 meta-analysis found</h2>
<p>Researchers pooled 20 randomized trials with 15,782 participants. Lean mass as a percentage of total weight lost: 35.2 percent with semaglutide, 25.4 percent with tirzepatide, and 26.8 percent with liraglutide. Lifestyle interventions without medication lost a comparable share at 26.2 percent (<a href="https://doi.org/10.1111/dom.70666">Diabetes, Obesity and Metabolism, 2026</a>). Heterogeneity between studies was moderate, so treat the exact figures as estimates. The direction is consistent.</p>
<p>An earlier narrative review put the range at 15 to 40 percent of total weight lost (<a href="https://doi.org/10.1007/s13668-025-00649-w">Current Nutrition Reports, 2025</a>).</p>

{stats([("15,782 people", "in the 2026 meta-analysis across 20 trials"), ("25 to 35%", "of weight lost that was lean mass on GLP-1 meds"), ("17.5%", "lean mass share when resistance training was added")])}

<h2 id="lifting-changes">What lifting changed</h2>
<p>Lifestyle plus resistance training had the most favorable profile in the meta-analysis, with lean mass at 17.5 percent of weight lost. That is about half the semaglutide-only figure, and consistent with what exercise physiology would predict: progressive resistance training is the most direct signal for the body to preserve muscle tissue during a calorie deficit.</p>

{callout("What the research supports", "For people on GLP-1 medication", ["Tell your prescriber you plan to lift. This is not medical advice.", "Protein intake matters for preserving lean mass during weight loss.", "Resistance training 2 to 3 times a week.", "Track body composition, not just scale weight."])}

<h2 id="nutrition">What a nutrition-first approach looks like</h2>
<p>A 2026 narrative review proposed prioritizing protein, structured meals, hydration, fiber and resistance training for people on incretin therapy. The authors note that direct trials of structured nutrition in this population are still limited and that several recommendations are extrapolated from related research (<a href="https://doi.org/10.3390/nu18111751">Nutrients, 2026</a>). Guidance in this area is still forming, and that honesty matters.</p>

{pullquote("Scale weight cannot tell fat from lean mass. A body composition scan can.")}

<h2 id="tracking">How to know if you are losing muscle</h2>
<p>Scale weight cannot distinguish fat from lean tissue. An <a href="/inbody-scan-placentia">InBody body composition scan</a> shows muscle mass and body fat in numbers, by region. Repeating the scan every 30 days tells you whether the weight coming off is fat or lean tissue. We offer InBody scans in Placentia, and every new client consult includes one. A scan is a screening tool and does not replace medical care.</p>

<h2 id="serve">Training near Placentia while on medication</h2>
<p>Fig Performance is at 1284 E Yorba Linda Blvd in Placentia. Every session is private, one on one, with a movement assessment at the start so the program fits your current state. Nutrition coaching is included. If you are on a GLP-1 medication and want to preserve muscle through the weight loss, that is exactly the kind of situation we work with.
{CTA}"""

faqs = [
    ("Do GLP-1 drugs like Ozempic cause muscle loss?",
     "Lean mass is part of any significant weight loss. This 2026 meta-analysis found the share of lean mass lost on GLP-1 medications was 25 to 35 percent, similar to diet-induced weight loss without medication."),
    ("Does lifting help with muscle loss on Ozempic or tirzepatide?",
     "In this meta-analysis, adding resistance training brought the lean mass share of weight lost down to about 17.5 percent, compared with 25 to 35 percent on medication alone. The direction is consistent with what exercise science would predict."),
    ("How much protein should I eat on a GLP-1 medication?",
     "Talk to your prescriber about a target for your situation. General resistance training research suggests 1.2 to 1.6 grams per kilogram of body weight per day for adults doing strength training. Your prescriber can apply that to your medication protocol."),
    ("How do I know if I am losing muscle?",
     "Scale weight cannot tell fat from lean mass. A body composition scan like InBody shows muscle mass and body fat in numbers. Tracking it every 30 days tells you whether your plan is preserving muscle."),
    ("Is this medical advice?",
     "No. I am an ACSM Certified Personal Trainer and a Precision Nutrition Level 1 Coach. What to take, at what dose and when is a conversation with your prescriber. I can support the training and nutrition side."),
]

html = page(
    SLUG,
    "Muscle Loss on GLP-1 Medications: What the 2026 Research Says | Fig Performance",
    "A 2026 meta-analysis of 20 trials and 15,782 people found lean mass made up 25 to 35% of weight lost on GLP-1 meds. What lifting changes. Coach Dan, Placentia.",
    "Muscle Loss on GLP-1 Medications: What the 2026 Research Says",
    "Research Review", "GLP-1 and Muscle Mass",
    "What 15,782 people showed about semaglutide, tirzepatide and lean mass.",
    [("meta-analysis", "What the 2026 meta-analysis found"), ("lifting-changes", "What lifting changed"),
     ("nutrition", "What a nutrition-first approach looks like"), ("tracking", "How to know if you are losing muscle"),
     ("serve", "Training near Placentia while on medication")],
    body, faqs, "GLP-1 Muscle Loss Research", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
