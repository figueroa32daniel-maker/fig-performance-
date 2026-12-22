"""Adds the wave 4 guides (Dec 21, 2026, approved by Dan) to guides/index.html, sitemap.xml and llms.txt,
plus two contextual links. Safe to run twice."""
import re, json, html as H, pathlib
import build_new_guides4 as G
R = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://www.figperformance.com"

p = R / "guides/index.html"; t = p.read_text()
for a in G.ARTICLES:
    if f'/guides/{a["slug"]}"' in t: continue
    card = (f'<li class="guide-card-item"><h3><a href="/guides/{a["slug"]}">{H.escape(a["h1"])}</a></h3><p>{H.escape(a["summary"])}</p>'
            f'<a class="guide-read" href="/guides/{a["slug"]}">Read the guide</a></li>')
    i = t.index('</li></ul><h2 id="more">') + len('</li>')
    t = t[:i] + card + t[i:]
    m = re.search(r'("itemListElement":\[)(.*?)(\]\})', t, flags=re.S)
    n = m.group(2).count('"ListItem"') + 1
    item = json.dumps({"@type": "ListItem", "position": n, "url": f"{BASE}/guides/{a['slug']}", "name": a["h1"]}, separators=(",", ":"), ensure_ascii=False)
    t = t[:m.end(2)] + "," + item + t[m.end(2):]
p.write_text(t)

p = R / "sitemap.xml"; t = p.read_text()
for a in G.ARTICLES:
    loc = f"{BASE}/guides/{a['slug']}"
    if loc + "<" not in t:
        t = t.replace("</urlset>", f"  <url><loc>{loc}</loc><lastmod>2026-12-21</lastmod></url>\n</urlset>")
p.write_text(t)

p = R / "llms.txt"; lines = p.read_text().split("\n")
last = max(i for i, l in enumerate(lines) if "figperformance.com/guides/" in l)
add = [f"- [{a['h1']}]({BASE}/guides/{a['slug']}): {a['summary']}" for a in G.ARTICLES if f"/guides/{a['slug']})" not in "\n".join(lines)]
lines[last + 1:last + 1] = add
p.write_text("\n".join(lines))

def link(path, anchor_tail, extra):
    p = R / path; t = p.read_text()
    if extra in t: return
    i = t.rindex("</p>", 0, t.index('<aside class="author-box"'))
    t = t[:i] + " " + extra + t[i:]; p.write_text(t)
link("guides/two-strength-sessions-a-week-over-40.html", "", 'Only have one day? See <a href="/guides/one-strength-session-a-week-after-40">whether one session a week is enough</a>.')
link("guides/personal-trainer-cost-north-orange-county-2027.html", "", 'For a studio-by-studio look, see my <a href="/guides/best-personal-trainers-placentia-yorba-linda-brea">comparison of personal trainers in Placentia, Yorba Linda and Brea</a>.')
print("listed", len(G.ARTICLES))
