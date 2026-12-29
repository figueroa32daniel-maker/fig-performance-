/* /red-light-therapy-placentia. The panel and spectrum run on a clock. The reference chart follows the chosen wavelength. */
{
const R=document.documentElement,$=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)');
let paused=false;R.classList.add('rl-js');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const seen=(el,fn,o)=>new IntersectionObserver(e=>fn(e[e.length-1].isIntersecting),o).observe(el);
// Each picture runs its own loop, and only while it is on screen
const film=(el,draw)=>{let on=false,raf=0;const tick=t=>{raf=0;draw(t/1000);if(on&&!still.matches&&!paused)raf=requestAnimationFrame(tick)};
 const go=()=>{if(!raf)raf=requestAnimationFrame(tick)};seen(el,v=>{on=v;if(v)go()},{rootMargin:'80px'});still.addEventListener('change',go);redraw.push(go);return go};
const redraw=[];
const size=(c,go)=>{const o={w:0,h:0,x:c.getContext('2d')};new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,2);o.w=c.clientWidth;o.h=c.clientHeight;c.width=o.w*d;c.height=o.h*d;o.x.setTransform(d,0,0,d,0,0);go()}).observe(c);return o};

// Light switch. Shares the site's saved theme; with nothing saved, this page starts dark.
const saved=()=>{try{return localStorage.getItem('fp-theme')}catch(e){return null}};let col={};
const press=l=>document.querySelectorAll('.theme-toggle').forEach(b=>b.setAttribute('aria-pressed',!l));
function theme(){
 const l=R.dataset.theme=='light',s=getComputedStyle($('main')),g=k=>s.getPropertyValue(k).trim();
 $('mode').setAttribute('aria-pressed',l);$('modeText').textContent=l?'Light mode':'Dark mode';
 col={ink:g('--ink'),muted:g('--muted'),red:g('--red'),light:l};redraw.forEach(f=>f());
}
$('mode').addEventListener('click',()=>{const t=R.dataset.theme=='light'?'dark':'light';R.dataset.theme=t;press(t=='light');try{localStorage.setItem('fp-theme',t)}catch(e){}});
document.addEventListener('DOMContentLoaded',()=>{if(!saved()){R.dataset.theme='dark';press(false)}theme();new MutationObserver(theme).observe(R,{attributes:true,attributeFilter:['data-theme']})});
$('pause').hidden=still.matches;
$('pause').addEventListener('click',()=>{paused=!paused;$('pause').textContent=paused?'Play motion':'Pause motion';redraw.forEach(f=>f())});

const example = document.querySelector('.rl-example');
if (example && window.wavelengthChart) {
  const chart = window.wavelengthChart($('light-chart'),()=>paused,()=>col.light);
  const choices = [...example.querySelectorAll('[data-nm]')];
  choices.forEach(b=>b.onclick=e=>{
    const n=+b.dataset.nm;
    choices.forEach(x=>x.setAttribute('aria-pressed',x===b));
    $('nm-desc').textContent=n===660
      ? '660 nm is visible red light. The markers show the distance from one peak to the next.'
      : '850 nm is invisible near-infrared light. The peaks are farther apart than at 660 nm.';
    chart.select(n,!!e.detail);
  });
  still.addEventListener('change',()=>{$('pause').hidden=still.matches});
  redraw.push(chart.finish);
  example.hidden=false;
}

// The panel lighting up, then a field of lights that counts to 8
for(const stage of document.querySelectorAll('.rl-stage')){
const count=stage.id=='count',cv=stage.querySelector('canvas'),pic=stage.querySelector('img'),head=stage.querySelector('h1,h2');
let P=count?.5:0,play=false,room=0,lit=0,dpr=1,W=1,H=1,t0=0,top=0,paint=null,last=0;
const gl=cv.getContext('webgl',{antialias:false,preserveDrawingBuffer:true});
if(gl){
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(o));return o},p=gl.createProgram();
 gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a*2.-1.,0,1);}'));
 gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;
 uniform sampler2D s,g;uniform vec2 res,A,F,C;uniform float S,P,T,on,room,cell,zoom,big,wide,cy;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float e(vec2 p,vec2 a,vec2 b){vec2 d=normalize(b-a);return dot(p-a,vec2(-d.y,d.x));}
 float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
 vec3 led(float r){return r<.5?vec3(1.,.10,.16):r<.74?vec3(1.,.33,.24):r<.9?vec3(1.,.16,.45):r<.97?vec3(.72,.3,1.):vec3(.55,.78,1.);}
 void main(){
  vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  vec2 q=F+(px-A)/(S*vec2(.6667,1.));
  vec2 k=q*vec2(900.,1350.);
  // the panel's outline in the photo
  float d=min(min(e(k,vec2(214.,296.),vec2(716.,46.)),e(k,vec2(716.,46.),vec2(760.,81.))),min(e(k,vec2(760.,81.),vec2(845.,1350.)),e(k,vec2(184.,1350.),vec2(214.,296.))));
  float cut=smoothstep(0.,2.5,d)*step(q.y,1.);
  vec3 ph=texture2D(s,clamp(q,0.,1.)).rgb;
  float lum=max(ph.r,max(ph.g,ph.b));
  // switching on, a ragged line climbing the panel
  float front=on*1.5-.12-(1.-q.y),lit=smoothstep(0.,.12,front+(n(q*vec2(26.,34.))-.5)*.34);
  float edge=lit*(1.-smoothstep(.1,.4,front))*step(on,.99);
  float wave=.78+.22*sin(T*1.5-q.y*9.+q.x*4.)+.1*sin(T*.63+q.x*11.);
  vec3 off=vec3(dot(ph,vec3(.3,.5,.2)))*vec3(.3,.22,.24);
  vec3 face=mix(off,ph*mix(1.,wave+edge*1.4,smoothstep(.25,.7,lum)),lit);
  face+=ph*ph*.45*lit+texture2D(g,clamp((q-vec2(.56,.55))*.62+.5,0.,1.)).rgb*vec3(.22,.05,.08)*lit;
  // haze and dust around it
  vec2 w=px/res.y;
  vec3 halo=texture2D(g,clamp((q-vec2(.56,.55))*.62+.5,0.,1.)).rgb*(smoothstep(-900.,120.,d));
  float air=n(w*vec2(3.,2.2)+vec2(T*.07,-T*.05))*.6+n(w*vec2(8.,6.)+vec2(T*.12,T*.03))*.4;
  float power=smoothstep(.1,1.,on);
  vec3 darkBg=vec3(.031,.016,.02)+halo*(.42+2.3*air*air)*power*(.85+.15*wave);
  vec2 mo=w*26.+vec2(T*.22,-T*.3),mc=floor(mo);float r=h(mc);
  float mote=step(.9,r)*(1.-smoothstep(.02,.10,distance(fract(mo),vec2(.3+.4*h(mc+7.),.3+.4*h(mc+3.)))));
  darkBg+=mote*halo*1.6*power*(.5+.5*sin(T+r*90.));
  vec3 paper=vec3(.992,.949,.937);
  vec3 lightBg=paper-vec3(.02,.62,.56)*halo.r*(.34+.75*air)*power;
  lightBg*=1.-.16*(1.-power)*halo.r;
  vec3 room3=mix(darkBg,lightBg,room);
  vec3 dark=mix(room3,face+ph*0.,cut);
  // photo's own surroundings, faintly, in the dark
  float nearby=smoothstep(0.,.12,q.x)*smoothstep(1.,.9,q.x)*smoothstep(0.,.05,q.y);
  dark+=(1.-cut)*(1.-room)*ph*.8*nearby*step(q.y,1.);
  vec3 a=dark;
  float fade=(1.-wide)*smoothstep(cy-.17,cy-.015,px.y/res.y)*(1.-smoothstep(.1,.3,P));
  a=mix(a,mix(vec3(.031,.016,.02),paper,room),fade);
  // inside the panel: a field of lights that spells the count
  vec2 v=(px-C)/zoom,ce=(floor(v/cell)+.5)*cell,u=ce/big;
  float up=abs(box(u-vec2(0.,-.235),vec2(.205,.235),.17)),dn=abs(box(u-vec2(0.,.235),vec2(.235,.235),.19));
  float eight=1.-step(.058,min(up,dn));
  float tw=h(ce/cell+.5),rise=smoothstep(.62,.84,P-(u.y+.5)*.07+tw*.05);
  float amb=.07+.1*tw+.16*pow(.5+.5*sin(T*1.1+u.x*5.-u.y*7.),3.);
  float pw=mix(.27,mix(amb,1.05+.12*sin(T*3.+tw*30.),eight),rise);
  vec2 lv=v-ce;float rr=length(lv)/(cell*.40);
  float disc=1.-smoothstep(.9,1.+2.5/(cell*zoom*.4),rr),core=exp(-rr*rr*3.5),spill=exp(-rr*1.25);
  vec3 lc=led(h(ce/cell+19.3));
  vec3 grid=vec3(.05,.012,.022)+lc*(disc*(.25+.75*pw)*pw+spill*.34*pw)+vec3(1.,.8,.72)*core*pw*pw*.85*disc;
  vec3 o=mix(a,grid,smoothstep(.40,.50,P));
  o+=vec3(1.,.25,.2)*.5*exp(-pow((P-.45)/.05,2.));
  o+=(h(px+fract(T)*61.)-.5)*.02;
  gl_FragColor=vec4(o,1.);}`));
 gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const U={};for(const k of ['s','g','res','A','F','C','S','P','T','on','room','cell','zoom','big','wide','cy'])U[k]=gl.getUniformLocation(p,k);
 const tex=(unit,src)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)};
 const im=new Image;cv.style.opacity=0;
 im.onload=()=>{
  tex(0,im);
  // a very soft copy of the photo, used as the glow it throws
  const b=document.createElement('canvas'),x=b.getContext('2d');b.width=64;b.height=64;x.fillStyle='#000';x.fillRect(0,0,64,64);
  let tiny=document.createElement('canvas');tiny.width=6;tiny.height=8;tiny.getContext('2d').drawImage(im,200,60,600,1290,0,0,6,8);
  x.imageSmoothingQuality='high';x.filter='blur(5px)';x.drawImage(tiny,17,12,30,40);x.filter='none';tex(1,b);
  gl.uniform1i(U.s,0);gl.uniform1i(U.g,1);cv.style.opacity=1;if(pic)pic.style.visibility='hidden';
  paint=T=>{
   const wide=W>900,z=ss(0,.47,P),S0=wide?Math.max(H*1.42,W*.72):Math.min(W*1.4,H*.7),S1=H*7,S=S0*Math.pow(S1/S0,z);
   const A0=wide?[Math.max(W*.75,W*.04+Math.min(640,W*.5)+24+S0*.24),H*.02+S0*.5]:[W*.5,6+S0*.5],C=wide?[W*.74,H*.52]:[W*.5,top*.5+4];
   gl.viewport(0,0,cv.width,cv.height);const d=dpr,f=[.55+(.505-.55)*z,.5+(.452-.5)*z];
   gl.uniform2f(U.res,cv.width,cv.height);gl.uniform2f(U.A,(A0[0]+(C[0]-A0[0])*z)*d,(A0[1]+(C[1]-A0[1])*z)*d);gl.uniform2f(U.F,f[0],f[1]);
   gl.uniform2f(U.C,C[0]*d,C[1]*d);gl.uniform1f(U.S,S*d);gl.uniform1f(U.P,P);gl.uniform1f(U.T,T%900);gl.uniform1f(U.on,lit);gl.uniform1f(U.room,room);
   const big=wide?Math.min(H*.8,W*.62):Math.min(H*.5,W*1.02,(top-24)/1.08);
   gl.uniform1f(U.cell,big/29*d);gl.uniform1f(U.zoom,Math.pow(8,1-ss(.42,.74,P)));gl.uniform1f(U.big,big*d);gl.uniform1f(U.wide,wide?1:0);gl.uniform1f(U.cy,top/H);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  go()};
 im.src='/assets/redlight/panel.jpg';
}else cv.remove();
// Plays by the clock. Scrolling and touch never drive it.
const go=film(stage,T=>{
 const dt=Math.min(.1,T-last);last=T;
 if(still.matches){P=count?1:0;lit=1;room=col.light?1:0}
 else{if(!t0)t0=T;if(count){lit=1;if(play)P=Math.min(1,P+dt*.26)}else lit=clamp((T-t0-.25)/2.6);room+=clamp((col.light?1:0)-room,-dt*1.6,dt*1.6)}
 if(paint)paint(still.matches?6:T-t0);
});
if(count)seen(stage,v=>{if(v)play=true},{threshold:.4});
new ResizeObserver(()=>{dpr=Math.min(devicePixelRatio||1,1.5);W=stage.clientWidth;H=stage.clientHeight;top=head.getBoundingClientRect().top-stage.getBoundingClientRect().top;cv.width=W*dpr;cv.height=H*dpr;go()}).observe(stage);
document.fonts.ready.then(()=>{top=head.getBoundingClientRect().top-stage.getBoundingClientRect().top;go()});
}

// Eight waves, short to long
{
const c=$('waves');let o;const go=film(c,T=>{
 if(!o||!o.w)return;const {x,w,h}=o,gap=h/8.6;x.clearRect(0,0,w,h);x.lineWidth=w>700?3:2.2;x.lineCap='round';
 const cs=['#4f7bff','#9a5cff','#ff4fa3','#ff7d4d','#ff4a36','#e8202a','#a81320',col.muted];
 for(let i=0;i<8;i++){const L=(w>700?44:26)*Math.pow(1.34,i),y=gap*(i+.8),v=still.matches?0:T*70;
  x.strokeStyle=cs[i];x.setLineDash(i==7?[2,11]:[]);if(!col.light&&i<7){x.shadowColor=cs[i];x.shadowBlur=16}else x.shadowBlur=0;x.beginPath();
  for(let X=0;X<=w;X+=3){const A=gap*.32*(.75+.25*Math.sin(X/w*5+i+T*.6));const Y=y+A*Math.sin((X-v)/L*6.283);X?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}
 x.setLineDash([]);x.shadowBlur=0});
o=size(c,go);
}

// 100 beads of light per cycle. 34 of them cross the 0.78 mm line.
{
const c=$('rain'),top=.24,line=.62,N=100,b=[];let o,seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(let i=0;i<N;i++){const pass=i%50<17,k=(i*61.8034)%100/100;b.push({x:.36+.62*k,pass,stop:pass?1.02:top+.015+(line-top-.04)*Math.pow(rnd(),1.35),d:rnd()*5,s:.8+rnd()*.35})}
const go=film(c,T=>{
 if(!o||!o.w)return;const {x,w,h}=o,narrow=w<700;x.clearRect(0,0,w,h);
 const a=col.light?[['#f7cfc4',top],['#f3b9ad',.44],['#eda79c',line],['#f6c6ba',1.01]]:[['#3b1517',top],['#2c0e11',.44],['#1f090c',line],['#12060800',1.01]];
 for(let i=0;i<3;i++){const y=a[i][1]*h;const g=x.createLinearGradient(0,y,0,h);g.addColorStop(0,a[i][0]);g.addColorStop(1,a[i+1][0]);x.fillStyle=g;x.beginPath();x.moveTo(0,h);for(let X=0;X<=w;X+=8)x.lineTo(X,y+(i==2?0:Math.sin(X/w*(9+i*5)+i*2)*h*.012));x.lineTo(w,h);x.fill()}
 x.strokeStyle=col.ink;x.lineWidth=1.5;x.setLineDash([3,7]);x.beginPath();x.moveTo(0,line*h);x.lineTo(w,line*h);x.stroke();x.setLineDash([]);
 for(const p of b){const X=(narrow?.5+(p.x-.36)*.75:p.x)*w,sp=.34*p.s,cyc=5;let t=still.matches?99:((T+p.d)%cyc);
  let y=-.06+t*sp;const hit=y>=p.stop;if(hit)y=p.stop;const since=t-(p.stop+.06)/sp;
  if(still.matches){const z=p.pass?.66+p.d*.06:p.stop;x.fillStyle=col.red;x.beginPath();x.arc(X,z*h,4,0,7);x.fill();continue}
  const fade=hit?clamp(1-since/1.3):1;if(fade<=0)continue;
  const len=hit?0:h*.13,Y=y*h,g=x.createLinearGradient(0,Y-len-1,0,Y);g.addColorStop(0,col.light?'#d8141f00':'#ff3b3000');g.addColorStop(1,col.red);
  if(len){x.strokeStyle=g;x.lineWidth=2.5;x.beginPath();x.moveTo(X,Y-len);x.lineTo(X,Y);x.stroke()}
  x.globalAlpha=fade;x.fillStyle=col.red;if(hit){x.globalAlpha=fade*.3;x.beginPath();x.arc(X,Y,6+since*22,0,7);x.fill();x.globalAlpha=fade}
  x.beginPath();x.arc(X,Y,hit?4.5:3.4,0,7);x.fill();if(!col.light&&!hit){x.fillStyle='#ffd9cc';x.beginPath();x.arc(X,Y,1.7,0,7);x.fill()}x.globalAlpha=1}
});o=size(c,go);
}

// Running times spelled in lights
{
const F={0:'0e11111111110e',1:'040c040404040e',2:'0e11010204081f',3:'0e11010601110e',4:'02060a121f0202',5:'1f101e0101110e',6:'0608101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01020c',':':'00000400040000'};
document.querySelectorAll('.rl-vid canvas').forEach((c,n)=>{
 const s=c.dataset.time,rows=18,cols=32,map=new Set;let X=Math.floor((cols-s.length*6+1)/2);
 for(const ch of s){for(let r=0;r<7;r++){const v=parseInt(F[ch].slice(r*2,r*2+2),16);for(let k=0;k<5;k++)if(v>>(4-k)&1)map.add((X+k)+','+(r+5))}X+=6}
 let o,hot=0,over=false;const a=c.closest('a');
 const go=film(c,T=>{if(!o||!o.w)return;const {x,w,h}=o,q=w/cols;x.clearRect(0,0,w,h);hot+=((over?1:0)-hot)*.12;
  for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){const on=map.has(k+','+r),wv=still.matches?.4:.5+.5*Math.sin(T*1.6-k*.32-r*.24+n*2),e=on?1:.12+.16*wv*wv+hot*.55*wv*wv;
   x.globalAlpha=e;x.fillStyle=on?(hot>.5?'#fff':'#ffd2c6'):(k*7+r*13)%11==0?'#ff5fa8':'#ff3b30';x.beginPath();x.arc((k+.5)*q,(r+.5)*(h/rows),q*(on?.38:.27),0,7);x.fill()}x.globalAlpha=1});
 o=size(c,go);for(const [e,v] of [['pointerenter',true],['pointerleave',false],['focus',true],['blur',false]])a.addEventListener(e,()=>over=v)});
}

// Chart draws itself once
const plot=document.querySelector('.rl-plot');seen(plot,v=>v&&plot.classList.add('rl-in'),{threshold:.35});

// Gallery
{
const s=$('strip'),b=[...s.querySelectorAll('button')],box=$('box'),im=box.querySelector('img'),cap=box.querySelector('p');let i=0;
const move=d=>s.scrollBy({left:d*s.clientWidth*.7,behavior:still.matches?'auto':'smooth'});$('gp').addEventListener('click',()=>move(-1));$('gn').addEventListener('click',()=>move(1));
const show=n=>{i=(n+b.length)%b.length;const g=b[i].querySelector('img');im.src=g.src;im.alt=g.alt;cap.textContent=b[i].querySelector('small').textContent};
b.forEach((e,n)=>e.addEventListener('click',()=>{show(n);box.showModal()}));
$('bp').addEventListener('click',()=>show(i-1));$('bn').addEventListener('click',()=>show(i+1));$('bx').addEventListener('click',()=>box.close());
box.addEventListener('keydown',e=>{if(e.key=='ArrowLeft')show(i-1);if(e.key=='ArrowRight')show(i+1)});box.addEventListener('close',()=>b[i].focus());
}
}
