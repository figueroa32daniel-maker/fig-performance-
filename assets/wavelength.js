// Reference examples only. One wavelength is the gap between adjacent peaks.
window.wavelengthChart = function(canvas, paused, light = () => false) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');
  let nm = 660, target = 660, frame = 0;
  function paint() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w*d) || canvas.height !== Math.round(h*d)) {
      canvas.width = Math.round(w*d);
      canvas.height = Math.round(h*d);
    }
    ctx.setTransform(d,0,0,d,0,0);
    ctx.clearRect(0,0,w,h);
    const period = w / 3.5 * nm / 660, center = w/2;
    const a = center - period/2, b = center + period/2;
    const ink = light() ? '#572733' : '#e8dae0';
    const color = target === 660 ? (light() ? '#ba1820' : '#ff7474') : (light() ? '#684296' : '#ccb1e9');
    ctx.lineWidth = 1;
    ctx.strokeStyle = ink;
    ctx.globalAlpha = .18;
    ctx.beginPath();
    ctx.moveTo(0,h*.65); ctx.lineTo(w,h*.65);
    ctx.stroke();
    ctx.globalAlpha = .78;
    ctx.beginPath();
    ctx.moveTo(a,16); ctx.lineTo(a,24);
    ctx.moveTo(a,20); ctx.lineTo(b,20);
    ctx.moveTo(b,16); ctx.lineTo(b,24);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.font = '500 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = ink;
    ctx.fillText(target+' nm',center,12);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i=0; i<=w; i++) ctx.lineTo(i,h*.65+Math.cos((i-center)*Math.PI*2/period)*(h*.35-5));
    ctx.stroke();
    for (const x of [a,b]) {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(x,h*.30+5,3,0,Math.PI*2); ctx.fill();
    }
  }
  function finish() {
    cancelAnimationFrame(frame);
    nm = target;
    paint();
  }
  function select(value, animate) {
    if (value === target) return;
    const start = performance.now(), from = nm;
    target = value;
    canvas.setAttribute('aria-label','Illustration of '+target+' nanometers between adjacent peaks.');
    if (!animate || paused() || reduced.matches) return finish();
    cancelAnimationFrame(frame);
    function tick(now) {
      const t = Math.max(0,(now-start)/250);
      if (t>=1 || paused() || reduced.matches) return finish();
      nm = from + (target-from)*(1-(1-t)**3);
      paint();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(paint).observe(canvas);
  reduced.addEventListener('change',finish);
  return {select,finish};
};
