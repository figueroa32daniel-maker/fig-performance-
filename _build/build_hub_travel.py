"""Hub: personal training for business travelers over 40 (Placentia and North Orange County)."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "personal-training-business-travelers"

body = f"""<p class="legal-intro">Your routine does not fall apart because you lack discipline. It falls apart the week you are in three cities, or the week of quarter-end close. At Fig Performance in Placentia, we build a training plan around that reality: private sessions in the studio on the days you are home, and a short plan you can run anywhere on the days you are not.</p>

<p>We work with sales leaders, finance leaders and other busy professionals over 40 who already know what to do. What they have never had is a plan that still works when the calendar blows up.</p>

<h2 id="why">Why travel resets your progress</h2>
<p>Most programs assume a normal week. Yours has client dinners, early flights, hotel gyms with two dumbbells, and a Friday that turns into Sunday night email. Each trip becomes a reason to skip, and each skipped week makes the next session feel like starting over.</p>
<p>Past 40, that matters more. Muscle takes steady, repeated work to build and keep, so a plan that only works at home keeps getting interrupted at exactly the wrong times.</p>

<h2 id="system">How we keep your training going on the road</h2>
<p>There are three parts, and each one is built around your schedule.</p>
<ul>
<li><strong>Studio sessions on the days you are home.</strong> Private, one on one, with a coach who adjusts your program as you progress. We open at 5 AM, Monday through Friday, and stay open until 8:30 PM, with Saturday hours from 5 AM to noon.</li>
<li><strong>A travel workout you can run anywhere.</strong> Coach Dan's hotel method: use the hotel gym if it has dumbbells, find a gym nearby with a day or week pass if it does not, and fall back on bands or a room circuit. The travel session is push, squat, pull, core, and a carry or arms. Read the <a href="/hotel-workout">full hotel workout guide</a>, and <a href="/workout-when-work-gets-crazy">the minimum workout when work gets crazy</a>.</li>
<li><strong>Workouts for the weeks you are away.</strong> If you train with us in person, we give you workouts to do while you travel, for example the week you are at a conference in Denver. You can send us questions while you are away, and when you are back you pick your program up where you left off in the studio.</li>
</ul>

{callout("On the road", "The rules we use for travel weeks", ["Hotel gym with dumbbells first, a nearby gym pass second, bands or a room circuit last", "One or two workouts a week is enough to maintain what you built", "Protein floor of about 100 g for men and 80 g for women, from two shakes plus a bar or Greek yogurt, and a protein and fiber dinner", "Twenty minutes beats nothing"])}

<h2 id="eating">Eating when the menu is not yours</h2>
<p>Hotel breakfasts, airport gates and client dinners are where most travelers lose the week. We work out what to order at the places you already go, instead of asking you to eat differently than the people you are with. For the full rules, read <a href="/eating-on-the-road-for-work">how to eat on the road for work</a>. For a starting point, see our guides to <a href="/eat-out-lose-fat">eating out and still losing fat</a> and <a href="/high-protein-fast-food-after-40">high-protein fast food after 40</a>.</p>

<h2 id="proof">Clients with the same schedule</h2>
<p>These are real clients who gave permission to share their stories. Individual results vary.</p>
<ul>
<li><a href="/case-studies/greg"><strong>Greg, 55, regional sales leader.</strong></a> Lost 27 pounds in 8 months, from 232 to 205. He booked two early studio sessions on the days he was in town and kept a short dumbbell workout for travel.</li>
<li><a href="/case-studies/karen"><strong>Karen, 53, enterprise sales leader.</strong></a> Lost 24 pounds in 9 months, from 176 to 152. She started with two studio sessions on the mornings she worked from home and had a short workout for conference weeks.</li>
<li><a href="/case-studies/lauren"><strong>Lauren, 42, CFO.</strong></a> Lost 7 pounds in 5 months and stopped dropping lifting every month-end close. Online coaching gave her two repeatable strength workouts and a shorter version for close week.</li>
</ul>

<h2 id="start">How to start</h2>
<p>Book a free consultation at the studio in Placentia. We look at your travel schedule, your goals and your starting point, and we show you what your first weeks would look like. Your first session includes an InBody scan, so you have a baseline for muscle and body fat. If you train your sessions, follow the plan, and your results have not moved at 90 days, we refund you.</p>
<p>Clients come from Placentia, Yorba Linda, Brea, Fullerton, Anaheim Hills and throughout North Orange County. See <a href="/personal-trainer-executives-placentia">personal training for executives</a> and <a href="/online-personal-trainer">online coaching</a> for more.</p>
{CTA}"""

faqs = [
    ("Can I keep training if I travel every week?",
     "Yes. We pair private studio sessions on the days you are home with workouts for the weeks you are away, and you can send us questions while you travel. One or two workouts a week on the road is enough to maintain what you built."),
    ("What do I do if my hotel gym is bad?",
     "Use the hotel gym if it has dumbbells. If not, find a gym nearby with a day or week pass, then fall back on bands, then a 20 minute room circuit. Our hotel workout guide walks through each option."),
    ("What do I do on the weeks I travel?",
     "If you train with us in person, we give you workouts to do while you are away, and you can ask us questions along the way. When you are back, you pick your program up where you left off in the studio. For scheduled video calls and a fully remote program, see our online coaching."),
    ("What are your hours?",
     "Monday through Friday, 5 AM to 8:30 PM, and Saturday 5 AM to noon. We are closed Sunday."),
    ("Who is this for?",
     "Busy professionals over 40 who travel for work, such as sales leaders, finance leaders and business owners, and who want to build strength and muscle without losing progress every time they leave town."),
]

html = page(
    SLUG,
    "Personal Trainer for Business Travelers | Fig Performance",
    "Private personal training in Placentia for busy professionals over 40 who travel for work. Studio sessions at home, a travel plan on the road. Free consult.",
    "Personal Training for Business Travelers Over 40",
    "Training for Travelers", "Personal Training for People Who Travel for Work",
    "Stay strong through client dinners, flights and quarter-end, with a plan that works at home and on the road.",
    [("why", "Why travel resets your progress"), ("system", "How we keep your training going"),
     ("eating", "Eating when the menu is not yours"), ("proof", "Clients with the same schedule"),
     ("start", "How to start")],
    body, faqs, "Personal Training for Business Travelers",
    kind="service", updated=DATE,
    service_name="Personal Training for Business Travelers",
    service_type="Personal training",
    service_desc="Private one-on-one personal training in Placentia for busy professionals over 40 who travel for work, with workouts for the weeks you are away.")

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
