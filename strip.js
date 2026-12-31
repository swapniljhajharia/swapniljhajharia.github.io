// Scrolling logo strip: it pauses under the mouse, and can then be moved with
// sideways scrolling, by dragging, or with the left and right arrow keys.
// Clicking a logo opens its website; dragging does not.
// Without this file the strip still scrolls and pauses by itself.
{
const STEP = 160;                       // pixels moved by one press of an arrow key
let over = null, drag = null, from = 0, moved = false, left = 0, easing = false;
const strips = document.querySelectorAll('.run');
const anim = r => r.getAnimations()[0];
// move the strip by dx pixels (positive = forwards), looping at either end
const move = (r, dx) => {
  const a = anim(r); if (!a) return;
  const len = a.effect.getComputedTiming().duration;
  const t = (a.currentTime || 0) + dx / (r.offsetWidth / 2) * len;
  a.currentTime = (t % len + len) % len;
};
const glide = r => {
  if (easing) return; easing = true; let was = performance.now();
  const step = () => {
    const now = performance.now(), d = Math.abs(left) < 1 ? left : left * (1 - Math.pow(.82, Math.max(1, (now - was) / 16.7))); was = now;
    move(r, d); left -= d;
    if (left) requestAnimationFrame(step); else easing = false;
  };
  requestAnimationFrame(step);
};
// Two neighbouring logos share the blank space around them: only the larger share is kept.
const snug = r => {
  const runs = !!anim(r);
  for (const list of r.querySelectorAll('.logos')) {
    const all = [...list.querySelectorAll('.org')], slot = all[0] ? all[0].offsetWidth : 0; if (!slot) return;
    const spare = all.map(o => {
      const i = o.querySelector('img'), n = o.querySelector('.n');
      if (!i) return Math.max(0, (slot - (slot < 390 ? 40 : 60) - (n ? n.offsetWidth : slot)) / 2);
      const w = i.naturalWidth || +i.getAttribute('width'), h = i.naturalHeight || +i.getAttribute('height');
      return w && h ? Math.max(0, (i.clientWidth - Math.min(i.clientWidth, i.clientHeight * w / h)) / 2) : 0;
    });
    let cut = 0;
    all.forEach((o, k) => { const c = runs && all.length > 1 ? Math.round(Math.min(spare[k], spare[(k || all.length) - 1])) : 0; cut += c; o.style.marginLeft = c ? -c + 'px' : ''; });
    if (runs) r.style.setProperty('--n', (all.length - cut / slot).toFixed(2));        // same pace as before
  }
};
const watch = new ResizeObserver(L => L.forEach(e => snug(e.target)));
for (const r of strips) {
  snug(r); watch.observe(r); r.querySelectorAll('img').forEach(i => i.complete || i.addEventListener('load', () => snug(r)));
  r.addEventListener('pointerenter', () => over = r);
  r.addEventListener('pointerleave', () => { if (over === r) over = null; });
  r.addEventListener('wheel', e => {
    // only sideways scrolling moves the strip (or Shift and the wheel); up and down scrolls the page as usual
    const d = e.shiftKey && !e.deltaX ? e.deltaY : Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (!anim(r) || e.ctrlKey || !d) return;
    e.preventDefault();
    left += d * (e.deltaMode ? 33 : 1); glide(r);
  }, { passive: false });
  r.addEventListener('dragstart', e => e.preventDefault());
  r.addEventListener('pointerdown', e => {
    if (e.button || !anim(r)) return;
    drag = from = e.clientX; left = 0; moved = false;
  });
  r.addEventListener('pointermove', e => {
    if (drag === null) return;
    if (!(e.buttons & 1)) { drag = null; return; }
    if (!moved) {
      if (Math.abs(e.clientX - from) < 6) return;          // still a click
      moved = true; r.setPointerCapture(e.pointerId); r.classList.add('held');
    }
    move(r, drag - e.clientX); drag = e.clientX;
  });
  for (const n of ['pointerup', 'pointercancel'])
    r.addEventListener(n, () => { drag = null; r.classList.remove('held'); });
  r.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  // keep a logo reached with the Tab key in view
  r.addEventListener('focusin', e => {
    if (!anim(r) || !e.target.matches(':focus-visible')) return;
    r.parentElement.scrollLeft = 0;
    const b = e.target.getBoundingClientRect();
    left = b.left + b.width / 2 - innerWidth / 2; glide(r);
  });
}
addEventListener('keydown', e => {
  const r = over || [...strips].find(s => s.contains(document.activeElement));
  if (!r || !anim(r) || e.altKey || e.ctrlKey || e.metaKey) return;
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (d) { e.preventDefault(); left += d * STEP; glide(r); }
});
}
