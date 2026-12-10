"""Article: Using HSA and FSA for personal training in Placentia."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "hsa-fsa-personal-training-placentia"

body = f"""<p class="legal-intro">Your HSA or FSA card can pay for groceries at Whole Foods, over-the-counter medications, and certain health services that your regular insurance doesn't cover. Personal training may qualify, depending on your situation.</p>

<p>At Fig Performance in Placentia, we work with clients who use Flex to find out whether their training expenses qualify under a Letter of Medical Necessity. Here's what that means and how the process works.</p>

<h2 id="what-is-hsa-fsa">What HSA and FSA accounts cover</h2>
<p>A Health Savings Account (HSA) and a Flexible Spending Account (FSA) both let you spend pre-tax dollars on qualifying medical and health expenses. The IRS defines what qualifies, and that list covers expenses that are primarily for medical care, not general health or fitness.</p>
<p>Exercise and gym memberships are not automatically covered. Personal training falls into a gray area: a general fitness program is not deductible, but training prescribed by a licensed provider as treatment for a specific medical condition may qualify. The determination depends on the medical purpose, not the activity.</p>

{stats([("Pre-tax dollars", "how HSA and FSA funds are saved"), ("Letter of Medical Necessity", "what may qualify personal training"), ("Flex", "the platform we use for HSA/FSA coverage")])}

<h2 id="letter-of-medical-necessity">What a Letter of Medical Necessity is</h2>
<p>A Letter of Medical Necessity is documentation from a licensed healthcare provider stating that a specific service or expense is medically necessary for treatment of a diagnosed condition. Personal training may qualify if a provider documents that structured strength training is part of managing a condition such as osteoporosis, type 2 diabetes, obesity, musculoskeletal pain, or another recognized diagnosis.</p>
<p>The letter must come from a licensed provider, not from a trainer. The trainer cannot write the letter, and paying for the consult does not guarantee you receive one. Whether the letter results in coverage also depends on your specific HSA or FSA plan.</p>

{callout("What the process involves", "Three steps through Flex", [
    "Complete a short online consult with a licensed provider through the Flex platform",
    "The provider reviews your situation and determines whether you may qualify for a Letter of Medical Necessity",
    "If approved, you may be able to submit your training expenses through your HSA or FSA account"
])}

<h2 id="flex-process">How we work with Flex</h2>
<p>Fig Performance works with <a href="https://www.goflex.health" rel="noopener">Flex</a>, a platform that connects clients with licensed providers for HSA and FSA determinations. The consult is a short online appointment. The provider reviews your health history and your situation, and determines whether a Letter of Medical Necessity applies to you.</p>
<p>We do not control the outcome of that consult. It is a licensed healthcare provider's determination, made independently. We can tell you that many of our clients have used this path, and some have been approved. We cannot tell you that you will be.</p>

{pullquote("The letter isn't a guarantee. It's a clinical judgment. That's how it's supposed to work.")}

<h2 id="what-we-offer">What you get at Fig Performance</h2>
<p>Fig Performance is a private one-on-one personal training studio at 1284 E. Yorba Linda Blvd in Placentia. Dan Figueroa, ACSM certified personal trainer and Precision Nutrition Level 1 certified nutrition coach, designs and runs each client's program.</p>
<p>Sessions are 50 minutes, one on one. No group classes, no open gym time. Each program includes strength training, nutrition guidance, weekly check-ins, and InBody body composition scans. If your training is part of a medical management plan, the structured nature of private sessions and the data tracking we do may support your documentation.</p>

<h2 id="payment">Other payment options</h2>
<p>Beyond HSA and FSA, Fig Performance offers financing through Affirm and Klarna for clients who want to spread the cost. We also accept Apple Pay and Google Pay. Personal training runs $60 to $90 a session, billed weekly or monthly. Semi-private training (groups of three) starts at $180 a month.</p>
<p>The rate depends on your training frequency and how you pay. The exact number goes in your agreement at the consult.</p>

<h2 id="consult">Get a free consult first</h2>
<p>The first step is a free in-person consult at the studio. You'll get an InBody body composition scan and a conversation about your situation, your history, and what a program here would look like. We talk about payment options at the consult, including the Flex process.</p>
<p>Slots fill early. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon. Early morning spots go first.</p>
{CTA}"""

faqs = [
    ("Can I use HSA or FSA for personal training?",
     "It depends on your situation. Personal training may qualify under an HSA or FSA if a licensed provider determines it is medically necessary for a specific condition. Fig Performance works with Flex, a platform that connects you with a provider for a short online consult to make that determination. We cannot guarantee approval."),
    ("What is a Letter of Medical Necessity for personal training?",
     "A Letter of Medical Necessity is a document from a licensed healthcare provider stating that a service is medically required for treatment of a diagnosed condition. Personal training may qualify under this if the provider documents that structured exercise is part of managing a recognized medical condition. The letter comes from the provider, not from your trainer."),
    ("How does the Flex process work?",
     "Flex is a platform that connects you with licensed healthcare providers for HSA and FSA determinations. You complete a short online consult. The provider reviews your situation and determines whether you may qualify for a Letter of Medical Necessity. If you qualify, you may be able to submit your training expenses to your HSA or FSA. The consult is not free; the determination is not guaranteed."),
    ("Does Fig Performance accept HSA and FSA cards directly?",
     "We work with the Flex platform, which handles the documentation and payment process for clients who may qualify. Contact us at the consult and we'll walk you through how it works for your situation."),
    ("What does personal training cost at Fig Performance?",
     "One-on-one personal training runs $60 to $90 a session, billed weekly or monthly, with a 3-month minimum. Semi-private training (groups of three) starts at $180 a month. The exact rate depends on your training frequency and payment schedule and is given in writing at your free consult."),
    ("Where is Fig Performance located?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia, behind the Sherwin-Williams. We serve clients from Placentia, Yorba Linda, Fullerton, Brea, and throughout North Orange County."),
]

html = page(
    SLUG,
    "Using HSA and FSA for Personal Training | Fig Performance",
    "Personal training may qualify for HSA and FSA coverage through a Letter of Medical Necessity. Fig Performance in Placentia works with Flex to help clients explore this option.",
    "Can You Use Your HSA or FSA for Personal Training?",
    "Payment Options", "HSA and FSA for Personal Training",
    "How a Letter of Medical Necessity works, and how we help clients explore it.",
    [("what-is-hsa-fsa", "What HSA and FSA cover"), ("letter-of-medical-necessity", "What a Letter of Medical Necessity is"),
     ("flex-process", "How we work with Flex"), ("what-we-offer", "What you get at Fig Performance"),
     ("payment", "Other payment options"), ("consult", "Get a free consult first")],
    body, faqs, "HSA and FSA for Personal Training", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
