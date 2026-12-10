"""Article: eating on the road for work (airports, client dinners, gas stations). From Dan's Dec 10, 2026 voice answers."""
from build_pages import page, SITE, CTA, callout, pullquote, stats

DATE = "2026-12-10"
SLUG = "eating-on-the-road-for-work"

body = f"""<p class="legal-intro">When work gets crazy, I focus on protein. It is the one thing that works for almost everyone, so it is the one thing I protect when everything else slips.</p>

<h2 id="rule">The one rule: count your protein</h2>
<p>If you cannot keep track of calories on the road, keep track of protein. Look at each meal, count the protein in it, and add it up. On travel days I want you at <strong>at least 100 grams a day for men and at least 80 for women</strong>. Those are minimums. When you can, aim for at least 0.8 grams per pound of your body weight, or of your goal weight if you are trying to lose fat.</p>
<p>Most people already know what to do. They just are not doing it when they are away from home, and protein is the easiest place to start.</p>

<h2 id="airports">Airports</h2>
<p>There are plenty of options. At LAX, I go to Panda Express. Any place that serves a portion of chicken, beef or steak with a vegetable is a good choice, because you get the protein and some vegetables in one meal. See our guide to <a href="/panda-express-after-40">eating at Panda Express after 40</a>.</p>
<p>I am not strict about it. Sometimes the only thing a place has is fried chicken. That is fine. Choose the protein. You will not always get the option you wanted, and that is not a reason to give up the day.</p>

<h2 id="dinners">Client dinners</h2>
<p>If you control what you order, skip the carb or keep it small, and go heavier on protein and vegetables. Skip regular sugary drinks. Zero and diet drinks are fine, so Coke Zero works. If you are having alcohol, pick a low-calorie drink, like tequila and soda water, so you are not adding calories you do not notice.</p>

<h2 id="gas">Gas stations and long drives</h2>
<p>There are more options than people think. Beef sticks, protein shakes, protein bars, yogurt parfaits, fruit and sandwiches are all common, and I use them myself.</p>

{callout("On the road", "Protein when you are traveling", ["At least 100 g a day for men and 80 g for women, as a minimum", "Aim for at least 0.8 g per pound of body weight or goal weight", "If you cannot track calories, track protein", "Choose the protein first, even when the menu is not great"])}

<h2 id="grocery">Do one grocery run</h2>
<p>When you are staying somewhere new and do not want to drive around looking for food, make one trip to the grocery store. Buy ready-to-eat proteins and carbs that need no cooking: prepackaged, pre-cooked, easy. Then you have what you need in the room for the whole trip. For more, see our guides to <a href="/eat-out-lose-fat">eating out and still losing fat</a> and <a href="/high-protein-fast-food-after-40">high-protein fast food after 40</a>.</p>

<h2 id="results">What it looks like in practice</h2>
<p>Teresa, one of our clients, lost 2 pounds during a week away. Her main change was getting more protein in. Individual results vary.</p>
<p>Protein keeps you fuller, and when you feel full you eat less without trying. It is also what maintains muscle and helps you build it, which is why it is the first thing I protect when work and travel take over.</p>
<p>If you travel for work and want a plan built around it, see <a href="/personal-training-business-travelers">personal training for business travelers</a>, and the <a href="/hotel-workout">hotel workout guide</a> for what to do once you have eaten.</p>
{CTA}"""

faqs = [
    ("How much protein should I eat when I travel?",
     "At least 100 grams a day for men and at least 80 for women, as a minimum. When you can, aim for at least 0.8 grams per pound of your body weight, or your goal weight if you want to lose fat. If you cannot track calories, track protein."),
    ("What should I order at an airport?",
     "A portion of chicken, beef or steak with a vegetable, like at Panda Express. If the only option is fried chicken, choose the protein anyway."),
    ("What should I order at a client dinner?",
     "Skip the carb or keep it small, and order more protein and vegetables. Choose zero or diet drinks over sugary ones, and a low-calorie alcoholic drink like tequila and soda water if you drink."),
    ("What can I buy at a gas station?",
     "Beef sticks, protein shakes, protein bars, yogurt parfaits, fruit and sandwiches."),
    ("How do I avoid driving around for food in a new city?",
     "Make one grocery run for ready-to-eat protein and carbs that are prepackaged or pre-cooked, so you have food in the room for the whole trip."),
]

html = page(
    SLUG,
    "Eating on the Road for Work: Airports, Dinners | Fig Performance",
    "How to eat when you travel for work: count your protein, what to order at airports and client dinners, and one grocery run. From Coach Dan Figueroa.",
    "How to Eat on the Road When You Travel for Work",
    "Fitness After 40", "How to Eat on the Road When You Travel for Work",
    "Airports, client dinners and gas stations: the protein rule I use when work gets crazy.",
    [("rule", "The one rule: count your protein"), ("airports", "Airports"), ("dinners", "Client dinners"),
     ("gas", "Gas stations and long drives"), ("grocery", "Do one grocery run"), ("results", "What it looks like in practice")],
    body, faqs, "Eating on the Road for Work", kind="article", published=DATE)

if __name__ == "__main__":
    (SITE / f"{SLUG}.html").write_text(html)
    print("wrote", SLUG, len(html))
