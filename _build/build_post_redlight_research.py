"""Article: Red light and vibration therapy research review with DOI citations."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "red-light-vibration-therapy-research"

body = f"""<p class="legal-intro">Pre-exercise red light therapy shows small to moderate benefits for muscle endurance and strength recovery in some populations. Whole-body vibration improved lower-limb strength in older adults, with no difference compared to other exercise types. Neither replaces lifting and sleep, and the evidence for both is better described as promising than proven.</p>

<h2 id="red-light-trials">What 34 red light trials found</h2>
<p>A 2024 meta-analysis of 34 randomized trials found that photobiomodulation improved muscle endurance (standardized mean difference 0.31), supported recovery of muscle strength (SMD 0.24) and lowered creatine kinase, a marker of muscle damage, by about 78 units. The benefit appeared in physically inactive people and athletes, but not in physically active people (<a href="https://doi.org/10.1007/s10103-024-04079-y">Lasers in Medical Science, 2024</a>).</p>

{stats([("34 trials", "in the 2024 photobiomodulation meta-analysis"), ("SMD 0.31", "improvement in muscle endurance"), ("~78 units", "reduction in creatine kinase, a muscle damage marker")])}

<h2 id="certainty">How strong is the red light evidence?</h2>
<p>A 2025 review of 19 studies and 672 people found low-certainty evidence that red light applied before exercise reduces muscle soreness. A 2026 meta-analysis of 23 trials described the effects on strength and endurance as small (<a href="https://doi.org/10.1016/j.jbmt.2025.06.021">Journal of Bodywork and Movement Therapies, 2025</a>; <a href="https://doi.org/10.1177/27683605261488795">Journal of Integrative and Complementary Medicine, 2026</a>). The 2026 review also found the dose mattered, with better endurance results at lower power per diode and a short interval before exercise. The trials used specific devices and settings, and a gym panel may not match them exactly.</p>
<p>Low certainty does not mean no effect. It means the evidence base is not large or consistent enough to call it settled. That is an honest read of where the research is.</p>

{callout("What the research says and does not say", "An honest summary", ["Red light before exercise shows small to moderate muscle endurance benefits", "Soreness reduction has low-certainty support across 19 studies", "Effects not found in physically active people in one large analysis", "Dose and timing appear to matter; a gym panel may not match trial settings", "Whole-body vibration improved lower-limb strength with no difference vs other exercise"])}

<h2 id="vibration">What whole-body vibration research found</h2>
<p>A 2023 meta-analysis of 18 randomized trials in adults 65 and older found improvements in lower-limb strength and physical performance. A second 2023 review of 34 studies found significant effects on knee and lower-limb extensor strength, with no significant difference compared with other exercise types (<a href="https://doi.org/10.1016/j.apmr.2023.04.002">Archives of Physical Medicine and Rehabilitation, 2023</a>; <a href="https://doi.org/10.3390/jcm12134467">Journal of Clinical Medicine, 2023</a>). Most of the studies were of low methodological quality. The finding that vibration matched but did not beat other exercise is worth taking at face value: it is an addition, not a replacement.</p>

{pullquote("Neither replaces lifting and sleep. Both sit beside them.")}

<h2 id="at-fig">How we use them at Fig Performance</h2>
<p>Red light and vibration are built into the studio in Placentia. They are not sold as add-ons or promised as treatments. They sit beside the work that moves results: coached lifting with progressive overload, protein targets and consistent sleep. If you are training two to three times a week and hitting your numbers, adding red light and vibration before or after sessions is where the research suggests they help most.</p>
<p>Read more about <a href="/red-light-therapy-placentia">red light therapy at Fig Performance</a> and <a href="/vibration-therapy-placentia">vibration therapy</a>.</p>

<h2 id="serve">Training in Placentia near Brea</h2>
<p>Fig Performance is at 1284 E Yorba Linda Blvd in Placentia, a few minutes from <a href="/personal-trainer-brea">Brea</a> and <a href="/personal-trainer-yorba-linda">Yorba Linda</a>. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon.
{CTA}"""

faqs = [
    ("Does red light therapy help with workout recovery?",
     "A 2024 meta-analysis of 34 trials found small to moderate improvements in muscle endurance and strength recovery, and reduced markers of muscle damage. A 2025 review found low-certainty evidence for soreness reduction. The evidence is promising but not strong enough to call it settled."),
    ("When is red light therapy applied for best results?",
     "The trials above focused on pre-exercise use, often 10 to 20 minutes before training. The 2026 meta-analysis found better endurance results with a short interval before exercise."),
    ("Does whole-body vibration build muscle?",
     "Two 2023 reviews found improvements in lower-limb strength in older adults, with no significant difference compared with other types of exercise. It is not shown to beat lifting; it appears comparable."),
    ("Is vibration therapy a substitute for strength training?",
     "The 2023 reviews found no difference compared with other exercise types, which means it matched standard exercise rather than beating it. It is an addition to a training program, not a replacement."),
    ("What is the red light therapy like at Fig Performance?",
     "Red light therapy is built into the studio in Placentia and used before or after training sessions. It is not a standalone service or a medical treatment. It sits alongside coached lifting, nutrition and recovery."),
]

html = page(
    SLUG,
    "Red Light and Vibration Therapy Research: What Meta-Analyses Found | Fig Performance",
    "What 34 red light trials and two vibration therapy reviews found, how strong the evidence is, and how we use both at Fig Performance in Placentia.",
    "Red Light and Vibration Therapy for Recovery: What the Meta-Analyses Support",
    "Research Review", "Recovery Tools After 40",
    "What the studies found, where the evidence is thin, and how we use both.",
    [("red-light-trials", "What 34 red light trials found"), ("certainty", "How strong is the evidence?"),
     ("vibration", "What vibration research found"), ("at-fig", "How we use them at Fig Performance"),
     ("serve", "Training in Placentia near Brea")],
    body, faqs, "Red Light and Vibration Therapy Research", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
