(function(){
 const host=document.querySelector('#tech-red .native-demo');
 if(!host||host.shadowRoot)return;
 const root=host.attachShadow({mode:"open"});
 const css=document.createElement("link");
 css.rel="stylesheet";
 css.href="/assets/fp-home/redlight.css?v=afe3f85c19";
 css.onload=function(){
 const content=document.createElement("template");
 content.innerHTML="<div class=\"motion-lab\"><div class=\"visual rl-stage\" id=\"stage\"><img src=\"/assets/redlight/panel.jpg\" alt=\"Actual red light panel at Fig Performance\"><canvas class=\"panel-canvas\" aria-hidden=\"true\"></canvas><h2 class=\"panel-title\"><button type=\"button\" class=\"panel-open\" aria-label=\"Explore the red light field\"><small>Red light technology</small><strong>8</strong><span class=\"panel-subtitle\">Wavelengths.<br>One panel.</span><span class=\"panel-action\">Explore the light field →</span></button></h2><span class=\"caption\">Actual equipment · Light visualization</span>\n<div class=\"radiance-view\" id=\"radiance-view\" aria-hidden=\"true\"><canvas id=\"radiance-field\" aria-hidden=\"true\"></canvas><div class=\"radiance-title\"><span>VISIBLE RED LIGHT</span><strong>660 <small>nm</small></strong><p>Illustrative light field</p></div></div><div class=\"wave-view\" id=\"wave-view\" aria-hidden=\"true\"><div class=\"wave-head\"><strong>Explore the spectrum.</strong><small>Shorter → longer</small></div><div class=\"wave-plot\"><canvas id=\"waves\" role=\"img\" aria-label=\"Eight illustrative animated waves from shorter visible wavelengths to longer, invisible near-infrared light\"></canvas></div><div><div class=\"wave-key\"><span><b>660 nm</b> · visible red example</span><span class=\"infrared\"><b>850 nm</b> · near-infrared example</span></div><p>Illustrative spectrum, not the eight exact settings of the panel. Near-infrared is invisible to the eye.</p></div></div></div>\n<aside class=\"readout\"><p class=\"lab-kicker\">Light spectrum</p><h2>Wavelengths in motion.</h2><span class=\"demo-label\">Reference wavelengths</span><div class=\"choice-row\" role=\"group\" aria-label=\"Choose example wavelength\"><button data-nm=\"660\" aria-pressed=\"true\">660 nm</button><button data-nm=\"850\" aria-pressed=\"false\">850 nm</button></div><div class=\"trend\"><canvas id=\"light-chart\" role=\"img\" aria-label=\"Illustration of 660 nanometers between adjacent peaks.\"></canvas><div class=\"trend-label\"><span>Relative wavelength</span><span>Illustration</span></div></div><span class=\"number\" id=\"nm-readout\">660 <small>nm</small></span><div><div class=\"spectrum-bar\" id=\"spectrum-bar\"></div><div class=\"spectral-labels\"><span>Visible</span><span>Near-infrared</span></div></div><p id=\"nm-desc\" aria-live=\"polite\">Visible red light. The wavelength is the distance between successive wave peaks.</p><p class=\"data-note\">These are reference examples, not the panel’s verified eight specifications.</p></aside></div><div class=\"bottom\"><div class=\"controls\"><button data-red=\"panel\" aria-pressed=\"true\">The panel</button><button data-red=\"radiance\" aria-pressed=\"false\">660 nm light field</button><button data-red=\"waves\" aria-pressed=\"false\">Explore the wavelengths</button><button id=\"pause\" aria-pressed=\"false\">Pause motion</button></div><p class=\"note wave-panel-note\" id=\"red-note\">Eight wavelengths in one panel at Fig Performance. Select Explore the wavelengths to see the spectrum.</p></div>";
 root.append(content.content);
 {
const still=matchMedia('(prefers-reduced-motion:reduce)');let paused=still.matches,mode='panel';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
// Keep the selected optical overlay and panel on the same clock.
const panel=host.closest('.tech-scene'), visual=root.querySelector('.rl-stage');
let visible=false, frame=0, lastTick=0, clock=0;
const paintLayers=[],redraw=[schedule];
function active(){return visible&&!document.hidden&&!panel?.hidden}
function update(t){
 frame=0;
 if(!active()){lastTick=0;return}
 if(lastTick&&!paused)clock+=Math.min(100,t-lastTick)*.001;
 lastTick=t;
 let moving=false;
 for(const layer of paintLayers) {
   if(layer.key && mode!==layer.key)continue;
   if(layer.draw(clock)!==false)moving=true;
 }
 if(moving&&!paused)frame=requestAnimationFrame(update);
 else lastTick=0;
}
function schedule(){
 if(active()){
   if(!frame)frame=requestAnimationFrame(update);
 }else{
   if(frame)cancelAnimationFrame(frame);
   frame=lastTick=0;
 }
}
new IntersectionObserver(entries=>{
 visible=entries[entries.length-1].isIntersecting;
 schedule();
}).observe(visual);
document.addEventListener('visibilitychange',schedule);
if(panel)new MutationObserver(schedule).observe(panel,{attributes:true,attributeFilter:['hidden']});
still.addEventListener('change',()=>{paused=still.matches;sync();schedule()});
const film=(el,draw)=>{
 const key=el.id==='waves'?'waves':el.id==='radiance-field'?'radiance':null;
 paintLayers.push({key,draw});
 return schedule;
};
const size=(c,go)=>{
 const o={w:0,h:0,x:c.getContext('2d')};
 new ResizeObserver(()=>{
   const d=Math.min(devicePixelRatio||1,2);
   o.w=c.clientWidth;o.h=c.clientHeight;
   if(!o.w||!o.h)return;
   c.width=o.w*d;c.height=o.h*d;
   o.x.setTransform(d,0,0,d,0,0);go();
 }).observe(c);
 return o;
};
for(const stage of root.querySelectorAll('.rl-stage')){
const count=false,cv=stage.querySelector('canvas'),pic=stage.querySelector('img'),head=stage.querySelector('h1,h2');
let P=0,rad=0,play=false,room=0,lit=0,dpr=1,W=0,H=0,t0=null,paint=null,last=0,shown=false;
const gl=cv.getContext('webgl',{antialias:false,preserveDrawingBuffer:true});
if(gl){
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(o));return o},p=gl.createProgram();
 gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a*2.-1.,0,1);}'));
 gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;
 uniform sampler2D s,g;uniform vec2 res,A,F,C;uniform float S,P,T,on,room,cell,zoom,big,wide,cy,R;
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
  o=mix(o,vec3(o.r*1.31,o.r*.053+o.g*.20,o.r*.025+o.b*.09),R*.88);
  float aura=exp(-dot((px/res-vec2(.36,.5))*vec2(1.3,1.),(px/res-vec2(.36,.5))*vec2(1.3,1.))*4.);
  o+=vec3(.19,.014,.015)*aura*R;
  o+=(h(px+fract(T)*61.)-.5)*.02;
  gl_FragColor=vec4(o,1.);}`));
 gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const U={};for(const k of ['s','g','res','A','F','C','S','P','T','on','room','cell','zoom','big','wide','cy','R'])U[k]=gl.getUniformLocation(p,k);
 const tex=(unit,src)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)};
 const im=new Image;cv.style.opacity=0;
 im.onload=()=>{
  tex(0,im);
  // a very soft copy of the photo, used as the glow it throws
  const b=document.createElement('canvas'),x=b.getContext('2d');b.width=64;b.height=64;x.fillStyle='#000';x.fillRect(0,0,64,64);
  let tiny=document.createElement('canvas');tiny.width=6;tiny.height=8;tiny.getContext('2d').drawImage(im,200,60,600,1290,0,0,6,8);
  x.imageSmoothingQuality='high';x.filter='blur(5px)';x.drawImage(tiny,17,12,30,40);x.filter='none';tex(1,b);
  gl.uniform1i(U.s,0);gl.uniform1i(U.g,1);
  paint=T=>{
   const wide=true,z=ss(0,.47,P),S0=Math.min(W*1.35,H*1.12)*(1.04+.055*Math.sin(T*.65)+rad*.06),S1=H*7,S=S0*Math.pow(S1/S0,z);
   const A0=[W*(.65-.27*rad),H*.51],C=[W*.5,H*.48];
   gl.viewport(0,0,cv.width,cv.height);const d=dpr,f=[.55+(.505-.55)*z,.5+(.452-.5)*z];
   gl.uniform2f(U.res,cv.width,cv.height);gl.uniform2f(U.A,(A0[0]+(C[0]-A0[0])*z)*d,(A0[1]+(C[1]-A0[1])*z)*d);gl.uniform2f(U.F,f[0],f[1]);
   gl.uniform2f(U.C,C[0]*d,C[1]*d);gl.uniform1f(U.S,S*d);gl.uniform1f(U.P,P);gl.uniform1f(U.T,T%900);gl.uniform1f(U.on,lit);gl.uniform1f(U.room,room);
   const big=Math.min(H*.76,W*.85);
   gl.uniform1f(U.cell,big/29*d);gl.uniform1f(U.zoom,Math.pow(8,1-ss(.42,.74,P)));gl.uniform1f(U.big,big*d);gl.uniform1f(U.wide,wide?1:0);gl.uniform1f(U.cy,1.08);gl.uniform1f(U.R,rad);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  go()};
 im.src='/assets/redlight/panel.jpg';
}else cv.style.display='none';
// Plays by the clock. Scrolling and touch never drive it.
const go=film(stage,T=>{
 if(!W||!H||!paint)return false;
 const dt=Math.min(.1,T-last);last=T;
 if(paused){P=mode==='waves'?1:0;rad=mode==='radiance'?1:0;lit=1;room=0}
 else{if(t0===null)t0=T;lit=clamp((T-t0+.32)/1.15);P+=clamp((mode==='waves'?1:0)-P,-dt*.7,dt*.7);rad+=( (mode==='radiance'?1:0)-rad)*Math.min(1,dt*4.2);room=0}
 paint(paused?6:T-t0);
 if(!shown){shown=true;cv.style.opacity=1;if(pic)pic.style.visibility='hidden'}
});

new ResizeObserver(()=>{
 W=stage.clientWidth;H=stage.clientHeight;
 if(!W||!H)return;
 dpr=Math.min(devicePixelRatio||1,1.5);
 cv.width=W*dpr;cv.height=H*dpr;
 go();
}).observe(stage);
}


// Eight waves adapted from the existing Fig Performance red-light experience.
const wcv=root.getElementById('waves');let waveSize,waveTime=0;const waveGo=film(wcv,T=>{
 if(!waveSize||!waveSize.w||!waveSize.h)return false;const {x,w,h}=waveSize;if(!paused)waveTime=T;
 x.clearRect(0,0,w,h);const gap=h/8,cs=['#6499ff','#a47bff','#ff64b7','#ff9b63','#ff6550','#ff3c45','#c92d37','#b6aabc'];
 for(let i=0;i<8;i++){const Y=gap*(i+.5),L=Math.max(22,w*.068)*Math.pow(1.34,i),A=gap*.27;
 x.lineCap='round';x.strokeStyle='#ffffff0d';x.lineWidth=1;x.setLineDash([2,5]);x.beginPath();x.moveTo(0,Y);x.lineTo(w,Y);x.stroke();
 x.strokeStyle=cs[i];x.shadowColor=cs[i];x.shadowBlur=i===7?0:13;x.lineWidth=i===7?1.8:2.2;x.setLineDash(i===7?[3,8]:[]);x.beginPath();
 for(let X=0;X<=w;X+=2){const y=Y+A*Math.sin(X/L*Math.PI*2-(waveTime*1.9));X?x.lineTo(X,y):x.moveTo(X,y)}x.stroke();x.shadowBlur=0;
 }x.setLineDash([]);
});waveSize=size(wcv,waveGo);
const rc=root.getElementById('radiance-field');let rs,rt=0,phaseStart=0;
const optical=film(rc,T=>{
 if(!rs||!rs.w||!rs.h)return false;const {x,w,h}=rs;
 if(!paused)rt=T;const t=paused&&!rt?2:rt;const cx=w*.38,cy=h*.52,wide=w/h>1.15,scale=Math.min(w,h);
 x.clearRect(0,0,w,h);x.save();x.globalCompositeOperation='screen';
 // A luminous cone from the panel toward the camera. Subtle, depth-graded.
 const fill=x.createLinearGradient(cx,cy,w,cy);fill.addColorStop(0,'rgba(255,30,15,.10)');fill.addColorStop(.33,'rgba(255,28,19,.12)');fill.addColorStop(1,'rgba(255,32,16,0)');
 x.fillStyle=fill;x.beginPath();x.moveTo(cx,cy-h*.34);x.lineTo(w,cy-h*.65);x.lineTo(w,cy+h*.63);x.lineTo(cx,cy+h*.34);x.closePath();x.fill();
 // Perspective wavefronts: elliptical sheets of light moving away from the surface.
 for(let k=0;k<10;k++){const p=((k/10+t*.13)%1);const X=cx+p*w*.61,Y=cy+Math.sin(p*2.3)*h*.012,rx=(.024+p*.058)*w,ry=(.22+p*.20)*h;
 const fade=Math.sin(p*Math.PI)*(.35+.12*Math.sin(t*1.8+k*.4));
 x.strokeStyle='rgba(255,77,52,'+fade+')';x.shadowColor='#ff3018';x.shadowBlur=10+12*p;x.lineWidth=1.1+1.1*p;
 x.beginPath();x.ellipse(X,Y,rx,ry,-.08,0,Math.PI*2);x.stroke();
 x.shadowBlur=0;x.strokeStyle='rgba(255,178,120,'+(fade*.65)+')';x.lineWidth=.7;x.beginPath();x.ellipse(X,Y,rx*1.05,ry*1.008,-.08,Math.PI*.52,Math.PI*1.47);x.stroke();
 }
 // Optical ray lines and traveling luminous particles, with perspective spread.
 for(let k=0;k<19;k++){const n=k/18-.5,sy=cy+n*h*.67,endY=cy+n*h*1.12;const grad=x.createLinearGradient(cx,sy,w,endY);grad.addColorStop(0,'rgba(255,51,35,.12)');grad.addColorStop(.35,'rgba(255,73,35,.19)');grad.addColorStop(1,'rgba(255,52,24,0)');x.strokeStyle=grad;x.lineWidth=k%4===0?1.3:.65;x.beginPath();x.moveTo(cx,sy);x.lineTo(w,endY);x.stroke();}
 for(let k=0;k<(wide?76:42);k++){const q=((k*.618033+t*(.15+(k%7)*.009))%1),n=((k*23%101)/100-.5),X=cx+q*w*.65,Y=cy+n*h*(.62+q*.5);let a=Math.sin(q*Math.PI)*(.2+(k%5)*.08);x.fillStyle='rgba(255,124,78,'+a+')';x.shadowBlur=6;x.shadowColor='#ff4a23';x.beginPath();x.arc(X,Y,(k%6===0?1.6:.7),0,Math.PI*2);x.fill();}
 x.shadowBlur=0;x.restore();
});rs=size(rc,optical);
const chart=window.wavelengthChart?.(root.getElementById('light-chart'),()=>paused);
if(!chart)root.getElementById('light-chart').parentElement.hidden=true;
const tabs=[...root.querySelectorAll('[data-red]')];tabs.forEach(b=>b.onclick=()=>{mode=b.dataset.red;tabs.forEach(x=>x.setAttribute('aria-pressed',x===b));const waves=mode==='waves',radiance=mode==='radiance';root.getElementById('stage').classList.toggle('radiance',radiance);root.getElementById('radiance-view').setAttribute('aria-hidden',!radiance);root.getElementById('wave-view').classList.toggle('active',waves);root.getElementById('wave-view').setAttribute('aria-hidden',!waves);root.getElementById('stage').classList.toggle('waves',waves);root.getElementById('red-note').textContent=waves?'See how wavelength changes from shorter visible light to longer, invisible near-infrared.':radiance?'An artistic illustration of visible red light. It does not model dose, exposure or penetration.':'Eight wavelengths in one panel at Fig Performance. Select the panel to see the visible red light field.';redraw.forEach(f=>f())});const pause=root.getElementById('pause');function sync(){if(paused)chart?.finish();pause.textContent=paused?'Play motion':'Pause motion';pause.setAttribute('aria-pressed',paused)}pause.onclick=()=>{paused=!paused;sync();redraw.forEach(f=>f())};sync();
const nmButtons=[...root.querySelectorAll('[data-nm]')];
const spectrum=root.getElementById('spectrum-bar');
function setWavelength(n,event,open=true) {
  const animate=!!event.detail&&!paused&&!still.matches;
  nmButtons.forEach(x=>x.setAttribute('aria-pressed',+x.dataset.nm===n));
  root.getElementById('nm-readout').innerHTML=n+' <small>nm</small>';
  spectrum.classList.toggle('instant',!animate);
  spectrum.style.setProperty('--mark',n===660?'69%':'96%');
  root.getElementById('nm-desc').textContent=n===660
    ? 'Visible red light. The wavelength is the distance between successive wave peaks.'
    : 'Near-infrared light is invisible to human eyes. Its wavelength is longer than visible red.';
  chart?.select(n,animate);
  if(open)root.querySelector(n===660?'[data-red=radiance]':'[data-red=waves]').click();
}
nmButtons.forEach(b=>b.onclick=e=>setWavelength(+b.dataset.nm,e));
root.querySelector('.panel-open').onclick=e=>setWavelength(660,e);
root.querySelector('[data-red=radiance]').addEventListener('click',e=>{
  if(nmButtons[0].getAttribute('aria-pressed')!=='true')setWavelength(660,e,false);
});
}
 };
 css.onerror=function(){root.append(host.querySelector("a").cloneNode(true))};
 root.append(css);
})();