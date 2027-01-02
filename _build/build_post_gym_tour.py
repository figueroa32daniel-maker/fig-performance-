"""Build the approved Yorba Linda gym-tour guide."""
from build_pages import page, SITE

SLUG = "gym-tour-questions-yorba-linda"
TITLE = "What to Ask at a Gym Tour Near Yorba Linda After 40"
DESCRIPTION = "Touring a gym near Yorba Linda? Ask about coaching, group size, schedule, progress and the full cost before choosing a strength training program."
INTRO = """If you’re touring a gym near Yorba Linda, ask who will coach you, what your first month will look like and how the program fits into a normal workweek. Before you leave, get the session length, group size, monthly cost and cancellation terms in writing. Use the same questions at each studio so you can compare what you’d actually get."""
BODY = """<h2 id="coach">Ask who will coach you after the tour</h2>
<p>“Will I work with the coach I’m meeting today?” Ask who builds the program and who will run your regular sessions. In a small group, ask how many clients can book the same time slot and how the coach handles different abilities in the same session. If you can observe a session, watch how the coach responds when a client has trouble with an exercise.</p>
<h2 id="schedule">Bring a realistic week from your calendar</h2>
<p>Ask which appointments are consistently available. If you can train before work Tuesday and Thursday but travel the first week of every month, bring that up during the tour. Ask what happens to a missed session and whether you can get workouts for the weeks you’re on the road. A convenient introductory slot tells you less than a recurring slot you can keep.</p>
<h2 id="progress">Ask what the coach will track in the first month</h2>
<p>Pick one thing that matters to you. It might be feeling more confident with free weights or getting back to a routine after a few years away. Ask what the coach would write down at your first session, what they would revisit after a month and what would prompt them to adjust your program. An example using your goal is more helpful than a list of equipment.</p>
<h2 id="commitment">Compare the full commitment</h2>
<p>Write down the number of coached sessions you’ll get, the billing schedule, the minimum term and what happens if work or family interrupts your schedule. When you compare a per-session price with a monthly plan, ask for the total cost over the same period and check how much direct coaching each plan includes. Take the written terms home if you’re still deciding.</p>
<h2 id="consultation">What happens at a FIG Performance consultation?</h2>
<p>At FIG Performance in Placentia, the free 45-minute consultation includes a movement assessment, a body composition scan and a conversation about your goals. Bring your calendar and one thing you want to improve. We can talk through how private or semi-private coaching would fit your schedule. Our studio is at 1284 E. Yorba Linda Blvd in Placentia.</p>
<p><a href="/personal-trainer-yorba-linda">See training options and pricing for Yorba Linda residents</a> · <a href="/free-consult-placentia">Book a free consultation</a></p>"""
CONTENTS = [('coach', 'Ask who will coach you after the tour'), ('schedule', 'Bring a realistic week from your calendar'), ('progress', 'Ask what the coach will track in the first month'), ('commitment', 'Compare the full commitment'), ('consultation', 'What happens at a FIG Performance consultation?')]

if __name__ == "__main__":
    article = page(
        SLUG, TITLE, DESCRIPTION, TITLE,
        "Fitness after 40", TITLE, INTRO, CONTENTS, BODY,
        [("What should I take to a gym tour?",
          "Bring a realistic week from your calendar and one training goal. Ask about recurring appointment times, who will coach you, and the full cost and commitment.")],
        TITLE, kind="article", published="2026-12-18",
    )
    article = article.replace(
        "45 minutes with a Fig Performance coach: an InBody scan",
        "45 minutes with a Fig Performance coach: a body composition scan",
    )
    (SITE / f"{SLUG}.html").write_text(article)
