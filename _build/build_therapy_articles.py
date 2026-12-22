"""Red light, vibration and InBody scan articles (first 36 approved by Dan Dec 21, 2026).

The text lives in therapy/<slug>.md exactly as Dan approved it, in his voice: first person,
contractions, short lines, about one joke per section and none in safety or doctor lines.
This script turns each file into a page. To add an article, add its .md file and an ARTICLES entry,
and only after Dan approves it. Links from the three service pages are in redlight_body.html,
vibration_body.html and inbody/inbody-scan-placentia.html. The home page does not link to these (Dan's rule).

Run: python3 build_therapy_articles.py
"""
import html
import re
from pathlib import Path

import build_pages
from build_pages import CTA, SITE, page, pricing

GUIDES_V = 2  # bump when assets/guides.css changes
SRC = Path(__file__).parent / "therapy"
LINKS = {
    "red": [("/red-light-therapy-placentia", "red light therapy in Placentia"),
            ("/red-light-vibration-therapy-research", "what the red light and vibration research says")],
    "vibration": [("/vibration-therapy-placentia", "vibration therapy in Placentia"),
                  ("/red-light-vibration-therapy-over-40", "red light and vibration therapy over 40")],
    "inbody": [("/inbody-scan-placentia", "InBody scans in Placentia"),
               ("/how-to-read-inbody-results", "how to read InBody results"),
               ("/how-accurate-is-an-inbody-scan", "how accurate an InBody scan is")],
}
KICKER = {"red": "Red light therapy", "vibration": "Vibration therapy", "inbody": "InBody scans"}

# slug: topic, published, one-line dek, link text used by the other articles, three takeaways from the article
ARTICLES = {
    "red-light-therapy-wavelengths": (
        "red", "2026-12-21", "What the numbers on a panel mean, how deep the light goes, and whether more is better.",
        "red light wavelengths explained",
        ["Numbers in the 600s are red light you can see. The 800s and 900s are near-infrared, which you mostly can’t.",
         "Longer wavelengths tend to reach a little deeper, but we’re talking millimeters.",
         "Nobody has proven that more wavelengths work better."]),
    "red-light-before-or-after-workout": (
        "red", "2026-12-21", "What the trials did, how big the effect is, and why after isn’t a waste of time.",
        "red light before or after a workout",
        ["Before, if you want to copy the research. Most trials with good results went in that order.",
         "The effects are small, and before has hardly been tested against after.",
         "If after is the only time that works for you, you didn’t mess it up."]),
    "red-light-vs-ice-bath": (
        "red", "2026-12-21", "One is better for soreness. The other is the one I’d pick if you lift for muscle.",
        "red light vs an ice bath",
        ["For soreness alone, the ice bath has the stronger evidence.",
         "Used often right after lifting, cold water may slow muscle growth.",
         "Lifting to build or keep muscle? Skip the ice on lifting days."]),
    "vibration-plate-bone-density": (
        "vibration", "2026-12-21", "What the reviews found, what the longest trials found, and what works better.",
        "vibration plates and bone density",
        ["Maybe a little, in the spine, for some women after menopause.",
         "Two longer, careful trials found no clear benefit.",
         "Heavy lifting with a coach watching has stronger results."]),
    "vibration-plate-weight-loss": (
        "vibration", "2026-12-21", "What 20 trials found, and where I’d put your time instead.",
        "vibration plates and weight loss",
        ["Not by itself. Across 20 trials, vibration made no meaningful difference to weight or body fat.",
         "Food and exercise do the driving.",
         "Use the plate as an extra, not in place of strength training and walking."]),
    "vibration-plate-balance-falls": (
        "vibration", "2026-12-21", "What to do first, what a plate may add, and how to start safely.",
        "vibration plates, balance and falls",
        ["A vibration plate may help you fall less often, but the proof is thin.",
         "Balance and strength work has far more research behind it, so start there.",
         "Fallen in the past year? Tell your doctor, even if you weren’t hurt."]),
    "how-often-inbody-scan": (
        "inbody", "2026-12-21", "How often to scan, when to judge it, and how big a change has to be before it’s real.",
        "how often to get an InBody scan",
        ["Weekly scans are fine. Judge your progress every four to eight weeks.",
         "Body fat percentage has to move about 2 to 3 points before you can trust the change.",
         "Scan under the same conditions every time."]),
    "inbody-scan-water-weight": (
        "inbody", "2026-12-21", "Why the machine can call water fat, and easy rules for a scan you can trust.",
        "what water does to your InBody results",
        ["Drink a lot right before a scan and the machine can call it body fat.",
         "In one study, fat mass read about 3 pounds higher within an hour.",
         "Drink like normal the day before, and save the big bottle for after."]),
    "inbody-scan-on-period": (
        "inbody", "2026-12-21", "What the studies saw, which numbers may move, and how to compare scans fairly.",
        "InBody scans and your period",
        ["Yes, you can get an InBody scan on your period.",
         "Weight may read about a pound higher, and the studies say that’s mostly water.",
         "Compare scans from the same point in your cycle."]),
    "how-long-red-light-therapy-takes": (
        "red", "2026-12-21", "The timeline for skin, sore knees and sore muscles, from the actual studies.",
        "how long red light therapy takes to work",
        ["For fine lines around the eyes, one trial saw a difference at 8 weeks.",
         "For knee arthritis, relief peaked 2 to 4 weeks after laser treatment ended.",
         "Two sessions a week did as well as three in the trial that compared them."]),
    "too-much-red-light-therapy": (
        "red", "2026-12-21", "Where the limits showed up in safety trials, and the signs to back off.",
        "can you get too much red light therapy",
        ["Yes. At very high doses, a few people in safety trials got blisters or redness that lasted.",
         "Darker skin was more sensitive to the light, so start with shorter sessions.",
         "More light and more sessions don’t automatically mean better results."]),
    "red-light-therapy-knee-arthritis": (
        "red", "2026-12-21", "Two big reviews, why laser and panel aren’t the same thing, and what I’d do first.",
        "red light therapy and knee arthritis",
        ["Light therapy lowered knee arthritis pain in pooled trials, but reviewers disagree on how sure to be.",
         "Most of the best-known trials used lasers on the knee, not a panel.",
         "Use it alongside strength work and your doctor’s plan, not in place of them."]),
    "vibration-plate-hz": (
        "vibration", "2026-12-21", "What the number means, why slow isn’t always gentler, and why your knees matter.",
        "what Hz a vibration plate should be",
        ["For up-and-down plates, about 30 Hz or a little higher is a sensible start.",
         "At 20 and 25 Hz with straight legs, the head shook more than the plate.",
         "Bend your knees. It lowered the shake at the head at every speed tested."]),
    "vibration-plate-calories": (
        "vibration", "2026-12-21", "About 17 extra calories in 10 minutes, and the math behind it.",
        "how many calories a vibration plate burns",
        ["About 17 extra calories in 10 minutes for a 165-pound person, by my math from one lab study.",
         "The bump is small, and it depends on how the plate is set up.",
         "For burning calories, walk. For changing your body, lift and watch your food."]),
    "vibration-plate-lower-back-pain": (
        "vibration", "2026-12-21", "What 14 trials found, why exercise still comes first, and when to skip the plate.",
        "vibration plates and lower back pain",
        ["It might help a little with long-lasting back pain, but the evidence is low certainty.",
         "Exercise has far more proof, with 249 trials in one review.",
         "Numbness around the groin, bladder or bowel trouble, or new leg weakness needs medical help right away."]),
    "inbody-visceral-fat-level": (
        "inbody", "2026-12-21", "What the level measures, how it compared with an MRI, and what brings it down.",
        "what your visceral fat level means",
        ["InBody says to stay under 10. The target I use with clients is under 6.",
         "It’s an estimate. It didn’t match well with an MRI for deep belly fat.",
         "Strength training, short hard intervals and eating a little less bring it down."]),
    "creatine-inbody-results": (
        "inbody", "2026-12-21", "How much lean mass one week can add on paper, and how to read your trend.",
        "what creatine does to your InBody results",
        ["One week of high-dose creatine added about 4 pounds of lean mass on an InBody in one study.",
         "At first, that’s mostly water and not new muscle.",
         "Scan before you start, then set a new baseline about four weeks in."]),
    "inbody-vs-smart-scale": (
        "inbody", "2026-12-21", "What a test of 15 devices found, and how to use both.",
        "InBody vs a smart scale",
        ["Trust the InBody more for muscle and fat, and use the scale for your weight trend.",
         "In a test of 15 devices, average body fat error ran from 3.5 points low to 11.7 points high.",
         "Compare the scale with the scale, and the InBody with the InBody."]),
    "red-light-therapy-hair-growth": (
        "red", "2026-12-21", "What sham-controlled trials found, how long it takes, and what a gym panel can’t promise.",
        "red light therapy and hair growth",
        ["Yes, for pattern hair loss. Light beat a fake device for hair density in pooled trials.",
         "Most of that research used combs and helmets made for the scalp, not a gym panel.",
         "Think months. The effect was larger in studies longer than 20 weeks."]),
    "red-light-therapy-weight-loss": (
        "red", "2026-12-21", "What 11 trials found on weight, waist and body fat, and what actually moves the needle.",
        "red light therapy and weight loss",
        ["Not by itself. In pooled trials, body fat percentage barely moved.",
         "The best results came from people who also trained three times a week.",
         "Food, protein, lifting, walking and sleep do the real work."]),
    "red-light-therapy-eye-safety": (
        "red", "2026-12-21", "What eye studies found, who should ask first, and simple habits that keep light out of your eyes.",
        "red light therapy and your eyes",
        ["Don’t stare into the panel. Close your eyes and wear goggles made for the device.",
         "One study found eye changes in children who looked into a red light daily for a year or more.",
         "If you have an eye condition, ask your eye doctor before your first session."]),
    "vibration-plate-blood-pressure": (
        "vibration", "2026-12-21", "What three reviews found, how it compares with other exercise, and who needs an okay first.",
        "vibration plates and blood pressure",
        ["Maybe by a few points. In 14 small trials the top number fell about 7 on average.",
         "It’s not a swap for medicine. Don’t change a prescription without your doctor.",
         "If you have high blood pressure, get cleared before you use a plate."]),
    "vibration-plate-neuropathy": (
        "vibration", "2026-12-21", "What small trials found for diabetes and chemo, what I’d do first, and how to stay safe.",
        "vibration plates and neuropathy",
        ["It might ease pain and help standing balance, but the studies are small.",
         "Strength and balance training have better support, so start there.",
         "Get your doctor’s okay first, and check your feet after every session."]),
    "vibration-plate-itching": (
        "vibration", "2026-12-21", "Why it happens, how to calm it down, and when hives mean stop.",
        "why vibration plates make you itch",
        ["It’s common. In one lab study, 16 of 20 healthy people itched on a plate.",
         "It usually fades when the plate stops, and it isn’t a sign that it’s working.",
         "Hives mean stop and see your doctor. Face swelling or trouble breathing means call 911."]),
    "red-light-therapy-skin-tightening": (
        "red", "2026-12-21", "What five skin trials measured, why smoother isn’t the same as tighter, and what helps loose skin.",
        "red light therapy and skin after 40",
        ["It may soften fine lines a little. Tightening loose skin is a different claim.",
         "In a 2023 trial, eye wrinkles shrank but the springiness of the skin didn’t improve.",
         "Give it 8 to 16 weeks. The four-week mask trial mostly came up short."]),
    "red-light-therapy-sleep": (
        "red", "2026-12-21", "What the small trials found, why the famous basketball study isn’t about you, and what I’d try first.",
        "red light therapy and sleep",
        ["Early trials hint at slightly better sleep, but they’re small.",
         "Some aimed the light at the head, which isn’t how you’d use a gym panel.",
         "Exercise has far more research behind it for sleep after 40."]),
    "who-should-not-do-red-light-therapy": (
        "red", "2026-12-21", "The quick checklist, the medicines to ask about, and when to stop.",
        "who should not do red light therapy",
        ["Ask a doctor first if you take light-sensitizing medicine, are pregnant, or have cancer or eye disease.",
         "A panel of 21 experts agreed it’s safe for adult patients in 2025.",
         "Stop for blisters, new dark patches, or any eye symptom."]),
    "how-long-to-use-vibration-plate": (
        "vibration", "2026-12-21", "Set length, rest, weekly minutes, and a simple six-week start.",
        "how long to use a vibration plate",
        ["Start with 30 to 60 second sets and about five total minutes.",
         "In one study of young men, 60-second sets beat 30, and 90 made jumps worse.",
         "A few minutes a day is an add-on. It doesn’t replace lifting."]),
    "vibration-plate-lymphatic-drainage": (
        "vibration", "2026-12-21", "What’s been tested, what hasn’t, and when swelling needs a doctor.",
        "vibration plates and lymphatic drainage",
        ["I couldn’t find a trial showing that standing on a plate drains lymph.",
         "The closest study used a therapy device along with hands-on massage.",
         "One swollen, painful, warm or red leg needs urgent care the same day."]),
    "who-should-not-use-vibration-plate": (
        "vibration", "2026-12-21", "The full checklist, the injury reports I found, and when to stop.",
        "who should not use a vibration plate",
        ["Skip it until a doctor clears you if you’re pregnant or have a pacemaker, a clot, retina trouble or epilepsy.",
         "A few injuries have been reported. They’re rare and can’t prove the cause.",
         "Sudden flashes, floaters or vision loss means emergency eye care."]),
    "body-fat-percentage-after-40": (
        "inbody", "2026-12-21", "Why the charts disagree, what’s average, and which number to chase.",
        "body fat percentage after 40",
        ["One widely used chart says 23 to 34% for women and 11 to 22% for men from 40 to 59.",
         "InBody’s own range is tighter and isn’t split by age.",
         "Pick the next step, protect your muscle, and give it 8 to 12 weeks."]),
    "inbody-skeletal-muscle-mass": (
        "inbody", "2026-12-21", "The averages from an MRI study, how age changes them, and what to do if yours is low.",
        "skeletal muscle mass",
        ["Muscle averaged about 38% of body weight in men and 31% in women in one MRI study.",
         "Those are averages, not goals. Your own trend matters more.",
         "Lift, train your legs, eat protein, and rescan in four to eight weeks."]),
    "inbody-scan-glp-1": (
        "inbody", "2026-12-21", "How much of the weight lost is lean mass, how to read your scans, and what protects your muscle.",
        "InBody scans on a GLP-1",
        ["In trials, about 25% to 35% of the weight lost was lean mass.",
         "Lean mass includes water and organs, so it isn’t all muscle.",
         "Lifting helps you keep it. Medicine questions go to your prescriber."]),
    "inbody-scan-menopause": (
        "inbody", "2026-12-21", "Why the scale can miss it, what to watch on your sheet, and what helps.",
        "InBody scans during menopause",
        ["Around menopause, fat gain doubled in speed and lean mass fell in one long study.",
         "Weight gain didn’t speed up, so the scale can miss it.",
         "Exercise added muscle and cut body fat across 101 studies."]),
    "inbody-ecw-ratio": (
        "inbody", "2026-12-21", "What the number means, why it goes up, and when to call a doctor.",
        "ECW ratio",
        ["It’s the share of your body water that sits outside your cells.",
         "InBody calls 0.36 to 0.39 healthy. Around 0.38 is typical.",
         "If it stays above 0.39 on repeat scans, talk to your doctor."]),
    "inbody-bmr-accuracy": (
        "inbody", "2026-12-21", "What two studies found, what BMR means, and how to use it without eating too little.",
        "InBody’s BMR number",
        ["It’s a decent estimate. In one small study the average was about 25 calories off a lab test.",
         "That’s a group average. Your own number can be off by more.",
         "Treat BMR as a floor, not a calorie target."]),
}


def inline(text):
    text = html.escape(text, quote=False)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)

    def link(m):
        ext = ' target="_blank" rel="noopener noreferrer"' if m[2].startswith("http") else ""
        return f'<a href="{m[2]}"{ext}>{m[1]}</a>'
    return re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, text)


def table(lines):
    rows = [[c.strip() for c in ln.strip().strip("|").split("|")] for ln in lines]
    head = "".join(f'<th scope="col">{inline(c)}</th>' if c else "<td></td>" for c in rows[0])
    body = "".join(
        f'<tr><th scope="row">{inline(r[0])}</th>' + "".join(f"<td>{inline(c)}</td>" for c in r[1:]) + "</tr>"
        for r in rows[2:])
    # four columns need a scrolling box on phones; two and three fit
    box = "guide-table" if len(rows[0]) > 3 else "price-table-wrap scroll-x"
    return (f'<div class="{box}" tabindex="0" role="region" aria-label="Table"><table class="price-table compare-table">'
            f"<thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>")


def block(chunk):
    """One markdown block (paragraph, list or table) to HTML."""
    lines = chunk.split("\n")
    if lines[0].startswith("|"):
        return table(lines)
    if lines[0].startswith("- "):
        return "<ul>" + "".join(f"<li>{inline(ln[2:])}</li>" for ln in lines) + "</ul>"
    if re.match(r"1\. ", lines[0]):
        return "<ol>" + "".join(f"<li>{inline(ln.split('. ', 1)[1])}</li>" for ln in lines) + "</ol>"
    return f"<p>{inline(' '.join(lines))}</p>"


def build(slug):
    topic, published, dek, _, takeaways = ARTICLES[slug]
    head, text = (SRC / f"{slug}.md").read_text().split("\n---\n", 1)
    h1 = re.search(r"^# (.+)$", head, re.M)[1]
    title = re.search(r"^Title: (.+)$", head, re.M)[1]
    desc = re.search(r"^Description: (.+)$", head, re.M)[1]
    intro, *sections = re.split(r"^## ", text.strip(), flags=re.M)

    parts, toc, faqs, sources = [], [], [], ""
    paras = [p for p in intro.strip().split("\n\n") if p]
    parts.append(block(paras[0]).replace("<p>", '<p class="legal-intro">', 1))
    parts += [block(p) for p in paras[1:]]
    for section in sections:
        name, rest = section.split("\n", 1)
        chunks = [c for c in rest.strip().split("\n\n") if c]
        if name == "Common questions":
            for c in chunks:
                q, a = re.match(r"\*\*(.+?)\*\* (.+)", c, re.S).groups()
                faqs.append((q, inline(a)))
            continue
        sid = re.sub(r"[^a-z0-9]+", "-", name.lower().replace("’", "")).strip("-")
        out = f'<h2 id="{sid}">{inline(name)}</h2>\n' + "\n".join(block(c) for c in chunks)
        if name == "Sources":
            sources = out
        else:
            parts.append(out)
        toc.append((sid, inline(name)))
    assert len(faqs) == 5 and sources, slug

    related = [(f"/{s}", a[3]) for s, a in ARTICLES.items() if a[0] == topic and s != slug] + LINKS[topic]
    anchors = [f'<a href="{u}">{t}</a>' for u, t in related]
    parts.append(f'<p><strong>Keep reading:</strong> {", ".join(anchors[:-1])} and {anchors[-1]}.</p>')
    parts.append(sources)
    parts.append('<p><em>This article is general wellness information, not medical advice. '
                 'See our <a href="/disclaimer#recovery-tech">health disclaimer</a>.</em></p>')
    parts.append(CTA)

    build_pages.TAKEAWAYS[slug] = takeaways
    out = page(slug, title, desc, h1, KICKER[topic], h1, dek, toc, "\n\n".join(parts), faqs, h1,
               kind="article", published=published)
    # match the live pages: current stylesheets, InBody wording, 45-minute consult
    for name in ("styles", "editorial"):
        now = re.search(rf"/assets/{name}\.css\?v=\d+", pricing)[0]
        out = re.sub(rf"/assets/{name}\.css\?v=\d+", now, out)
    out = out.replace("</head>", f'  <link rel="stylesheet" href="/assets/guides.css?v={GUIDES_V}">\n</head>', 1)
    out = out.replace(">body composition scans</a>", ">InBody scans</a>")
    return out.replace("<p>About an hour with Coach Dan:", "<p>45 minutes with Coach Dan:")


if __name__ == "__main__":
    for slug in ARTICLES:
        (SITE / f"{slug}.html").write_text(build(slug))
        print("wrote", slug)
