(() => {
const scene=document.getElementById('tech-scan'),film=scene.querySelector('.scan-cinema'),canvas=scene.querySelector('#scan-trend-chart'),trend=scene.querySelector('.scan-trend'),seg=scene.querySelector('.scan-segments'),dots=[...scene.querySelectorAll('.scan-dots button')],notes=[...scene.querySelectorAll('.scan-annotation')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const entries=[
{label:'Body fat',precision:1,unit:'%',layer:'fat',tag:'Body fat layer',title:'See what weight alone misses.',desc:'Body fat percentage estimates the share of body weight that is fat.',values:[30.7,30.1,29.3,28.4]},
{label:'Skeletal muscle',precision:1,unit:'lb',layer:'muscle',tag:'Skeletal muscle layer',title:'Track the tissue you train.',desc:'Estimated skeletal muscle mass adds context to your strength progress.',values:[63.5,64.1,65,65.8]},
{label:'Muscle symmetry',text:'L / R',unit:'',layer:'segments',tag:'Segmental lean mass',title:'Compare left and right.',desc:'Estimated lean mass by body region. It is not a direct measure of muscle strength.'},
{label:'Total body water',precision:1,unit:'lb',layer:'water',tag:'Body water layer',title:'Understand scan context.',desc:'Hydration and scan conditions can affect estimated body water readings.',values:[87.6,89.2,87.9,88.2]},
{label:'Visceral fat',precision:0,unit:'level',layer:'fat',tag:'General fat layer · not organ imaging',title:'Look beyond the surface.',desc:'An estimated indicator of fat around internal organs; reporting varies by InBody model.',values:[10,10,9,9]}
];
const slider=scene.querySelector('#scan-sample'), marker=scene.querySelector('.scan-marker');
const pause=scene.querySelector('#scan-pause'), smallScreen=matchMedia('(max-width:700px)');
let index=-1, sample=slider.valueAsNumber-1, paused=reduced.matches, loaded=false, points=[];
const format=(d,n)=>d.values[n].toFixed(d.precision)+(d.unit==='%'?'':' ')+d.unit;
function positionMarker(animate=false){
  if(!points[sample])return;
  const [x,y]=points[sample];
  marker.classList.toggle('moving',animate&&!paused&&!reduced.matches);
  marker.style.transform='translate('+x+'px,'+y+'px)';
}
function chart(){
  const d=entries[index];
  if(!d?.values||!window.motionChart||scene.hidden)return;
  points=motionChart(canvas,d.values)||[];
  positionMarker();
}
function body(){
  if(loaded)window.dispatchEvent(new CustomEvent('scan:progress',{
    detail:{progress:index/(entries.length-1),index,sample:entries[index].values?sample:null}
  }));
}
function compare(animate=false){
  const d=entries[index];
  notes.forEach((note,i)=>{
    const entry=entries[i];
    note.querySelector('.scan-n').textContent=entry.text||entry.values[sample].toFixed(entry.precision);
  });
  if(d.values){
    const label=(sample+1)+' of '+d.values.length+' · '+format(d,sample);
    scene.querySelector('#scan-reading').textContent=label;
    slider.setAttribute('aria-valuetext','Scan '+label+' '+d.label);
    positionMarker(animate);
  }
  body();
}
function syncNotes(){
  notes.forEach((el,j)=>{
    el.classList.toggle('revealed',j<=index);
    el.classList.toggle('current',j===index);
    el.setAttribute('aria-hidden',j>index||(smallScreen.matches&&j!==index));
  });
}
function select(i){
  if(i===index)return;
  index=i;
  const d=entries[i];
  syncNotes();
  dots.forEach((b,j)=>{b.classList.toggle('reached',j<=i);b.setAttribute('aria-pressed',j===i)});
  scene.querySelector('#scan-chapter-title').textContent=d.title;
  scene.querySelector('#scan-chapter-desc').textContent=d.desc;
  scene.querySelector('.scan-layer-label').textContent=d.tag;
  scene.querySelector('.scan-count').textContent=(i+1)+' of '+entries.length;
  trend.hidden=!d.values;
  seg.hidden=!!d.values;
  if(d.values){
    scene.querySelector('#scan-trend-start').textContent='Scan 1 · '+format(d,0);
    scene.querySelector('#scan-trend-end').textContent='Scan 4 · '+format(d,3);
    canvas.setAttribute('aria-label','Illustrative '+d.label+' readings, '+d.values.map((_,j)=>format(d,j)).join(', '));
    chart();
  }
  compare();
  window.dispatchEvent(new CustomEvent('scan:layer',{detail:d.layer}));
}
function sync(){
  pause.textContent=paused?'Play motion':'Pause motion';
  pause.setAttribute('aria-pressed',paused);
  scene.classList.toggle('scan-still',paused);
  window.dispatchEvent(new CustomEvent('scan:pause',{detail:paused}));
}
let pointerInput=false;
slider.addEventListener('pointerdown',()=>{pointerInput=true});
slider.addEventListener('keydown',()=>{pointerInput=false});
slider.addEventListener('blur',()=>{pointerInput=false});
slider.addEventListener('input',()=>{
  sample=slider.valueAsNumber-1;
  compare(pointerInput);
});
dots.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
pause.addEventListener('click',()=>{paused=!paused;sync()});
reduced.addEventListener('change',()=>{paused=reduced.matches;sync()});
smallScreen.addEventListener('change',syncNotes);
sync();
select(0);
new ResizeObserver(chart).observe(canvas);
function add(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)})}
const load=()=>{if(loaded)return;loaded=true;add('/assets/inbody-figures.js').then(()=>add('/assets/fp-home/inbody-scan.js?v=7cf46e0136')).then(()=>{let n=0;const timer=setInterval(()=>{if(window.scanSeek||++n>40){clearInterval(timer);if(window.scanSeek){window.dispatchEvent(new CustomEvent('scan:layer',{detail:entries[index].layer}));sync();body()}}},150)}).catch(()=>{});};
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();load()}},{rootMargin:'2200px'});io.observe(film)}else load();
document.querySelectorAll('a[href="#recovery"]').forEach(a=>a.addEventListener('click',load,{once:true}));
})();
