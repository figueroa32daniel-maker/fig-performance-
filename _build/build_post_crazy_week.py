"""Article: the minimum workout when work gets crazy. From Dan's Dec 10, 2026 voice answers."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "workout-when-work-gets-crazy"

body = f"""<p class="legal-intro">On a crazy week, one 30 minute workout is the minimum, and two is the best case. If you lift hard enough with the right weight, that is enough to keep what you built.</p>

<h2 id="minimum">The minimum: one workout</h2>
<p>When quarter-end, month-end close or back-to-back trips take over, I do not ask clients to keep their full schedule. I ask for one workout. It does not need to be long. Thirty minutes is really all you need, as long as you lift intensely enough and use the right amount of weight.</p>

{stats([("1", "workout a week is the minimum"), ("2", "workouts is the best case"), ("30 min", "is all you need per session")])}

<h2 id="two">Two workouts is the target</h2>
<p>Two 30 minute sessions in a crazy week is gold. That is what I tell people to aim for. If you are an overachiever, make it three days. But on the weeks when work wins, one workout still counts, and it is far better than none.</p>

<h2 id="how">What makes 30 minutes enough</h2>
<p>The session works because of how you do it, not how long it takes. Lift intensely enough, use the right amount of weight, and keep the session simple. If you are traveling, our <a href="/hotel-workout">hotel workout guide</a> shows the push, squat, pull, core and carry session I use on the road, and what to do when the gym is not what you expected.</p>

{callout("Crazy week", "What to do when work wins", ["One 30 minute workout is the minimum", "Two 30 minute workouts is the best case", "Three days if you are an overachiever", "Keep your protein up: at least 100 g for men and 80 g for women"])}

<h2 id="protein">Protect your protein too</h2>
<p>When work gets crazy, I focus on protein. If you cannot track calories, track protein. Read how to do it in <a href="/eating-on-the-road-for-work">eating on the road for work</a>.</p>

<h2 id="clients">Clients with the same schedule</h2>
<p>Lauren, a CFO, used to drop lifting every month-end close. Online coaching gave her two strength workouts she could repeat and a shorter version for close week. Karen leads an enterprise sales team and had a short workout for conference weeks. Read their stories: <a href="/case-studies/lauren">Lauren</a> and <a href="/case-studies/karen">Karen</a>. If you want a plan built around a schedule like this, see <a href="/personal-training-business-travelers">personal training for business travelers</a>.</p>
{CTA}"""

faqs = [
    ("What is the minimum workout when work gets crazy?",
     "One 30 minute workout a week is the minimum, if you lift intensely enough and use the right amount of weight."),
    ("How many workouts should I do in a busy week?",
     "Two 30 minute workouts is the best case. If you are an overachiever, three days."),
    ("Is 30 minutes really enough?",
     "Yes, if you lift with enough intensity and use the right amount of weight. Thirty minutes once a week is fine, and twice is better."),
    ("What should I do about food when work is crazy?",
     "Focus on protein. If you cannot track calories, track protein, aiming for at least 100 grams a day for men and 80 for women."),
    ("What if I am traveling?",
     "Use the hotel gym if it has dumbbells, a gym nearby with a day pass if not, then bands or a short room circuit. See our hotel workout guide."),
]

html = page(
    SLUG,
    "The Minimum Workout When Work Gets Crazy | Fig Performance",
    "One 30 minute workout a week is the minimum when work takes over, two is the best case. How to keep your progress through quarter-end and travel.",
    "The Minimum Workout When Work Gets Crazy",
    "Fitness After 40", "The Minimum Workout When Work Gets Crazy",
    "Quarter-end, month-end close and back-to-back trips: how little you can do and still keep your progress.",
    [("minimum", "The minimum: one workout"), ("two", "Two workouts is the target"), ("how", "What makes 30 minutes enough"),
     ("protein", "Protect your protein too"), ("clients", "Clients with the same schedule")],
    body, faqs, "Workout When Work Gets Crazy", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
