#!/usr/bin/env python3
"""Swap homepage press-strip text names for approved logo images.

Only outlets listed in _build/press_logos.json with "approved": true AND an existing
file in assets/press-logos/ are swapped; all others stay as text. Idempotent.
Add a logo ONLY after written permission (see project doc press-logo-permission-requests-dec1).
Manifest entry: {"FOX Illinois": {"file": "fox-illinois.svg", "approved": true, "mono": true, "w": 120, "h": 28}}
mono=true renders the logo white via CSS (only where the owner's guidelines allow recolouring).
"""
import json, os, re, html
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
man = json.load(open(R + '_build/press_logos.json'))
s = open(R + 'index.html', encoding='utf-8').read()
def swap(m):
    pre, label, name_or_img, post = m.group(1), m.group(2), m.group(3), m.group(4)
    # recover the plain outlet name from the aria-label
    name = html.unescape(label).replace(', press release (opens in a new tab)', '')
    e = man.get(name)
    if not e or not e.get('approved') or not os.path.exists(R + 'assets/press-logos/' + e['file']):
        return pre + html.escape(name, quote=False).replace('&amp;', '&amp;') + post
    cls = 'pl-img pl-mono' if e.get('mono') else 'pl-img'
    img = '<img class="%s" src="/assets/press-logos/%s" alt="%s" width="%d" height="%d" loading="lazy" decoding="async">' % (
        cls, e['file'], html.escape(name), e['w'], e['h'])
    return pre + img + post
pat = re.compile(r'(<li><a href="[^"]+" target="_blank" rel="noopener noreferrer" aria-label="([^"]+)">)(.*?)(</a></li>)', re.S)
n = 0
def cnt(m):
    global n; n += 1; return swap(m)
s2 = pat.sub(cnt, s)
assert n == 8, n
open(R + 'index.html', 'w', encoding='utf-8').write(s2)
print('outlets processed:', n)
