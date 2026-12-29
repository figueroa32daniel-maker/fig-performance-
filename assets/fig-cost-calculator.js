/* Both price selectors use the same published semi-private rates. */
(() => {
  'use strict';
  const rates = [180, 225, 279, 345];
  const money = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0
  }).format;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const picks = document.querySelectorAll('.price-pick');
  const amount = document.getElementById('semi-amount');
  const form = document.getElementById('fig-cost-calculator');

  // Keep the real amount as one string for copying and screen readers. Only
  // the decorative layer rolls. Replacing it cancels any unfinished motion.
  function updatePrice(output, text, animate) {
    const previous = output.textContent.match(/\$[\d,]+/g) || [];
    if (!animate || reduced.matches || !previous.length) {
      output.textContent = text;
      return;
    }
    const fragment = document.createDocumentFragment();
    let index = 0;
    for (const part of text.split(/(\$[\d,]+)/)) {
      if (!part.startsWith('$')) { fragment.append(part); continue; }
      const old = previous[index++];
      if (!old || part === old) { fragment.append(part); continue; }
      const price = document.createElement('bdi');
      price.className = 'fig-money';
      const value = document.createElement('span');
      value.textContent = part;
      const strip = document.createElement('span');
      strip.setAttribute('aria-hidden', 'true');
      strip.className = Number(part.replace(/[$,]/g, '')) < Number(old.replace(/[$,]/g, ''))
        ? 'fig-roll down' : 'fig-roll';
      Array.from(part).forEach((digit, i) => {
        const cell = document.createElement('i');
        cell.dataset.to = digit;
        if (old[i] !== digit && /\d/.test(digit)) {
          cell.dataset.from = old[i] && /\d/.test(old[i]) ? old[i] : '';
        }
        strip.append(cell);
      });
      price.append(value, strip);
      fragment.append(price);
    }
    output.replaceChildren(fragment);
  }

  picks.forEach(button => button.addEventListener('click', event => {
    const n = Number(button.dataset.count);
    if (!rates[n - 1] || button.getAttribute('aria-pressed') === 'true') return;
    picks.forEach(pick => {
      pick.classList.toggle('active', pick === button);
      pick.setAttribute('aria-pressed', String(pick === button));
    });
    updatePrice(amount, money(rates[n - 1]), event.detail > 0);
    document.getElementById('semi-detail').textContent =
      n + ' coached ' + (n === 1 ? 'session' : 'sessions') + ' per week · 50 minutes per session';
  }));

  if (!form) return;
  const format = document.getElementById('fig-format');
  const freq = document.getElementById('fig-frequency');
  const out = document.getElementById('fig-cost-output');
  function render(animate) {
    const n = Number(freq.value);
    const p = rates[n - 1];
    if (!p) return;
    const k = n * 52 / 12;
    const text = format.value === 'semi'
      ? 'Semi-private: ' + money(p) + ' per month; ' + money(p * 3) + ' over three months.'
      : 'One-on-one estimate: ' + money(k * 60) + ' to ' + money(k * 90) + ' per average month; ' +
        money(n * 13 * 60) + ' to ' + money(n * 13 * 90) + ' over 13 weeks.';
    updatePrice(out, text, animate);
  }
  let pointerChoice = false;
  freq.addEventListener('pointerdown', () => { pointerChoice = true; });
  freq.addEventListener('keydown', () => { pointerChoice = false; });
  form.addEventListener('change', event => {
    render(event.target === freq && pointerChoice);
    pointerChoice = false;
  });
  form.addEventListener('submit', event => event.preventDefault());
  render(false);
})();
