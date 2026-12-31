// The quiet moving background: mountain contour lines in the empty space around the text.
// It stays out of the editor, and keeps still for visitors who ask their device for less motion.
if (!document.querySelector('[data-ed-x]')) {
const LINE = 'rgba(91,21,48,.2)';                     // colour, and how strong it is from 0 to 1
const still = matchMedia('(prefers-reduced-motion:reduce)');
const c = document.createElement('canvas'), g = c.getContext('2d');
c.id = 'lines'; c.setAttribute('aria-hidden', 'true');
document.body.prepend(c); document.documentElement.classList.add('lines-on');
let W, H, last = 0, near = 0, inside = false, mx = 0, my = 0, tx = 0, ty = 0;
const size = () => {
  const k = Math.min(devicePixelRatio || 1, 1.5);
  W = innerWidth; H = innerHeight; c.width = W * k; c.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); last = 0;
  if (still.matches) draw(0);
};
// smooth random hills
const R = new Float32Array(4096); { let s = 7; for (let i = 0; i < 4096; i++) { s = s * 16807 % 2147483647; R[i] = s / 2147483647; } }
const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const a = u * u * u * (u * (u * 6 - 15) + 10), b = v * v * v * (v * (v * 6 - 15) + 10);
  const r = (p, q) => R[((p & 63) + (q & 63) * 64)];
  return (r(i, j) * (1 - a) + r(i + 1, j) * a) * (1 - b) + (r(i, j + 1) * (1 - a) + r(i + 1, j + 1) * a) * b;
};
function mountains(t) {
  const S = 16, nx = Math.ceil(W / S) + 1, ny = Math.ceil(H / S) + 1, f = new Float32Array(nx * ny), sy = scrollY * .25;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = i * S, y = j * S + sy, dx = x - mx, dy = j * S - my;
    f[j * nx + i] = 15 * (.72 * noise(x / 300 + t * .018, y / 300 + 5) + .28 * noise(x / 130 + 20, y / 130 - t * .022 + 40))
      + near * 1.5 * Math.exp(-(dx * dx + dy * dy) / 22000);
  }
  g.beginPath();
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const k = j * nx + i, a = f[k], b = f[k + 1], d = f[k + nx], e = f[k + nx + 1];
    const lo = Math.min(a, b, d, e), hi = Math.max(a, b, d, e);
    for (let l = Math.ceil(lo); l < hi; l++) {
      const p = [];
      if ((a < l) !== (b < l)) p.push(i + (l - a) / (b - a), j);
      if ((b < l) !== (e < l)) p.push(i + 1, j + (l - b) / (e - b));
      if ((d < l) !== (e < l)) p.push(i + (l - d) / (e - d), j + 1);
      if ((a < l) !== (d < l)) p.push(i, j + (l - a) / (d - a));
      for (let q = 0; q + 3 < p.length; q += 4) { g.moveTo(p[q] * S, p[q + 1] * S); g.lineTo(p[q + 2] * S, p[q + 3] * S); }
    }
  }
  g.stroke();
}
function draw(t) {
  g.clearRect(0, 0, W, H); g.lineWidth = 1.1; g.strokeStyle = LINE; mountains(t);
}
function loop(now) {
  if (still.matches) return;
  requestAnimationFrame(loop);
  if (now - last < 38) return;                         // about 25 pictures a second is plenty
  last = now; mx += (tx - mx) * .11; my += (ty - my) * .11; near += ((inside ? 1 : 0) - near) * .05;
  draw(now / 1000);
}
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX; ty = e.clientY; if (!inside && near < .02) { mx = tx; my = ty; } inside = true; });
document.documentElement.addEventListener('pointerleave', () => inside = false);
addEventListener('resize', size);
still.addEventListener('change', () => { near = 0; still.matches ? draw(0) : requestAnimationFrame(loop); });
size(); requestAnimationFrame(loop);
}
