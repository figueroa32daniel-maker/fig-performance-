/* Theme, pause, figure captions, dot field and wave rows on /vibration-therapy-placentia. Needs vibration-film.js and vibration-scene.js first. */
{
  const $ = id => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  // Dark is this page's own default. A visitor's saved choice on the site still wins.
  const root = document.documentElement, saved = () => { try { return localStorage.getItem("fp-theme"); } catch (e) { return null; } };
  const token = n => getComputedStyle($("main")).getPropertyValue(n).trim();
  function theme() { film.light = root.dataset.theme === "light"; $("mode").textContent = film.light ? "Dark mode" : "Light mode"; dots(); waves(performance.now()); film.redraw(); }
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
  const pause = on => { film.paused = on; if (on) { rig.waveStart = null; rig.redraw(); } $("pause").setAttribute("aria-pressed", on); $("pause").textContent = on ? "Play motion" : "Pause motion"; roll(); if (on) waves(performance.now()); };
  if (still.matches) $("pause").hidden = true;
  $("pause").addEventListener("click", () => pause(!film.paused));
  const compare = document.querySelector(".vt-compare");
  if (rig.available) {
    compare.hidden = false;
    const poses = [...compare.querySelectorAll("[data-stance]")];
    const speeds = [...compare.querySelectorAll("[data-hz]")];
    function update(snap) {
      poses.forEach(b => b.setAttribute("aria-pressed", (b.dataset.stance === "bent") === rig.bent));
      speeds.forEach(b => b.setAttribute("aria-pressed", +b.dataset.hz === rig.hz));
      $("bent").classList.toggle("vt-on", rig.bent);
      $("locked").classList.toggle("vt-on", !rig.bent);
      rig.redraw(snap);
    }
    poses.forEach(b => b.onclick = e => {
      rig.bent = b.dataset.stance === "bent";
      update(!e.detail);
    });
    speeds.forEach(b => b.onclick = e => {
      if (rig.hz === +b.dataset.hz) return;
      rig.hz = +b.dataset.hz;
      rig.waveStart = e.detail && !still.matches && !film.paused ? performance.now() : null;
      update(false);
    });
    update(true);
  }
  still.addEventListener("change", () => {
    $("pause").hidden = still.matches;
    rig.waveStart = null;
    roll();
    film.redraw();
    rig.redraw(true);
    waves(performance.now());
  });
  // Oil-on-metal colors, used only where something is shaking
  const oil = (x, w, a = 1) => { const g = x.createLinearGradient(0, 0, w, 0); (film.light ? ["#7a3fd1", "#c2306f", "#b45309", "#0f7c74", "#3454c9"] : ["#c9b6ff", "#ff9fc4", "#ffd29a", "#9cf0dc", "#a9c4ff"]).forEach((c, i) => g.addColorStop(i / 4, c)); return g; };
  function fit(c) { const w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return [x, w, h]; }
  // 7,000 dots, one per minute
  function dots() {
    const c = $("dots"), cols = c.clientWidth < 500 ? 70 : 100, g = c.clientWidth / cols; c.style.height = Math.round(7000 / cols * g) + "px";
    const [x] = fit(c); x.fillStyle = token("--sand");
    for (let i = 5; i < 7000; i++) x.fillRect(i % cols * g + g * .28, Math.floor(i / cols) * g + g * .28, g * .42, g * .42);
    x.fillStyle = oil(x, 5 * g); for (let i = 0; i < 5; i++) x.fillRect(i * g, 0, g * .92, g * .92);
  }
  let dw = 0; new ResizeObserver(() => { const w = $("dots").clientWidth; if (w && w !== dw) { dw = w; dots(); waves(performance.now()); } }).observe($("dots"));
  // Three speeds, drawn as the platform's path. Wave height follows the g force.
  const rows = [...document.querySelectorAll(".vt-wave")];
  function waves(now) {
    rows.forEach(c => {
      const b = c.getBoundingClientRect(); if (!film.paused && !still.matches && (b.bottom < 0 || b.top > innerHeight)) return;
      const [x, w, h] = fit(c), f = +c.dataset.hz, a = h * .46 * f * f / 1600, t = still.matches ? 0 : now / 1000 * f * .14, n = Math.min(1, w / 700);
      for (let k = 6; k >= 0; k--) {
        x.beginPath(); for (let i = 0; i <= w; i += 2) x.lineTo(i, h / 2 + Math.sin(i / w * f * 1.1 * n - t - k * .2) * a * Math.sin(Math.PI * i / w) ** .5 * (1 - k * .08));
        x.globalAlpha = k ? .3 - k * .04 : 1; x.strokeStyle = oil(x, w); x.lineWidth = k ? 1 : 2.5; x.stroke();
      }
      x.globalAlpha = 1;
    });
  }
  function tick(now) {
    if (!film.paused && !still.matches) waves(now);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
