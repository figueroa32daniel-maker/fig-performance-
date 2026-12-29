// The hero bodies, a man and a woman: points sampled from the figure images, given depth, and read by a moving scan plane.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  const VS = `
  attribute vec3 p; attribute vec3 c; attribute vec4 m; // m: kind, region, random, warm
  uniform float yaw, scan, t, px, asp, intro; uniform vec4 mode; uniform float seg, segOn, lit, zoom, dof; uniform vec2 cam; uniform vec3 at; // at: sideways shift, size, ring width

  varying vec4 v;
  void main(){
    vec3 q=p; vec3 col=c; float hy=scan; float a=1.; float kind=m.x;
    if(kind<1.5){
      hy=(scan+.475)/at.y-.475;
      float d=q.y-hy; float hit=exp(-d*d*2600.*mix(1.,zoom*zoom,dof))*(1.-.45*dof); float trail=d>0.?exp(-d*3.2):0.;
      vec3 lean=vec3(.52,.95,.90), fat=vec3(1.,.70,.34), water=vec3(.42,.66,1.);
      float isFat=max(kind,m.w); float L=min(1.,dot(c,vec3(.4,.4,.2))*1.25);
      float all=1.-clamp(mode.x+mode.y+mode.z+segOn,0.,1.);
      vec3 k=c*(.72+.6*trail)*(1.-kind*.72)*all;
      k+=mix(lean*pow(L,1.25)*1.55,fat*.05,isFat)*mode.x;
      k+=mix(lean*L*.16,fat*(.55+.45*L),isFat)*mode.y;
      float wave=.5+.5*sin(q.y*34.+sin(q.x*22.+t*.8)*2.2+t*2.4);
      k+=mix(water*L*(.45+1.15*wave),fat*.05,isFat)*mode.z;
      float on=step(abs(m.y-seg),.5);
      k+=mix(c*.16,lean*(.35+L*1.25),on)*(1.-kind)*segOn;
      k+=vec3(.75,1.,.97)*hit*(.55+.3*m.z)*(1.-lit);
      q.xz*=1.+kind*(.05+.05*mode.y)+hit*.035*(1.-lit);
      col=k*mix(1.,1.45,lit*all);
      vec3 from=vec3((m.z-.5)*2.2,q.y+(fract(m.z*91.7)-.5)*.5,(fract(m.z*47.3)-.5)*2.);
      float e=clamp(intro*1.7-m.z*.7,0.,1.); e=1.-pow(1.-e,3.); q=mix(from,q,e); a=e;
    } else if(kind>3.5){ q.y=fract(q.y+.5+t*.012*(.4+m.z))-.5; q.x+=sin(t*.2+m.z*40.)*.03; a=intro*(.35+.65*m.z); } else if(kind<2.5){ q.y=scan; q.xz*=at.z; a=(1.-lit)*intro; }
    else { a=intro; q.xz*=at.z; }
    float s=sin(yaw), co=cos(yaw);
    if(kind>2.5&&kind<3.5){ s=sin(yaw*.5); co=cos(yaw*.5); }
    vec3 r=vec3(q.x*co+q.z*s,q.y,-q.x*s+q.z*co);
    if(kind<1.5) r=vec3(r.x*at.y+at.x,(r.y+.475)*at.y-.475,r.z*at.y);
    float P=.13; r=vec3(r.x,r.y*cos(P)-r.z*sin(P),r.y*sin(P)+r.z*cos(P));
    float w=2.6/(2.6-r.z);
    if(kind<1.5) a*=smoothstep(-.17,.10,r.z)*.86+.14;
    gl_Position=vec4(r.x*w*1.68*zoom/asp+cam.x,(r.y*w+.035-cam.y)*1.68*zoom,0.,1.);
    float blur=1.+dof*abs(r.z-.06)*9.; a/=pow(blur,1.25); a*=1.-.3*dof;
    gl_PointSize=min(px*w*zoom*blur*(kind>3.5?1.7:kind>1.5?.95/zoom:1.),64.);
    v=vec4(col,a);
  }`;
  const FS = `precision mediump float; varying vec4 v; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.18,d)*v.a; gl_FragColor=vec4(v.rgb*a,max(max(v.r,v.g),v.b)*a); }`;

  // Which part of the body a pixel belongs to: 0 right arm, 1 left arm, 2 trunk, 3 right leg, 4 left leg, 9 head
  const parts = {
    man: (x, y) => {
      if (y < 250) return 9;
      if (y > 655) { if (x > 300 && x < 550) return x < 425 ? 3 : 4; return x < 425 ? 0 : 1; }
      const lim = y < 420 ? 316 - (y - 250) * .02 : 330 - (y - 420) * .1;
      return x < lim ? 0 : x > 851 - lim ? 1 : 2;
    },
    woman: (x, y) => {
      if (y < 236) return 9;
      if (y > 670) { if (x > 285 && x < 567) return x < 426 ? 3 : 4; return x < 426 ? 0 : 1; }
      const lim = y < 420 ? 329 : 329 - (y - 420) * .28;
      return x < lim ? 0 : x > 852 - lim ? 1 : 2;
    }
  };
  async function points() {
    const step = innerWidth < 760 ? 3 : 2.15, H = 1264;
    const [man, woman] = await Promise.all([body(SCAN_FIGURE, parts.man, step), body(SCAN_FIGURE_F, parts.woman, step)]), out = [];
    const ringPts = (n, rad, y, col, kind) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28318; out.push(Math.cos(a) * rad, y, Math.sin(a) * rad, ...col, kind, 9, 0, 0); } };
    ringPts(900, .37, 0, [.42, .95, .9], 2);
    ringPts(120, .40, 0, [.35, .7, .7], 2);
    const foot = -.475;
    ringPts(900, .27, foot, [.4, .85, .82], 3); ringPts(700, .36, foot, [.16, .32, .34], 3); ringPts(180, .43, foot, [.3, .5, .52], 3);
    for (let i = 0; i < 60; i++) for (let j = 0; j < (i % 5 ? 5 : 12); j++) { const a = i / 60 * 6.28318, r = .375 + j * .0035; out.push(Math.cos(a) * r, foot, Math.sin(a) * r, .3, .52, .54, 3, 9, 0, 0); }
    for (let i = 0; i < 700; i++) out.push((Math.random() - .5) * 2, Math.random() - .5, (Math.random() - .5) * 1.3, .3, .48, .5, 4, 9, Math.random(), 0);
    return { sets: { man, woman, room: new Float32Array(out) }, step, H };
  }
  async function body(fig, region, step) {
    const [ci, di] = await Promise.all([load(fig.color), load(fig.depth)]);
    const W = ci.width, H = ci.height, read = i => { const k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); return x.getImageData(0, 0, W, H).data; };
    const C = read(ci), D = read(di), out = [];
    for (let y = 30; y < H - 20; y += step) for (let x = 130; x < W - 130; x += step) {
      const jx = x + (Math.random() - .5) * step * .55, jy = y + (Math.random() - .5) * step * .55;
      const i = ((jy | 0) * W + (jx | 0)) * 4, z = D[i];
      if (z < 6) continue;
      const r = C[i] / 255, g = C[i + 1] / 255, b = C[i + 2] / 255;
      const X = (jx - 425) / H, Y = .5 - jy / H, Z = z / 1.9 * .72 / H, warm = Math.min(1, Math.max(0, (r - b) * 3.4));
      const reg = region(jx, jy), rnd = Math.random();
      out.push(X, Y, Z, r, g, b, 0, reg, rnd, warm);
      if (rnd < .45) out.push(X, Y, -Z * .9, r * .5, g * .5, b * .5, 0, reg, Math.random(), warm);
      if (rnd > .74) out.push(X, Y, Z * (rnd > .87 ? 1 : -1), 1, .72, .38, 1, reg, Math.random(), 1);
    }
    return new Float32Array(out);
  }

  // One canvas: compile, upload, and draw a view of the points.
  function view(cv, { sets, step, H }) {
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false });
    if (!gl) throw Error('no WebGL');

    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    const bufs = {};
    for (const k in sets) { gl.bindBuffer(gl.ARRAY_BUFFER, bufs[k] = gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, sets[k], gl.STATIC_DRAW); }
    const at = [['p', 3, 0], ['c', 3, 12], ['m', 4, 24]].map(([k, s, o]) => { const l = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(l); return [l, s, o]; });
    const U = {}; ['yaw', 'scan', 't', 'px', 'asp', 'intro', 'mode', 'seg', 'segOn', 'lit', 'zoom', 'dof', 'cam', 'at'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

    return s => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2), w = r.width * dpr | 0, h = r.height * dpr | 0;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.yaw, s.yaw); gl.uniform1f(U.scan, s.scan); gl.uniform1f(U.t, s.t); gl.uniform1f(U.intro, s.intro); gl.uniform1f(U.lit, s.lit || 0);
      gl.uniform1f(U.px, step / H * .84 * h * 1.9); gl.uniform1f(U.asp, w / h); gl.uniform1f(U.zoom, s.zoom || 1); gl.uniform1f(U.dof, s.dof || 0); gl.uniform2f(U.cam, s.x || 0, s.y || 0);
      gl.uniform4f(U.mode, s.m[0], s.m[1], s.m[2], 0); gl.uniform1f(U.segOn, s.m[3]); gl.uniform1f(U.seg, Math.floor(s.t / 1.3) % 5);
      for (const [k, x, size, turn] of [['room', 0, 1, 0], ...s.who]) { // who: figure, sideways shift, size, extra turn
        gl.uniform1f(U.yaw, s.yaw + turn); gl.uniform3f(U.at, x, size, s.ring || 1);
        gl.bindBuffer(gl.ARRAY_BUFFER, bufs[k]); at.forEach(([l, n, o]) => gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o));
        gl.drawArrays(gl.POINTS, 0, sets[k].length / 10);
      }
    };
  }
  const want = { all: [0, 0, 0, 0], muscle: [1, 0, 0, 0], fat: [0, 1, 0, 0], water: [0, 0, 1, 0], segments: [0, 0, 0, 1] };
  const ease = (dt, k) => still ? 1 : 1 - Math.exp(-dt * k);

  const both = [['man', -.205, 1, 0], ['woman', .205, .94, 0]];

  function hero(P) {
    const stage = document.getElementById('stage'), cv = document.getElementById('scan'), draw = view(cv, P);
    const cinematic=stage.dataset.cinematic==="true";let progress=0,sample=null;let target = want.all, now = [0, 0, 0, 0], clock = still ? 2.5 : 0, last = 0, seen = true, paused = still, raf = 0;
    const paint = () => {
      const narrow = cinematic && innerWidth<=700, c = cinematic ? progress : (clock % 7) / 7;
      // A guide tracks the chosen example. The models keep their original proportions.
      const scanY = sample === null ? .43-c*.91 : .32-sample*.215;
      draw({ who:both, ring:1.18, zoom: narrow?Math.min(.94,1.04*cv.clientWidth/(cv.clientHeight||1)):Math.min(1.08,1.16*cv.clientWidth/(cv.clientHeight||1)),
       yaw: cinematic?(-.45+c*.9):(still?-.3:Math.sin(clock*.45)*.55), scan: cinematic ? scanY : .47-(.5-.5*Math.cos(c*6.28318))*.95, t:clock, intro:cinematic?1:still?1:Math.min(1,clock/2.2),lit:cinematic ? (sample===null ? 1 : .55) : still ? 1 : 0,m:now }); };
    function frame(ms) {
      raf = 0; const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; if (!paused) clock += dt;
      let moving = false; const e = paused ? 1 : ease(dt, 6);
      now = now.map((v, i) => { if (Math.abs(target[i] - v) > .002) moving = true; return v + (target[i] - v) * e; });
      paint(); if (seen && ((!paused && (!cinematic || !matchMedia('(max-width:700px)').matches)) || moving)) kick();
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    addEventListener('scan:layer', e => { target = want[e.detail] || want.all; kick(); });
    addEventListener('scan:progress',e=>{if(cinematic){progress=e.detail.progress; sample=e.detail.sample??null; kick()}});
    addEventListener('scan:pause', e => { paused = e.detail; kick(); });
    addEventListener('resize', kick);
    const io = new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen) kick(); }); io.observe(stage);
    window.scanSeek = (s, layer) => { clock = s; paused = true; if (layer) { target = want[layer]; now = [...target]; } paint(); };
    stage.classList.add('live'); kick();
  }

  // The film: scrolling moves the camera, the scan plane and the cut between shots.
  function film(P) {
    const sec = document.querySelector('.film'), cv = sec.querySelector('canvas'), caps = [...sec.querySelectorAll('.caps li')], shots = [...sec.querySelectorAll('.shots img')], bar = sec.querySelector('.meter i');
    let draw = null; if (P) try { draw = view(cv, P); } catch {}
    // per chapter: photo index or -1, layer, zoom, look-at height, turn, who
    const cuts = [[0, 'all', 1.2, 0, 0], [-1, 'fat', 2.05, .1, .55, [['woman', 0, 1, 0]]], [1, 'muscle', 2.4, .1, 0], [-1, 'water', 2.5, .2, -.5, [['man', 0, 1, 0]]], [-1, 'segments', .93, .03, .25, both]];
    let s = { m: [0, 1, 0, 0], zoom: 1.4, y: 0, yaw: .8, x: 0 }, clock = 0, last = 0, seen = false, paused = still, raf = 0;
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    function frame(ms, snap) {
      raf = 0; const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; if (!paused) clock += dt;
      const r = sec.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)) * cuts.length, i = Math.min(cuts.length - 1, Math.floor(p)), f = p - i, c = cuts[i], wide = innerWidth > 760;
      caps.forEach((el, k) => el.classList.toggle('on', k === i)); bar.style.transform = `scaleY(${p / cuts.length})`;
      const vis = k => clamp((p - k) / .14 + (k === 0 ? 1 : 0)) * clamp((k + 1 - p) / .14);
      let photo = 0; shots.forEach((im, k) => { const ch = cuts.findIndex(q => q[0] === k), o = vis(ch); photo = Math.max(photo, o); im.style.opacity = o; im.style.transform = `scale(${1.04 + .2 * clamp(p - ch)}) translateX(${wide && k === 0 ? 9 : 0}%)`; });
      if (draw) {
        cv.style.opacity = 1 - photo; const e = snap ? 1 : ease(dt, 4.5), go = (k, v) => { s[k] += (v - s[k]) * e; };
        if (c[0] < 0) { s.m = s.m.map((v, k) => v + (want[c[1]][k] - v) * e); const fit = c[5] === both && !wide ? .56 : 1; go('zoom', c[2] * fit * (1 + f * .16)); go('y', (fit < 1 ? -.2 : c[3]) + (f - .5) * -.06); go('x', wide ? .26 + c[2] * .11 : 0); go('yaw', c[4] + (f - .5) * (c[5] === both ? .5 : 1.1)); }
        const span = .5 / s.zoom + .06;
        const who = (c[5] || cuts[f > .5 && i + 1 < cuts.length ? i + 1 : Math.max(i - 1, 1)][5]);
        if (photo < 1) draw({ ...s, who, ring: who === both ? 1.2 : 1, scan: s.y + span - f * span * 2, t: clock + p * 1.6, intro: 1, dof: 1 });
      }
      if (seen && !paused) kick(); else if (seen && !snap && ++settle < 40) kick();
    }
    let settle = 0; const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    addEventListener('scroll', () => { settle = 0; if (seen) kick(); }, { passive: true }); addEventListener('resize', () => { settle = 0; kick(); });
    addEventListener('scan:pause', e => { paused = e.detail || still; settle = 0; kick(); });
    const io = new IntersectionObserver(([x]) => { seen = x.isIntersecting; settle = 0; if (seen) kick(); }); io.observe(sec);
    window.filmSeek = () => { clock = 5; frame(0, true); };
    kick();
  }

  points().catch(e => { console.warn('Scan figure fell back to the still image.', e); return null; }).then(P => {
    if (P) try { hero(P); } catch (e) { document.getElementById('stage').classList.remove('live'); console.warn(e); }
    // Film is available on the full InBody experience; the homepage embeds the hero renderer only.
  });
}
