(function(){
 const host=document.querySelector('#tech-vibration .native-demo');
 if(!host||host.shadowRoot)return;
 const root=host.attachShadow({mode:"open"});
 const css=document.createElement("link");
 css.rel="stylesheet";
 css.href="/assets/fp-home/vibration.css?v=5e502a07c8";
 css.onload=function(){
 const content=document.createElement("template");
 content.innerHTML="<div class=\"motion-lab\"><div class=\"vibe-model\"><div class=\"visual vibe-bg\"><div class=\"fallback\" id=\"vibe-fallback\" hidden><p>Interactive animation is unavailable on this device. <a href=\"https://www.figperformance.com/vibration-therapy-placentia\" target=\"_blank\" rel=\"noopener\">Explore the vibration therapy experience</a>.</p></div><canvas id=\"drop\" aria-label=\"Cinematic illustration of vibrating liquid metal\"></canvas><canvas id=\"scene\" aria-label=\"Illustrative figure on a vibration platform\"></canvas><div class=\"frequency-hud\" id=\"frequency-hud\" aria-hidden=\"true\"><strong>30 <small>Hz</small></strong><small>Medium-spaced waves</small></div><span class=\"caption\">Vibration · Motion visualization</span></div>\n<div class=\"model-controls\"><div class=\"choice-row\" role=\"group\" aria-label=\"Compare stances\"><button type=\"button\" data-stance=\"bent\" aria-pressed=\"true\">Knees bent</button><button type=\"button\" data-stance=\"straight\" aria-pressed=\"false\">Straight legs</button></div><div class=\"choice-row\" role=\"group\" aria-label=\"Example vibration frequency\"><button type=\"button\" data-hz=\"20\" aria-pressed=\"false\">20 Hz</button><button type=\"button\" data-hz=\"30\" aria-pressed=\"true\">30 Hz</button><button type=\"button\" data-hz=\"40\" aria-pressed=\"false\">40 Hz</button></div></div></div><aside class=\"readout\"><p class=\"lab-kicker\">Mechanical motion</p><h2>See frequency in motion.</h2><span class=\"number\" id=\"frequency\">30 <small>Hz</small></span><p id=\"cycle-desc\">30 oscillations per second. The motion visualization is deliberately slowed down.</p><div class=\"trend\"><canvas id=\"frequency-chart\" role=\"img\" aria-label=\"Illustrative oscillation waveform\"></canvas><div class=\"trend-label\"><span>Relative frequency</span><span>Illustration</span></div></div><div class=\"context-node\"><span>Body model</span><b id=\"stance-readout\">Knees bent</b></div><p class=\"data-note\">These are examples. They don’t show device readings or recommended settings.</p></aside></div><div class=\"bottom\"><div class=\"controls\"><button data-vibe=\"body\" aria-pressed=\"true\">Body model</button><button data-vibe=\"drop\" aria-pressed=\"false\">Motion study</button><button id=\"pause\" aria-pressed=\"false\">Pause motion</button></div><p class=\"note\">Movement is slowed and exaggerated for illustration.</p></div>";
 root.append(content.content);
 // One clock drives the selected canvas. The panel can initialize while hidden.
 const still = matchMedia("(prefers-reduced-motion: reduce)");
 const panel = host.closest(".tech-scene");
 const visual = root.querySelector(".vibe-bg");
 const renderers = Object.create(null);
 let intersecting = false, task = 0, lastTime = 0;
 const film = window.film = {paused: still.matches, light: false, hz:30, redraw: schedule};
 function visiblePanel() {
   return intersecting && !document.hidden && !panel?.hidden;
 }
 function tick(now) {
   task = 0;
   const render = renderers[mode];
   if (!visiblePanel() || !render) { lastTime = 0; return; }
   const gap = !lastTime || film.paused ? 0 : now - lastTime;
   lastTime = now;
   const painted = render(Math.min(.05, gap / 1000), gap);
   if (painted && !film.paused) { if (!task) task = requestAnimationFrame(tick); }
   else lastTime = 0;
 }
 function schedule() {
   if (visiblePanel()) {
     if (!task) task = requestAnimationFrame(tick);
   } else {
     if (task) cancelAnimationFrame(task);
     task = lastTime = 0;
   }
 }
 new IntersectionObserver(entries => {
   intersecting = entries[entries.length - 1].isIntersecting;
   schedule();
 }).observe(visual);
 document.addEventListener('visibilitychange', schedule);
 if (panel) new MutationObserver(schedule).observe(panel, {attributes: true, attributeFilter: ['hidden']});
 {
  const canvas = root.getElementById("drop");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (gl) {
    const vs = "attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}";
    const fs = `precision highp float;uniform vec2 res,off;uniform float T,E,day,zoom,F;uniform vec3 mode;
const vec3 C=vec3(0.,.92,0.);
float n3(float x){return mode.z*cos(x*mode.y)+(1.-mode.z)*cos(x*mode.x);}
float rad(vec3 d){float a=atan(d.z,d.x),s=sqrt(max(0.,1.-d.y*d.y)),b=atan(d.y,d.x),q=sqrt(max(0.,1.-d.z*d.z));
 float w=sin(T*5.2),k=sin(T*4.1+1.3);
 return .62+E*(.15*n3(a+T*.12)*s*s*w+.10*cos(b*3.-T*.2)*q*q*q*k+.06*(3.*d.y*d.y-1.)*sin(T*3.1))+.012*sin(d.y*22.-T*9.)*E*s;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec3 bead(float i){float t=T*.55+i*2.1,r=.62+.34*sin(i*4.7+T*.17);return C+vec3(cos(t+i)*r,(.25+.5*abs(sin(t*1.7+i*3.)))-.55,sin(t+i)*r);}
float drop(vec3 p){vec3 q=p-C;float l=length(q);if(l>1.5)return l-1.25;
 float d=(l-rad(q/max(l,1e-4)))*.62;
 for(int i=0;i<4;i++){float f=float(i);d=smin(d,length(p-bead(f))-(.05+.028*sin(f*2.3)),.13);}return d;}
float pool(vec2 p){float r=length(p);return E*.022*sin(r*(8.+F*.35)-T*9.)*exp(-r*.75)+.006*sin(p.x*3.1+T)*sin(p.y*2.7-T*.8);}
// The room: one ceiling panel and two tall lights. In light mode the room is white with dark flags.
vec3 env(vec3 d){float l=.012;
 if(d.y>.02){vec2 q=d.xz/d.y;float e=smoothstep(1.5,1.1,abs(q.x+.35))*smoothstep(1.,.6,abs(q.y-.2));l+=e*1.35;}
 float a=atan(d.x,d.z),v=smoothstep(-.28,.05,d.y)*smoothstep(.95,.5,d.y);
 l+=v*(smoothstep(.2,.1,abs(a-1.35))*1.25+smoothstep(.22,.10,abs(a+1.75))*1.3+smoothstep(.05,.02,abs(a+2.15))*.8+smoothstep(.9,.0,abs(a-2.8))*.5+smoothstep(.8,.0,abs(a+.4))*.28);
 l+=exp(-abs(d.y)*7.)*.05;
 return vec3(mix(l,1.02-l*.72,day));}
vec3 oil(float x){return .5+.5*cos(6.2832*(x+vec3(.0,.33,.62)));}
vec3 nor(vec3 p){vec2 e=vec2(.0025,-.0025);return normalize(e.xyy*drop(p+e.xyy)+e.yyx*drop(p+e.yyx)+e.yxy*drop(p+e.yxy)+e.xxx*drop(p+e.xxx));}
vec3 metal(vec3 p,vec3 rd){vec3 n=nor(p),r=reflect(rd,n);float f=1.-max(0.,-dot(rd,n));vec3 c=env(r);
 if(r.y<0.){vec2 h=p.xz-r.xz*p.y/r.y;c=mix(c,vec3(mix(.05,.82,day)),.5);c+=vec3(1.)*.6*pow(max(0.,sin(length(h)*(8.+F*.35)-T*9.)),6.)*exp(-length(h)*1.1)*E*mix(1.,-.8,day);}
 vec3 film=oil(f*1.35+p.y*.55+n.x*.25+T*.03);
 c*=mix(vec3(1.),film*1.7,.16+.5*f);c+=film*pow(f,3.)*mix(.5,.10,day);
 return mix(c,c*vec3(.86,.9,.97),.5);}
void main(){vec2 uv=(gl_FragCoord.xy*2.-res)/res.y-off;
 float a=T*.11,dist=zoom+.28*sin(T*.19);vec3 ro=vec3(sin(a)*dist,1.12+.24*sin(T*.13),cos(a)*dist),ta=vec3(0.,.8,0.);
 vec3 f=normalize(ta-ro),s=normalize(cross(f,vec3(0.,1.,0.))),u=cross(s,f),rd=normalize(uv.x*s+uv.y*u+2.05*f);
 float g=dot(uv,uv);vec3 bg=mix(vec3(.016,.017,.019)+vec3(.05,.052,.058)*exp(-g*.9),vec3(.925,.93,.935)+.05*exp(-g*.8),day),col=bg;
 float b=dot(ro-C,rd),h=b*b-dot(ro-C,ro-C)+1.69,t=-1.;
 if(h>0.){float x=max(0.,-b-sqrt(h)),m=-b+sqrt(h);for(int i=0;i<54;i++){float d=drop(ro+rd*x);if(d<.0014){t=x;break;}x+=d;if(x>m)break;}}
 if(t>0.)col=metal(ro+rd*t,rd);
 else if(rd.y<0.){float x=-ro.y/rd.y;vec3 p=ro+rd*x;vec2 e=vec2(.004,0.);float c0=pool(p.xz);
  vec3 n=normalize(vec3(c0-pool(p.xz+e.xy),.004,c0-pool(p.xz+e.yx))),r=reflect(rd,n);r.y=abs(r.y);
  vec3 c=env(r)*mix(.30,.92,day);float hb=dot(p-C,r),hh=hb*hb-dot(p-C,p-C)+1.45;
  if(hh>0.){float y=max(0.,-hb-sqrt(hh));for(int i=0;i<26;i++){float d=drop(p+r*y);if(d<.006){c=metal(p+r*y,r)*mix(.55,.8,day);break;}y+=d*1.15;if(y>4.)break;}}
  float fr=.25+.75*pow(1.-max(0.,-dot(rd,n)),2.);
  col=mix(bg,mix(bg*.6,c,fr),exp(-length(p.xz)*.42));}
 col=mix(col/(1.+col*.28),col,day);col=pow(max(col,0.),vec3(mix(.80,1.,day)));
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+T)*43758.5453)-.5)*.022;gl_FragColor=vec4(col,1.);}`;
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "v"); gl.vertexAttribPointer(gl.getAttribLocation(p, "v"), 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(["res", "off", "T", "E", "day", "zoom", "mode","F"].map(k => [k, gl.getUniformLocation(p, k)]));
    // Resolution follows the device: sharp where it is fast, softer where it is not
    let T = 7.2, W = 0, H = 0, scale = 1, slow = 0;
    function size() {
      W=canvas.clientWidth; H=canvas.clientHeight;
      if (!W || !H) return;
      const d=Math.min(devicePixelRatio||1,2);
      const cap=Math.min(1, Math.sqrt(1.1e6 / (W * H * d * d)));
      canvas.width=Math.max(1, W*d*cap*scale);
      canvas.height=Math.max(1, H*d*cap*scale);
      gl.viewport(0,0,canvas.width,canvas.height);
      schedule();
    }
    function draw() {
      const wide = W > 1000, beat = T / 9, i = Math.floor(beat), f = beat - i, hz=film.hz||30, lobes=hz===20?3:hz===40?7:5;
      gl.uniform2f(u.res, canvas.width, canvas.height); gl.uniform2f(u.off, wide ? Math.min(.62, W / H * .4) : 0, wide ? -.02 : -.02);
      gl.uniform1f(u.T, T);gl.uniform1f(u.F,hz); gl.uniform1f(u.day, film.light ? 1 : 0); gl.uniform1f(u.zoom, wide ? 3.1 : 2.7 * Math.max(1, .95 * H / W));
      gl.uniform1f(u.E, .68 + .28 * Math.pow(Math.sin(Math.PI * f), 2)); gl.uniform3f(u.mode, lobes, lobes+1, .35+.35*Math.sin(T*.7));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    renderers.drop = (dt, gap) => {
      if (!W || !H) return false;
      T += dt * film.hz / 30;
      if (gap > 30 && gap < 250) slow++; else slow = Math.max(0, slow - .5);
      if (slow > 20 && scale > .45) { scale *= .8; slow = 0; size(); }
      draw();
      return true;
    };
    new ResizeObserver(size).observe(canvas);
    size();
  }
}

/* Hero figure: a person made of points, standing on a vibration platform.
   Color shows how much shaking each part of the body gets. Plain WebGL, no library.
   Motion is slowed and exaggerated. window.rig = { hz, bent } is set by the page. */
{
  const canvas = root.getElementById("scene");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  const rig = window.rig = { hz: 30, bent: true, redraw: schedule };
  if (gl) {
    // ---- Skeleton: every joint as [bent pose, locked pose, share of shaking bent, share locked]
    const J = {
      heel: [[-.07, .245], [-.07, .245], 1, 1], ankle: [[0, .29], [0, .29], 1, 1], toe: [[.17, .235], [.17, .235], 1, 1],
      knee: [[.2, .69], [.02, .73], .62, 1], hip: [[-.17, 1.02], [-.03, 1.22], .34, 1.02],
      waist: [[-.1, 1.2], [-.025, 1.42], .26, 1.04], chest: [[-.01, 1.4], [-.015, 1.6], .19, 1.06],
      neck: [[.045, 1.55], [-.005, 1.77], .14, 1.1], head: [[.085, 1.7], [.03, 1.93], .1, 1.25],
      shoulder: [[.02, 1.49], [-.01, 1.71], .16, 1.06], elbow: [[.19, 1.24], [.2, 1.47], .12, .7], hand: [[.45, 1.31], [.45, 1.31], .06, .3]
    };
    const data = [], body = [];
    const rnd = (s => () => (s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0, ((s ^ s >>> 14) >>> 0) / 4294967296))(7);
    const put = (p, q, n, m, a, b, kind) => data.push(...p, ...q, ...n, ...m, a, b, kind, rnd());
    // Solid shapes, used to drop points that would sit inside the body
    const solids = [];
    const buried = (P, Q, self) => solids.some((f, i) => i !== self && f(P, 0) && f(Q, 1));
    const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
    // A limb between two joints; r(t) gives [half depth, half width] along it.
    function limb(A, B, zA, zB, r, count) {
      const self = solids.push((P, k) => {
        const a = A[k], b = B[k], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = ((P[0] - a[0]) * dx + (P[1] - a[1]) * dy) / L;
        if (t < 0 || t > 1) return false;
        const [rd, rw] = r(t), c = ((P[1] - a[1]) * dx - (P[0] - a[0]) * dy) / Math.sqrt(L);
        return (c / rd) ** 2 + ((P[2] - zA - (zB - zA) * t) / rw) ** 2 < .93;
      }) - 1;
      for (let i = 0; i < count; i++) {
        const t = rnd(), th = rnd() * 6.2832, [rd, rw] = r(t), pose = k => {
          const a = A[k], b = B[k], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
          const c = Math.cos(th), s = Math.sin(th);
          return [[a[0] + dx * t + nx * c * rd, a[1] + dy * t + ny * c * rd, zA + (zB - zA) * t + s * rw], unit([nx * c / rd, ny * c / rd, s / rw])];
        };
        const [p, n] = pose(0), [q, m] = pose(1);
        body.push([p, q, n, m, A[2] + (B[2] - A[2]) * t, A[3] + (B[3] - A[3]) * t, self]);
      }
    }
    function ball(C, z, rx, ry, rz, count, ox = 0, oy = 0) {
      const self = solids.push((P, k) => ((P[0] - C[k][0] - ox) / rx) ** 2 + ((P[1] - C[k][1] - oy) / ry) ** 2 + ((P[2] - z) / rz) ** 2 < .93) - 1;
      for (let i = 0; i < count; i++) {
        const u = rnd() * 2 - 1, th = rnd() * 6.2832, w = Math.sqrt(1 - u * u), d = [w * Math.cos(th), u, w * Math.sin(th)];
        const n = unit([d[0] / rx, d[1] / ry, d[2] / rz]), at = k => [C[k][0] + ox + d[0] * rx, C[k][1] + oy + d[1] * ry, z + d[2] * rz];
        body.push([at(0), at(1), n, n, C[2], C[3], self]);
      }
    }
    const lerp = (a, b, t) => a + (b - a) * t, bump = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
    const small = innerWidth < 700, N = small ? .55 : 1;
    for (const s of [-1, 1]) {
      limb(J.heel, J.toe, s * .12, s * .145, t => [.03 + .018 * bump(t, .25, .3), .034 + .014 * bump(t, .75, .3)], 900 * N);
      ball(J.toe, s * .145, .045, .026, .045, 250 * N); ball(J.heel, s * .12, .034, .034, .034, 180 * N);
      limb(J.ankle, J.knee, s * .12, s * .115, t => [lerp(.036, .054, t) + .02 * bump(t, .66, .2), lerp(.034, .052, t) + .013 * bump(t, .66, .2)], 2000 * N);
      ball(J.knee, s * .115, .058, .06, .056, 500 * N);
      limb(J.knee, J.hip, s * .115, s * .095, t => [lerp(.056, .098, t) + .01 * bump(t, .5, .3), lerp(.054, .088, t)], 3000 * N);
      ball(J.hip, s * .085, .112, .1, .092, 1100 * N, -.012);
      ball(J.shoulder, s * .19, .062, .066, .058, 600 * N);
      limb(J.shoulder, J.elbow, s * .2, s * .225, t => [lerp(.05, .037, t) + .008 * bump(t, .45, .2), lerp(.046, .035, t)], 1100 * N);
      ball(J.elbow, s * .225, .037, .037, .035, 200 * N);
      limb(J.elbow, J.hand, s * .225, s * .19, t => [lerp(.038, .023, t), lerp(.036, .025, t)], 950 * N);
      ball(J.hand, s * .19, .036, .038, .03, 300 * N);
    }
    limb(J.hip, J.waist, 0, 0, t => [lerp(.108, .092, t), lerp(.168, .142, t)], 1900 * N);
    limb(J.waist, J.chest, 0, 0, t => [lerp(.092, .118, t), lerp(.142, .182, t)], 2100 * N);
    limb(J.chest, J.neck, 0, 0, t => [lerp(.118, .05, t ** 1.5), lerp(.182, .055, t ** 1.7)], 1700 * N);
    limb(J.neck, J.head, 0, 0, t => [.052, .05], 500 * N);
    ball(J.head, 0, .096, .122, .078, 2100 * N, .012, .02);
    for (const [p, q, n, m, a, b, self] of body) if (!buried(p, q, self)) put(p, q, n, m, a, b, 0);
    // ---- Machine. kind 1 = lit platform edge, 2 = frame that stays still, 3 = platform surface
    const up = [0, 1, 0], solid = (p, kind, sh) => put(p, p, up, up, sh, sh, kind);
    const line = (a, b, step, kind, sh, r = .002) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), c = Math.ceil(l / step);
      for (let i = 0; i <= c; i++) { const t = i / c; solid([0, 1, 2].map(k => lerp(a[k], b[k], t) + (rnd() - .5) * r), kind, sh); } };
    const loop = (x0, x1, y, z, step, kind, sh, r) => { line([x0, y, -z], [x1, y, -z], step, kind, sh, r); line([x0, y, z], [x1, y, z], step, kind, sh, r); line([x0, y, -z], [x0, y, z], step, kind, sh, r); line([x1, y, -z], [x1, y, z], step, kind, sh, r); };
    for (let i = 0; i < 4; i++) loop(-.36, .38, .186 + i * .005, .36, .0035, 1, 1, .003);
    for (let i = 0; i < 2600 * N; i++) solid([-.36 + rnd() * .74, .2, (rnd() - .5) * .72], 3, 1);
    for (const y of [.02, .12]) loop(-.42, .66, y, .4, .008, 2, 0);
    for (const x of [-.42, .66]) for (const z of [-.4, .4]) line([x, .02, z], [x, .12, z], .008, 2, 0);
    for (let i = 0; i < 1700 * N; i++) { const t = rnd(), a = rnd() * 6.2832; solid([lerp(.58, .53, t) + Math.cos(a) * .035, lerp(.12, 1.36, t), Math.sin(a) * .035], 2, 0); }
    for (let i = 0; i < 1500 * N; i++) { const t = rnd(), a = rnd() * 6.2832; solid([.47 + Math.cos(a) * .018, 1.31 + Math.sin(a) * .018, lerp(-.3, .3, t)], 2, 0); }
    for (const z of [-.3, .3]) line([.47, 1.31, z], [.54, 1.3, 0], .006, 2, 0, .02);
    for (const x of [.52, .56]) { for (const y of [1.36, 1.56]) line([x, y, -.15], [x, y, .15], .006, 2, 0); for (const z of [-.15, .15]) line([x, 1.36, z], [x, 1.56, z], .006, 2, 0); }
    // ---- Floor. kind 4: ripples travelling out from the platform
    const rings = small ? 70 : 120;
    for (let i = 0; i < rings; i++) { const r = .62 + 6.4 * (i / rings) ** 1.35, c = Math.floor((small ? 120 : 210) + r * (small ? 40 : 70));
      for (let j = 0; j < c; j++) { const a = (j + (i % 2) * .5) / c * 6.2832; solid([r * Math.cos(a) + .1, 0, r * Math.sin(a)], 4, r); } }

    const vs = `precision highp float;
attribute vec3 p,q,n,m;attribute vec4 e;uniform float K,A,T,F,S,waveY;uniform vec3 eye,ink,sig,hot;uniform mat4 M;varying vec3 C;varying float O;
void main(){
 float kind=e.z,damp=clamp(1.-(F-25.)*.014,.6,1.);
 float lock=mix(e.y,e.y*damp,smoothstep(.1,1.,abs(e.x-e.y)*2.));
 float sh=mix(lock,e.x,K);
 vec3 P=mix(q,p,K),N=normalize(mix(m,n,K));
 float o=1.,sz=1.;
 if(kind>3.5){float r=e.x,fvis=clamp((F-20.)/20.,0.,1.),w=sin(r*(7.+fvis*24.)-T),f=exp(-(r-.55)*.60);P.y+=w*A*1.5*f;o=(.04+.95*pow(max(w,0.),2.))*min(1.,f*1.5);C=mix(ink,sig,.35+.65*smoothstep(3.,.6,r));sz=1.7;}
 else{
  P.y+=sin(T)*A*(kind>1.5&&kind<2.5?0.:sh);
  vec3 V=normalize(eye-P);float f=dot(N,V);
  if(kind<.5){float rim=pow(1.-max(f,0.),1.7);o=f<-.05?0.:.58+rim*.40;
   float keyLight=.35+.65*max(0.,dot(N,normalize(vec3(-.4,.8,.8))));float pulse=.25+.65*pow(max(0.,sin(P.y*(5.+F*.22)-T)),2.);C=mix(ink*keyLight,vec3(.83,.91,.96),.25+rim*.4);C=mix(C,sig,pulse*smoothstep(.15,.85,sh));C=mix(C,hot,smoothstep(.98,1.14,sh)*(1.-K));
   float band=1.-smoothstep(.025,.24,abs(P.y-waveY));
   C=mix(C,sig,band*(.16+.65*clamp(sh,0.,1.)));
   sz=1.55;}
  else if(kind<1.5){C=sig;o=.85;sz=1.5;}
  else if(kind<2.5){C=ink;o=.6;sz=1.;}
  else{C=sig;o=.35;sz=1.;}
 }
 vec4 g=M*vec4(P,1.);gl_Position=g;gl_PointSize=max(1.,S*sz*(.75+e.w*.6)/g.w);C*=1.;O=o;}`;
    const fs = `precision mediump float;varying vec3 C;varying float O;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.12,d)*O;gl_FragColor=vec4(C*a,a);}`;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); }
    gl.linkProgram(prog); gl.useProgram(prog);
    const arr = new Float32Array(data), stride = 64, count = arr.length / 16;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
    [["p", 3, 0], ["q", 3, 12], ["n", 3, 24], ["m", 3, 36], ["e", 4, 48]].forEach(([k, size, off]) => { const l = gl.getAttribLocation(prog, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride, off); });
    const U = k => gl.getUniformLocation(prog, k), u = Object.fromEntries(["K", "A", "T", "F", "S", "waveY", "eye", "M", "ink", "sig", "hot"].map(k => [k, U(k)]));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); 

    let W = 0, H = 0, shift = 0, K = 1, T = 1.2;
    function size() {
      W = canvas.clientWidth; H = canvas.clientHeight;
      if (!W || !H) return;
      const d = Math.min(devicePixelRatio || 1, 2);
      canvas.width = W*d; canvas.height = H*d;
      gl.viewport(0,0,canvas.width,canvas.height);
      shift = W > 1000 ? -.36 - Math.max(0, 1280 - W) / 256 * .12 : 0;
      schedule();
    }
    function draw() {
      const phone = W <= 1000, yaw = 1.02 + Math.sin(T * .06) * .18, dist = phone ? 4.3 : 4.5, h = 1.35;
      const eye = [Math.sin(yaw - 1.57) * dist * -.62 + .1, h, Math.cos(yaw - 1.57) * dist], tgt = [.08, phone ? 1.02 : 1.0, 0];
      const f = unit([tgt[0] - eye[0], tgt[1] - eye[1], tgt[2] - eye[2]]), r = unit([-f[2], 0, f[0]]), v = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
      const dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], z = 2.85, a = W / H, row = [r.map(x => x * z / a), v.map(x => x * z), f];
      const tr = [-dt(r, eye) * z / a, -dt(v, eye) * z, -dt(f, eye)], M = [];
      for (let c = 0; c < 3; c++) M.push(row[0][c] + shift * f[c], row[1][c], f[c] * 1.002, f[c]);
      M.push(tr[0] + shift * tr[2], tr[1], tr[2] * 1.002 - .1, tr[2]);
      gl.uniformMatrix4fv(u.M, false, M); gl.uniform3fv(u.eye, eye);
      const day = window.film && film.light; gl.clearColor(...(day ? [.925, .93, .935] : [.014, .021, .030]), 1);
      gl.uniform3fv(u.ink, day ? [.16, .17, .19] : [.51, .62, .70]); gl.uniform3fv(u.sig, day ? [.25, .2, .6] : rig.hz===20?[.35,.82,.95]:rig.hz===40?[1,.36,.20]:[1,.65,.22]); gl.uniform3fv(u.hot, day ? [.78, .12, .02] : [1, .27, .12]);
      // A single soft band travels up the existing points after a frequency change.
      const wave = rig.waveStart == null ? -1 : (performance.now() - rig.waveStart) / 430;
      gl.uniform1f(u.waveY, wave >= 0 && wave < 1 ? wave * 2.4 : -1);
      gl.uniform1f(u.K, K); gl.uniform1f(u.T, T); gl.uniform1f(u.F, rig.hz); gl.uniform1f(u.A, .02); gl.uniform1f(u.S, H * (canvas.width / W) / 88);
      gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, count);
    }
    renderers.body = dt => {
      if (!W || !H) return false;
      T += dt * rig.hz * .4;
      K += ((rig.bent ? 1 : 0) - K) * (film.paused || rig.snap ? 1 : Math.min(1, dt * 10));
      rig.snap = false;
      draw();
      return true;
    };
    new ResizeObserver(size).observe(canvas);
    size();
  }
}

const rig=window.rig, byId=id=>root.getElementById(id);
 const scene=byId('scene'), drop=byId('drop'), pause=byId('pause'), fallback=byId('vibe-fallback');
 const tabs=[...root.querySelectorAll('[data-vibe]')], poses=[...root.querySelectorAll('[data-stance]')];
 const hzButtons=[...root.querySelectorAll('[data-hz]')], freqChart=byId('frequency-chart');
 const press=(buttons,b)=>buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));
 let mode='body';
 function setMode(b){
   mode=b.dataset.vibe;
   fallback.hidden=!!renderers[mode];
   lastTime=0;
   press(tabs,b);
   scene.classList.toggle('hidden',mode!=='body');
   drop.classList.toggle('visible',mode==='drop');
   poses[0].parentElement.hidden=mode!=='body'||!renderers.body;
   byId('stance-readout').parentElement.hidden=mode!=='body';
   byId('frequency-hud').hidden=!renderers[mode];
   visual.querySelector('.caption').textContent=mode==='body'?'Vibration · Motion visualization':'Vibration · Liquid motion study';
   rig.waveStart=null;
   schedule();
 }
 tabs.forEach(b=>b.onclick=()=>setMode(b));
 setMode(tabs[0]);
 poses.forEach(b=>b.onclick=e=>{
   rig.bent=b.dataset.stance==='bent';
   rig.snap=!e.detail||still.matches;
   press(poses,b);
   byId('stance-readout').textContent=b.textContent;
   schedule();
 });
 function sync(){
   pause.textContent=film.paused?'Play motion':'Pause motion';
   pause.setAttribute('aria-pressed',film.paused);
   if(film.paused)rig.waveStart=null;
   schedule();
 }
 still.addEventListener('change',()=>{film.paused=still.matches;sync()});
 pause.onclick=()=>{film.paused=!film.paused;sync()};
 sync();
 const color=()=>rig.hz===20?'#75c8dd':rig.hz===40?'#ff6d4f':'#ffad41';
 function drawFreq(){
   motionChart(freqChart,Array.from({length:100},(_,i)=>Math.sin(i/99*Math.PI*2*rig.hz/10)),{wave:true,color:color()});
 }
 hzButtons.forEach(b=>b.onclick=e=>{
   if(rig.hz===+b.dataset.hz)return;
   film.hz=rig.hz=+b.dataset.hz;
   rig.waveStart=mode==='body'&&e.detail&&!still.matches&&!film.paused?performance.now():null;
   const hud=byId('frequency-hud');
   hud.style.setProperty('--frequency-color',color());
   hud.innerHTML='<strong>'+rig.hz+' <small>Hz</small></strong><small>'+(rig.hz===20?'Wider-spaced waves':rig.hz===40?'Tighter-spaced waves':'Medium-spaced waves')+'</small>';
   press(hzButtons,b);
   byId('frequency').innerHTML=rig.hz+' <small>Hz</small>';
   byId('cycle-desc').textContent=rig.hz+' oscillations per second. The motion visualization is deliberately slowed down.';
   drawFreq();
   schedule();
 });
 new ResizeObserver(drawFreq).observe(freqChart);
 };
 css.onerror=function(){root.append(host.querySelector("a").cloneNode(true))};
 root.append(css);
})();