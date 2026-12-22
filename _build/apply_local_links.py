"""Dec 22, 2026: point the site's own links at the two local pages that should rank, /personal-trainer-placentia and
/personal-trainer-yorba-linda. Before this only one page linked to the Placentia page in its text. Safe to run again.
SUPERSEDED later on Dec 22, 2026: Dan chose the homepage as the owner of "personal trainer Placentia". Do not re-run for the Placentia page; see MEMORY.md."""
from pathlib import Path
import glob, re
ROOT = Path(__file__).resolve().parents[1]
P = '<a href="/personal-trainer-placentia">private personal training in Placentia</a>'
def edit(f, old, new):
    p = ROOT / f; s = p.read_text()
    if new in s: return
    assert s.count(old) == 1, (f, s.count(old), old[:60])
    p.write_text(s.replace(old, new))
for p in sorted(ROOT.glob("personal-trainer-*.html")):
    if p.name in ("personal-trainer-placentia.html", "personal-trainer-executives-placentia.html"): continue
    s = p.read_text(); i = s.find('id="visit"')
    if i < 0 or "private personal training in Placentia</a>" in s: print("skip", p.name); continue
    m = re.compile(r'(<a href="https://www\.google\.com/maps/search[^>]*>Get directions[^<]*</a>\.)').search(s, i)
    if not m: print("no directions", p.name); continue
    p.write_text(s[:m.end()] + f" More about the studio: {P}." + s[m.end():])
edit("guides/who-fig-performance-is-for.html", "in Placentia, close to Yorba Linda, Brea,", 'in <a href="/personal-trainer-placentia">Placentia</a>, close to <a href="/personal-trainer-yorba-linda">Yorba Linda</a>, Brea,')
edit("guides/best-personal-trainers-placentia-yorba-linda-brea.html", "Sessions are 50 minutes. Semi-private includes", f'Sessions are 50 minutes. Read more about {P}, or <a href="/personal-trainer-yorba-linda">how it works if you live in Yorba Linda</a>. Semi-private includes')
edit("personal-trainer-placentia.html", "<h1>Private Personal Training in Placentia for Adults Over 40</h1>", "<h1>Private Personal Trainer in Placentia for Adults Over 40</h1>")
