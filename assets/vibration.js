/* Hero panel, dot field and calculator on /vibration-therapy-placentia. Needs vibration-scene.js first. */
{
  const $ = id => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  // Dark is this page's own default. A visitor's saved choice on the site still wins.
  const root = document.documentElement, saved = () => { try { return localStorage.getItem("fp-theme"); } catch (e) { return null; } };
  const token = n => getComputedStyle($("main")).getPropertyValue(n).trim();
  function theme() { film.light = root.dataset.theme === "light"; $("mode").textContent = film.light ? "Dark mode" : "Light mode"; dots(); trace(performance.now()); film.redraw(); scope(performance.now()); }
  $("mode").addEventListener("click", () => {
    const t = root.dataset.theme === "light" ? "dark" : "light"; root.dataset.theme = t; try { localStorage.setItem("fp-theme", t); } catch (e) {}
    document.querySelectorAll(".theme-toggle").forEach(b => b.setAttribute("aria-pressed", t === "dark"));
  });
  document.addEventListener("DOMContentLoaded", () => {
    if (!saved()) { root.dataset.theme = "dark"; document.querySelectorAll(".theme-toggle").forEach(b => b.setAttribute("aria-pressed", "true")); }
    theme(); new MutationObserver(theme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  });
  // One switch stops everything that moves by itself
  const reel = $("reel"); let near = false;
  const roll = () => { if (near && !film.paused && !still.matches) reel.play().catch(() => {}); else reel.pause(); };
  new IntersectionObserver(e => { near = e[0].isIntersecting; roll(); }, { rootMargin: "200px" }).observe(reel);
  const pause = on => { film.paused = on; $("pause").setAttribute("aria-pressed", on); $("pause").textContent = on ? "Play motion" : "Pause motion"; roll(); };
  if (still.matches) $("pause").hidden = true;
  $("pause").addEventListener("click", () => pause(!film.paused));
  $("shake").addEventListener("click", () => film.shake && film.shake());
  // Lines of the opening film follow the scroll
  const acts = [2, 3].map(n => document.querySelector(".vt-act" + n));
  function lines() {
    if (!film.scrub()) return acts.forEach(a => a.removeAttribute("style"));
    const s = film.at(), on = (a, b, c, d) => Math.max(0, Math.min(1, (s - a) / (b - a), (d - s) / (d - c)));
    [on(.3, .4, .58, .68), on(.76, .86, 2, 3)].forEach((v, i) => { acts[i].style.opacity = v; acts[i].style.visibility = v ? "visible" : "hidden"; });
  }
  addEventListener("scroll", lines, { passive: true }); addEventListener("resize", lines); lines();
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
    wave(h * .3, token("--muted"), 1);
    wave(h * (rig.bent ? .07 : rig.hz <= 25 ? .44 : .24), rig.bent ? token("--gold") : token("--bad"), 2.5);
  }
  function tick(now) {
    if (film.paused) { prev = now; return requestAnimationFrame(tick); }
    shakes += rig.hz * Math.min(.25, Math.max(0, (now - prev) / 1000)); prev = now; $("live").textContent = Math.floor(shakes).toLocaleString("en-US");
    if (!still.matches) { scope(now); const box = $("trace").getBoundingClientRect(); if (box.bottom > 0 && box.top < innerHeight) trace(now); } requestAnimationFrame(tick);
  }
  $("bent").addEventListener("click", () => { rig.bent = true; panel(); });
  $("locked").addEventListener("click", () => { rig.bent = false; panel(); });
  $("hz0").addEventListener("input", panel);
  // 7,000 dots, one per minute
  function dots() {
    const c = $("dots"), w = c.clientWidth, d = Math.min(devicePixelRatio || 1, 2), cols = w < 500 ? 70 : 100, g = w / cols, rows = 7000 / cols, h = Math.round(rows * g);
    c.style.height = h + "px"; c.width = w * d; c.height = h * d; const x = c.getContext("2d"); x.scale(d, d);
    x.fillStyle = token("--sand"); for (let i = 5; i < 7000; i++) { x.fillRect(i % cols * g + g * .28, Math.floor(i / cols) * g + g * .28, g * .42, g * .42); }
    x.fillStyle = token("--gold"); for (let i = 0; i < 5; i++) x.fillRect(i * g, 0, g * .92, g * .92);
  }
  let dw = 0; const dotSize = new ResizeObserver(() => { const w = $("dots").clientWidth; if (w && w !== dw) { dw = w; dots(); } }); dotSize.observe($("dots"));
  // The platform's path over time. Height follows travel, wave count follows speed.
  function trace(now) {
    const c = $("trace"), w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !h) return;
    if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const x = c.getContext("2d"), f = +$("hz").value, a = (.05 + .95 * Math.sqrt(+$("mm").value / 10)) * h * .44, t = still.matches ? 0 : now / 1000 * f * .16;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
    for (let k = 7; k >= 0; k--) {
      x.beginPath(); for (let i = 0; i <= w; i += 2) { const e = Math.sin(Math.PI * i / w) ** .6; x.lineTo(i, h / 2 + Math.sin(i * f / w * 1.15 - t - k * .16) * a * e * (1 - k * .07)); }
      x.globalAlpha = k ? .34 - k * .035 : 1; x.strokeStyle = token(k ? "--sand" : "--gold"); x.lineWidth = k ? 1 : 2.5; x.stroke();
    }
    x.globalAlpha = 1;
  }
  // Calculator
  function calc() {
    const f = +$("hz").value, d = +$("mm").value, m = +$("min").value, g = (2 * Math.PI * f) ** 2 * d / 2000 / 9.80665;
    $("hzo").textContent = f + " Hz"; $("mmo").textContent = d.toFixed(1) + " mm"; $("mino").textContent = m + " min";
    $("g").textContent = (g < 10 ? g.toFixed(1) : Math.round(g)) + " g"; $("cyc").textContent = (f * 60 * m).toLocaleString("en-US");
    $("bar").style.width = Math.max(2, Math.min(100, Math.log(g / .1) / Math.log(500) * 100)) + "%";
    $("zone").textContent = g >= 1 ? "At or above 1 g, the range the bone review says needs more care and better study." : "Below 1 g, the gentler range."; if (still.matches || film.paused) trace(0);
  }
  ["hz", "mm", "min"].forEach(i => $(i).addEventListener("input", calc));
  calc(); panel(); requestAnimationFrame(tick);
}
