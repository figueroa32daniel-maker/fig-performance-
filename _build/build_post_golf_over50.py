"""Article: Strength training for golf after 50 in Placentia."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "strength-training-golf-over-50-placentia"

body = f"""<p class="legal-intro">Golf is a rotational sport. It demands hip mobility, thoracic spine rotation, posterior chain strength, and stability through the entire kinetic chain on every swing. After 50, the parts of the body that drive those movements start changing, and the game can tell.</p>

<p>The good news: strength training is one of the most effective things a golfer over 50 can do to stay on the course and hit better. Here's what changes after 50, what training addresses, and what a program looks like in practice.</p>

<h2 id="what-changes">What changes in the golfer's body after 50</h2>
<p>Muscle mass declines after 40 at roughly 1 to 2 percent a year without resistance training. For a golfer, that shows up as reduced clubhead speed, loss of distance, and less stability through the swing. The body starts to compensate, which often means altered swing mechanics and more stress on the joints that weren't designed for the load.</p>
<p>Hip mobility tends to decrease without active maintenance. The thoracic spine stiffens. The posterior chain — glutes, hamstrings, the muscles along the back of the body — weakens relative to the anterior chain if training is neglected. All three are central to a consistent, powerful golf swing.</p>
<p>Recovery slows too. A golfer over 50 who plays three rounds in a week will feel it longer than they would have at 35.</p>

{stats([("15-20%", "average clubhead speed loss per decade without training"), ("3x/week", "strength training frequency that maintains golf performance"), ("90 days", "our results-or-refund window at Fig Performance")])}

<h2 id="what-training-does">What strength training does for golfers over 50</h2>
<p>Progressive resistance training preserves and rebuilds muscle mass. For a golfer, the specific goals are: posterior chain strength (glutes, hamstrings, lower back), rotational core stability, hip mobility through loaded range of motion, and shoulder stability and strength.</p>
<p>The Jefferson curl is one of the best posterior chain movements available to golfers with back stiffness. It trains spinal flexion under load — the same demand the golf swing makes — through a full range of motion. Dan works up gradually: bodyweight first, short range, then longer range, then loaded. The progression is slow and intentional. For golfers who have avoided bending or loading the back because of stiffness, it restores movement and strength in the direction the sport requires.</p>
<p>Hip hinge patterns — deadlifts and their variations — train the same kinetic chain that powers a golf swing from the ground up. Rotational core work stabilizes the transfer of force from lower body to upper body. Shoulder stability work protects the joint that takes the most wear in golfers over time.</p>

{callout("Strength training priorities for golfers over 50", "What the program targets", [
    "Posterior chain: glutes, hamstrings, spinal erectors",
    "Hip mobility through full, loaded range of motion",
    "Rotational core stability and power",
    "Shoulder stability: rotator cuff, scapular muscles",
    "Single-leg stability and balance for weight transfer"
])}

<h2 id="jonathan">What it looks like in practice</h2>
<p>Jonathan, 43, came to Fig Performance with a stiff back and shoulder pain. Bending over hurt. He had quit golf. After 90 days of structured private training — Jefferson curls, hip hinge work, rotational core, shoulder stability — he was Jefferson curling 135 lb. He's back on the golf course.</p>
<p>His program wasn't about making him an athlete. It was about rebuilding the capacity his body had lost and building strength where he was weak. The Jefferson curl was the keystone movement: once he could load his back through a full range of motion without pain, the golf swing started to feel different.</p>

{pullquote("He'd quit golf because bending over hurt. Now he's back on the course and Jefferson curling 135 pounds.")}

<h2 id="recovery">Recovery tools for active golfers</h2>
<p>Fig Performance has two recovery tools most gyms near Placentia don't offer: red light therapy and vibration therapy.</p>
<p>Red light therapy uses specific wavelengths of light to accelerate cellular repair and reduce post-session soreness in the 24 to 72 hours after training. For a golfer who wants to train and play without spending two days recovering, it shortens the gap between sessions.</p>
<p>Vibration therapy drives lymphatic drainage and reduces muscle stiffness. The lymphatic system clears metabolic waste from muscle tissue but has no pump of its own — movement does that. Vibration creates the same clearing effect without adding to your training load. For stiff joints and chronic tightness, it makes a difference before you tee off.</p>

<h2 id="program">Starting a program</h2>
<p>Fig Performance is a private one-on-one personal training studio at 1284 E. Yorba Linda Blvd in Placentia. Dan Figueroa, ACSM certified personal trainer and Precision Nutrition Level 1 certified nutrition coach, designs every program. No group classes, no waiting for equipment.</p>
<p>Personal training runs $60 to $90 a session, billed weekly or monthly. The free in-person consult includes an InBody body composition scan. Sessions run Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon. Early morning spots fill first.</p>
<p>Clients come from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County.</p>
{CTA}"""

faqs = [
    ("Does strength training help golf performance after 50?",
     "Yes. Resistance training preserves muscle mass and addresses the specific weaknesses that affect golf after 50: posterior chain strength, hip mobility, rotational core stability, and shoulder stability. Golfers who train consistently typically maintain or improve clubhead speed and distance as they age, compared to those who don't."),
    ("What exercises are best for golfers over 50?",
     "Posterior chain movements (hip hinges, deadlift variations), loaded hip mobility work (Jefferson curls, Romanian deadlifts), rotational core exercises, single-leg work for stability and weight transfer, and shoulder stability exercises are the foundation. The specific program depends on your starting strength, mobility, and history."),
    ("What is a Jefferson curl and why does it matter for golf?",
     "A Jefferson curl is a loaded spinal flexion exercise. You hold a weight and round the spine forward through a full range of motion, then unroll from the bottom up. For golfers with back stiffness — a very common complaint — it trains the exact movement pattern the swing demands. Dan teaches it progressively: bodyweight first, short range, then longer range, then loaded."),
    ("Can I still play golf while strength training?",
     "Yes. The training program at Fig Performance is designed around your life, not the other way around. If you're playing three rounds a week, the training schedule fits around that. Recovery tools like red light therapy and vibration therapy shorten the time between training and feeling ready to play."),
    ("How long before I see results from strength training for golf?",
     "Most clients notice changes in how they feel — less stiffness, better stability, more energy through a round — within the first 30 days. Measurable changes in body composition and strength typically show up clearly by 60 to 90 days. Fig Performance offers a results-or-refund window: if your InBody hasn't improved at 90 days, we refund you."),
    ("Where is Fig Performance located?",
     "Fig Performance is at 1284 E. Yorba Linda Blvd in Placentia, behind the Sherwin-Williams. We serve golfers from Placentia, Yorba Linda, Fullerton, Brea, Anaheim Hills, and throughout North Orange County."),
]

html = page(
    SLUG,
    "Strength Training for Golf After 50 | Fig Performance Placentia",
    "Strength training helps golfers over 50 maintain distance, reduce stiffness and stay on the course. Private training in Placentia. InBody tracking. Free consult.",
    "Strength Training for Golf After 50: What Changes and How to Stay on the Course",
    "Fitness After 50", "Golf and Strength Training",
    "What the body loses after 50, and the program that keeps you swinging.",
    [("what-changes", "What changes after 50"), ("what-training-does", "What strength training does for golfers"),
     ("jonathan", "What it looks like in practice"), ("recovery", "Recovery tools for active golfers"),
     ("program", "Starting a program")],
    body, faqs, "Strength Training for Golf After 50", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
