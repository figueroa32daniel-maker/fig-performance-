#!/usr/bin/env python3
"""Apply outlet logos (from _build/press_logo_files.json, files in assets/press-logos/) to the
homepage strip and the /press cards. Idempotent. Outlets without a logo file stay as text.
To upgrade a logo: drop a higher-resolution WebP/PNG/SVG in assets/press-logos/, update w/h in the JSON, re-run.
Source of current files: distributor's report thumbnails (low resolution); NBC Right Now and KHQ have none."""
import re, json, html
R = __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))) + '/'
F = json.load(open(R + '_build/press_logo_files.json'))
cov = [x['name'] for x in json.load(open(R + '_build/press_coverage.json'))]
home = {'FOX Illinois':'FOX Illinois','ABC 12':'ABC 12','NBC Right Now':'NBC Right Now','CBS 19 News':'CBS 19 News','CW 18 Milwaukee':'CW 18 Milwaukee','StreetInsider':'StreetInsider','NBC News 4 (KVOA)':'KVOA','FOX 43 (WTNZ)':'WTNZ FOX 43'}
alt = {'NBC Right Now':'NBC Right Now (NonStop Local, Tri-Cities Yakima)','WPGX FOX 28':'FOX 28 (WPGX)','WDFX FOX 34':'FOX 34 (WDFX)','WTNZ FOX 43':'FOX 43 (WTNZ)','CW 18 Milwaukee':'CW 18 Milwaukee','CBS 19 News':'CBS 19 News','KVOA':'NBC News 4 Tucson (KVOA)'}
def img(key, cls, name):
    e = F[key]
    return '<img class="%s" src="/assets/press-logos/%s" alt="%s logo" width="%d" height="%d" loading="lazy" decoding="async">' % (cls, e['file'], html.escape(name), e['w'], e['h'])
# homepage
s = open(R + 'index.html', encoding='utf-8').read()
pat = re.compile(r'(<li><a href="[^"]+" target="_blank" rel="noopener noreferrer" aria-label="([^"]+)">)(.*?)(</a></li>)', re.S)
def f(m):
    name = html.unescape(m.group(2)).replace(', press release (opens in a new tab)', '')
    key = home[name]
    inner = img(key, 'pl-img', name) if key in F else '<span class="pl-text">' + html.escape(name, quote=False) + '</span>'
    return m.group(1) + inner + m.group(4)
s, n = pat.subn(f, s); assert n == 8
if 'has-logos' not in s: s = s.replace('<ul class="press-strip-list">', '<ul class="press-strip-list has-logos">')
open(R + 'index.html', 'w', encoding='utf-8').write(s)
# /press cards
p = open(R + 'press.html', encoding='utf-8').read()
p = re.sub(r'<img class="press-cov-logo"[^>]*>', '', p)
for name in cov:
    if name not in F: continue
    a = '<li><p class="press-cov-outlet">%s</p>' % html.escape(name, quote=False)
    assert p.count(a) == 1, name
    p = p.replace(a, '<li>' + img(name, 'press-cov-logo', alt.get(name, name)) + '<p class="press-cov-outlet">%s</p>' % html.escape(name, quote=False))
open(R + 'press.html', 'w', encoding='utf-8').write(p)
print('home', n, 'press logos', sum(1 for x in cov if x in F))
