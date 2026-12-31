// The world map on Home stays still. Pointing at a marker, tapping it, or moving to it with the Tab key shows what was done there.
if (!document.querySelector('[data-ed-x]')) for (const map of document.querySelectorAll('.map')) {
const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; map.append(tip);
let lit = null;
const show = pin => {
  if (lit === pin) return; if (lit) lit.classList.remove('lit'); lit = pin; tip.hidden = !pin; if (!pin) return;
  pin.classList.add('lit'); const name = document.createElement('b'); name.textContent = pin.querySelector('b').textContent; tip.replaceChildren(name, ...pin.querySelector('small').cloneNode(true).childNodes);
  const m = map.getBoundingClientRect(), p = pin.getBoundingClientRect(), x = p.x - m.x, y = p.y - m.y;
  tip.style.left = Math.max(8, Math.min(m.width - tip.offsetWidth - 8, x - tip.offsetWidth / 2)) + 'px';
  tip.style.top = (y + 24 + tip.offsetHeight < m.height ? y + 22 : Math.max(4, y - 18 - tip.offsetHeight)) + 'px';
};
// on a phone the markers are small and close together, so a tap finds the nearest one
const near = e => { let best = null, d = 26; for (const pin of map.querySelectorAll('.pin')) { const p = pin.getBoundingClientRect(), q = Math.hypot(p.x - e.clientX, p.y - e.clientY); if (q < d) { d = q; best = pin; } } return best; };
for (const pin of map.querySelectorAll('.pin')) { pin.tabIndex = 0; pin.addEventListener('focus', () => { if (pin.matches(':focus-visible')) show(pin); }); pin.addEventListener('blur', () => show(null)); }
map.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') show(e.target.closest('.pin')); });
map.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') show(null); });
map.addEventListener('click', e => show(near(e) || e.target.closest('.pin')));
addEventListener('resize', () => show(null));
}
