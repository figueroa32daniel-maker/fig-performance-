from build_pages import SITE,page,CTA
import re
DATE='2026-12-24'
compare='fig-performance-vs-smart-fit-method'
guide='strength-training-longevity-after-40'
def publish(slug,title,desc,kicker,h1,lede,sections,faq):
    toc=[(key,label) for key,label,_ in sections]
    content='\n'.join(f'<h2 id="{key}">{label}</h2>\n{copy}' for key,label,copy in sections)
    doc=page(slug,title,desc,h1,kicker,h1,lede,toc,content+CTA,faq,h1,kind='article',published=DATE)
    (SITE/(slug+'.html')).write_text(doc)
def photos(pair):
    return '<figure style="margin:1.6rem 0"><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'+''.join(f'<img loading="lazy" style="width:100%;height:auto;aspect-ratio:4/5;object-fit:cover" src="/assets/gym/{src}" alt="{alt}">' for src,alt in pair)+'</div><figcaption style="font-size:.92rem;margin-top:.6rem">Inside Fig Performance, Placentia</figcaption></figure>'
publish(compare,'Fig Performance vs. The Smart Fit Method | Yorba Linda','Compare 50-minute coached strength sessions in Placentia with 20-minute technology-assisted workouts in Yorba Linda, including how each tracks progress.','Placentia and Yorba Linda','Fig Performance vs. The Smart Fit Method','Which fits your week better, a 20-minute workout or 50 minutes with a strength coach?',[
('choice','What happens during a session?', '''<p>At <strong>The Smart Fit Method in Yorba Linda</strong>, trainers guide 20-minute workouts using specialized equipment. For example, its ARX machine adapts resistance as you push or pull. If you have a short break between meetings and want feedback from a machine during each rep, start there.</p>
<p>At <strong>Fig Performance in Placentia</strong>, you spend 50 minutes with Coach Dan, one-on-one or with up to two other clients. Dan watches how you move, cues your technique and adjusts the load. If you want to learn how to lift on your own when you travel, ask Dan to show you a hotel-gym version of a studio exercise.</p>'''+photos([('power-rack.webp','Strength training rack at Fig Performance'),('cable-station.webp','Cable station at the Placentia studio')])),
('progress','How does each studio measure progress?', '''<p>Smart Fit describes real-time feedback from its equipment and progress tracking in its app. Its free consultation includes a body composition scan.</p>
<p>At Fig, we compare what you can lift, how many reps you can do and how those movements feel. We use <a href="/inbody-scan-placentia">InBody scans</a> to estimate changes in body composition over time. Dan makes the training decisions. Private and semi-private training include scans, <a href="/red-light-therapy-placentia">red light therapy</a> and <a href="/vibration-therapy-placentia">whole-body vibration</a>.</p>'''),
('visit','Which location fits your schedule?',f'''<p><strong>Smart Fit Method</strong> is at 18220 Yorba Linda Boulevard, Suite 302, Yorba Linda. If you plan to combine workouts and recovery, ask how much time to allow for the full visit.</p>
<p><strong>Fig Performance</strong> is at 1284 E. Yorba Linda Boulevard in Placentia. Bring your next travel dates to a free consultation. We can map out which days to train here and what to do away from home. See <a href="/pricing">Fig’s current rates</a> and <a href="/{guide}">examples of client progress after 40</a>.</p>
<p>Fig Performance wrote this comparison. We checked <a href="https://smartfitmethod.com/location/yorba-linda">Smart Fit’s Yorba Linda location</a> and its <a href="https://smartfitmethod.com/">program FAQ</a> on December 24, 2026. Check with each studio for current availability and plan details.</p>''')],[
('Do both studios offer coaching?','Yes. Smart Fit pairs a trainer with adaptive equipment. At Fig, Dan selects exercises and adjusts weights and repetitions as he coaches you.'),
('Does Fig offer a 20-minute studio workout?','Our private and semi-private studio sessions last 50 minutes. We can tailor shorter workouts for travel days.')])
publish(guide,'Strength Training for Longevity After 40 | Placentia','See how Coach Dan tracks strength in adults over 40, adapts workouts for travel and uses InBody scans at Fig Performance near Yorba Linda.','Training in Placentia near Yorba Linda','Strength training for longevity after 40','Pick something you want to keep doing ten years from now. That gives us a place to start.',[
('plan','What would you like to keep doing?', '''<p>Maybe you want to lift a carry-on into the overhead bin or play 18 holes on Saturday. At your free consultation, tell Dan what feels hard today. A movement assessment helps him choose a starting exercise. For a suitcase, that might mean picking a weight up from a low bench, carrying it and practicing a controlled press.</p>
<p>During a 50-minute session, Dan watches each movement and adjusts the exercise, weight or number of reps. You can train one-on-one or in a <a href="/semi-private-personal-training">group of up to three</a>.</p>'''),
('stories','Three clients, three ways to measure strength', '''<h3>Jonathan, 43, got back to golf</h3><p>Jonathan had stopped playing golf. In the studio he went from one pull-up to five. Getting back on the course was the change he cared about most. <a href="/case-studies/jonathan">Read Jonathan’s story</a>.</p>
<h3>Teresa, 60, did her first pull-up</h3><p>Bodyweight exercises were out of reach when Teresa started. About three months later she completed her first pull-up. For Teresa, a single rep marked a milestone that a scale could never show.</p>
<h3>Sam, 70, lifted 135 pounds</h3><p>Sam deadlifted 135 pounds and bench pressed a 45-pound dumbbell in each hand. Recording the exercise and the weight gives him a reference for his next session.</p>
<p>These are individual results. Your starting point and timeline will differ.</p>'''),
('travel','What if work takes you out of town?', '''<p>Say you fly out Tuesday and return Friday. On Monday, practice a squat with Dan in Placentia. On the road, use a hotel dumbbell for a goblet squat and record the weight and reps. When you return, bring that log so Dan can adjust the next session. See our <a href="/personal-training-business-travelers">coaching plan for business travelers</a>.</p>'''),
('scan','Where does the InBody scan fit?', '''<p>A scan estimates body composition. Compare scans taken under similar conditions alongside your training log. If the scale stays the same but you can carry a heavier bag up the stairs, that’s progress worth recording.</p>'''+photos([('body-analyzer.jpg','Detail of the body composition analyzer used for scans'),('red-light.webp','Red light panel at Fig Performance')])+f'''<p>Both training formats include <a href="/inbody-scan-placentia">InBody scans</a>, red light therapy and vibration therapy. If you’re considering a shorter equipment-led session, <a href="/{compare}">compare Fig and The Smart Fit Method</a>.</p>''')],[
('Can I start if I have never lifted weights?','Yes. We choose exercises based on what you can do today and practice them with you.'),
('What should I bring to a consultation?','Wear clothes you can move in. Bring your calendar and one activity you want to make easier. You’ll leave with a starting plan.')])
links={
'personal-trainer-yorba-linda':('longevity',f'<p><a href="/{compare}">Compare The Smart Fit Method and Fig Performance</a> by session length, equipment and coaching style. See <a href="/{guide}">how three Fig clients measured progress after 40</a>.</p>'),
'personal-trainer-placentia':('local',f'<p>See <a href="/{guide}">how our clients track strength after 40</a> or <a href="/{compare}">compare our coaching with The Smart Fit Method in Yorba Linda</a>.</p>'),
'personal-training-business-travelers':('system',f'<p>For an example of a studio exercise you can take on the road, see <a href="/{guide}#travel">a sample travel week</a>.</p>'),
'case-studies/index':('stories',f'<p><a href="/{guide}#stories">Read about Jonathan, Teresa and Sam</a> and the strength milestones they reached at 43, 60 and 70.</p>')}
for src,(anchor,link) in links.items():
    p=SITE/(src+'.html')
    s=p.read_text()
    if src=='personal-trainer-yorba-linda':
        s=re.sub(r'<p>If you are comparing us with <a href="https://smartfitmethod.com/.*?</p>', '<p>Smart Fit in Yorba Linda offers 20-minute workouts with adaptive equipment. Here in Placentia, Dan coaches you through 50 minutes of strength training, privately or in a group of up to three. He adjusts your exercises and weights as you train. We use InBody scans to track body composition over time.</p>',s)
    if link not in s:
        s,n=re.subn('(<h2 id="'+anchor+'">.*?</h2>)',r'\1'+'\n'+link,s)
        assert n==1
        p.write_text(s)
