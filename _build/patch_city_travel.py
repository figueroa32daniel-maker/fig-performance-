"""Insert a short travel-professional section into six city pages (direct HTML patch; safe to run twice)."""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
MARK = 'id="travel"'
# route fact comes from each page's own "Getting here" text
CITIES = {
 "brea": ("Brea", "Kraemer Blvd or the 57"),
 "anaheim-hills": ("Anaheim Hills", None),
 "anaheim": ("Anaheim", None),
 "la-habra": ("La Habra", "Imperial Highway"),
 "orange": ("Orange", None),
 "villa-park": ("Villa Park", None),
}
for slug, (name, route) in CITIES.items():
    f = ROOT / f"personal-trainer-{slug}.html"
    t = f.read_text()
    if MARK in t:
        continue
    via = f" by {route}" if route else ""
    sec = (f'<h2 id="travel">If you travel for work from {name}</h2>\n'
           f'<p>Many of our clients near {name} are sales leaders, finance leaders and business owners who are on the road as much as they are home. '
           f'We schedule your private sessions around the days you are in town, and give you a short travel workout and online coaching for the days you are not. '
           f'The studio is a short trip{via} from {name}, open from 5 AM. Read more about <a href="/personal-training-business-travelers">personal training for business travelers</a>.</p>\n\n')
    t = t.replace('<h2 id="start">', sec + '<h2 id="start">', 1)
    t = t.replace('<li><a href="#pricing">Pricing</a></li>', f'<li><a href="#travel">If you travel for work</a></li><li><a href="#pricing">Pricing</a></li>', 1)
    f.write_text(t)
    print("patched", slug)
