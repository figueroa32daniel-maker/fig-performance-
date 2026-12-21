/* Hero panel, dot field and calculator on /vibration-therapy-placentia. Needs vibration-scene.js first. */
{
  const $ = id => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  // The headline rides the platform: letters shake when the page opens or the speed changes, then settle
  const h1 = document.querySelector("#main h1"), words = h1.textContent.split(" "), letters = [];
  h1.setAttribute("aria-label", h1.textContent); h1.textContent = "";
  words.forEach((w, i) => { const s = document.createElement("span"); s.className = "vt-w"; s.ariaHidden = "true";
    for (const ch of w) { const l = document.createElement("i"); l.textContent = ch; s.append(l); letters.push(l); } h1.append(s, i < words.length - 1 ? " " : ""); });
  let energy = 1;
  function shake(now) {
    if (still.matches || energy === 0) return;
    energy *= .982; if (energy < .02) energy = 0;
    letters.forEach((l, i) => { l.style.transform = energy ? `translateY(${(Math.sin(now / 1000 * rig.hz * .4 - i * .42) * 16 * energy).toFixed(2)}px)` : ""; });
  }
  // Hero panel
  const t0 = performance.now(); let shakes = 0, prev = t0;
  function panel() {
    const f = +$("hz0").value; rig.hz = f; $("hz0o").textContent = f + " Hz";
    $("bent").setAttribute("aria-pressed", rig.bent); $("locked").setAttribute("aria-pressed", !rig.bent);
    $("reach").textContent = rig.bent ? "Softened by the knees" : f <= 25 ? "Harder than the platform" : "More than with bent knees";
    $("reach").className = rig.bent ? "" : "vt-hot"; rig.redraw(); scope(t0);
  }
  function scope(now) {
    const c = $("scope"), w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w) return;
    if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const x = c.getContext("2d"), t = still.matches ? 0 : now / 1000 * rig.hz * .25; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
    const wave = (amp, color, width) => { x.beginPath(); for (let i = 0; i <= w; i += 2) x.lineTo(i, h / 2 + Math.sin(i * rig.hz / 190 - t) * amp); x.strokeStyle = color; x.lineWidth = width; x.stroke(); };
    wave(h * .3, "rgba(16,19,10,.35)", 1.5);
    wave(h * (rig.bent ? .07 : rig.hz <= 25 ? .44 : .24), rig.bent ? "#10130a" : "#ff3d14", 2.5);
  }
  function tick(now) {
    shakes += rig.hz * Math.min(.25, Math.max(0, (now - prev) / 1000)); prev = now; $("live").textContent = Math.floor(shakes).toLocaleString("en-US");
    if (!still.matches) scope(now); shake(now); requestAnimationFrame(tick);
  }
  $("bent").addEventListener("click", () => { rig.bent = true; panel(); });
  $("locked").addEventListener("click", () => { rig.bent = false; energy = 1; panel(); });
  $("hz0").addEventListener("input", () => { energy = Math.max(energy, .5); panel(); });
  // 7,000 dots, one per minute
  function dots() {
    const c = $("dots"), w = c.clientWidth, d = Math.min(devicePixelRatio || 1, 2), cols = w < 500 ? 70 : 100, g = w / cols, rows = 7000 / cols, h = Math.round(rows * g);
    c.style.height = h + "px"; c.width = w * d; c.height = h * d; const x = c.getContext("2d"); x.scale(d, d);
    x.fillStyle = "rgba(255,255,255,.5)"; for (let i = 5; i < 7000; i++) { x.fillRect(i % cols * g + g * .28, Math.floor(i / cols) * g + g * .28, g * .42, g * .42); }
    x.fillStyle = "#d4f53c"; for (let i = 0; i < 5; i++) x.fillRect(i * g, 0, g * .92, g * .92);
  }
  let dw = 0; const dotSize = new ResizeObserver(() => { const w = $("dots").clientWidth; if (w && w !== dw) { dw = w; dots(); } }); dotSize.observe($("dots"));
  // Calculator
  function calc() {
    const f = +$("hz").value, d = +$("mm").value, m = +$("min").value, g = (2 * Math.PI * f) ** 2 * d / 2000 / 9.80665;
    $("hzo").textContent = f + " Hz"; $("mmo").textContent = d.toFixed(1) + " mm"; $("mino").textContent = m + " min";
    $("g").textContent = (g < 10 ? g.toFixed(1) : Math.round(g)) + " g"; $("cyc").textContent = (f * 60 * m).toLocaleString("en-US");
    $("bar").style.width = Math.max(2, Math.min(100, Math.log(g / .1) / Math.log(500) * 100)) + "%";
    $("zone").textContent = g >= 1 ? "At or above 1 g, the range the bone review says needs more care and better study." : "Below 1 g, the gentler range.";
  }
  ["hz", "mm", "min"].forEach(i => $(i).addEventListener("input", calc));
  calc(); panel(); requestAnimationFrame(tick);
}
