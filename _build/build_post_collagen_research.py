"""Article: Collagen, joint health, and strength training after 40."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "collagen-joints-strength-training-over-40"

SHAW = "https://pubmed.ncbi.nlm.nih.gov/27455616/"
SHAW2 = "https://pubmed.ncbi.nlm.nih.gov/36751554/"
MAYO_COLL = "https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/expert-answers/collagen/faq-20410081"
CLARK = "https://www.tandfonline.com/doi/full/10.1080/17461391.2016.1271138"
ISSI = "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8151321/"

def a(href, text):
    return f'<a href="{href}" target="_blank" rel="noopener noreferrer">{text}</a>'

body = f"""<p class="legal-intro">Collagen is the structural protein that makes up tendons, ligaments, cartilage, and the connective tissue around joints. After 40, collagen synthesis slows. The question that matters for anyone who trains or wants to stay active is what can be done about it. The research is more nuanced than the supplement marketing suggests.</p>

<p>Here's what the evidence shows about collagen synthesis, joint health, and strength training after 40, and what this means for how you train.</p>

<h2 id="what-collagen-does">What collagen does in the body</h2>
<p>Collagen makes up about 30% of the body's total protein. In the musculoskeletal system, its most relevant forms are type I (tendons, ligaments, bones), type II (cartilage), and type III (found alongside type I in connective tissue).</p>
<p>Tendons connect muscle to bone and transmit force during movement. Ligaments stabilize joints. Cartilage cushions the ends of bones where they meet. All three are primarily collagen, and all three change with age in similar ways: stiffer, less supple, slower to repair after stress.</p>
<p>Collagen synthesis peaks in the mid-20s and declines steadily from there. After 40, this decline becomes more noticeable in recovery time after hard training, in tendon stiffness in the morning, and in the slower healing of soft tissue strains that would have resolved quickly at 25.</p>

{stats([("30%", "of total body protein is collagen"), ("1-2%", "annual decline in collagen synthesis after 25"), ("90 days", "our results-or-refund window at Fig Performance")])}

<h2 id="training-collagen">What strength training does to collagen synthesis</h2>
<p>Progressive loading stimulates collagen synthesis in tendons and ligaments. The mechanism is mechanical: tensile stress on connective tissue signals fibroblasts to produce more collagen. Without that loading signal, tendons become less dense and less capable of handling the loads that training or sport places on them.</p>
<p>Research by {a(SHAW, "Shaw et al. (2017)")} found that vitamin C supplementation combined with collagen peptides and exercise significantly increased collagen synthesis markers compared to exercise alone. The timing of collagen ingestion relative to exercise appeared to matter: collagen taken about an hour before training showed the most pronounced effect in connective tissue synthesis.</p>
<p>Heavy loaded training, applied progressively, is what stimulates tendon and ligament adaptation. Light loads or cardio alone don't generate the tensile stress that connective tissue responds to. This is part of why runners and cyclists over 40 who don't strength train accumulate more tendon problems than those who do.</p>
<p>Dan's approach to joint health in training includes specific programming for the Jefferson curl, which trains the spine and posterior chain through loaded spinal flexion. For many clients over 40 with stiff backs and limited range of motion, the Jefferson curl progressively restores the capacity to load through a full range, which is exactly the stimulus connective tissue needs.</p>

{callout("What loading does for joint health after 40", "What the research shows", [
    "Tensile loading stimulates fibroblast collagen production in tendons and ligaments",
    "Heavy progressive training maintains tendon stiffness and load-bearing capacity",
    "Adequate protein (including collagen peptides) supports the building blocks",
    "Graduated loading through full range of motion preserves cartilage health",
    "Bone loading from strength training stimulates bone remodeling alongside collagen"
])}

<h2 id="collagen-supplements">What about collagen supplements?</h2>
<p>The {a(MAYO_COLL, "Mayo Clinic notes")} that some evidence supports collagen peptide supplementation for skin and joint health, though the research is not conclusive. The most rigorous studies ({a(CLARK, "Clark et al.")}, {a(ISSI, "Lis and Baar, 2019")}) show promising results for collagen peptides combined with exercise, particularly for joint pain and tendon function. The supplements provide the amino acids used to synthesize collagen, but the loading signal from exercise is still necessary to direct that synthesis to the right places.</p>
<p>Dan is an ACSM certified personal trainer and a Precision Nutrition Level 1 certified nutrition coach. Supplement recommendations at Fig Performance are informed by current research and within Dan's scope of practice as a nutrition coach. Medical decisions about joint conditions belong with your doctor.</p>

{pullquote("Loading signal from exercise is what tells the body to put collagen where it's needed. Supplements provide the building blocks; training provides the signal.")}

<h2 id="joint-health-training">Joint health in practice at Fig Performance</h2>
<p>Building strength around joint discomfort, with your doctor's OK, is the approach at Fig Performance. The free consult begins with an InBody scan and a movement assessment. Dan identifies where range of motion is limited and what loads are appropriate to start.</p>
<p>For clients with joint concerns, the program starts with higher reps and lower loads to build connective tissue tolerance before adding significant weight. The Jefferson curl is a tool for clients with spinal stiffness. Hip hinge work is introduced progressively for clients with hip joint concerns. The goal is loading joints in ways that make them more resilient, not stressing them in ways they can't handle.</p>
<p>Red light therapy at the studio provides an additional recovery tool. Specific wavelengths of red and near-infrared light have been studied for their effects on tissue repair and inflammation. For clients with joint concerns, it's part of the recovery routine alongside training.</p>

<h2 id="start">Starting a program</h2>
<p>Fig Performance is a private one-on-one personal training studio at 1284 E. Yorba Linda Blvd in Placentia. Dan Figueroa, ACSM certified personal trainer and Precision Nutrition Level 1 certified nutrition coach, designs every program. No group classes, no waiting for equipment.</p>
<p>Personal training runs $60 to $90 a session, billed weekly or monthly. The free in-person consult includes an InBody body composition scan. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon.</p>
<p>Clients come from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County.</p>
{CTA}"""

faqs = [
    ("Does strength training help with joint health after 40?",
     "Yes. Progressive loading stimulates collagen synthesis in tendons and ligaments, maintains tendon stiffness and load capacity, and signals bone remodeling. These adaptations are specific to loaded exercise; cardio and light activities don't generate the tensile stress that connective tissue responds to. The program needs to be appropriate for the starting point and progressed gradually. Talk to your doctor about any existing joint conditions."),
    ("Does collagen decrease after 40?",
     "Collagen synthesis peaks in the mid-20s and declines steadily from there. By 40, most people notice slower recovery from soft tissue stress, more stiffness in the morning, and tendons that take longer to adapt to new loads. This decline is not fully preventable, but loading through strength training stimulates fibroblast activity and slows the functional decline."),
    ("Should I take collagen supplements?",
     "Some research supports collagen peptide supplementation for joint pain and tendon function, particularly when taken about an hour before exercise. The evidence is promising but not definitive. The supplements provide amino acids for collagen synthesis, but the mechanical loading signal from training is what directs synthesis to the right places. Dan provides nutritional guidance within his scope as a Precision Nutrition Level 1 certified coach."),
    ("What is the Jefferson curl and why is it used?",
     "The Jefferson curl is a loaded spinal flexion exercise. You hold a weight and round the spine forward through a full range of motion, then unroll from the bottom up. It trains the muscles and connective tissue of the posterior chain through the range of motion that daily life and many sports demand. For clients with back stiffness from avoiding full flexion, it progressively restores that capacity. Dan teaches it conservatively, starting with bodyweight or light loads."),
    ("Can I still train with joint pain?",
     "Building strength around aches and joint discomfort is the approach at Fig Performance, with your doctor's OK. Dan assesses movement and identifies appropriate loads and ranges of motion before writing a program. If a condition requires medical clearance first, Dan says so at the consult. Training through conditions that need medical attention is never the approach here."),
    ("Where is Fig Performance?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia. We serve clients from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County."),
]

html = page(
    SLUG,
    "Collagen, Joints, and Strength Training Over 40 | Fig Performance Placentia",
    "What the research shows about collagen synthesis, joint health, and strength training after 40. Private training in Placentia. InBody tracking. Free consult.",
    "Collagen, Joint Health, and Strength Training After 40: What the Research Shows",
    "Research", "Collagen and Joint Health After 40",
    "What happens to tendons and joints after 40, and what progressive loading does about it.",
    [("what-collagen-does", "What collagen does in the body"), ("training-collagen", "What strength training does to collagen synthesis"),
     ("collagen-supplements", "What about collagen supplements?"), ("joint-health-training", "Joint health in practice"),
     ("start", "Starting a program")],
    body, faqs, "Collagen Joints Strength Training Over 40", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
