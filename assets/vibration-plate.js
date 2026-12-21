/* Opening film on /vibration-therapy-placentia: sand on a shaking metal plate (Chladni patterns).
   Every grain walks downhill to the still lines of the current pattern, inside the shader.
   Page scroll moves the camera. window.film = { paused, light, redraw() } is shared with vibration.js. */
{
  const canvas = document.getElementById("plate"), run = document.getElementById("run");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const roomy = matchMedia("(min-height: 480px)");
  const film = window.film = { paused: false, scrub: () => roomy.matches && !still.matches, at: () => { const r = run.getBoundingClientRect(); return film.scrub() ? Math.min(1, Math.max(0, 1 - (r.bottom - innerHeight) / (r.height || 1))) : 0; }, light: false, watchers: [], redraw() { this.watchers.forEach(f => f()); } };
  const gl = canvas.getContext("webgl", { alpha: false, antialias: true });
  if (gl) {
    const field = `uniform vec3 A,B;
vec3 wave(vec2 p,vec3 m){vec2 a=p*3.14159265*m.x,b=p*3.14159265*m.y;vec2 ca=cos(a),cb=cos(b),sa=sin(a),sb=sin(b);
 return vec3(ca.x*cb.y+m.z*cb.x*ca.y,-3.14159265*(m.x*sa.x*cb.y+m.z*m.y*sb.x*ca.y),-3.14159265*(m.y*ca.x*sb.y+m.z*m.x*cb.x*sa.y));}`;
    const make = (vs, fs) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, "precision highp float;" + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
      gl.linkProgram(p); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u, a: gl.getAttribLocation(p, "v") };
    };
    // Room: a dark stage with one warm light behind the plate
    const room = make(`attribute vec4 v;varying vec2 c;void main(){c=v.xy;gl_Position=vec4(v.xy,.999,1.);}`,
      `varying vec2 c;uniform vec3 bg;uniform vec2 at;uniform float day,asp;void main(){vec2 d=(c-at)*vec2(asp,1.);float g=exp(-dot(d,d)*1.1),n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 vec3 k=bg+mix(vec3(.085,.055,.03)*g+vec3(.02,.035,.07)*exp(-pow(length(d-vec2(.5,.5)),2.)*.7),vec3(.0,-.02,-.05)*g,day);gl_FragColor=vec4(k+(n-.5)*.018,1.);}`);
    // Plate: polished dark steel, bent by the same wave the sand reads
    const steel = make(`attribute vec4 v;uniform mat4 M;uniform float mixT,amp,ph;varying vec2 q;varying vec3 P;varying float side;` + field + `void main(){q=v.xy;side=1.-v.z;vec3 w=mix(wave(q,A),wave(q,B),mixT);P=vec3(q.x-.5,w.x*amp*sin(ph)*v.z-(1.-v.z)*.022,q.y-.5);gl_Position=M*vec4(P,1.);}`,
      `uniform vec3 eye,bg;uniform float mixT,amp,ph,day;varying vec2 q;varying vec3 P;varying float side;` + field + `
void main(){vec3 w=mix(wave(q,A),wave(q,B),mixT);float s=amp*sin(ph);vec3 N=normalize(vec3(-w.y*s,1.,-w.z*s)),V=normalize(eye-P),R=reflect(-V,N);
 float fr=.10+.9*pow(1.-max(dot(N,V),0.),3.);
 float box=smoothstep(.34,.0,abs(R.x*.9+R.z*.35+.12))*smoothstep(-.9,.2,-R.z),strip=smoothstep(.07,.0,abs(R.x-.42+R.z*.2));
 float brush=.92+.08*sin(q.y*900.+sin(q.x*40.));
 vec3 c=vec3(.028,.036,.055)*brush+fr*(vec3(1.,.62,.24)*box*.8+vec3(.42,.6,1.)*strip*1.1)*brush;
 vec2 e=min(q,1.-q);float rim=smoothstep(.006,.0,min(e.x,e.y));c+=rim*vec3(.75,.55,.32)*.5;if(rim>.99&&side>.001)c=mix(vec3(.5,.36,.2),vec3(.02,.025,.035),smoothstep(0.,.35,side));
 c=mix(c,bg,(1.-day)*smoothstep(1.5,3.2,length(eye-P))*.5);gl_FragColor=vec4(c,1.);}`);
    // Sand
    const sand = make(`attribute vec4 v;uniform mat4 M;uniform vec3 eye;uniform float mixT,amp,ph,S,focus,blur,time;varying float o;varying vec3 col;` + field + `
vec2 settle(vec2 p,vec3 m){for(int i=0;i<10;i++){vec3 w=wave(p,m);vec2 d=w.x*w.yz/(dot(w.yz,w.yz)+4.)*.8;float l=length(d);p-=d*min(1.,.035/(l+1e-5));p=clamp(p,.004,.996);}return p;}
void main(){float r=fract(v.z*7.31),t=clamp(mixT*1.7-v.z*.7,0.,1.);t=t*t*(3.-2.*t);
 vec2 a=settle(v.xy,A),b=settle(v.xy,B);float stray=step(.955,v.w);a=mix(a,v.xy,stray*r);b=mix(b,v.xy,stray*r);
 vec2 j=(vec2(fract(v.z*91.7),fract(v.w*57.3))-.5)*.017*(.35+r);vec2 p=mix(a,b,t)+j;
 vec3 w=mix(wave(p,A),wave(p,B),mixT);float hop=sin(3.14159*t)*(.03+.2*r*r)+abs(sin(ph*.5+v.z*40.))*abs(w.x)*amp*1.6;
 vec3 P=vec3(p.x-.5,.003+hop+w.x*amp*sin(ph),p.y-.5);vec4 g=M*vec4(P,1.);gl_Position=g;
 float c=abs(g.w-focus)*blur,s=S*(.6+.9*r)/g.w,z=max(s,1.)+c;gl_PointSize=min(z,64.);
 o=min(1.,s)*clamp((s*s+1.5)/(z*z+.5),.03,1.);
 float lit=.62+.38*sin(v.w*50.);col=mix(vec3(.72,.40,.10),vec3(1.,.80,.46),lit*lit)*(1.+hop*3.);}`,
      `varying float o;varying vec3 col;void main(){float a=smoothstep(.5,.28,length(gl_PointCoord-.5))*o;gl_FragColor=vec4(col*a,a);}`);
    const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
    const small = innerWidth < 700, G = small ? 64 : 110, N = small ? 26000 : 62000;
    const quad = buf(new Float32Array([-1, -1, 0, 1, 3, -1, 0, 1, -1, 3, 0, 1]));
    const tri = []; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) tri.push((x + i) / G, (y + j) / G, 1, 0);
    for (let k = 0; k < G; k++) for (const f of [t => [t, 0], t => [t, 1], t => [0, t], t => [1, t]]) for (const [t, h] of [[k, 1], [k + 1, 1], [k, 0], [k + 1, 1], [k + 1, 0], [k, 0]]) tri.push(...f(t / G), h, 0);
    const mesh = buf(new Float32Array(tri)), grains = new Float32Array(N * 4).map(() => Math.random()), dust = buf(grains);

    const modes = [[2, 5, 1], [3, 5, -1], [1, 4, 1], [4, 7, 1], [2, 7, -1], [3, 6, 1], [5, 8, -1]];
    let from = 0, to = 0, m = 1, wait = 0, amp = 0, W = 0, H = 0, ph = 0, T = 0, last = 0, seen = true, cam = 0, mx = 0, my = 0;
    const next = film.shake = () => { if (m < 1) return; from = to; to = (to + 1) % modes.length; m = 0; wait = 0; if (still.matches || film.paused) { m = 1; from = to; draw(); } };
    const lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
    const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
    // Camera stops: eye, target, screen shift, focus blur
    const wide = [[[-.3, .74, 1.42], [0, -.02, 0], [.46, -.04], 1.5], [[0, 1.86, .4], [0, 0, .02], [.36, 0], 0], [[.16, .135, .74], [-.05, 0, -.1], [0, -.28], 26]];
    const tall = [[[-.3, 1.15, 2.7], [0, 0, 0], [0, .12], 1.5], [[0, 2.75, .5], [0, 0, 0], [0, .34], 0], [[.12, .2, .86], [-.02, 0, -.1], [0, -.3], 20]];
    function size() { const d = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; gl.viewport(0, 0, canvas.width, canvas.height); draw(); }
    function use(s, b, u) {
      gl.useProgram(s.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(s.a); gl.vertexAttribPointer(s.a, 4, gl.FLOAT, false, 0, 0);
      for (const k in u) if (s.u[k]) { const v = u[k]; typeof v === "number" ? gl.uniform1f(s.u[k], v) : v.length === 2 ? gl.uniform2fv(s.u[k], v) : v.length === 3 ? gl.uniform3fv(s.u[k], v) : gl.uniformMatrix4fv(s.u[k], false, v); }
    }
    function draw() {
      if (!W) return;
      const keys = W > 1000 ? wide : tall, c = Math.min(1.9999, cam * 2), i = Math.floor(c), t = ease(c - i), k = keys[i], n = keys[i + 1] || k;
      const mix = j => k[j].map((x, a) => lerp(x, n[j][a], t)), sway = Math.sin(T * .16) * .16 + mx * .1, e0 = mix(0), tgt = mix(1), sh = mix(2), blur = lerp(k[3], n[3], t);
      const eye = [e0[0] * Math.cos(sway) + e0[2] * Math.sin(sway), e0[1] + my * .05, e0[2] * Math.cos(sway) - e0[0] * Math.sin(sway)];
      const f = unit(sub(tgt, eye)), r = unit([-f[2], 0, f[0]]), up = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], z = 2.1, asp = W / H, zf = 1.002, M = [];
      for (let q = 0; q < 3; q++) M.push(r[q] * z / asp + sh[0] * f[q], up[q] * z + sh[1] * f[q], f[q] * zf, f[q]);
      const tr = -dot(f, eye); M.push(-dot(r, eye) * z / asp + sh[0] * tr, -dot(up, eye) * z + sh[1] * tr, tr * zf - .02, tr);
      const bg = film.light ? [.961, .941, .91] : [.032, .042, .062], px = canvas.height / 1000;
      const u = { M, eye, bg, day: film.light ? 1 : 0, asp, at: [sh[0], sh[1] + .15], A: modes[from], B: modes[to], mixT: m, amp, ph, time: T, S: 2.9 * px, focus: Math.hypot(...sub(tgt, eye)) * .82, blur: blur * px };
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); use(room, quad, u); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); use(steel, mesh, u); gl.drawArrays(gl.TRIANGLES, 0, tri.length / 4);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); use(sand, dust, u); gl.drawArrays(gl.POINTS, 0, N); gl.depthMask(true);
    }
    function frame(now) {
      const d = Math.min(.05, (now - last) / 1000); last = now;
      if (seen && !still.matches) {
        const g = film.at(), moved = Math.abs(g - cam) > .0004; cam += (g - cam) * Math.min(1, d * 7);
        if (!film.paused) { T += d; ph += d * 34; if (m < 1) m = Math.min(1, m + d / 2.3); else if ((wait += d) > 4.5) next(); amp = lerp(amp, m < 1 ? .026 : .007, d * 4); }
        if (!film.paused || moved) draw();
      }
      requestAnimationFrame(frame);
    }
    const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); io.observe(canvas);
    const ro = new ResizeObserver(size); ro.observe(canvas);
    addEventListener("pointermove", e => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; } }, { passive: true });
    canvas.addEventListener("click", next); film.watchers.push(draw);
    cam = film.at(); size(); requestAnimationFrame(frame);
  }
}
