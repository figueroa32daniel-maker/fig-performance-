/* Hero figure: a person made of points, standing on a vibration platform.
   Color shows how much shaking each part of the body gets. Plain WebGL, no library.
   Motion is slowed and exaggerated. window.rig = { hz, bent } is set by the page. */
{
  const canvas = document.getElementById("scene");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  window.rig = { hz: 30, bent: true, redraw() {} };
  if (gl) {
    rig.available = true;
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
 if(kind>3.5){float r=e.x,w=sin(r*F*.42-T),f=exp(-(r-.55)*.62);P.y+=w*A*1.5*f;o=(.1+.75*pow(max(w,0.),2.))*min(1.,f*1.3);C=mix(ink,sig,smoothstep(1.6,.6,r));sz=1.35;}
 else{
  P.y+=sin(T)*A*(kind>1.5&&kind<2.5?0.:sh);
  vec3 V=normalize(eye-P);float f=dot(N,V);
  if(kind<.5){float rim=pow(1.-max(f,0.),1.7);o=f<-.05?0.:.34+rim*.75;
   vec3 oil=.55+.45*cos(6.2832*(P.y*.62-T*.03+vec3(0.,.33,.62)));oil=mix(oil,oil*sig*1.25,step(sig.r,.5));C=mix(ink,oil,smoothstep(.2,.75,sh));C=mix(C,hot,smoothstep(.98,1.14,sh)*(1.-K));
   float band=1.-smoothstep(.025,.24,abs(P.y-waveY));
   C=mix(C,sig,band*(.16+.65*clamp(sh,0.,1.)));
   sz=1.2;}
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

    let W = 0, H = 0, shift = 0, K = 1, T = 1.2, last = 0, visible = true;
    function size() { const d = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; gl.viewport(0, 0, canvas.width, canvas.height); shift = W > 1000 ? -.36 - Math.max(0, 1280 - W) / 256 * .12 : 0; draw(); }
    function draw() {
      const phone = W <= 1000, yaw = 1.02 + Math.sin(T * .02) * .22, dist = phone ? 4.3 : 4.5, h = 1.35;
      const eye = [Math.sin(yaw - 1.57) * dist * -.62 + .1, h, Math.cos(yaw - 1.57) * dist], tgt = [.08, phone ? 1.02 : 1.0, 0];
      const f = unit([tgt[0] - eye[0], tgt[1] - eye[1], tgt[2] - eye[2]]), r = unit([-f[2], 0, f[0]]), v = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
      const dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], z = 2.85, a = W / H, row = [r.map(x => x * z / a), v.map(x => x * z), f];
      const tr = [-dt(r, eye) * z / a, -dt(v, eye) * z, -dt(f, eye)], M = [];
      for (let c = 0; c < 3; c++) M.push(row[0][c] + shift * f[c], row[1][c], f[c] * 1.002, f[c]);
      M.push(tr[0] + shift * tr[2], tr[1], tr[2] * 1.002 - .1, tr[2]);
      gl.uniformMatrix4fv(u.M, false, M); gl.uniform3fv(u.eye, eye);
      const day = window.film && film.light; gl.clearColor(...(day ? [.925, .93, .935] : [.024, .025, .028]), 1);
      gl.uniform3fv(u.ink, day ? [.16, .17, .19] : [.52, .54, .58]); gl.uniform3fv(u.sig, day ? [.25, .2, .6] : [1, 1, 1]); gl.uniform3fv(u.hot, day ? [.78, .12, .02] : [1, .27, .12]);
      // A single soft band travels up the existing points after a frequency change.
      const wave = rig.waveStart == null ? -1 : (performance.now() - rig.waveStart) / 430;
      gl.uniform1f(u.waveY, wave >= 0 && wave < 1 ? wave * 2.4 : -1);
      gl.uniform1f(u.K, K); gl.uniform1f(u.T, T); gl.uniform1f(u.F, rig.hz); gl.uniform1f(u.A, .02); gl.uniform1f(u.S, H * (canvas.width / W) / 88);
      gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, count);
    }
    function frame(t) {
      const d = Math.min(.05, (t - last) / 1000); last = t;
      if (visible && !still.matches && !(window.film && film.paused)) { T += d * rig.hz * .4; K += ((rig.bent ? 1 : 0) - K) * Math.min(1, d * 10); draw(); }
      requestAnimationFrame(frame);
    }
    if (window.film) film.watchers.push(draw);
    rig.redraw = snap => { if (snap || still.matches || (window.film && film.paused)) { K = rig.bent ? 1 : 0; draw(); } };
    const seen = new IntersectionObserver(e => { visible = e[0].isIntersecting; }); seen.observe(canvas);
    const sized = new ResizeObserver(size); sized.observe(canvas);
    size(); requestAnimationFrame(frame);
  }
}
