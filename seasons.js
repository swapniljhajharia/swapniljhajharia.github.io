// The seasons on the Contact page. It opens in the season that Vermont is in today, and the four small buttons change it.
// Winter: press and drag to dig in the snow; grass turns up underneath. Spring and summer: pick flowers. Fall: pick up apples.
// Whatever is picked can be held out to the deer, or dropped near it. Grass, leaves, blossoms and snowflakes move away from the mouse,
// and brushing a tree shakes something loose. deer.js reads box.wild to find out what there is to eat.
if (!document.querySelector('[data-ed-x]')) for (const box of document.querySelectorAll('.mail')) {
const LEDGE = 350, TREES = [[-372,95,-1],[-434,68,0],[-519,80,3],[-567,77,4],[-622,100,2],[-706,102,1],[-750,81,4],[-795,74,2],[-890,79,2],[-977,105,4],[-1061,84,-1],[-1130,75,-1],[-1190,107,-1],[-1263,79,-1],[-1324,102,-1],[-1407,93,3],[-1478,85,0],[-1537,66,3],[-1620,80,3],[-1676,95,2],[-1768,73,2],[-1821,88,1],[372,73,2],[461,100,-1],[536,68,4],[613,112,2],[701,66,3],[783,101,3],[861,99,2],[920,102,-1],[1000,111,2],[1084,86,1],[1139,91,3],[1226,88,0],[1314,87,0],[1392,105,4],[1446,98,2],[1534,93,2],[1630,96,0],[1687,94,-1],[1783,80,4],[1858,76,1]];             // the trees come from scene.py: [distance from the middle, height, kind]
const land = x => { const a = Math.max(0, Math.abs(x) - 330); return LEDGE + 70 * (1 - Math.exp(-((a / 330) ** 2))) + 8 * Math.sin(a / 75) * Math.min(1, a / 200); };   // same slope as scene.py
// when each season starts in Vermont (month and day): winter lasts from December to March there
const today = () => { const p = {}; for (const q of new Intl.DateTimeFormat('en-US', {timeZone: 'America/New_York', month: 'numeric', day: 'numeric'}).formatToParts(new Date())) p[q.type] = +q.value; const d = p.month * 100 + p.day; return d >= 1201 || d < 401 ? 'winter' : d < 601 ? 'spring' : d < 915 ? 'summer' : 'fall'; };
const HINT = {spring: 'pick a flower and hold it out to the deer', summer: 'pick a flower and hold it out to the deer', fall: 'pick up an apple and hold it out to the deer', winter: 'press and drag to dig in the snow for grass'};
const LOOK = {
  spring: {blade: ['#6fa04c', '#82b45c', '#5f9143'], turf: '#8fbb66', edge: '#6b9b4b', fly: ['#f3c9d3', '#fbeef0', '#eab3c2'], n: 16, food: ['dandelion', 'violet', 'dandelion']},
  summer: {blade: ['#4f8a3c', '#639f49', '#437a36'], turf: '#7bb055', edge: '#5b913f', fly: [], n: 0, food: ['clover', 'daisy', 'susan', 'clover']},
  fall: {blade: ['#8a8a50', '#9c9658', '#737c48'], turf: '#97a067', edge: '#7d8650', fly: ['#b4502f', '#c97f2e', '#9c3b34', '#d3a13f'], n: 18, food: ['apple', 'apple', 'acorn']},
  winter: {blade: ['#8f8c58', '#a19c66', '#7d7d4e'], turf: '#a5a273', edge: '#8b8a5b', fly: ['#ffffff'], n: 120, food: []}};
const ART = {
  dandelion: '<path d="M0 0Q1 -9 0 -17" stroke="#6b9a49" stroke-width="1.6" fill="none"/><path d="M0 -1Q-6 -3 -8 -7Q-3 -7 0 -2Q4 -6 8 -6Q6 -2 0 -1Z" fill="#6b9a49"/><circle cy="-19" r="5" fill="#edb92e"/><circle cy="-19" r="2.6" fill="#f7d35a"/>',
  violet: '<path d="M0 0Q-1 -7 0 -13" stroke="#5f8f45" stroke-width="1.5" fill="none"/><path d="M0 -1Q-7 -1 -8 -6Q-2 -7 0 -2Q2 -7 8 -6Q7 -1 0 -1Z" fill="#5f8f45"/><g fill="#7b5ba6"><ellipse cx="-3" cy="-18" rx="2.6" ry="3.4" transform="rotate(-25 -3 -18)"/><ellipse cx="3" cy="-18" rx="2.6" ry="3.4" transform="rotate(25 3 -18)"/><circle cx="-3.6" cy="-14" r="2.4"/><circle cx="3.6" cy="-14" r="2.4"/><ellipse cy="-12.5" rx="2.6" ry="3"/></g><circle cy="-15" r="1.3" fill="#f7d35a"/>',
  clover: '<path d="M0 0Q1 -9 0 -18" stroke="#4f8a3c" stroke-width="1.6" fill="none"/><g fill="#5f9d48"><ellipse cx="-4" cy="-6" rx="3.6" ry="2.2"/><ellipse cx="4" cy="-7" rx="3.6" ry="2.2"/><ellipse cx="0" cy="-9.5" rx="2.2" ry="3"/></g><circle cy="-20" r="5" fill="#b8507f"/><g fill="#d480a5"><circle cx="-2.5" cy="-21.5" r="1.5"/><circle cx="1.5" cy="-23" r="1.5"/><circle cx="2.8" cy="-19.5" r="1.4"/><circle cx="-.8" cy="-18.5" r="1.4"/></g>',
  daisy: '<path d="M0 0Q-1 -10 0 -19" stroke="#4f8a3c" stroke-width="1.6" fill="none"/>' + [0, 45, 90, 135].map(a => `<ellipse cy="-20" rx="6.5" ry="1.9" fill="#fff" stroke="#d9dfe4" stroke-width=".4" transform="rotate(${a} 0 -20)"/>`).join('') + '<circle cy="-20" r="2.3" fill="#e3ad2b"/>',
  susan: '<path d="M0 0Q1 -10 0 -20" stroke="#4f8a3c" stroke-width="1.6" fill="none"/><path d="M0 -4Q5 -9 8 -9Q6 -4 0 -3Z" fill="#5f9d48"/>' + [0, 36, 72, 108, 144].map(a => `<ellipse cy="-21" rx="6.8" ry="1.7" fill="#eeb32b" transform="rotate(${a} 0 -21)"/>`).join('') + '<circle cy="-21" r="2.5" fill="#4a2f22"/>',
  apple: '<path d="M0 -10C3 -13 8 -11 7.5 -6C7 -1 3 1 0 0C-3 1 -7 -1 -7.5 -6C-8 -11 -3 -13 0 -10Z" fill="#b5342f"/><path d="M-4.5 -8Q-5.5 -5 -4 -3" stroke="#e07a6c" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M0 -10Q.5 -13 2 -14.5" stroke="#5a4034" stroke-width="1.3" fill="none"/><path d="M1.5 -12.500Q5 -16 8 -14Q5 -11 1.5 -12.500Z" fill="#7f8c4c"/>',
  acorn: '<path d="M-3.6 -6C-3.6 -1.5 -1 0 0 1C1 0 3.6 -1.5 3.6 -6Z" fill="#b5803f"/><path d="M-4.5 -6C-4.5 -9.5 4.5 -9.5 4.5 -6Z" fill="#6f4d30"/><path d="M0 -8.500V-11" stroke="#6f4d30" stroke-width="1.4"/>'};
const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion:reduce)'), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
// no two clumps of grass are the same: fine tufts, broad arching blades, tall stems with seed heads, and short sprouts
const GREEN = ['#6f8f42', '#7f9a4c', '#95ad5a', '#87a14a', '#a3a75c', '#5f8240'];
const clump = () => {
  const kind = pick(['fine', 'fine', 'broad', 'seed', 'sprout']), [n, low, high, wide, lean] = {fine: [rnd(6, 11), 10, 22, 1.5, .55], broad: [rnd(3, 6), 11, 21, 3.4, .85], seed: [rnd(4, 7), 13, 25, 1.4, .35], sprout: [rnd(3, 6), 5, 10, 2.3, .8]}[kind]; let out = '';
  for (let k = 0; k < Math.floor(n); k++) {
    const a = rnd(-lean, lean), h = rnd(low, high), w = wide * rnd(.7, 1.15), x = rnd(-3.5, 3.5) * (kind === 'fine' ? 1.3 : 1), tx = x + Math.sin(a) * h, ty = -Math.cos(a) * h, mx = x + Math.sin(a * .35) * h * .6, my = -h * .62, c = pick(GREEN), f = v => v.toFixed(1);
    out += `<path fill="${c}" d="M${f(x - w / 2)} 0Q${f(mx - w / 2)} ${f(my)} ${f(tx)} ${f(ty)}Q${f(mx + w / 2)} ${f(my)} ${f(x + w / 2)} 0Z"/>`;
    if (kind === 'seed' && k % 2 === 0) out += `<ellipse cx="${f(tx)}" cy="${f(ty)}" rx="1.5" ry="${f(rnd(3, 4.6))}" fill="${pick(['#c2ad6b', '#b59a5a', '#a88f58'])}" transform="rotate(${f(a * 57)} ${f(tx)} ${f(ty)})"/>`;
  }
  return out;
};
const panel = box.querySelector('.in'), layer = (tag, c) => { const e = tag === 'svg' ? document.createElementNS(NS, 'svg') : document.createElement(tag); e.setAttribute('class', c); e.setAttribute('aria-hidden', 'true'); return e; };
const views = layer('div', 'views'), cover = layer('canvas', 'cover'), life = layer('canvas', 'life'), picks = layer('svg', 'picks'), stage = document.createElementNS(NS, 'g');
box.prepend(views); box.append(cover, life, picks); picks.append(stage);
const wild = box.wild = {held: null, foods: [], season: '', eat: null};
let W = 0, H = 0, P = null, season = '', blades = [], bits = [], flies = [], holes = [], items = [], spray = [], mouse = {x: -999, y: -999, vx: 0, vy: 0, t: 0}, digging = null, dirty = false, was = 0, drawn = 0, shaken = {};
const half = () => W / 2, dpr = Math.min(1.5, devicePixelRatio || 1), now = () => performance.now() / 1000;
const inPanel = (x, y, m = 0) => x > P.l - m && x < P.r + m && y > P.t - m && y < P.b + m;     // x is measured from the middle of the page
// the deer's second path, through the meadow below the panel
const low = wild.low = x => !P ? LEDGE : Math.min(H - 40, Math.max(P.b + 130, Math.min(P.b + 260, H - 40))) + 4 * Math.sin(x / 140);
const lay = i => { const f = i.y - low(i.x); i.path = i.y < land(i.x) + 40 ? 0 : f > -80 && f < 46 ? 1 : -1; if (i.path >= 0) wild.foods.push(i); };      // near enough to a path for the deer to come for it
const ground = (x, y) => y > land(x) - 4 && !inPanel(x, y, 2);

// ---- things to eat
const put = i => i.el.setAttribute('transform', `translate(${i.x.toFixed(1)} ${i.y.toFixed(1)}) rotate(${(i.tilt || 0).toFixed(1)}) scale(${(i.size * i.full * (i === wild.held ? 1.3 : 1)).toFixed(2)})`);
const add = (kind, x, y, more) => {
  const el = document.createElementNS(NS, 'g'); el.setAttribute('class', 'food'); el.innerHTML = `<circle cy="-10" r="15" fill="transparent"/>${ART[kind] || clump()}`; stage.append(el);
  const i = {kind, x, y, el, size: 1, full: kind === 'grass' ? rnd(.75, 1.3) : rnd(.86, 1.12), grown: true, tilt: 0, ...more}; items.push(i); put(i);
  el.addEventListener('pointerdown', e => { if (e.button || wild.held) return; e.stopPropagation(); e.preventDefault(); take(i, e); });
  return i;
};
const drop = i => { i.el.remove(); items = items.filter(q => q !== i); wild.foods = wild.foods.filter(q => q !== i); if (wild.held === i) { wild.held = null; box.classList.remove('holding'); } };
wild.eat = i => { for (let k = 0; k < 7; k++) spray.push({x: i.x + rnd(-4, 4), y: i.y - 8, vx: rnd(-40, 40), vy: rnd(-70, -10), t: 0, r: rnd(1, 2), c: i.kind === 'apple' ? '#f3e3c0' : i.kind === 'acorn' ? '#b5803f' : '#7f9a4c'}); drop(i); };
let carry = null;                                          // where and when the thing in the hand was taken
const at = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.x - half(), e.clientY - r.y]; };
const take = (i, e) => {
  wild.foods = wild.foods.filter(q => q !== i); if (i.home) { const h = i.home; i.home = null; setTimeout(() => { if (season === h.s && items.length < 90) grow(h); }, 9000); }
  wild.held = i; carry = {x: e.clientX, y: e.clientY, t: now()}; stage.append(i.el); box.classList.add('holding'); hold(e);
};
const hold = e => { const i = wild.held; if (!i) return; const [x, y] = at(e); i.x = x; i.y = y + 14; i.tilt = 0; put(i); };
const letGo = () => {
  const i = wild.held; if (!i) return; wild.held = null; carry = null; box.classList.remove('holding');
  i.x = Math.max(-half() + 12, Math.min(half() - 12, i.x)); const top = land(i.x) + 9;
  if (i.y < top || inPanel(i.x, i.y - 4, 4)) i.y = top; const l = low(i.x); if (i.y > l - (inPanel(i.x, P.b - 9) ? 400 : 90) && i.y > land(i.x) + 40 && i.y < l + 9) i.y = l + 9; i.y = Math.min(i.y, l + 40, H - 8);
  i.tilt = i.kind === 'apple' || i.kind === 'acorn' ? rnd(-20, 20) : rnd(60, 85) * (Math.random() < .5 ? -1 : 1); i.fade = now() + 75; i.size = 1; put(i);
  lay(i);
};
addEventListener('pointermove', e => { if (wild.held) hold(e); });
addEventListener('pointerup', e => { if (wild.held && carry && (Math.hypot(e.clientX - carry.x, e.clientY - carry.y) > 9 || now() - carry.t > .45)) letGo(); });      // a click picks it up, and the next click lets go
addEventListener('pointercancel', letGo);
addEventListener('pointerdown', e => { if (wild.held && now() - carry.t > .1) { letGo(); e.stopPropagation(); } }, true);
const grow = h => add(h.kind, h.x, h.y, {home: h, size: .05, grown: false});
const plant = () => {
  const L = LOOK[season].food; if (!L.length) return; let tries = 0, n = Math.min(34, Math.round(W * (H - LEDGE) / 21000)), all = [];
  while (all.length < n && tries++ < 900) {
    const x = rnd(-half() + 14, half() - 14), y = rnd(land(x) + 24, H - 10);
    if (inPanel(x, y - 10, 16) || all.some(q => Math.hypot(q.x - x, q.y - y) < 40)) continue; all.push({x, y});
  }
  all.sort((a, b) => a.y - b.y).forEach(q => { const i = grow({...q, kind: pick(L), s: season}); if (still.matches) { i.size = 1; put(i); } });
};

// ---- snow lying on the ground, with holes where it has been dug
const snowTop = x => land(x) - 3 + Math.sin(x / 23) * 1.2 + Math.sin(x / 9.7) * .7;
const paintSnow = () => {
  const g = cover.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); dirty = false; if (season !== 'winter') return;
  g.translate(half(), 0); const T = now(), size = h => h.r * Math.min(1, Math.max(0, (h.end - T) / 14)), ledge = P.t + 8;
  const sheet = () => { g.beginPath(); g.moveTo(-half(), H); for (let x = -half(); x <= half() + 6; x += 6) g.lineTo(x, snowTop(x)); g.lineTo(half(), H); g.closePath(); };
  const f = g.createLinearGradient(0, LEDGE, 0, H); f.addColorStop(0, '#fbfdfe'); f.addColorStop(1, '#dbe6f0'); g.fillStyle = f; sheet(); g.fill();
  g.save(); sheet(); g.clip(); g.fillStyle = 'rgba(168,190,212,.22)';
  for (const [d, k] of [[80, 0], [190, 2], [320, 4]]) { g.beginPath(); g.moveTo(-half(), H); for (let x = -half(); x <= half() + 12; x += 12) g.lineTo(x, land(x) + d + 13 * Math.sin(x / 130 + k)); g.lineTo(half(), H); g.fill(); }
  g.fillStyle = '#c3d3e2'; for (const h of holes) { g.beginPath(); g.arc(h.x, h.y + 1.5, size(h) + 3, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; for (const h of holes) { const s = size(h); if (s > 4) for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(h.x + Math.cos(h.a + k * 1.3) * (s + 4), h.y + Math.sin(h.a + k * 1.3) * (s + 3), 2 + (k * 7 + h.a * 3) % 2.4, 0, 7); g.fill(); } }
  g.restore();
  g.clearRect(P.l, ledge, P.r - P.l, P.b - ledge);         // nothing lies over the text; only a cap along the top edge
  g.fillStyle = '#f4f8fb'; g.beginPath(); g.moveTo(P.l - 2, P.t + 2); for (let x = P.l; x < P.r; x += 13) g.quadraticCurveTo(x + 6.5, P.t + 13 + Math.sin(x) * 3, Math.min(P.r + 2, x + 13), P.t + 7); g.lineTo(P.r + 2, P.t + 2); g.fill();
  g.globalCompositeOperation = 'destination-out'; for (const h of holes) { const s = size(h); if (s < 1) continue; g.beginPath(); for (let k = 0; k <= 14; k++) { const a = k / 14 * Math.PI * 2, r = s * (1 + .13 * Math.sin(a * 3 + h.a) + .07 * Math.sin(a * 5 + h.a * 2)); g.lineTo(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r); } g.fill(); }
  g.globalCompositeOperation = 'source-over';
};
const snowAt = (x, y) => season === 'winter' && y > snowTop(x) - 6 && !(x > P.l && x < P.r && y > P.t + 16 && y < P.b);
const dig = (x, y) => {
  const T = now(); let near = holes.find(h => Math.hypot(h.x - x, h.y - y) < 9);
  if (near) { near.end = T + 50; near.r = Math.min(21, near.r + 1.2); } else { holes.push(near = {x, y, r: rnd(12, 16), end: T + 50, a: rnd(0, 6)}); if (holes.length > 170) holes.shift(); }
  for (let k = 0; k < 4; k++) spray.push({x: x + rnd(-8, 8), y: y - 4, vx: rnd(-90, 90), vy: rnd(-150, -50), t: 0, r: rnd(1.5, 3.6), c: '#fff'});
  if (!items.some(i => i.kind === 'grass' && Math.hypot(i.x - x, i.y - y - 6) < 27)) {      // there is grass under the snow
    const gy = Math.max(land(x) + 9, y + 6), i = add('grass', x, gy, {size: still.matches ? 1 : .2, grown: false, under: near}); lay(i);
  }
  dirty = true;
};

// ---- setting up a season
const fit = () => {
  const r = box.getBoundingClientRect(), p = panel.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; P = {l: p.x - r.x - W / 2, r: p.right - r.x - W / 2, t: p.y - r.y, b: p.bottom - r.y};
  for (const c of [cover, life]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  stage.setAttribute('transform', `translate(${half()} 0)`); fill();
};
const fill = () => {
  if (!W || !season) return; const L = LOOK[season]; items.slice().forEach(drop); holes = []; spray = []; wild.foods = []; blades = []; bits = []; flies = [];
  const n = Math.min(420, Math.round(W * (H - LEDGE) / 1900));
  if (season !== 'winter') for (let k = 0; k < n; k++) { const x = rnd(-half(), half()), y = rnd(land(x) + 8, H + 6); if (!inPanel(x, y, 3)) blades.push({x, y, h: rnd(7, 17) * (season === 'summer' ? 1.55 : 1) * (.8 + (y - LEDGE) / H * .6), c: pick(L.blade), n: pick([[[-4, .75], [0, 1], [4, .8]], [[-3, .9], [2, 1]], [[-6, .6], [-3, .95], [1, .75], [4, 1], [7, .55]], [[-7, .7], [0, .6], [6, .85]]]), b: 0, v: 0, w: rnd(0, 6)}); }
  blades.sort((a, b) => a.y - b.y);
  const spots = TREES.filter(t => Math.abs(t[0]) < half() + 40 && t[2] >= 0), lie = season === 'fall' ? Math.min(150, W / 9) : season === 'spring' ? Math.min(50, W / 26) : 0;
  for (let k = 0; k < lie; k++) { const t = spots.length && Math.random() < .6 ? pick(spots) : null, x = t ? t[0] + rnd(-55, 55) : rnd(-half(), half()), y = t ? land(x) + rnd(9, 40) : rnd(land(x) + 8, H - 6); if (ground(x, y)) bits.push(leaf(x, y, true)); }
  for (let k = 0; k < Math.round(L.n * Math.min(1.3, W / 1300 + .25)); k++) bits.push(season === 'winter' ? flake(rnd(0, H)) : leaf(rnd(-half(), half()), rnd(-20, LEDGE), false));
  if (season === 'summer') for (let k = 0; k < (W < 800 ? 2 : 4); k++) flies.push({x: rnd(-half(), half()), y: rnd(LEDGE - 60, LEDGE + 60), a: rnd(0, 6), c: pick(['#e08a2c', '#f1c94a', '#ffffff']), s: rnd(0, 6)});
  plant(); dirty = true; if (still.matches) { paintSnow(); paint(0, 0); }
};
const leaf = (x, y, lying) => ({k: 'leaf', x, y, lying, c: pick(LOOK[season].fly), r: season === 'fall' ? rnd(3.4, 5.4) : rnd(2, 3.2), a: rnd(0, 6), va: rnd(-2, 2), vx: 0, vy: 0, s: rnd(0, 6), land: 0});
const flake = y => ({k: 'flake', x: rnd(-half(), half()), y, r: rnd(1, 2.9), vx: 0, vy: 0, s: rnd(0, 6)});
let chosen = '';
const fade = (from, to) => { if (!still.matches) for (const e of [cover, life, picks]) e.animate([{opacity: from}, {opacity: to}], {duration: 420, easing: 'ease-in-out', fill: 'forwards'}); };
// the picture fades across slowly; what lies on it fades out, changes, and fades in again
const set = (name, quick) => {
  if (name === chosen) return; const slow = !quick && !still.matches; chosen = name; box.dataset.season = name;
  const v = document.createElement('div'); v.className = 'view ' + name; views.append(v);
  const alone = () => { while (views.contains(v) && views.firstChild !== v) views.firstChild.remove(); };
  buttons.forEach(b => b.setAttribute('aria-pressed', b.value === name));
  const swap = () => { season = wild.season = name; fill(); };
  if (!slow) { alone(); swap(); return; }
  v.animate([{opacity: 0}, {opacity: 1}], {duration: 1300, easing: 'ease-in-out'}).onfinish = alone;
  digging = null; fade(1, 0); setTimeout(() => { if (chosen !== name) return; swap(); fade(0, 1); }, 430);
};

// ---- the four small buttons: flower, sun, maple leaf, snowflake
const SIGN = {
  spring: `<g fill="currentColor">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="12" cy="6.3" rx="3.5" ry="4.3" transform="rotate(${a} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="2.7" fill="#fff"/>`,
  summer: `<circle cx="12" cy="12" r="4.6" fill="currentColor"/><path d="${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const c = Math.cos(a / 57.2958), n = Math.sin(a / 57.2958); return `M${(12 + c * 7).toFixed(1)} ${(12 + n * 7).toFixed(1)}L${(12 + c * 10.2).toFixed(1)} ${(12 + n * 10.2).toFixed(1)}`; }).join('')}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  fall: '<path fill="currentColor" stroke="currentColor" stroke-width=".6" stroke-linejoin="round" d="M12 1.500L14 5.300L16.2 4.200L15.3 9.300L18.2 6.500L18.9 8.400L22 7.900L20.9 11L22.5 12.100L17.2 16.200L17.8 18.200L12.7 17.400V22.500H11.300V17.400L6.2 18.200L6.8 16.200L1.5 12.100L3.1 11L2 7.900L5.1 8.400L5.8 6.500L8.7 9.300L7.8 4.200L10 5.300Z"/>',
  winter: `<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${[0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a} 12 12)" d="M12 12V2M9.2 3.900L12 6.500L14.8 3.9"/>`).join('')}</g>`};
const bar = document.createElement('div'); bar.className = 'seasons'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Season in the picture');
const buttons = ['spring', 'summer', 'fall', 'winter'].map(n => { const b = document.createElement('button'), t = n[0].toUpperCase() + n.slice(1); b.type = 'button'; b.value = n; b.title = `${t}: ${HINT[n]}`; b.setAttribute('aria-label', t); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${SIGN[n]}</svg>`; b.addEventListener('click', () => set(n)); bar.append(b); return b; });
box.append(bar);

// ---- movement
const shake = (t, i) => {
  if (shaken[i] > now() - .9) return; shaken[i] = now(); const top = land(t[0]) - t[1] * .8, n = season === 'fall' ? 7 : season === 'spring' ? 6 : season === 'winter' ? 9 : 3;
  if (t[2] < 0 && season !== 'winter') return;
  for (let k = 0; k < n; k++) { const x = t[0] + rnd(-.3, .3) * t[1], y = top + rnd(0, .4) * t[1];
    if (season === 'winter') spray.push({x, y, vx: rnd(-20, 20), vy: rnd(0, 30), t: 0, r: rnd(1.5, 4), c: '#fff'});
    else { const l = leaf(x, y, false); l.gone = true; if (season === 'summer') { l.c = pick(['#5b9649', '#74ac5c']); l.r = 3; } bits.push(l); } }
};
const paint = (T, dt) => {
  const g = life.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.translate(half(), 0); g.save();
  g.beginPath(); g.rect(-half(), 0, W, H); g.rect(P.l, P.t + 9, P.r - P.l, P.b - P.t - 9); g.clip('evenodd');         // never over the text
  const mv = Math.hypot(mouse.vx, mouse.vy), fresh = T - mouse.t < .15;
  g.lineCap = 'round'; g.lineWidth = 1.7;
  for (const b of blades) {
    const dx = b.x - mouse.x, dy = b.y - b.h * .5 - mouse.y, d = Math.hypot(dx, dy), push = fresh && d < 46 ? (1 - d / 46) * (dx < 0 ? -1 : 1) * 1.25 : 0;
    b.v += ((push + Math.sin(T * 1.3 + b.x / 60 + b.w * .2) * .1 - b.b) * 60 - b.v * 7) * dt; b.b += b.v * dt;
    g.strokeStyle = b.c; g.beginPath();
    for (const [o, k] of b.n) { const a = b.b + o * .075, h = b.h * k; g.moveTo(b.x + o * .25, b.y); g.quadraticCurveTo(b.x + o * .3, b.y - h * .6, b.x + Math.sin(a) * h, b.y - Math.cos(a) * h); }
    g.stroke();
  }
  bits = bits.filter(p => {
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
    if (fresh && d < 42 && mv > 30) { const f = (1 - d / 42) * dt * 9; p.vx += (mouse.vx * .5 + dx * 3) * f; p.vy += (mouse.vy * .35 - (p.k === 'leaf' ? 130 : 20)) * f; if (p.lying) { p.lying = false; p.land = 0; } }
    if (p.k === 'flake') {
      p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 1.6 * dt; p.x += (Math.sin(T * .7 + p.s) * 9 + 6 + p.vx) * dt; p.y += (18 + p.r * 13 + p.vy) * dt;
      if (p.y > land(p.x) + 6 + p.s * 40 || p.y > H) Object.assign(p, flake(-6)); if (p.x > half() + 8) p.x = -half() - 6; if (p.x < -half() - 8) p.x = half() + 6;
      g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); return true;
    }
    if (!p.lying) {
      p.vx *= 1 - 1.5 * dt; p.vy *= 1 - 1.5 * dt; p.x += (Math.sin(T * 1.5 + p.s) * 24 + 8 + p.vx) * dt; p.y += (24 + p.r * 3 + Math.cos(T * 3 + p.s * 2) * 8 + p.vy) * dt; p.a += (p.va + p.vx * .03) * dt;
      p.land = p.land || land(p.x) + 10 + p.s / 6 * Math.max(20, H - land(p.x) - 24); const floor = p.x > P.l - 4 && p.x < P.r + 4 && p.land < P.b ? P.t + 5 : p.land;
      if (p.y > floor && p.vy > -8) { p.y = floor; p.lying = true; p.t = T; p.vx = p.vy = 0; }
      if (p.x > half() + 12) { p.x = -half() - 10; p.land = 0; } else if (p.x < -half() - 12) { p.x = half() + 10; p.land = 0; }
    }
    let o = 1; if (p.lying && p.t) { o = Math.min(1, Math.max(0, (p.t + 16 - T) / 4)); if (o <= 0) { if (p.gone || bits.length > 220) return false; Object.assign(p, leaf(rnd(-half(), half()), -12, false)); return true; } }
    g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, p.lying ? .62 : .55 + .45 * Math.abs(Math.cos(T * 2 + p.s))); g.globalAlpha = o; g.fillStyle = p.c; g.beginPath();
    if (season === 'fall') { const r = p.r; g.moveTo(-r * 1.25, 0); g.quadraticCurveTo(-r * .3, -r * 1.05, r * 1.2, 0); g.quadraticCurveTo(-r * .3, r * 1.05, -r * 1.25, 0); g.fill(); g.strokeStyle = 'rgba(70,30,20,.45)'; g.lineWidth = .7; g.beginPath(); g.moveTo(-r * 1.7, 0); g.lineTo(r, 0); g.stroke(); }
    else { g.ellipse(0, 0, p.r * 1.25, p.r * .8, 0, 0, 7); g.fill(); }
    g.restore(); return true;
  });
  for (const f of flies) {
    const dx = f.x - mouse.x, dy = f.y - mouse.y, d = Math.hypot(dx, dy); f.a += (Math.sin(T * .9 + f.s) * 1.6 + Math.sin(T * 2.3 + f.s * 2)) * dt; const fast = fresh && d < 70 ? 130 : 34; if (fast > 40) f.a = Math.atan2(dy, dx);
    f.x += Math.cos(f.a) * fast * dt; f.y += (Math.sin(f.a) * fast * .6 + (f.y > LEDGE + 90 ? -20 : f.y < LEDGE - 130 ? 20 : 0) + Math.sin(T * 9 + f.s) * 14) * dt; if (Math.abs(f.x) > half() + 20) { f.x = -Math.sign(f.x) * (half() + 15); }
    const w = .25 + .75 * Math.abs(Math.sin(T * 11 + f.s)); g.save(); g.translate(f.x, f.y); g.rotate(Math.cos(f.a) * .3); g.fillStyle = f.c; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 3.6 * w, -1.6, 4 * w, 4.2, k * .4, 0, 7); g.ellipse(k * 2.8 * w, 3, 2.8 * w, 2.8, 0, 0, 7); g.fill(); } g.fillStyle = '#33261f'; g.fillRect(-.7, -4, 1.4, 8.5); g.restore();
  }
  spray = spray.filter(p => { p.t += dt; p.vy += 330 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > .9) return false; g.globalAlpha = Math.min(1, (.9 - p.t) * 3); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); return true; }); g.globalAlpha = 1;
  g.restore();
};
const loop = ms => {
  if (still.matches) return; requestAnimationFrame(loop); if (!box.offsetWidth || !P) { was = 0; return; }
  const T = ms / 1000; if (T - was < .024) return; const dt = Math.min(.05, T - (was || T)); was = T;
  paint(T, dt); mouse.vx *= 1 - 5 * dt; mouse.vy *= 1 - 5 * dt;
  for (const i of items.slice()) {
    if (i.size < 1 && i !== wild.held) { i.size = Math.min(1, i.size + dt * 2.4); put(i); }
    if (i !== wild.held && (i.fade && T > i.fade || i.under && T > i.under.end - 6)) drop(i);
  }
  const before = holes.length; holes = holes.filter(h => h.end > T); if (before !== holes.length || holes.some(h => h.end - T < 14) && T - drawn > .15) dirty = true;
  if (dirty) { paintSnow(); drawn = T; }
};
box.addEventListener('pointermove', e => {
  const [x, y] = at(e), T = now(), k = Math.max(.012, T - mouse.t); if (T - mouse.t < .2) { mouse.vx = mouse.vx * .5 + Math.max(-900, Math.min(900, (x - mouse.x) / k)) * .5; mouse.vy = mouse.vy * .5 + Math.max(-900, Math.min(900, (y - mouse.y) / k)) * .5; } mouse.x = x; mouse.y = y; mouse.t = T;
  const text = e.target.closest('.in,.seasons');
  if (!still.matches && !text) TREES.forEach((t, i) => { if (Math.abs(x - t[0]) < t[1] * .3 && y < land(t[0]) - t[1] * .15 && y > land(t[0]) - t[1]) shake(t, i); });
  if (digging) { if (!(e.buttons & 1)) digging = null; else { const n = Math.max(1, Math.round(Math.hypot(x - digging[0], y - digging[1]) / 9)); for (let j = 1; j <= n; j++) { const u = digging[0] + (x - digging[0]) * j / n, v = digging[1] + (y - digging[1]) * j / n; if (snowAt(u, v)) dig(u, v); } digging = [x, y]; if (still.matches) paintSnow(); } }
  box.classList.toggle('snowy', !text && !wild.held && snowAt(x, y));
});
box.addEventListener('pointerdown', e => {
  if (e.button || wild.held || e.target.closest('a,button,.seasons') || !P) return; const [x, y] = at(e); if (!snowAt(x, y) || wild.over && wild.over(x, y)) return;
  if (e.pointerType === 'mouse') e.preventDefault(); digging = [x, y]; dig(x, y); if (still.matches) paintSnow();
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => digging = null);
const sized = new ResizeObserver(() => { const r = panel.getBoundingClientRect(); if (box.offsetWidth && (!P || Math.abs(box.offsetWidth - W) > 1 || Math.abs(box.offsetHeight - H) > 1 || Math.abs(r.height - P.b + P.t) > 1 || Math.abs(r.width - P.r + P.l) > 1)) fit(); }); sized.observe(box); sized.observe(panel);
set(today(), true); fit(); still.addEventListener('change', () => { fill(); requestAnimationFrame(loop); }); requestAnimationFrame(loop);
}
