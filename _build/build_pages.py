"""Builds Fig Performance service pages from the live site's own header/footer."""
import json, re, html
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
BASE = "https://www.figperformance.com"
pricing = (SITE / "pricing.html").read_text()

# Shared chrome copied from the pricing page so new pages match the live design.
body_start = pricing.index('<a class="skip-link"')
header = pricing[body_start: pricing.index("</header>") + len("</header>")]
header = header.replace(' aria-current="page"', "").replace('          <li><a href="/#results">Results</a></li>\n', "")
footer = pricing[pricing.index("  <!-- ============ FOOTER ============ -->"):]

TAKEAWAYS = {
    "gym-tour-questions-yorba-linda": [
        "Ask who coaches your regular sessions and how many clients can book at once.",
        "Bring a normal workweek and ask how the studio handles missed sessions.",
        "Get the full cost and minimum commitment in writing before choosing a plan.",
    ],
    "el-pollo-loco-after-40": [
        "A fire-grilled chicken breast is 200 calories and 34 g of protein.",
        "The Mexican Caesar Salad is about 52 g of protein for 350 calories.",
        "Watch sodium, not calories: the bowls run 2,030 to 2,670 mg, a whole day's worth."],
    "starbucks-after-40": [
        "Protein cold foam adds about 15 g of protein to any cold drink for roughly 80 calories.",
        "An iced vanilla protein latte is about 29 g of protein for 270 calories.",
        "Egg bites plus a protein latte is a 25 to 45 g breakfast for under 500 calories."],
    "chipotle-after-40": [
        "Adobo chicken is the best protein per calorie on the menu: 180 calories for 32 g.",
        "Chipotle's own Double High Protein Bowl is 81 g of protein for 760 calories.",
        "The calories hide in the toppings. Pick one starch and one of guac, cheese or sour cream."],
    "chick-fil-a-after-40": [
        "An 8-count of grilled nuggets is 130 calories, 25 g protein and 440 mg sodium.",
        "The grilled and fried sandwiches are 30 calories and 1 g of protein apart. Sodium is the real gap.",
        "A vanilla milkshake is about 580 calories, more than the Chicken Sandwich."],
    "in-n-out-after-40": [
        "A Double-Double gives you 34 g of protein for about 610 calories. A regular fries gives you 6 g for 360.",
        "Protein Style saves about 150 calories and 30 g of carbs on any burger, and the protein does not change.",
        "The order: Double-Double Protein Style, mustard and ketchup instead of spread."],
    "how-much-protein-after-40": [
        "The RDA of 0.8 g per kg is a floor to prevent deficiency, not a target.",
        "Healthy adults over 65 need about 1.0 to 1.2 g per kg a day, and more if they train.",
        "Aim for 25 to 35 g at each main meal. Breakfast is where most people fall short."],
    "strength-training-for-bone-density": [
        "Walking and swimming do not load bone enough to build it. Heavy lifting and impact do.",
        "In the LIFTMOR trial, 30 minutes twice a week for eight months improved spine and hip bone density.",
        "It was supervised, participants were screened, and it was reported as safe. Talk to your doctor first."],
    "how-to-lose-weight-after-40": [
        "Move more every day: over 5,000 steps, ideally 6,000 or more.",
        "Eat protein at every meal, and lift heavy enough to get stronger over time.",
        "Two strength sessions a week is enough for most busy adults over 40. Track body composition, not just the scale."],
    "build-muscle-after-60": [
        "Yes, you can build muscle after 60. Teresa did her first pull-up at 60, and Sam deadlifts 135 lb at 70.",
        "Start light with 8 to 12 reps, fix side-to-side imbalances, then lower the reps and raise the weight.",
        "It's never too late. Chase progress, not perfection."],
    "why-am-i-not-losing-weight": [
        "If you're not losing weight, you're almost always not in a true calorie deficit.",
        "Healthy food still has calories. Portions, protein and daily steps matter most.",
        "Measure what you do: what you don't measure, you can't manage."],
    "strength-training-for-women-over-40": [
        "Lifting keeps your capabilities: getting up off the floor, climbing stairs, picking yourself up.",
        "Train full body 2 to 3 times a week, every other day, and walk daily.",
        "It won't make you bulky. Progress slowly, and eat at least your goal weight in grams of protein."],
    "how-to-avoid-holiday-weight-gain": [
        "Eat protein first, fill up on vegetables, and leave room for the dessert you really want.",
        "Keep training through the holidays, and set boundaries on drinking.",
        "Keep each holiday to a few days, not two months. Don't wait for January."],
    "3-day-beginner-workout-plan": [
        "The best 3-day split for beginners is full body, 3 days a week, on non-consecutive days.",
        "Pick the women's or men's plan below. Each has exact exercises, sets and reps.",
        "Rest 1:15 to 2 minutes between sets, and walk on your off days."],
    "beginner-workout-plan-for-women": [
        "Full body 3 days a week: 4 leg and glute exercises, 2 upper body and 1 core each day.",
        "3 sets of 8 to 12 on most lifts, 20 to 30 on abduction and pulses, and 2 sets of core.",
        "Rest 1:15 to 2 minutes, add weight when you hit the top of the range, and walk on off days."],
    "beginner-workout-plan-for-men": [
        "Full body 3 days a week, legs first: 2 leg exercises and 1 calf or tib exercise each day.",
        "Chest, back and shoulders on Days 1 and 3, with an arm day in the middle.",
        "Rest 1:15 to 2 minutes, push heavier on box squats and bench, and walk on off days."],
    "meal-plan-for-weight-loss": [
        "Every meal and snack has protein, carbs, fats and fiber.",
        "Build your plate with a palm of protein, a fist of vegetables and high-fiber carbs for the rest.",
        "Download the free PDF with meal options and a grocery list. No email needed."],
    "tib-raises": [
        "Tib raises train the muscle on the front of your shin that lifts your toes and absorbs shock.",
        "Strong tibs help protect your knees and can help with shin splints.",
        "Start with wall tib raises, 2 to 3 sets, 2 to 3 times a week, then add weight."],
    "strength-training-for-women-over-50": [
        "Your age doesn't decide your program. Your assessment does.",
        "Strength training helps slow the bone and muscle loss that speeds up after menopause.",
        "Train 3 times a week, build up to heavy gradually, and eat at least your goal weight in grams of protein."],
    "dumbbell-workout-for-beginners-over-50": [
        "All you need is dumbbells and an adjustable bench, two or three days a week.",
        "Push each work set to 7 to 9 on the 1 to 10 scale: two or three reps left in the tank.",
        "Add two reps or five pounds a week when you're ready. Neutral grips, step-ups and RDLs for cranky joints."],
    "calorie-deficit": [
        "Weight loss is thermodynamics: eat less than you burn. What you eat decides how livable it is, not whether it works.",
        "Set it from an InBody BMR plus your real activity: 300 to 500 calories a day below. Test for one to two weeks.",
        "Build it from foods you already enjoy, more protein and fiber, 80/20. Get a coach, get a plan, do it."],
    "hotel-workout": [
        "Hotel gym if it has dumbbells, a gym nearby if not, bands if neither, a room circuit last. Twenty minutes beats nothing.",
        "One or two sessions a week maintains muscle and conditioning. Push, squat, pull, core, carry; adjust reps to the weights available.",
        "Protein floor on the road: 100 g a day for men, 80 for women. Two shakes, a bar or Greek yogurt, a dinner with protein and fiber."],
    "building-muscle-after-50": [
        "You can build muscle after 50. If you've never trained hard, about a pound a month early on is realistic.",
        "Recover better, not train less: 2 to 3 lifting days, never back to back, 7+ hours of sleep, protein at goal weight in grams.",
        "Creatine monohydrate, 5 to 10 g a day, is safe for healthy adults and helps muscle, strength and possibly memory."],
    "strength-training-for-women-over-60": [
        "The formula doesn't change at 60. The starting point does. Progressive lifting, six movements, protein, sleep.",
        "Heavy lifting builds bone: women 65+ with low bone mass gained 2.9% spine density in 8 months (LIFTMOR).",
        "Balance is strength: isometrics, slow eccentrics and single-leg work. Protein at goal weight in grams; fiber 22 g+."],
    "is-belly-fat-the-last-to-go": [
        "Yes, the lower belly is last: those fat cells resist releasing fat. The deep visceral fat leaves first.",
        "Aim for a visceral fat level under 6 on the InBody. That's the number that matters for your health.",
        "Walk 30 minutes daily, lift at least twice a week, eat your goal weight in grams of protein."],
    "hip-thrust": [
        "Shoulder blades on the bench edge, bar at the hip crease with a thick pad, knees at 90 degrees at the top.",
        "Reach full hip extension every rep. Drive up with power; the way down can be quick.",
        "Three leg days a week: hip thrust, a squat, a hinge, then abduction. About 32 leg sets a week."],
    "jefferson-curls": [
        "Your spine bends every day. Training that range with light load makes it stronger, not more fragile.",
        "Start with body weight and a short range to a bench. Add range first, then 2.5 lb at a time. 1 to 8 slow reps.",
        "Skip it or get cleared first if you have osteoporosis, a recent disc injury or nerve pain down a leg."],
    "strength-training-for-seniors": [
        "Don't train like you're fragile. Find your starting point with an assessment, then progress.",
        "Train 6 movements: push, pull, squat, hinge, carry and overhead, plus core.",
        "Add 2 reps or 2.5 to 5 pounds a week. Lift at least 2 days a week, per the CDC."],
    "how-to-lose-belly-fat-after-menopause": [
        "Lower estrogen moves fat to your belly, and you lose 3% to 8% of muscle per decade after 30.",
        "Lift 2 to 3 times a week and get stronger every week. Muscle is a byproduct of strength.",
        "Eat in a small deficit built on whole, fiber-rich foods, with at least 1.2 g of protein per kg a day."],
    "creatine-after-40": [
        "In older adults, creatine plus training added a little strength and cut body fat slightly.",
        "The muscle size gain is very small, so it is a minor add-on, not a shortcut.",
        "Most studies are of younger men. Check with your doctor first, especially with kidney issues."],
    "muscle-loss-after-40": [
        "Resistance training is the main tool for holding muscle as you age.",
        "Adding protein and some cardio gives the best mix of muscle, fat loss and function.",
        "Losing weight without lifting costs lean mass. Lifting protects it."],
    "glp-1-muscle-loss": [
        "On GLP-1s, a big share of the weight lost can be muscle.",
        "Protect it: hit your protein, lift 2 to 3 times a week, eat enough and walk daily.",
        "The medication is a tool. Your habits keep the results if you ever stop."],
    "workout-plan-for-men-over-40": [
        "Train for function, not just looks, and only use ranges of motion you own.",
        "Start light and fix what hurts: neck, shoulders, lower back, hips and knees.",
        "Three full-body days a week plus daily walking keeps you capable for life."],
    "how-to-lose-10-pounds-in-a-month": [
        "Losing 10 pounds in a month is realistic with about a 1,000-calorie daily deficit.",
        "Expect about 8 pounds of fat plus water weight.",
        "Eat high protein and strength train so the weight you lose is fat, not muscle."],
    "personal-training-cost-placentia": [
        "Personal training at Fig Performance is $60 to $90 a session, billed weekly or monthly.",
        "Your exact rate depends on how often you train. The first consult and InBody scan are free.",
        "Compare trainers on price per session, who coaches you, and how they measure progress."],
    "eating-on-the-road-for-work": [
        "Count your protein: at least 100 g a day for men and 80 g for women, and aim for at least 0.8 g per pound of body weight or goal weight.",
        "Airports, client dinners and gas stations all have a protein option. Choose the protein first.",
        "Zero and diet drinks are fine, and one grocery run covers the whole trip."],
    "workout-when-work-gets-crazy": [
        "One 30 minute workout a week is the minimum when work gets crazy. Two is the best case, and three if you are an overachiever.",
        "Thirty minutes is enough if you lift intensely and use the right amount of weight.",
        "Keep your protein up while you are busy: at least 100 g for men and 80 g for women."],
    "personal-trainer-executives-placentia": [
        "Testosterone and growth hormone drop between 40 and 50, and chronic work stress raises cortisol that works against fat loss.",
        "The fix is a personalized program that changes every four weeks, backed by InBody body composition data, not scale weight.",
        "If your InBody hasn't moved at 90 days, we refund you. That commitment is in writing."],
    "red-light-vibration-therapy-over-40": [
        "Red light therapy reduces muscle soreness in the 24 to 72 hours after training and lowers inflammatory markers.",
        "Vibration therapy drives lymphatic drainage and reduces post-training stiffness without adding a cooldown walk.",
        "Both are built into the Fig Performance program. They're not sold separately."],
    "private-vs-group-training-after-40": [
        "Private clients gain nearly twice the strength in bench press and squat compared to group training (Mazzetti 2000).",
        "Group training produces similar fat loss to private training, but falls behind on strength gains and form correction.",
        "After 40, side-to-side imbalances and old injuries matter more. A private coach sees and fixes both."],
    "strength-training-women-over-50-research": [
        "A 2026 review of 126 studies and 4,019 women found strength training improves muscle mass, strength, and bone density across all fitness levels.",
        "No specific rep range is best. The key is progressive overload: add weight or reps over time.",
        "Starting at any age produces results. The earlier you start building the habit, the more you protect."],
    "protein-build-muscle-after-40-research": [
        "A meta-analysis of 74 trials found 1.6 g of protein per kg of body weight is the threshold for muscle gain. More doesn't add more muscle.",
        "Protein timing matters less than total daily intake. Spread it across meals, 25 to 35 g at a time.",
        "After 40, protein needs stay the same or increase slightly. The body becomes less efficient at using it."],
    "glp-1-muscle-loss-research": [
        "In a 2026 meta-analysis of 15,782 people, GLP-1 users lost an average of 39% of weight lost as muscle, not fat.",
        "Resistance training 2 to 3 times a week is the most effective way to protect muscle while on GLP-1 medications.",
        "Protein intake of 1.2 to 1.6 g per kg per day supports muscle preservation on GLP-1s. Under-eating accelerates loss."],
    "red-light-vibration-therapy-research": [
        "A 2024 meta-analysis of 34 trials found red light therapy significantly reduces muscle soreness (DOMS) and accelerates recovery.",
        "A 2025 review of 19 studies found whole-body vibration reduces lower back pain and improves function in adults over 40.",
        "Both tools are built into the Fig Performance program and are not sold as add-ons."],
    "hsa-fsa-personal-training-placentia": [
        "Personal training may qualify for HSA or FSA coverage if a licensed provider determines it is medically necessary.",
        "Fig Performance works with Flex. The consult with a licensed provider determines whether you may qualify for a Letter of Medical Necessity.",
        "The letter is a clinical judgment, not a guarantee. It depends on your specific health situation and plan."],
    "testosterone-strength-training-men-over-40": [
        "Testosterone declines about 1% a year after 30. Strength training supports the hormonal environment by reducing visceral fat and lowering cortisol.",
        "Compound movements at moderate to heavy loads — squat, deadlift, press, row — produce the strongest acute hormonal response.",
        "If symptoms point to clinically low testosterone, a blood panel is the right first step. Training supports; it doesn't replace medical care."],
    "perimenopause-strength-training-placentia": [
        "Perimenopause accelerates muscle loss and bone density decline. Strength training is the most effective intervention for both.",
        "Progressive resistance training preserves muscle mass even as estrogen declines. The load matters more than the duration.",
        "Protein needs increase during perimenopause. Aim for 0.7 to 1.0 g per pound of body weight, spread across meals."],
    "inbody-scan-north-orange-county": [
        "An InBody scan reads muscle mass, body fat, and visceral fat by region in under two minutes.",
        "The scale shows weight. The InBody shows whether you're losing fat, muscle, or both — and how much.",
        "Visceral fat (around the organs) is the most health-relevant number. Dan's target for clients is under 6."],
    "strength-training-golf-over-50-placentia": [
        "Golfers over 50 lose 15 to 20% of clubhead speed per decade without training. Strength training reverses that trend.",
        "The posterior chain, hip mobility, and rotational core stability are the three things that drive a consistent golf swing.",
        "Jonathan quit golf because bending over hurt. After 90 days of private training he Jefferson curls 135 lb and golfs again."],
    "strength-training-tennis-players-over-40": [
        "The rotator cuff muscles that stabilize your shoulder need direct training or they fall behind the muscles that swing.",
        "Single-leg strength is the difference between setting up your shot and scrambling to reach it.",
        "Posterior chain strength protects the lower back on every serve. If your back is the weak link, it shows in the third set."],
    "strength-training-hikers-over-50-north-oc": [
        "Quad and glute strength determines how hard the climb feels. Weak legs work harder and tire faster.",
        "Eccentric strength controls your descent. The pounding on the way down breaks people, not the climb.",
        "Single-leg stability keeps you upright on uneven ground. It's the difference between a confident stride and a rolled ankle."],
    "strength-training-runners-over-40": [
        "Single-leg stability is the fix for IT band syndrome and runner's knee. Weak glutes let your hip drop on every stride.",
        "Strength training improves running economy by 2 to 8%, which means faster times without more mileage.",
        "Thinzar went from a hip thrust of 55 lb to 135 lb in about six weeks. Her stride changed and her knee pain stopped."],
    "strength-training-cyclists-over-40": [
        "Cycling builds strong quads but neglects the posterior chain. The imbalance loads your lower back and limits your power output.",
        "Cyclists lose 1 to 2% of bone density per year because riding is non-impact. Strength training is how you replace that stimulus.",
        "Upper back weakness from the riding position causes neck pain and limits how long you can sustain your power. Rows fix it."],
    "cortisol-belly-fat-strength-training-over-40": [
        "Visceral fat tissue has four times more cortisol receptors than subcutaneous fat, which is why chronic stress stores fat in your belly first.",
        "A single strength session reduces cortisol for two to four hours. Three sessions a week compounds that effect over time.",
        "Sleep is a cortisol intervention. Poor sleep raises cortisol, cortisol disrupts sleep. The cycle breaks when you train and prioritize seven or more hours."],
    "strength-training-high-blood-pressure-over-40": [
        "A 2013 meta-analysis of 93 trials found resistance training lowers resting systolic BP by an average of 3.5 mmHg and diastolic by 3.2 mmHg.",
        "Strength training reduces arterial stiffness and lowers resting sympathetic nervous system activity, two of the main drivers of elevated blood pressure.",
        "Train with your doctor's clearance, avoid holding your breath during heavy lifts, and start at a moderate load while your body adapts."],
    "strength-training-type-2-diabetes-over-40": [
        "Resistance training activates GLUT4 transporters in muscle, moving glucose out of the blood without insulin. The effect lasts up to 48 hours after a session.",
        "Combined resistance and aerobic training cuts HbA1c by an average of 0.97% in people with type 2 diabetes, more than either alone.",
        "If you are on insulin or diabetes medication, monitor your blood sugar before and after sessions and train with your doctor's guidance."],
    "collagen-joints-strength-training-over-40": [
        "Collagen production drops about 1% per year after 25 and roughly 30% in the first five years after menopause.",
        "Loading a tendon or joint through its range of motion triggers fibroblasts to produce more collagen. Rest alone does not rebuild it.",
        "If you use collagen supplements, take them 30 to 60 minutes before training, not after. The loading stimulus is what tells your body where to put it."],
    "personal-trainer-whittier": [
        "Fig Performance is about 20 minutes from Whittier via the 60 east or Imperial Highway.",
        "Sessions run Monday through Friday 5 AM to 8:30 PM and Saturday 5 AM to noon.",
        "The first consult and InBody scan are free. No commitment required."],
    "personal-trainer-diamond-bar": [
        "Fig Performance is about 15 to 20 minutes from Diamond Bar via the 60 west.",
        "Early morning slots start at 5 AM Monday through Friday, so you can train before the 60/57 interchange gets heavy.",
        "The first consult and InBody scan are free. No commitment required."],
}


def takeaways_box(slug):
    items = TAKEAWAYS.get(slug)
    if not items:
        return ""
    lis = "".join(f"<li>{i}</li>" for i in items)
    return f'<div class="takeaways"><p class="takeaways-title">Key takeaways</p><ul>{lis}</ul></div>\n'


def _with_takeaways(slug, body_html):
    box = takeaways_box(slug)
    if not box:
        return body_html
    if body_html.lstrip().startswith('<p class="legal-intro">'):
        i = body_html.index("</p>") + 4
        return body_html[:i] + "\n" + box + body_html[i:]
    return box + body_html


def stats(items):
    cells = "".join(f'<div class="stat"><span class="stat-num">{n}</span><span class="stat-label">{l}</span></div>' for n, l in items)
    return f'<div class="stats">{cells}</div>'


def callout(label, title, items):
    lis = "".join(f"<li>{i}</li>" for i in items)
    return f'<aside class="callout"><p class="callout-label">{label}</p><p class="callout-title">{title}</p><ul>{lis}</ul></aside>'


def pullquote(text, who="Coach Dan Figueroa"):
    return f'<blockquote class="pullquote"><p>{text}</p><cite>{who}</cite></blockquote>'


CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'


def page(slug, title, desc, og_title, kicker, h1, lede, toc, body_html, faqs, crumb, kind="service", published=None,
         service_name=None, service_type=None, service_desc=None, updated=None):
    url = f"{BASE}/{slug}"
    faq_html = "\n".join(
        f'          <details class="faq-item">\n            <summary><span>{html.escape(q)}</span>{CHEVRON}</summary>\n'
        f'            <div class="faq-a"><p>{a}</p></div>\n          </details>'
        for q, a in faqs
    )
    ld = [
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{BASE}/"},
                {"@type": "ListItem", "position": 2, "name": crumb, "item": url},
            ],
        },
        ({
            "@context": "https://schema.org",
            "@type": "Service",
            "name": service_name or crumb,
            "serviceType": service_type or crumb,
            "url": url,
            "areaServed": ["Placentia", "Yorba Linda", "Fullerton", "Brea", "Anaheim Hills", "Villa Park"],
            "provider": {"@id": f"{BASE}/#gym"},
            **({"description": service_desc} if service_desc else {}),
        } if kind == "service" else {
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": h1,
            "description": desc,
            "url": url,
            "datePublished": published,
            "dateModified": updated or published,
            "image": f"{BASE}/assets/og-image.jpg",
            "author": {"@type": "Person", "name": "Daniel Figueroa", "jobTitle": "ACSM Certified Personal Trainer", "url": f"{BASE}/#coach"},
            "publisher": {"@id": f"{BASE}/#gym"},
        }),
        {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {"@type": "Question", "name": q,
                 "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", html.unescape(a))}}
                for q, a in faqs
            ],
        },
    ]
    ld_html = "\n".join(
        f'  <script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld
    )
    _stamp = updated or (published if kind == "article" else None)
    if _stamp:
        import datetime as _dt
        _d = _dt.date.fromisoformat(_stamp)
        _human = f"{_d:%b} {_d.day}, {_d.year}"
        byline = f'\n        <p class="legal-meta article-byline">By Coach Dan Figueroa, ACSM certified personal trainer &middot; Precision Nutrition Level 1 coach &middot; Updated <time datetime="{_stamp}">{_human}</time></p>'
    else:
        byline = ""
    body_class = "legal-page service-page article-page" if kind == "article" else "legal-page service-page"
    toc_html = "".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in toc)
    e = html.escape
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{e(title)}</title>
  <meta name="description" content="{e(desc)}">
  <link rel="canonical" href="{url}">
  <meta name="theme-color" content="#0f1f3d">

  <!-- Open Graph / social -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Fig Performance">
  <meta property="og:title" content="{e(og_title)}">
  <meta property="og:description" content="{e(desc)}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{BASE}/assets/og-image.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Fig Performance: private 1:1 training in Placentia for adults over 40.">
  <meta property="og:locale" content="en_US">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{e(og_title)}">
  <meta name="twitter:description" content="{e(desc)}">
  <meta name="twitter:image" content="{BASE}/assets/og-image.jpg">

  <!-- Icons -->
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preload" href="/assets/fonts/montserrat-latin-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/inter-latin-var.woff2" as="font" type="font/woff2" crossorigin>

  <link rel="stylesheet" href="/assets/styles.css?v=56">
  <link rel="stylesheet" href="/assets/editorial.css?v=5">
{ld_html}
</head>
<body class="{body_class} ed">
  {header}

  <main id="main">
    <section class="legal-hero section-beige">
      <div class="container">
        <p class="kicker">{kicker}</p>
        <h1>{h1}</h1>
        <p class="legal-meta">{lede}</p>{byline}
      </div>
    </section>

    <section class="section section-cream legal-wrap">
      <div class="container legal-grid">
        <aside class="legal-toc" aria-label="On this page">
          <p class="legal-toc-title">On this page</p>
          <ol>{toc_html}</ol>
          <p class="legal-others">Ready to start? <a href="/#consult">Book a free consult</a></p>
        </aside>
        <article class="legal-body">
{_with_takeaways(slug, body_html) if kind == "article" else body_html}
        </article>
      </div>
    </section>

    <section class="section section-cream" id="faq" aria-labelledby="faq-title">
      <div class="container">
        <div class="section-head">
          <p class="kicker">FAQ</p>
          <h2 id="faq-title">Straight answers.</h2>
        </div>
        <div class="faq-list">
{faq_html}
        </div>
        <div class="consult-explainer">
          <div>
            <h3>Start with a free consult</h3>
            <p>About an hour with Coach Dan: an InBody scan, a movement assessment, a conversation about your goals, and a game plan. No commitment.</p>
          </div>
          <a class="btn btn-primary btn-lg" href="/#consult">Book a free consult</a>
        </div>
      </div>
    </section>
  </main>

{footer}"""


CTA = ('<p class="legal-contact">Fig Performance &middot; 1284 E. Yorba Linda Blvd, Placentia, CA 92870<br>'
       'Call or text <a href="tel:+17143967178">(714) 396-7178</a> &middot; Mon&ndash;Fri, 5 AM &ndash; 8:30 PM; Sat, 5 AM &ndash; 12 PM<br>'
       '<a href="/#consult">Book a free consult</a></p>')

# ---------------------------------------------------------------- InBody
inbody_body = f"""<p class="legal-intro">You eat well. You exercise. You might have worked with a trainer before. But the bathroom scale barely moves, and you can't tell whether you're losing fat, losing muscle, or both. An InBody scan answers that in about a minute, so you know exactly where you stand.</p>

<h2 id="what">What an InBody scan measures</h2>
<p>InBody is an InBody analyzer. Instead of one number, it breaks your weight down into what it's actually made of:</p>
<ul>
  <li><strong>Body fat percentage and fat mass</strong>: how much of your weight is fat.</li>
  <li><strong>Skeletal muscle mass</strong>: the muscle you build and keep with strength training.</li>
  <li><strong>Lean mass by body segment</strong>: your arms, legs and trunk, so imbalances show up.</li>
  <li><strong>Visceral fat level</strong>: the deeper fat around your organs.</li>
  <li><strong>Body water and basal metabolic rate</strong>: useful context for nutrition and recovery.</li>
</ul>

<h2 id="why-40">Why it matters after 40</h2>
<p>After 40, muscle doesn't take care of itself. It's common for the scale to stay about the same while fat slowly goes up and muscle slowly goes down. You look and feel softer, even though your weight says nothing changed.</p>
<p>That's why so many people who are "doing everything right" feel stuck. Without body-composition numbers, you can't tell whether your training and eating are moving you in the right direction. An InBody scan turns guessing into numbers you can track. (More on that in <a href="/why-am-i-not-losing-weight">why you're not losing weight</a>.)</p>
<p>A scan also catches body recomposition: fat going down and muscle going up while your weight stays the same. Coach Dan explains it in <a href="/how-to-lose-weight-after-40#scale">how to lose weight after 40</a>.</p>

<h2 id="how">How the scan works</h2>
<p>You step onto the InBody barefoot and hold the hand electrodes. The device sends a small, painless electrical signal through your body and measures how it travels through muscle, fat and water. You don't feel anything, you stay fully dressed, and the whole thing takes about a minute. You get a printout and Dan walks you through every number.</p>

<h2 id="accurate">Is an InBody scan accurate?</h2>
<p>This gets argued about online, so here is the honest answer. An InBody uses bioelectrical impedance, which estimates body fat by how a small signal travels through muscle, fat and water. For a single, exact body-fat percentage, a lab method like a DEXA scan is more precise. Where InBody is strong, and where it actually matters for training, is tracking change over time. Tested under the same conditions each visit, it reliably shows whether your fat is going down and your muscle is going up, which is the number you act on. The trend across several scans tells you far more than any one reading, from any method.</p>

<h2 id="prep">How to prepare</h2>
<p>InBody results are most useful when you test under the same conditions each time. For the most consistent numbers:</p>
<ul>
  <li>Test at about the same time of day, ideally earlier in the day.</li>
  <li>Skip eating for about two hours beforehand.</li>
  <li>Don't work out right before your scan.</li>
  <li>Use the restroom first.</li>
  <li>Remove watches, jewelry and anything metal.</li>
</ul>

<h2 id="safety">Who shouldn't use it</h2>
<p>Don't take an InBody scan if you have a pacemaker or another implanted electronic medical device, or if you're pregnant. InBody scans are for general fitness tracking. They don't diagnose or treat any condition and aren't a substitute for medical care. If you're unsure, ask your physician first. See our <a href="/disclaimer#recovery-tech">health disclaimer</a> for more.</p>

<h2 id="fig">How we use InBody at Fig Performance</h2>
<p>The scan is the first and last step of the Fig method: <strong>Scan. Plan. Train. Recover. Re-scan.</strong></p>
<ul>
  <li><strong>Scan</strong>: your first scan sets your baseline.</li>
  <li><strong>Plan</strong>: Coach Dan builds your strength training and nutrition plan around those numbers and around anything that hurts.</li>
  <li><strong>Re-scan</strong>: regular re-scans show what's changing: fat down, muscle up, and where you're making progress.</li>
</ul>
<p>Your free consult includes an InBody scan, and training clients are re-scanned regularly as part of their program.</p>

<h2 id="visit">Get your scan in Placentia</h2>
<p>Fig Performance is a private, coach-led strength gym on E. Yorba Linda Blvd in Placentia, a short drive from Yorba Linda, Fullerton, Brea, Anaheim Hills and Villa Park.</p>
{CTA}"""

inbody_faqs = [
    ("Is an InBody scan accurate?",
     "InBody is a reliable way to track changes in your body fat and muscle over time, as long as you test under the same conditions each time. It isn't a medical test, and numbers can shift a little with hydration and food. The trend across several scans is what matters most."),
    ("How often should I get re-scanned?",
     "Most people re-scan every 4 to 8 weeks. That's long enough for real changes in fat and muscle to show up. Coach Dan will tell you when to re-scan based on your plan."),
    ("How much does an InBody scan cost at Fig Performance?",
     "Your free consult includes an InBody scan. Training clients are re-scanned regularly as part of their program. Call or text (714) 396-7178 with any questions."),
    ("Is InBody better than a bathroom scale?",
     "A bathroom scale only tells you total weight. InBody separates that weight into fat, muscle and water, so you can see whether you're losing fat or losing muscle, even when the scale doesn't move."),
    ("Where can I get an InBody scan near Yorba Linda or Fullerton?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia, CA 92870, close to Yorba Linda, Fullerton, Brea, Anaheim Hills and Villa Park. We're open Monday through Friday, 5 AM to 8:30 PM, and Saturday, 5 AM to 12 PM."),
]

# ---------------------------------------------------------------- Red light
red_img = """<p><picture>
  <source type="image/webp" srcset="/assets/gym/red-light-480.webp 480w, /assets/gym/red-light.webp 900w" sizes="(min-width: 960px) 720px, 92vw">
  <img src="/assets/gym/red-light-480.jpg" srcset="/assets/gym/red-light-480.jpg 480w, /assets/gym/red-light.jpg 900w" sizes="(min-width: 960px) 720px, 92vw" width="480" height="720" loading="lazy" decoding="async" alt="Red light therapy panel at Fig Performance in Placentia, lit up with rows of red LEDs">
</picture></p>"""

red_body = f"""<p class="legal-intro">At Fig Performance, red light therapy is part of how you recover between training sessions. It's included for every client, built into the routine alongside vibration therapy, and set up so you can use it without a crowd or a wait.</p>

<h2 id="what">What red light therapy is</h2>
<p>Red light therapy uses a panel of LEDs that give off red and near-infrared light. You stand or sit in front of the panel for a short session. It doesn't use UV light, it isn't a tanning bed, and it doesn't feel like much beyond gentle warmth.</p>
{red_img}

<h2 id="research">What the research says</h2>
<p>Red light therapy is also called photobiomodulation. The evidence is not equally strong across everything it gets sold for, so here is the honest split.</p>
<p><b>Strongest: skin.</b> This is where the research holds up. A randomised trial found red light at 660nm cut wrinkle volume around the eyes by about 31% after ten sessions over four weeks, and small studies have confirmed collagen increases on biopsy. The effect is real but modest. Light softens fine lines. It does not fill deep folds.</p>
<p><b>Thinner: sleep and energy.</b> A 2026 meta-analysis of five small trials found a modest effect on perceived sleep quality, then warned the evidence is limited. For energy and athletic performance there is not much to stand on at all. We are not going to promise you either one.</p>
<p><b>Worth knowing about "FDA cleared."</b> You will see that phrase on nearly every red light device sold. Clearance means the device is unlikely to hurt you. It does not mean the agency tested whether it works. "FDA approved" is the wrong term for these panels, and anyone using it about one is overselling.</p>
<p>So we're straight with you: red light therapy is not a fat-loss tool and not a medical treatment. What changes your body after 40 is coached strength training, good nutrition and consistent recovery. Red light is one part of that recovery, not a replacement for it.</p>

<h2 id="session">What a session is like</h2>
<ul>
  <li>Coach Dan shows you how to use the panel the first time.</li>
  <li>You stand or sit in front of the panel for a few minutes.</li>
  <li>Don't stare directly into the lights.</li>
  <li>Many clients use it after training, on the same visit.</li>
</ul>

<h2 id="safety">Who should check with a doctor first</h2>
<p>Talk to your physician before using red light therapy if you're pregnant, have a light-sensitive condition, take medication that makes you sensitive to light, or have an implanted medical device. Red light therapy is offered for general wellness. It doesn't diagnose, treat, cure or prevent any disease. See our <a href="/disclaimer#recovery-tech">health disclaimer</a> for more.</p>

<h2 id="access">How to use it at Fig Performance</h2>
<p>Red light therapy is included for every Fig Performance client, along with <a href="/vibration-therapy-placentia">vibration therapy</a>, whether you train one-on-one or in semi-private groups. See <a href="/pricing">plans and pricing</a>, or ask about it at your free consult.</p>
<p>For a deeper look at how both tools work and why they matter more after 40, read <a href="/red-light-vibration-therapy-over-40">red light and vibration therapy for adults over 40</a>.</p>

<h2 id="cost">How much does red light therapy cost?</h2>
<p>Standalone red light sessions at wellness studios are usually sold per visit or as a monthly package. At Fig Performance, red light therapy comes with your training instead, so you get recovery, training space and coaching in one place. Semi-private is $180 to $345 a month. Ask about it at your <a href="/free-consult-placentia">free consult</a>.</p>

<h2 id="visit">Red light therapy in Placentia</h2>
<p>We're a private, coach-led strength gym on E. Yorba Linda Blvd in Placentia, a short drive from <a href="/personal-trainer-yorba-linda">Yorba Linda</a>, Fullerton, <a href="/personal-trainer-brea">Brea</a>, Anaheim Hills and Villa Park. Coming from Fullerton, we're a few minutes up Placentia Ave or the 57.</p>
{CTA}"""

red_faqs = [
    ("Is red light therapy included with training at Fig Performance?",
     "Yes. Red light therapy and vibration therapy are included for every client, in one-on-one training ($60 to $90 a session) and in semi-private training (from $180 a month)."),
    ("Does red light therapy help with fat loss?",
     "Don't count on it. The research on red light therapy for fat loss isn't strong. Fat loss after 40 comes from strength training, nutrition and consistency. We use red light as part of recovery."),
    ("Does red light therapy help muscle recovery?",
     "Some studies show it may help with muscle soreness and recovery, but the evidence is still developing and results vary. We treat it as one helpful part of a recovery routine, not a cure."),
    ("Is red light therapy safe?",
     "Red light therapy doesn't use UV light and is generally considered low risk. Don't stare into the panel, and check with your physician first if you're pregnant, sensitive to light, take light-sensitizing medication, or have an implanted medical device."),
    ("How much does red light therapy cost in Placentia?",
     "At Fig Performance, red light therapy is included for every client, along with vibration therapy. One-on-one is $60 to $90 a session and semi-private starts at $180 a month."),
    ("Where can I find red light therapy near Fullerton, Yorba Linda or Brea?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia, CA 92870, close to Yorba Linda, Fullerton, Brea, Anaheim Hills and Villa Park. We're open Monday through Friday, 5 AM to 8:30 PM, and Saturday, 5 AM to 12 PM."),
]

pages = {
    "inbody-scan-placentia.html": page(
        "inbody-scan-placentia",
        "InBody Scan in Placentia, CA | Fig Performance",
        "Get an InBody scan in Placentia. See your body fat, muscle and visceral fat, not just your weight. Included free with your consult.",
        "InBody Scan in Placentia | Fig Performance",
        "InBody scan", "InBody Scan in Placentia, CA",
        "InBody testing for adults over 40 who want real numbers, not guesses. Included with your free consult.",
        [("what", "What it measures"), ("why-40", "Why it matters after 40"), ("how", "How it works"),
         ("accurate", "Is it accurate?"), ("prep", "How to prepare"), ("safety", "Who shouldn't use it"),
         ("fig", "How we use it"), ("visit", "Get your scan")],
        inbody_body, inbody_faqs, "InBody Scan", updated="2026-11-27"),
    "red-light-therapy-placentia.html": page(
        "red-light-therapy-placentia",
        "Red Light Therapy in Placentia, CA | Fig Performance",
        "Red light therapy in Placentia, near Fullerton and Yorba Linda. Included with Fig Performance semi-private training. Cost, safety and what to expect.",
        "Red Light Therapy in Placentia | Fig Performance",
        "Recovery", "Red Light Therapy in Placentia, CA",
        "Part of the recovery routine at Fig Performance. Included for every client.",
        [("what", "What it is"), ("research", "What the research says"), ("session", "What a session is like"),
         ("safety", "Check with a doctor"), ("access", "How to use it"), ("cost", "Cost"), ("visit", "Visit us")],
        red_body, red_faqs, "Red Light Therapy", updated="2026-11-24"),
}

if __name__ == "__main__":
  for name, content in pages.items():
    (SITE / name).write_text(content)
    print("wrote", name, len(content))
