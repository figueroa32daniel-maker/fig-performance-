(function(){

document.documentElement.classList.add('js');const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>Array.from(p.querySelectorAll(s)),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=$('.nav'),menu=$('.menu'),links=$('.navlinks');
function setMenu(open){
  links.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
}
menu.addEventListener('click',event=>{
  const open=!links.classList.contains('open');
  setMenu(open);
  // The links precede the trigger in the tab order.
  if(open && event.detail===0) links.querySelector('a').focus({preventScroll:true});
});
$$('.nav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && links.classList.contains('open')){
    setMenu(false);
    menu.focus({preventScroll:true});
  }
});
const mobileNav=matchMedia('(max-width: 700px)');
mobileNav.addEventListener?.('change',()=>setMenu(false));
const scenes=['Our private studio','One-on-one coaching','Your strength session'],shots=$$('.hero-shot'),marks=$$('.marker');let current=0,paused=reduced,timer;
function showScene(i){current=(i+shots.length)%shots.length;shots.forEach((s,k)=>s.classList.toggle('current',k===current));marks.forEach((m,k)=>{m.classList.toggle('active',k===current);m.setAttribute('aria-pressed',k===current)});$('#shot-label').textContent=scenes[current]}
function schedule(){clearInterval(timer);if(!paused)timer=setInterval(()=>showScene(current+1),6700)}
marks.forEach((m,i)=>m.addEventListener('click',()=>{showScene(i);schedule()}));let pause=$('.pause');function syncPause(){pause.textContent=paused?'Play':'Pause';pause.setAttribute('aria-label',paused?'Play studio scenes':'Pause studio scenes')}pause.addEventListener('click',()=>{paused=!paused;syncPause();schedule()});syncPause();schedule();
const heroQuotes=[['“I’m 50 and with his guidance I’m able to be in the best shape of my life, doing weighted chin ups for the first time.”','Steve S., Yelp'],['“When I first started I was unable to do any chin ups and now I can do four.”','Cynthia H., Yelp'],['“It makes a huge difference training in a fresh, clean space with expert support.”','Syl, Google'],['“A private boutique experience like this is definitely the way to go vs these big crowded chains.”','Ian Deak, Google'],['“Instead of just giving me random workouts, he took a total-body approach to my strength and helped me with meal prepping so I could actually fuel my body right.”','Eva Morales, Google'],['“The confidence I have gained has trickled into other parts of my life too.”','Shantel T., Yelp']];let reviewIndex=0,reviewPaused=reduced,reviewTimer;function renderHeroReview(i){reviewIndex=(i+heroQuotes.length)%heroQuotes.length;$('#hero-quote').textContent=heroQuotes[reviewIndex][0];$('#hero-author').textContent=heroQuotes[reviewIndex][1];$('#review-count').textContent=(reviewIndex+1)+' / '+heroQuotes.length}function scheduleReviews(){clearInterval(reviewTimer);if(!reviewPaused)reviewTimer=setInterval(()=>{if(!document.hidden)renderHeroReview(reviewIndex+1)},8500)}$('#review-prev').onclick=()=>{renderHeroReview(reviewIndex-1);scheduleReviews()};$('#review-next').onclick=()=>{renderHeroReview(reviewIndex+1);scheduleReviews()};$('#review-pause').onclick=()=>{reviewPaused=!reviewPaused;$('#review-pause').textContent=reviewPaused?'Play':'Pause';$('#review-pause').setAttribute('aria-label',reviewPaused?'Play rotating reviews':'Pause rotating reviews');scheduleReviews()};$('#review-pause').textContent=reviewPaused?'Play':'Pause';scheduleReviews();
const clientData=[
['ray','Ray, 64','218 to 183 pounds · 10 months','He carried two bags of soil from the car to the backyard and didn’t set them down halfway.'],
['diane','Diane, 58, chiropractor','148 to 139 pounds · 7 months','On a hike she’d done several times, she reached the steep stretch where she usually stopped, and kept going.'],
['linda','Linda, 57','149 to 143 pounds · 6 months','She presses the dumbbells she used to walk right past.'],
['greg','Greg, 55, regional sales leader','232 to 205 pounds · 8 months','He wore the suit he’d been avoiding and went the whole day without thinking about how it fit.'],
['karen','Karen, 53, enterprise sales leader','176 to 152 pounds · 9 months','She put on work pants she’d stopped wearing and left the house without the backup pair.'],
['joanna','Joanna, 41, medical device industry (studio and online)','227 to 121 pounds · 21 months','“I didn’t have to choose between being successful in my career and feeling confident in my own skin.”'],
['chris','Chris, 50 (online)','224 to 193 pounds · 9 months','He goes straight back into his workouts after a trip instead of spending a week climbing back in.'],
['marcus','Marcus, 47, cybersecurity IT manager','218 to 196 pounds · 7 months','In an especially busy week he got two sessions in and knew where to start on Monday.'],
['rosa','Rosa, 43','205 to 169 pounds · 11 months','Long shifts, home hungry, dinner undecided. She got a plan built to survive a bad night.'],
['lauren','Lauren, 42, CFO (online)','151 to 144 pounds · 5 months','She stopped dropping her lifting every month-end close.']];
const rail=$('#case-rail');const preferred=['karen','greg','diane','marcus','joanna','ray','linda','chris','rosa','lauren'];clientData.sort((a,b)=>preferred.indexOf(a[0])-preferred.indexOf(b[0]));clientData.forEach(c=>{const a=document.createElement('a');a.className='case';a.href=c[0]==='joanna'?'/case-studies':'/case-studies/'+c[0];const im=document.createElement('img');im.src=c[0]==='joanna'?'/assets/case-studies/joanna-home-960.webp':'/assets/case-studies/'+c[0]+'-480.webp';im.loading='lazy';im.alt=c[1].split(',')[0]+' before and after';a.append(im);const d=document.createElement('div');d.className='case-copy';for(const [cl,t] of [['name',c[1]],['numbers',c[2]],['caption',c[3]],['line-link',c[0]==='joanna'?'Explore client stories':'Read full story']]){const p=document.createElement('div');p.className=cl;p.textContent=t;d.append(p)}a.append(d);rail.append(a)});
function scrollRail(d){rail.scrollBy({left:d*($(".case",rail).offsetWidth+20),behavior:reduced?'auto':'smooth'})}$('.rail-prev').onclick=()=>scrollRail(-1);$('.rail-next').onclick=()=>scrollRail(1);function updateRail(){const max=rail.scrollWidth-rail.clientWidth;$('.rail-prev').disabled=rail.scrollLeft<5;$('.rail-next').disabled=rail.scrollLeft>=max-5;const width=rail.clientWidth/rail.scrollWidth*100;$('#meter-fill').style.width=width+'%';$('#meter-fill').style.marginLeft=(max?rail.scrollLeft/max*(100-width):0)+'%'}rail.addEventListener('scroll',updateRail,{passive:true});window.addEventListener('resize',updateRail);updateRail();
const lightbox=$('#client-lightbox');['21','20','17','23','22','18'].forEach(n=>{let b=document.createElement('button');b.setAttribute('aria-label','Enlarge client before-and-after photo '+n);let im=document.createElement('img');im.src='/assets/results/result-'+n+'-480.webp';im.alt='Fig Performance client before and after';im.loading='lazy';b.append(im);b.onclick=()=>{$('img',lightbox).src=im.src;lightbox.showModal()};$('#more-results').append(b)});
const pathButtons=$$('.path-button'),pathPanels=$$('.path-panel'),pathImgs=['coach-dan-incline-press-still.webp','power-rack-480.webp','cable-station-480.webp'];pathButtons.forEach((b,i)=>b.addEventListener('click',()=>{pathButtons.forEach((x,k)=>{x.classList.toggle('current',k===i);x.setAttribute('aria-pressed',k===i)});pathPanels.forEach((x,k)=>x.hidden=k!==i);$('.path-content').style.setProperty('--path-bg','url(/assets/gym/'+pathImgs[i]+')')}));
const expData=[['It’s 5:30 on a Tuesday morning.','You park right in front. Most of the time it’s just you and your coach.','5:30 AM'],['Today’s plan is already written.','Last week’s lifts are on record. Your coach is with you for all 50 minutes.','50 MIN'],['You’re at your desk by seven.','And it’s done.','7:00 AM']];let expIndex=-1,expOverride=0;const expTabs=$$('.exp-tab'),expBgs=$$('.exp-bg');function expShow(i){if(i===expIndex)return;expIndex=i;$('#exp-title').textContent=expData[i][0];$('#exp-copy').textContent=expData[i][1];$('#exp-time').textContent=expData[i][2];expBgs.forEach((x,k)=>x.classList.toggle('active',i===k));expTabs.forEach((x,k)=>{x.classList.toggle('active',i===k);x.setAttribute('aria-pressed',i===k)})}expTabs.forEach((b,i)=>b.onclick=()=>{expOverride=Date.now()+6500;expShow(i)});expShow(0);
const stepData=[["You see the studio first. It’s a private facility, and you can get a feel for it before we talk about training.", "studio-tour-poster.webp", "Inside the Fig Performance studio", "center 45%"], ["You sit down with a coach and talk through what you want and what’s been getting in the way, whether that’s work travel, an old injury or progress that stalled. Everything we recommend comes back to this conversation.", "visit-coach-dan.webp", "Coach Dan Figueroa in the Fig Performance studio", "center 28%"], ["An InBody scan estimates your muscle and body fat, and we go through the numbers together. That baseline is useful wherever you decide to train.", "visit-body-composition.webp", "The body composition scanner at Fig Performance", "center 46%"], ["We watch how you move and point out anything that should shape your training. If you’ve finished physical therapy, bring your discharge instructions.", "visit-coaching.webp", "A coach checking a client’s position as he leans forward", "center 44%"], ["You’ll hear what to work on first, how often to train and what it costs at Fig Performance. Then you can go home and decide.", "visit-client.webp", "A client smiling between sets at Fig Performance", "center 32%"]];let stepIndex=0;const stepButtons=$$('.step-button'),pictures=$$('.visit-photos picture');
function preparePhotos(){
 pictures.forEach(pic=>{
  const img=pic.querySelector('img');
  if(img.decode)img.decode().catch(()=>{});
 });
}
if ('IntersectionObserver' in window) {
 const warmPhotos=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){warmPhotos.disconnect();preparePhotos();}
 },{rootMargin:'1750px 0px'});
 warmPhotos.observe($('#visit'));
}else preparePhotos();
function selectPhoto(i){
 const next=pictures[i],img=next.querySelector('img');
 const reveal=()=>{
  if(stepIndex!==i||!img.naturalWidth)return;
  pictures.forEach((pic,k)=>{pic.classList.toggle('current',i===k);pic.setAttribute('aria-hidden',String(i!==k))});
 };
 if(img.complete&&img.naturalWidth)reveal();
 else {img.fetchPriority='high';img.addEventListener('load',reveal,{once:true});}
}
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const canMove=e=>e.detail>0&&!motionQuery.matches;
const stepList=$('.step-buttons'),copy=$('#step-copy');
let copyFade;
function stepShow(i,event){
 const next=Math.max(0,Math.min(stepData.length-1,i));
 if(next===stepIndex)return;
 stepIndex=next;
 const animate=canMove(event);
 stepList.classList.toggle('stepping',animate);
 stepList.style.setProperty('--step',next/(stepData.length-1));
 selectPhoto(next);
 copy.textContent=stepData[next][0];
 copyFade?.cancel();
 if(animate&&copy.animate)copyFade=copy.animate([{opacity:.45},{opacity:1}],{duration:180,easing:'ease-out'});
 $('#step-label').textContent='Step '+(next+1)+' of '+stepData.length;
 $('#step-prev').disabled=next===0;
 $('#step-next').disabled=next===stepData.length-1;
 stepButtons.forEach((x,k)=>{
  x.classList.toggle('active',next===k);
  x.classList.toggle('passed',k<next);
  x.setAttribute('aria-pressed',next===k);
 });
}
stepButtons.forEach((b,i)=>b.onclick=e=>stepShow(i,e));
$('#step-prev').onclick=e=>stepShow(stepIndex-1,e);
$('#step-next').onclick=e=>stepShow(stepIndex+1,e);
$$('.call-request').forEach(b=>b.onclick=()=>$('#call-dialog').showModal());$$('dialog').forEach(d=>{$('.close',d).onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});
if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');io.unobserve(e.target)}}),{threshold:.11});$$('.reveal').forEach(e=>io.observe(e))}else $$('.reveal').forEach(e=>e.classList.add('shown'));
let queued=false;function scrollDraw(){queued=false;const y=scrollY,doc=document.documentElement;doc.style.setProperty('--page',Math.min(100,y/Math.max(1,doc.scrollHeight-innerHeight)*100)+'%');nav.classList.toggle('scrolled',y>50);if(!reduced&&Date.now()>expOverride){const r=$('.experience').getBoundingClientRect(),span=r.height-innerHeight;if(span>10&&r.top<=0&&r.bottom>0)expShow(Math.max(0,Math.min(2,Math.floor((-r.top/span)*3))))}const navAs=$$('.navlinks a');navAs.forEach(a=>{const s=$(a.getAttribute('href'));a.classList.toggle('active',s.getBoundingClientRect().top<=innerHeight*.35&&s.getBoundingClientRect().bottom>innerHeight*.15)})}addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(scrollDraw)}},{passive:true});scrollDraw();
const studioRail=$('.studio-rail');function studioScroll(d){studioRail.scrollBy({left:d*($('.studio-tile',studioRail).offsetWidth+18),behavior:reduced?'auto':'smooth'})}$('.studio-prev').onclick=()=>studioScroll(-1);$('.studio-next').onclick=()=>studioScroll(1);
function studioButtons(){let max=studioRail.scrollWidth-studioRail.clientWidth;$('.studio-prev').disabled=studioRail.scrollLeft<5;$('.studio-next').disabled=studioRail.scrollLeft>=max-5}studioRail.addEventListener('scroll',studioButtons,{passive:true});addEventListener('resize',studioButtons);studioButtons();

function showTherapy(scene) {
 const host=scene.querySelector('[data-module]');
 if (!host || host.dataset.started) return;
 host.dataset.started='true';
 const mod=document.createElement('script');
 mod.src=host.dataset.module;
 mod.onerror=()=>{delete host.dataset.started;host.classList.add('load-error')};
 document.head.append(mod);
}
const techTabs=$$('.tech-tab'),techPanels=$$('.tech-panel'),techScenes=$$('.tech-scene');
// Prepare the two modules and their styles before a click. They paint only while visible.
const prepareViews=()=>techScenes.forEach(showTherapy);
const recovery=document.getElementById('recovery');
const preloadControls=document.querySelectorAll('a[href="#recovery"],.tech-tab');
preloadControls.forEach(el=>['focus','pointerenter','pointerdown'].forEach(type=>el.addEventListener(type,prepareViews,{once:true,passive:true})));
if ('IntersectionObserver' in window) {
 const ahead=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){ahead.disconnect();prepareViews();}
 },{rootMargin:'2400px 0px'});
 ahead.observe(recovery);
}
if ('requestIdleCallback' in window) requestIdleCallback(prepareViews,{timeout:1000});
else setTimeout(prepareViews,250);
// The incoming panel sets the layout. Keep the outgoing one inert during the fade.
const tabBar=$('.recovery-tabs'),fades=new Map();
function switchView(views,next,animate){
 const previous=views.find(x=>x.classList.contains('active'));
 views.forEach(x=>{
  const oldFade=fades.get(x);
  const opacity=oldFade?getComputedStyle(x).opacity:null;
  oldFade?.cancel();
  fades.delete(x);
  const active=x===next,leaving=animate&&x===previous;
  x.classList.toggle('active',active);
  x.classList.toggle('leaving',leaving);
  x.inert=!active;
  x.hidden=!active&&!leaving;
  if(animate&&(active||leaving)){
   const fade=x.animate([{opacity:opacity??(active?0:1)},{opacity:active?1:0}],{duration:200,easing:'ease-out'});
   fades.set(x,fade);
   fade.onfinish=()=>{
    if(fades.get(x)!==fade)return;
    fades.delete(x);
    if(leaving){x.hidden=true;x.classList.remove('leaving')}
   };
  }
 });
}
techTabs.forEach((b,i)=>b.onclick=e=>{
 if(b.classList.contains('active'))return;
 const key=b.dataset.tech,scene=$('#tech-'+key),animate=canMove(e)&&!!scene.animate;
 tabBar.classList.toggle('switching',animate);
 tabBar.style.setProperty('--tab',i);
 $('.tech-visual').classList.toggle('scan-mode',key==='scan');
 techTabs.forEach(x=>{const active=x===b;x.classList.toggle('active',active);x.setAttribute('aria-pressed',active)});
 showTherapy(scene);
 switchView(techScenes,scene,animate);
 switchView(techPanels,techPanels.find(x=>x.dataset.panel===key),animate);
});
// Preserve the text and email prompts after the shared contact script runs.
const callLinks=$$('#call-dialog a');
callLinks.forEach(a=>{if(a.href.startsWith('sms:'))a.href='sms:+17143967178?body='+encodeURIComponent("Hi Fig Performance, I’d like to arrange a 10-minute call.");if(a.href.startsWith('mailto:'))a.href='mailto:trainat@figperformance.com?subject=10-minute%20call'});

})();
