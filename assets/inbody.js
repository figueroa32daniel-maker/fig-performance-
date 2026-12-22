// Instrument panel, split slider and the pause control.
{
  const $ = id => document.getElementById(id);
  const layers = {
    all: { v: '176.4', u: 'lb total weight', arcs: [1, 1, 1], say: 'A bathroom scale gives you this one number. A scan estimates what it is made of.' },
    muscle: { v: '43.1%', u: 'skeletal muscle', arcs: [.12, .5, 1], say: 'Skeletal muscle is the muscle you move with. Watch that it holds or climbs while fat falls.' },
    fat: { v: '24.0%', u: 'body fat', arcs: [1, .12, .12], say: 'Percent body fat is fat mass divided by weight: 42.3 of 176.4 lb. BMI cannot show you this.' },
    water: { v: '55.5%', u: 'body water', arcs: [.12, 1, .12], say: 'Water carries the current, so hydration moves every other number. That is why you repeat the same conditions.' },
    segments: { v: '5', u: 'separate readings', arcs: [.4, .4, .4], say: 'Lean mass for each arm, each leg and the trunk, so a left and right difference is easy to spot.' }
  };
  const btns = [...document.querySelectorAll('.layers button')], arcs = [...document.querySelectorAll('.dial .arc')];
  const pick = k => {
    const L = layers[k];
    btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.layer === k));
    $('dial-v').textContent = L.v; $('dial-u').textContent = L.u; $('say').textContent = L.say;
    arcs.forEach((a, i) => a.style.opacity = L.arcs[i]);
    dispatchEvent(new CustomEvent('scan:layer', { detail: k }));
  };
  btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.layer)));

  const r = $('split-range');
  const split = () => {
    const p = r.value / 100, fat = 42.3 - 4.8 * p, W = 176.4, one = x => x.toFixed(1);
    $('beam').style.setProperty('--f', fat / W * 100);
    $('b-fat').textContent = one(fat) + ' lb'; $('b-lean').textContent = one(W - fat) + ' lb'; $('b-pct').textContent = one(fat / W * 100) + '%';
    r.setAttribute('aria-valuetext', `${one(fat)} pounds fat, ${one(W - fat)} pounds lean, weight 176.4 pounds`);
  };
  r.addEventListener('input', split); split();

  const btn = $('pause'); let off = false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) btn.hidden = true;
  btn.addEventListener('click', () => { off = !off; btn.textContent = off ? 'Play motion' : 'Pause motion'; document.body.classList.toggle('ib-paused', off); dispatchEvent(new CustomEvent('scan:pause', { detail: off })); });

  const strip = $('strip'), show = $('show-photo'), step = d => strip.scrollBy({ left: d * strip.clientWidth * .7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  $('prev').addEventListener('click', () => step(-1)); $('next').addEventListener('click', () => step(1));
  strip.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    const i = b.querySelector('img'), big = show.querySelector('img'); big.src = i.src; big.alt = i.alt;
    show.querySelector('p').textContent = b.nextElementSibling.textContent; show.showModal();
  }));
  show.addEventListener('click', e => { if (e.target === show || e.target.closest('.x')) show.close(); });
}
