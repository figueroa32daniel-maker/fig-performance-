// Dark by default; the reader can switch to light and the choice is remembered on this device.
{
  const root = document.documentElement; let mode = 'dark';
  root.classList.add('ib-js');
  try { mode = localStorage.getItem('ib-mode') === 'light' ? 'light' : 'dark'; } catch {}
  root.dataset.ibMode = mode;
  addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('ib-mode'); if (!b) return;
    const say = () => { b.textContent = mode === 'dark' ? 'Light mode' : 'Dark mode'; };
    b.hidden = false; say();
    b.addEventListener('click', () => { mode = mode === 'dark' ? 'light' : 'dark'; root.dataset.ibMode = mode; try { localStorage.setItem('ib-mode', mode); } catch {} say(); });
  });
}
