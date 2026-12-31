// The white-tailed deer on the Contact page. It walks in over the meadow, steps onto the top of the email panel,
// grazes there, and walks on; the next time it crosses the meadow below the panel, and so on in turn. It looks up when the mouse comes near and enjoys being petted
// (stroke it with the mouse, or tap or hold it). After five seconds of petting it looks at the visitor,
// runs off, and comes back with a fawn. In the middle of the page they turn to face each other, and both can be petted.
// If nobody pets the fawn, the mother nuzzles it and looks at the visitor, to show how much it likes that.
// It also comes for flowers, apples and grass that are held out to it or left on the ground (see seasons.js).
// Visitors who ask their device for less motion see it standing still.
if (!document.querySelector('[data-ed-x]')) for (const box of document.querySelectorAll('.mail')) {
const LEDGE = 350, SIZE = 1.22, PACE = 46, STRIDE = 74, STANCE = .64;       // walking pace in px a second, stride in px
const FOND = 5, BEHIND = 134;                                                // seconds of petting before the fawn comes; how far behind it walks
const ridge = x => { const a = Math.max(0, Math.abs(x) - 330); return LEDGE + 70 * (1 - Math.exp(-((a / 330) ** 2))) + 8 * Math.sin(a / 75) * Math.min(1, a / 200); };   // same slope as scene.svg
const NS = 'http://www.w3.org/2000/svg', el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
// two paths: 0 is over the top of the panel, 1 is through the meadow below it (seasons.js says where that is)
let path = 0; const path0 = ridge, path1 = x => box.wild ? box.wild.low(x) : ridge(x), land = x => path ? path1(x) : ridge(x);
const svg = el('svg', {class: 'scene', 'aria-hidden': 'true'}, box), base = el('g', {}, svg), mid = el('g', {}, base);
const lower = el('svg', {class: 'scene lower', 'aria-hidden': 'true'}, box), field = el('g', {}, lower), tufts = el('path', {class: 'tufts', fill: 'none', stroke: 'var(--edge)', 'stroke-width': 1.8, 'stroke-linecap': 'round'}, field);
const take = p => { path = box.wild ? p : 0; if (path) field.prepend(mid); else base.prepend(mid); };
const rnd = (a, b) => a + Math.random() * (b - a), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const half = () => box.clientWidth / 2, edge = () => path ? Math.max(half() * .72, Math.min(300, half() - 34)) : Math.min(300, half() - 34);      // half the window; how far from the middle it grazes
const still = matchMedia('(prefers-reduced-motion:reduce)');
let hearts = [];
const joint = (ax, ay, bx, by, l1, l2, side) => { let dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .05), a = Math.atan2(dy, dx), k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))); return [ax + l1 * Math.cos(a + side * k), ay + l1 * Math.sin(a + side * k)]; };
const outline = (p, w) => {
  const L = [], R = [];
  p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / h * w[i], ny = (b[0] - a[0]) / h * w[i]; L.push([q[0] + nx, q[1] + ny]); R.unshift([q[0] - nx, q[1] - ny]); });
  const f = q => q[0].toFixed(1) + ' ' + q[1].toFixed(1), side = s => { let o = ''; for (let i = 1; i < s.length - 1; i++) o += `Q${f(s[i])} ${f([(s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2])}`; return o + 'L' + f(s[s.length - 1]); };
  return `M${f(L[0])}${side(L)}L${f(R[0])}${side(R)}Z`;
};
const HIP = [-21, -50], SHOULDER = [20, -46];
// the bounding run of a white-tailed deer, one leg at a time: when (0 is the hoof touching down), then the angle of each part of the leg
// in degrees, forward of straight down: upper leg, lower leg, cannon bone, foot. The hoof is on the ground until PUSH.
const PUSH = .28, BOUND = [
  {bone: [17, 18, 17, 5], keys: [[0, 58, -14, 30, 24], [.14, 36, -42, 5, 18], [.28, 2, -48, -28, -22], [.42, 6, -78, -44, -84], [.6, 54, -74, 14, -52], [.82, 78, -30, 46, 10]]},          // hind: hock and knee fold and open together
  {bone: [13, 16.5, 14, 5], keys: [[0, 6, 36, 31, 38], [.14, -24, 6, 2, 26], [.28, -46, -26, -32, -16], [.42, -42, -16, -92, -118], [.62, -14, 46, -72, -96], [.82, 12, 64, 18, -8]]}];        // front: the wrist folds back
const smooth = (keys, p, c) => {                               // a smooth curve through the positions, going round for ever
  const n = keys.length; let i = n - 1; while (i > 0 && keys[i][0] > p) i--;
  const at = j => [keys[(j + n) % n][0] + Math.floor(j / n), keys[(j + n) % n][c]], [a, b, e, g] = [at(i - 1), at(i), at(i + 1), at(i + 2)], h = e[0] - b[0], t = (p - b[0]) / h, m = (e[1] - a[1]) / (e[0] - a[0]) * h, o = (g[1] - b[1]) / (g[0] - b[0]) * h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m + (3 * t2 - 2 * t3) * e[1] + (t3 - t2) * o;
};

// one animal: its drawing, how it steps, and how it holds itself
const animal = young => {
const s = SIZE * (young ? .62 : 1), FUR = young ? '#a9683f' : 'var(--fur)', DARK = young ? '#875231' : 'var(--fur2)', PALE = young ? '#f8ecdc' : '#f0e6d8', WHITE = '#fbf8f2', sink = 5;
const shade = el('ellipse', {ry: 4, rx: young ? 25 : 40, fill: '#26361f', opacity: .25}, mid), deer = el('g', {class: young ? 'fawn' : 'deer'}, mid);
const far = [el('g', {}, deer), el('g', {}, deer)], tail = el('g', {}, deer);
const rump = el('ellipse', {fill: DARK, cy: -49, ry: 14}, deer), body = el('g', {}, deer), near = [el('g', {}, deer), el('g', {}, deer)], chest = el('path', {fill: FUR}, deer), neck = el('path', {fill: FUR}, deer), bib = el('path', {fill: WHITE}, deer), head = el('g', {}, deer), front = el('g', {visibility: 'hidden', class: 'front'}, deer);
// the tail that gives the white-tailed deer its name: brown above, white below, and raised like a flag when it runs
tail.innerHTML = `<path fill="${WHITE}" d="M-28 -60C-36 -61 -42 -52 -41 -38.500C-36.5 -36.5 -32 -41 -29.5 -50Z"/><path data-brown fill="${FUR}" d="M-28 -60C-36 -61 -42 -52 -41 -40C-38 -41 -35 -45 -32 -52Z"/>`;
const brown = tail.querySelector('[data-brown]');
body.innerHTML = `<path fill="${FUR}" d="M-33 -53C-31 -61 -23 -64 -13 -62.500C-4 -61 4 -61 12 -63C20 -65 28 -62 31 -54C33 -47 30 -39 24 -35C16 -31.5 4 -31 -6 -33C-12 -34.5 -17 -36 -22 -36C-30 -37 -35 -45 -33 -53Z"/><path fill="${PALE}" d="M22 -34.200C14 -31.5 4 -31 -6 -33C-11 -34 -15 -35.5 -18 -36C-6 -38 12 -38 22 -34.200Z"/><path fill="#fbf3e6" d="M-33.5 -51C-35 -46 -33 -41 -29 -38C-29 -43 -30 -48 -33.5 -51Z"/>${young ? `<g fill="${PALE}">${[[-24,-57],[-17,-58],[-10,-57],[-2,-57],[6,-58],[-20,-51],[-12,-51],[-4,-52],[4,-52],[-25,-49],[-15,-45],[-7,-46],[1,-46]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.35"/>`).join('')}</g>` : ''}`;
head.innerHTML = `<path data-ear fill="${DARK}" d="M-3 -4C-9 -12 -15 -13 -17 -11C-15 -6 -9 -2 -3 -1Z"/><path fill="${FUR}" d="M-6 1C-6 -6 1 -8 6 -5C11 -2 16 0 20 1.500C23 2.5 23 6.5 19.5 7C14 8 9 8 5 8C-1 9 -6 7 -6 1Z"/><path fill="${PALE}" d="M10 7.800C14 8 17 7.5 19.5 7C21.5 6.7 22.3 5.2 22 3.900C18 4 13 5 10 7.800Z"/><g data-ear><path fill="${FUR}" d="M-2 -4C-8 -10 -15 -10 -18 -7C-15 -2 -8 1 -2 0Z"/><path fill="${PALE}" d="M-4 -3.500C-8 -7.5 -13 -8 -15.5 -6.700C-13 -3 -8 -1.3 -4 -1.500Z"/></g><path fill="${WHITE}" d="M15.3 -.6L18 .6C17 2.5 16.6 5 17 7.600L14.3 7.800C13.9 5 14.3 2 15.3 -.6Z"/><ellipse cx="21" cy="3.1" rx="2.3" ry="2" fill="#1f1512"/><ellipse cx="6.5" cy="-.7" rx="2.4" ry="2.1" fill="#e6d8c5"/><circle cx="6.5" cy="-.8" r="1.5" fill="#1d120e" data-eye/><path data-shut d="M4.3 -1.300Q6.5 1.2 8.8 -.6" fill="none" stroke="#1d120e" stroke-width="1.2" stroke-linecap="round" visibility="hidden"/>`;
// the face seen from the front, for when it looks at the visitor
const ear = `<path fill="${FUR}" d="M-5 -3C-11 -10 -20 -12 -24 -9C-21 -2 -13 2 -6 1Z"/><path fill="${PALE}" d="M-9 -3.5C-13 -7.5 -18 -9 -21 -8C-18 -3.5 -13 -1 -9 -1Z"/>`, look1 = '<ellipse cx="-5.3" cy="1" rx="2.6" ry="2.5" fill="#e6d8c5"/><g data-blink><circle cx="-5.3" cy="1" r="1.9" fill="#1d120e"/><circle cx="-4.7" cy=".3" r=".55" fill="#fff"/></g>';
const both = t => t + `<g transform="scale(-1 1)">${t}</g>`;
front.innerHTML = both(ear) + `<path fill="${FUR}" d="M0 -9C6 -9 9.5 -4 8.5 1C7.5 6 5.5 9 5 13C4.5 18 -4.5 18 -5 13C-5.5 9 -7.5 6 -8.5 1C-9.5 -4 -6 -9 0 -9Z"/><path fill="${WHITE}" d="M0 8.500C3.5 8.3 5.2 10.5 4.9 13.500C4.3 17.6 -4.3 17.6 -4.9 13.500C-5.2 10.5 -3.5 8.3 0 8.500Z"/>` + both(look1) + '<ellipse cx="0" cy="11.3" rx="2.7" ry="1.8" fill="#2a1a14"/><path d="M0 13V14.400M-2.3 14.800Q0 16.3 2.3 14.8" fill="none" stroke="#2a1a14" stroke-width=".7" stroke-linecap="round"/>';
const ears = [...head.querySelectorAll('[data-ear]')], eye = head.querySelector('[data-eye]'), shut = head.querySelector('[data-shut]'), lids = [...front.querySelectorAll('[data-blink]')];
// one leg: a tapered outline through its joints, and a hoof
const legs = [[far[0], 0, DARK], [far[1], 1, DARK], [near[0], 0, FUR], [near[1], 1, FUR]].map(([g, front, c], i) => ({front, near: i > 1, u0: 0, skin: el('path', {fill: c}, g), hoof: el('path', {fill: '#2e1e18'}, g), x: 0, y: 0}));
// beats of a real walk: hind foot, front foot on the same side, then the other side. Running: both hind feet, then both front feet
[.5, .25, 0, .75].forEach((b, i) => legs[i].walk = b); [.07, .53, 0, .45].forEach((b, i) => legs[i].run = b);
const rest = l => l.front ? 21 : -24;
const me = {young, dir: 1, x: -100, v: 0, goal: 0, top: 0, pose: 0, look: 0, joy: 0, gaze: 0, run: 0, hand: null, y: 0, hx: 0, hy: 0, s, running: false, want: 1, turn: null, chew: 0, mx: 0, my: 0, hop: 0};
let phase = 0, flick = 0, lastHeart = 0;
me.show = on => { deer.style.display = shade.style.display = on ? '' : 'none'; };
me.plant = () => { me.v = 0; me.turn = null; me.want = me.dir; legs.forEach(l => { l.x = me.x + me.dir * s * (rest(l) + (l === legs[2] ? -6 : l === legs[1] ? 4 : 0)); l.swing = -1; l.bend = 0; l.up = 0; l.was = 0; }); };
me.move = dt => {
  if (me.turn !== null) { me.v = 0; return; }
  // the pace eases in and out; the steps are shorter when the head is down
  const {dir, goal, top} = me, k = s / SIZE, gap = (goal - me.x) * dir, fast = me.running;
  const want = gap <= 0 ? 0 : fast ? top : Math.min(top, 7 + gap * 1.4);
  me.v += Math.max(-(fast ? 400 : Math.max(70, me.v * 1.3)) * dt, Math.min((fast ? 420 : Math.max(45, top * .8)) * dt, want - me.v)); if (me.v < .3 && !want) me.v = 0;
  const v = me.v, gallop = v > 150, pace = PACE * Math.max(1, k * 1.2), full = (gallop ? 206 : STRIDE * (1 + Math.max(0, v - PACE) / 110)) * k, on = gallop ? .3 : STANCE - Math.min(.14, Math.max(0, v - PACE) / 500);
  const rate = v ? Math.max(.42, v / (full * (.35 + .65 * Math.min(1, v / pace)))) : 0;
  me.run += ((gallop ? 1 : 0) - me.run) * Math.min(1, dt * 7);
  me.x += dir * v * dt; phase = (phase + rate * dt) % 1;
  for (const l of legs) {
    const p = (phase + (gallop ? l.run : l.walk)) % 1, home = me.x + dir * s * rest(l), late = (home - l.x) * dir;
    if (l.swing < 0) {                                    // on the ground: the hoof does not slide
      const busy = legs.some(q => q !== l && q.front === l.front && q.swing >= 0);
      if (v && p > on && l.was <= on || v && late > (busy ? 40 : 28) * k || !v && Math.abs(late) > 9 * k && legs.every(q => q.swing < 0)) { l.swing = 0; l.from = l.x; l.time = v ? Math.min(.6, (1 - on) / rate) : .4; }
    } else {
      l.swing += dt / l.time; const t = Math.min(1, l.swing), e = ease(t);
      l.x = mix(l.from, home + dir * v * Math.max(0, 1 - t) * l.time + dir * v / (rate || 1) * on / 2, e);
      l.up = Math.sin(Math.PI * Math.pow(t, .8)) * (4 + 4 * Math.min(1, v / pace) + 9 * me.run) * (young ? .75 : 1); l.bend = Math.sin(Math.PI * Math.pow(t, .7));
      if (t >= 1) { l.swing = -1; l.up = l.bend = 0; }
    }
    l.was = p;
  }
};
me.draw = now => {
  const {dir, x, v, pose, look, joy, hand, run} = me, T = me.turn, theta = T === null ? 0 : Math.PI * ease(Math.max(0, Math.min(1, (T - .06) / .88))), flipped = T !== null && T >= .5, sg = flipped ? -1 : 1, f = Math.max(.001, Math.abs(Math.cos(theta))), sn = Math.sin(theta), gaze = T === null ? me.gaze : Math.max(me.gaze, Math.sin(Math.PI * ease(Math.min(1, T * 1.12)))),  moving = Math.min(1, v / PACE) * (1 - run), a = x - dir * 24 * s * Math.max(.3, f), b = x + dir * 21 * s * Math.max(.3, f), ya = land(a), yb = land(b);
  const y = (ya + yb) / 2 + sink, tilt = Math.atan2(yb - ya, (b - a) * dir) * (1 - run * .6) - Math.sin(phase * 2 * Math.PI - .3) * .1 * run, stretch = 1 + .05 * run * Math.cos(2 * Math.PI * (phase - .42)), bob = Math.sin(phase * 4 * Math.PI) * .9 * moving + pose * 1.5 + Math.sin(now * 5) * .5 * joy - (3 + 3.5 * Math.cos(2 * Math.PI * (phase - .92)) + 1.6 * Math.cos(4 * Math.PI * (phase - .41))) * run, co = Math.cos(tilt), si = Math.sin(tilt);
  deer.setAttribute('transform', `translate(${x.toFixed(2)} ${(y - me.hop).toFixed(2)}) scale(${dir * s} ${s})`);
  const turn = p => [p[0] * stretch * co - p[1] * si * .5, p[1] * co + p[0] * stretch * si + bob];             // the body leans with the slope, the feet stay on it
  const lean = `matrix(${co} ${si} ${-si * .5} ${co} 0 ${bob.toFixed(2)})`; body.setAttribute('transform', `${lean} scale(${(f * stretch).toFixed(3)} 1)`);
  // half way round it is seen from the front: the chest comes forward and hides the rest
  chest.style.display = rump.style.display = T === null ? 'none' : ''; if (T !== null) { const w = 13.5 * sn, c = 21 * f; rump.setAttribute('transform', lean); rump.setAttribute('cx', (-21 * f).toFixed(1)); rump.setAttribute('rx', (12.5 * sn).toFixed(1)); chest.setAttribute('transform', lean); chest.setAttribute('d', `M${c} -63C${c + w} -63 ${c + w * 1.05} -50 ${c + w * .9} -42C${c + w * .6} -33 ${c - w * .6} -33 ${c - w * .9} -42C${c - w * 1.05} -50 ${c - w} -63 ${c} -63Z`); }
  for (const l of legs) {
    // turning round: each leg takes three small steps in its own time, and the joints are swung round with the body
    const side = l.near === flipped ? 1 : -1; let foot = 0, lift = 0, u = 0;
    if (T !== null) { const own = Math.max(0, Math.min(1, (T - .04 - ((l.front ? 0 : 1) + (side > 0 ? 2 : 0)) * .07) / .74)) * 3, n = Math.min(2, Math.floor(own)), fr = Math.min(1, (own - n) / .72); foot = Math.PI * ease((n + ease(fr)) / 3); lift = Math.sin(Math.PI * fr) * 4.5; u = mix(l.u0, rest(l), Math.min(1, T * 2.5)); }
    const swing = (p, w) => { if (T === null) return p; const at = mix(theta, foot, w); return [sg * (p[0] * Math.cos(at) + side * 6.5 * Math.sin(at)), p[1]]; };
    const fx = T === null ? (l.x - x) * dir / s : u, fy = T === null ? (land(l.x) + sink - y - l.up) / s : (land(x) + sink - y) / s - lift, r = turn(l.front ? SHOULDER : HIP), lag = (fx - r[0]) * .012;
    // lower leg: upright under the body, folded back while the hoof is in the air
    const k = l.front ? -lag * .9 + l.bend * .95 : .14 + lag * 1.1 - l.bend * .3, fet = [fx - 1.6 + l.bend * -1.2, fy - 5], low = l.front ? 14 : 17;
    const mid = [fet[0] + Math.sin(k) * low * (l.front ? 1 : -1) , fet[1] - Math.cos(k) * low];
    if (run > .02) {                                         // running: the leg follows BOUND, and blends in from the walk
      const {bone, keys} = BOUND[l.front], p = (phase + l.run) % 1, ang = [1, 2, 3, 4].map(c => smooth(keys, p, c) / 57.2958), q = [[0, 0]]; bone.forEach((len, i) => q.push([q[i][0] + Math.sin(ang[i]) * len, q[i][1] + Math.cos(ang[i]) * len]));
      const down = p < PUSH ? 1 : Math.max(0, 1 - Math.min(p - PUSH, 1 - p) / .09), soil = (land(x + dir * s * (r[0] + q[4][0])) + sink - y) / s, fit = mix(1, (soil - r[1]) / q[4][1], down * down * (3 - 2 * down)), w = q.map(j => [r[0] + j[0], r[1] + j[1] * Math.max(.7, Math.min(1.25, fit))]);
      const e0 = l.front ? joint(r[0], r[1], mid[0], mid[1], 13, 16.5, 1) : joint(r[0], r[1], mid[0], mid[1], 17, 18, -1), m = (u, v) => [mix(u[0], v[0], run), mix(u[1], v[1], run)], tip = m([fx, fy], w[4]), foot = -ang[3] * run * (1 - down);
      l.x = x + dir * s * w[4][0]; l.swing = -1; l.up = l.bend = 0;
      l.skin.setAttribute('d', outline([[r[0], r[1] - 3], m(e0, w[1]), m(mid, w[2]), m(fet, w[3]), [tip[0] + 2 * Math.sin(foot), tip[1] - 2 * Math.cos(foot)]], l.front ? [7.5, 5, 2.5, 1.7, 2] : [10.5, 8, 2.9, 1.8, 2]));
      l.hoof.setAttribute('d', 'M' + [[-2.2, -3], [1.8, -3], [3.6, 0], [-2.4, 0]].map(([u, v]) => `${(tip[0] + u * Math.cos(foot) - v * Math.sin(foot)).toFixed(1)} ${(tip[1] + u * Math.sin(foot) + v * Math.cos(foot)).toFixed(1)}`).join('L') + 'Z'); continue;
    }
    if (l.front) { const e = joint(r[0], r[1], mid[0], mid[1], 13, 16.5, 1); l.skin.setAttribute('d', outline([swing([r[0], r[1] - 3], 0), swing(e, .3), swing(mid, .75), swing(fet, 1), swing([fx, fy - 2], 1)], [7.5 - 2.5 * sn, 5 - sn, 2.5, 1.7, 2])); }
    else { const e = joint(r[0], r[1], mid[0], mid[1], 17, 18, -1); l.skin.setAttribute('d', outline([swing([r[0], r[1] - 3], 0), swing(e, .3), swing(mid, .75), swing(fet, 1), swing([fx, fy - 2], 1)], [10.5 - 4.5 * sn, 8 - 3 * sn, 2.9, 1.8, 2])); }
    const hx = swing([fx, fy], 1)[0], toe = T === null ? 3.6 : 2.4 + 1.2 * f; l.hoof.setAttribute('d', `M${(hx - 2.2).toFixed(1)} ${(fy - 3).toFixed(1)}L${(hx + 1.8).toFixed(1)} ${(fy - 3).toFixed(1)}L${(hx + toe).toFixed(1)} ${fy.toFixed(1)}L${(hx - 2.4).toFixed(1)} ${fy.toFixed(1)}Z`);
    if (T !== null) l.skin.style.fill = l.hoof.previousSibling ? `color-mix(in srgb, ${FUR} ${Math.round(100 * (l.near ? 1 - (l.front ? 0 : .5) * sn ** 6 : (l.front ? 1 : .5) * sn))}%, ${DARK})` : ''; else if (l.skin.style.fill) l.skin.style.fill = '';
  }
  // neck and head: up to look round, forward to walk, down to graze
  const e = ease(pose), nod = Math.sin(phase * 4 * Math.PI + .8) * .05 * moving, chew = me.chew > now ? Math.sin(now * 13) * .05 : pose > .9 ? Math.sin(now * 6) * .035 + Math.sin(now * 1.3) * .05 : 0;
  // while it is petted the neck leans towards the hand
  let to = 0; if (joy > .01 && hand) { const h = Math.atan2(hand.w + 52, Math.max(6, hand.u - 23)); to = Math.max(-.5, Math.min(.45, h + .6)) * joy * .55; }
  const na0 = to + Math.sin(now * 2.6) * .07 * joy + mix(mix(-.8, -1.12, look), .88, e) + nod + run * (.24 + .09 * Math.sin(phase * 2 * Math.PI + .6)), n0 = mix(young ? 25 : 33, young ? 31.5 : 34.5, e), na = Math.atan2(Math.sin(na0), Math.cos(na0) * f), n = n0 * Math.hypot(Math.sin(na0), Math.cos(na0) * f), o = turn([23 * f, -52]), hx = o[0] + Math.cos(na) * n, hy = o[1] + Math.sin(na) * n, ha = mix(mix(.42, .16, look), 1.2, e) - nod + chew - .12 * joy + Math.sin(now * 2.6 + 1) * .09 * joy - run * .16;
  const px = -Math.sin(na), py = Math.cos(na), t = turn([10 * f - 9 * sn, -62.5 + 3 * sn]), c = turn([26 * f + 7 * sn, -39 - 6 * sn]), c1 = turn([31 * f + 9 * sn, -50 - 4 * sn]), c2 = turn([12 * f - 7 * sn, -44 - 4 * sn]), q = (u, w) => `${(o[0] + Math.cos(na) * u + px * w).toFixed(1)} ${(o[1] + Math.sin(na) * u + py * w).toFixed(1)}`, pt = u => `${u[0].toFixed(1)} ${u[1].toFixed(1)}`;
  neck.setAttribute('d', `M${pt(t)}Q${q(mix(8, 13, e), mix(-9, -17, e))} ${q(n * .66, mix(-5.5, -6.5, e))}L${q(n + 2, -5)}L${q(n + 3, 5)}Q${q(n * .5, mix(6, 8.5, e))} ${pt(c1)}L${pt(c)}L${pt(c2)}Z`);
  bib.setAttribute('d', `M${q(n + 2, 4.9)}L${q(n - 1, 4.9)}Q${q(n * .7, 4.6)} ${q(n * .5, 4.4)}Q${q(n * .72, .6)} ${q(n + 2, -.5)}Z`);
  const big = young ? 1.2 : 1, facing = gaze > .5; head.setAttribute('visibility', facing ? 'hidden' : 'visible'); front.setAttribute('visibility', facing ? 'visible' : 'hidden');
  head.setAttribute('transform', `translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${(ha * 57.3).toFixed(1)}) scale(${(big * (1 - gaze)).toFixed(2)} ${big})`);
  front.setAttribute('transform', `translate(${(hx + 2 * f).toFixed(1)} ${(hy - 3).toFixed(1)}) rotate(${(Math.sin(now * 1.7) * 3).toFixed(1)}) scale(${(big * Math.max(.4, gaze * 2 - 1)).toFixed(2)} ${big})`);
  lids.forEach(q => q.setAttribute('transform', now % 1.7 < .13 ? 'translate(0 .9) scale(1 .12)' : ''));
  ears.forEach(q => q.setAttribute('transform', `rotate(${(-24 * joy).toFixed(1)} -2 -2)`)); eye.setAttribute('visibility', joy > .5 || facing ? 'hidden' : 'visible'); shut.setAttribute('visibility', joy > .5 && !facing ? 'visible' : 'hidden');

  me.y = y; me.hx = hx; me.hy = hy; me.mx = x + dir * s * (hx + Math.cos(ha) * 18 * big - Math.sin(ha) * 4); me.my = y + s * (hy + Math.sin(ha) * 18 * big + Math.cos(ha) * 4);
  const w = joy > .3 ? Math.sin(now * 13) * 13 * joy : flick > now ? Math.sin(now * 30) * 10 : 0;
  tail.setAttribute('transform', `${lean} scale(${f.toFixed(3)} 1) rotate(${(w + run * 128).toFixed(1)} -30 -56) translate(${(run * 7.5).toFixed(1)} ${(run * 14).toFixed(1)}) scale(${(1 + run * .25).toFixed(2)})`); brown.setAttribute('opacity', (1 - run).toFixed(2));
  shade.setAttribute('rx', ((young ? 25 : 40) * (.35 + .65 * f)).toFixed(1)); shade.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - 3).toFixed(1)}) rotate(${(tilt * dir * 57.3 * (1 - run)).toFixed(1)})`);
};
me.tick = (now, dt, down, up, joy, gaze) => {
  // turning round, in about a second and a half: body, neck, head and legs come round one after another
  if (me.turn === null && me.want !== me.dir && me.v < 6) { me.turn = 0; me.v = 0; legs.forEach(l => { l.u0 = (l.x - me.x) * me.dir / s; l.swing = -1; l.up = l.bend = 0; }); }
  if (me.turn !== null) {
    const before = me.turn; me.turn += dt / (young ? 1.25 : 1.55);
    if (before < .5 && me.turn >= .5) me.dir = me.want;
    if (me.turn >= 1) { me.turn = null; legs.forEach(l => { l.x = me.x + me.dir * s * rest(l); l.was = 0; }); }
  }
  me.pose += Math.max(-dt * .95, Math.min(dt * .8, down - me.pose)); me.look += (up - me.look) * Math.min(1, dt * 3);
  me.joy += (joy - me.joy) * Math.min(1, dt * 4); me.gaze += Math.max(-dt * 4.5, Math.min(dt * 4.5, gaze - me.gaze));
  if (Math.random() < dt * .12) flick = now + .6;
  if (joy && me.joy > .6 && now - lastHeart > (young ? .95 : .75)) { lastHeart = now; hearts.push({t: now, s: rnd(0, 6), k: young ? .75 : 1, x: me.x + me.dir * s * (me.hx - 4) + rnd(-10, 10), y: me.y + s * (me.hy - (young ? 14 : 24)), e: el('path', {class: 'heart', fill: '#b23a58', opacity: 0, d: 'M0 5C-8 -1 -6 -7 -2.5 -6.500C-1 -6.3 0 -5 0 -4C0 -5 1 -6.3 2.5 -6.500C6 -7 8 -1 0 5Z'}, mid)}); }
  if (me.pose > .45 && me.top > 30) me.v = Math.min(me.v, 4);                             // it lifts its head before setting off
  me.move(dt); me.draw(now);
};
// is the pointer on its body, neck or head?
me.feel = (px, py) => { const u = (px - me.x) * me.dir / s, w = (py - me.y) / s; me.hand = {u, w}; return w < 2 && (((u + 2) / 40) ** 2 + ((w + 46) / 23) ** 2 < 1 || Math.hypot(u - me.hx - 4, w - me.hy) < 23 || Math.hypot(u - (me.hx + 23) / 2, w - (me.hy - 52) / 2) < 15); };
return me;
};

const adult = animal(false), fawn = animal(true); fawn.show(false);
let state = 'walk', until = 0, stops = 0, was = 0, ready = false, alert = 0, petted = 0, fond = 0, family = false, held = false, stroke = 0, spot = null, calf = 'follow', calfUntil = 0, lastFeel = 0, way = 1, then = '', calling = false, loved = false, shown = 0, from = 0, coax = 0;     // way: the direction they are travelling in
const off = () => half() + 70 + (family ? BEHIND : 0);       // far enough to be out of sight
const enter = same => { if (!same) take(1 - path); calling = false; shown = 0; adult.dir = adult.x > 0 ? -1 : 1; adult.x = -adult.dir * (off() - 1); adult.plant(); way = adult.dir; fawn.dir = way; fawn.x = adult.x - adult.dir * BEHIND; fawn.plant(); stops = 0; until = 0; };
// with the fawn: walk to the middle, face each other for a while, then walk on
const together = now => {
  const spot = way * BEHIND / 2, there = Math.abs(adult.x - spot) < 6;
  if (state === 'walk' && Math.abs(adult.x) >= off() - 2) { if (!until) { until = now + (calling ? .5 : rnd(1.5, 4)); return; } enter(); adult.goal = way * BEHIND / 2; return; }
  if (!there && adult.dir !== way) { state = 'turn'; then = 'walk'; adult.want = way; return; }
  if (there && adult.dir === way && state !== 'walk') { state = 'turn'; then = 'greet'; adult.want = -way; stops = 0; return; }
  if (!there) { state = 'walk'; adult.goal = adult.x * way < spot * way ? spot : way * off(); until = 0; return; }
  if (state === 'walk') { state = 'turn'; then = 'greet'; adult.want = -way; stops = 0; return; }
  // nobody has petted the fawn yet: the mother shows how it is done
  if (!loved && shown < 2 && state !== 'show') { shown++; state = 'show'; from = now; until = now + 10.4; coax = adult.pose; return; }
  if (stops++ > 6) { state = 'turn'; then = 'walk'; adult.want = way; return; }
  if (state === 'graze') { state = Math.random() < .5 ? 'greet' : 'look'; until = now + rnd(2, 3.5); } else { state = 'graze'; until = now + rnd(4, 8); }
};
const next = now => {
  if (family) return together(now);
  const e = edge(), at = adult.x * adult.dir;
  if (state === 'walk') {
    if (Math.abs(adult.x) >= off() - 2) {                    // out of sight: come back in from that side a little later
      if (!until) { until = now + (calling ? .5 : rnd(1.5, 4)); return; }
      enter(); adult.goal = -adult.dir * rnd(.35, .75) * e; return;
    }
    state = 'graze'; until = now + rnd(5, 9); stops++;
  } else if (state === 'graze' && Math.random() < .4) { state = 'look'; until = now + rnd(1.8, 3.2); }
  else if (state === 'nibble') { state = 'graze'; until = now + rnd(4, 8); }
  else if (stops < 5 && at + 40 < e - 30) {                // a few steps along the panel, often with the head still down
    const g = Math.min(e - 36, at + rnd(30, 110)); adult.goal = g * adult.dir; state = g - at < 70 ? 'nibble' : 'walk'; stops++;
  } else { state = 'walk'; adult.goal = adult.dir * off(); until = 0; }
};
// after ten seconds of petting: look at the visitor, run off, fetch the fawn, and show it
const AWAY = .95;                                             // with the time it takes to leave and come back in, about a second out of sight
const story = now => {
  if (state === 'gaze' && now > until) { state = 'run'; adult.goal = adult.dir * (off() + 20); }
  else if (state === 'run' && Math.abs(adult.x) >= off()) { state = 'away'; until = now + AWAY; }
  else if (state === 'away' && now > until) { family = true; fawn.show(true); enter(true); adult.x = -way * (half() + 58); adult.plant(); adult.v = 100; fawn.x = adult.x - way * BEHIND; fawn.plant(); fawn.v = 90; adult.goal = way * BEHIND / 2; state = 'fetch'; }
  else if (state === 'fetch' && (adult.goal - adult.x) * adult.dir < 2 && fawn.v < 3) { state = 'turn'; then = 'present'; adult.want = -way; stops = 0; }
  else if (state === 'turn' && adult.dir === adult.want && adult.turn === null) { state = then; until = now + (then === 'present' ? 1.6 : 2.6); if (then === 'walk') { adult.goal = adult.x * way < way * way * BEHIND / 2 - 6 ? way * BEHIND / 2 : way * off(); until = 0; } }
  else if (state === 'present' && now > until) { state = 'greet'; until = now + 2.6; }
};
// something to eat: walk up to it (turning round first if it is behind), reach for it, and eat it
const meal = {who: null, food: null, aim: 0, until: 0};
// food on the other path: finish here and come back over there
const called = () => {
  const w = box.wild; if (!w || Math.abs(adult.x) > half() + 60) return false; const fits = (q, line) => { const h = line(q.x) - q.y; return h < 190 && h > -75; };
  return w.held ? !fits(w.held, land) && fits(w.held, path ? path0 : path1) : w.foods.length > 0 && w.foods.every(q => q.path !== path);
};
const seek = (now, dt) => {
  const wild = box.wild; if (!wild) return false;
  if (meal.until > now) return true;
  const inHand = wild.held, lim = half() - 30; let food = null, best = 1e9;
  for (const q of inHand ? [inHand] : wild.foods) { if (!inHand && q.path !== path) continue; const d = Math.abs(q.x - adult.x), h = land(q.x) - q.y; if (Math.abs(q.x) > lim || h > 190 || h < -75 || d > (inHand ? 700 : 1100) || !inHand && state === 'walk' && Math.abs(adult.x) > half() - 20) continue; if (d < best) { best = d; food = q; } }
  if (!food || Math.abs(adult.x) > half() + 60) { if (meal.who) { meal.who = null; state = 'look'; until = now + 1.2; } return false; }
  const who = family && Math.abs(fawn.x) < half() && Math.abs(food.x - fawn.x) < Math.abs(food.x - adult.x) ? fawn : adult;
  if (meal.who !== who) { meal.who = who; meal.aim = who.pose; }
  meal.food = food; state = 'feed';
  const reach = (who === adult ? 68 : 44) + (inHand ? 8 : 0), d = (food.x - who.x) * who.want, far = Math.abs(food.x - who.x);
  if (who.turn === null) {
    if (d < 0 && far > (inHand ? 26 : reach - 14)) who.want = -who.dir;
    who.goal = who.dir === who.want ? d >= 0 && far < reach - 14 && !inHand ? food.x + who.dir * (reach + 4) : food.x - who.dir * reach : who.x;      // standing on it: walk on, then turn back to it
    if (family) { const other = who === adult ? fawn : adult, room = BEHIND * .8; if ((other.x - who.x) * (who.goal - who.x) > 0 && Math.abs(who.goal - other.x) < room) who.goal = other.x - Math.sign(other.x - who.x) * room; if ((who.goal - who.x) * who.dir < 0) who.goal = who.x; }
  }
  const close = Math.abs(far - reach) < 34 && d > 0 && who.turn === null, up = inHand || food.y < land(food.x) - 16, ty = inHand ? food.y - 12 : up ? food.y - 5 : land(food.x) + 4;      // a little further up the meadow: reach over to it
  meal.aim = close ? Math.max(0, Math.min(1, up ? meal.aim + Math.max(-1, Math.min(1, (ty - who.my) / 26)) * dt * 1.5 : 1)) : inHand ? .12 : .2;
  if (close && who.v < 5 && (up ? Math.hypot(who.mx - food.x, who.my - ty) < 32 : who.pose > .93)) { wild.eat(food); who.chew = now + 2.2; meal.until = now + 2.2; meal.aim = inHand ? Math.min(meal.aim, .3) : .55; }
  return true;
};
const TALE = ['gaze', 'run', 'away', 'fetch', 'turn', 'present'];
const loop = ms => {
  if (still.matches) return pause();
  requestAnimationFrame(loop);
  if (!box.offsetWidth) { was = 0; return; }
  const now = ms / 1000, dt = Math.min(.05, now - (was || now)); was = now;
  if (!ready) { ready = true; adult.x = -Math.min(half() * .92, edge() + 230); adult.plant(); adult.goal = -.55 * edge(); }
  if (Math.abs(adult.x) > off() + 25) { adult.x = Math.sign(adult.x) * (off() - 1); adult.plant(); }
  if (held && spot && adult.feel(spot[0], spot[1]) | (family && fawn.feel(spot[0], spot[1]))) petted = Math.max(petted, now + .3);
  const tale = TALE.includes(state) && !(state === 'present' && petted > now);
  fond = petted > now && !tale ? fond + dt : Math.max(0, fond - dt * 1.5);
  const eats = !tale && !(petted > now) && fond < FOND && seek(now, dt);
  if (tale) story(now);
  else if (fond >= FOND && !family) { fond = 0; petted = 0; state = 'gaze'; until = now + 1.1; }
  else if (petted > now) { state = 'pet'; meal.who = null; }
  else if (eats) state = 'feed';
  else if (state === 'pet') { state = 'look'; until = now + 1.4; }
  else if ((calling || called()) && Math.abs(adult.x) < off() - 10) {
    calling = true; if (adult.turn === null) { if (family && adult.dir !== way) { state = 'turn'; then = 'walk'; adult.want = way; } else if (!family && adult.x * adult.dir < -70 && state !== 'walk') { state = 'turn'; then = 'walk'; adult.want = -adult.dir; } else { state = 'walk'; adult.goal = adult.dir * off(); until = 0; } }
  }
  else {
    if (alert > now && state === 'graze') { state = 'look'; until = now + 2.6; }
    if (state === 'walk' || state === 'nibble') { if ((adult.goal - adult.x) * adult.dir < 1.5) { if (Math.abs(adult.x) >= off() - 10 ? !until || now > until : adult.v < 3) next(now); } }
    else if (now > until) next(now);
  }
  // the mother's lesson: look at the visitor, nuzzle the fawn, let it hop, look at the visitor again, and once more
  const t = state === 'show' ? now - from : -1, asks = t >= 0 && t < 1.2 || t > 5 && t < 6.4 || t > 9.2, rubs = t >= 1.2 && t < 4.4 || t > 6.4 && t < 9.2;
  if (rubs) { const aimY = fawn.y + fawn.s * (fawn.hy - 9) + Math.sin(now * 4.2) * 6; coax = Math.max(0, Math.min(.9, coax + Math.max(-1, Math.min(1, (aimY - adult.my) / 20)) * dt * 1.6)); } else if (t >= 0) coax = Math.max(.1, coax - dt * .8);
  const licked = rubs && adult.pose > .2 && Math.abs(adult.my - fawn.y - fawn.s * (fawn.hy - 9)) < 20; fawn.hop = t > 4.4 && t < 5.6 ? 13 * Math.abs(Math.sin((t - 4.4) / .6 * Math.PI)) : 0;
  const petting = state === 'pet', gazing = state === 'gaze' || state === 'present';
  adult.running = state === 'run'; adult.top = eats && meal.who === adult && meal.until < now ? Math.min(100, 40 + Math.abs(adult.goal - adult.x)) : {walk: calling ? 130 : PACE, nibble: 15, run: 330, fetch: 105}[state] || 0;
  const full = eats && meal.until > now, bend = a => !eats ? null : a === meal.who ? meal.aim : .05;
  if (family && meal.who !== fawn && fawn.turn === null) fawn.want = way;
  adult.tick(now, dt, bend(adult) ?? {graze: 1, nibble: .93, pet: family ? .4 : .22, greet: .46 + Math.sin(now * 2.2) * .03, show: coax}[state] ?? 0, state === 'look' || gazing || eats && meal.aim < .06 ? 1 : 0, +(petting || full && meal.who === adult), +(gazing || asks));
  if (family) {
    // the fawn keeps close behind, and otherwise grazes and looks about on its own
    if (!(eats && meal.who === fawn)) fawn.goal = adult.x - way * (state === 'show' ? 104 : BEHIND); const gap = (fawn.goal - fawn.x) * fawn.dir;
    fawn.top = eats && meal.who === fawn ? meal.until > now ? 0 : 70 : gap > 3 && (gap > 16 || fawn.v) ? Math.min(150, Math.max(26, adult.v + gap * .9)) : 0;
    if (now > calfUntil) { calf = calf === 'graze' ? 'look' : 'graze'; calfUntil = now + (calf === 'graze' ? rnd(3, 7) : rnd(1.5, 3)); }
    const walks = fawn.top > 0 || fawn.v > 4;
    fawn.tick(now, dt, eats && meal.who === fawn ? meal.aim : petting ? .1 : walks || gazing || state === 'greet' || state === 'show' || state === 'turn' ? 0 : calf === 'graze' ? 1 : 0, petting || gazing || state === 'greet' || state === 'show' && !licked || state === 'turn' || calf === 'look' || eats ? 1 : 0, +(petting || licked || full && meal.who === fawn), +(gazing || asks && t > 5));
  }
  hearts = hearts.filter(h => { const t = (now - h.t) / 1.9; if (t >= 1) { h.e.remove(); return false; } h.e.setAttribute('transform', `translate(${(h.x + Math.sin(t * 5 + h.s) * 5).toFixed(1)} ${(h.y - t * 46).toFixed(1)}) scale(${(h.k * (.55 + .45 * Math.min(1, t * 5))).toFixed(2)})`); h.e.setAttribute('opacity', (Math.min(1, t * 6) * (1 - t) * .95).toFixed(2)); return true; });
};
const pause = () => { take(0); adult.x = family ? BEHIND / 2 : -.2 * edge(); adult.dir = family ? -1 : 1; adult.pose = family ? .46 : 1; adult.look = 0; adult.plant(); adult.draw(0); fawn.dir = 1; fawn.x = -BEHIND / 2; fawn.pose = 0; fawn.look = 1; fawn.plant(); fawn.draw(0); };
if (box.wild) box.wild.over = (x, y) => !!(adult.feel(x, y) | (family && fawn.feel(x, y)));
const feel = e => {
  const r = box.getBoundingClientRect(), px = e.clientX - r.x - half(), py = e.clientY - r.y, now = performance.now() / 1000, before = spot;
  const on = (!TALE.includes(state) || state === 'present') && !(box.wild && box.wild.held) && !!(adult.feel(px, py) | (family && fawn.feel(px, py))); spot = [px, py];
  box.style.cursor = on ? 'grab' : '';
  if (Math.hypot(px - adult.x, py - adult.y + 55) < 122) alert = now + .3;
  if (e.type === 'pointerdown') held = on;
  if (on) { stroke += before && e.type === 'pointermove' ? Math.hypot(px - before[0], py - before[1]) : 0; if (stroke > 9 || e.type === 'pointerdown') { stroke = 0; petted = now + 1.5; if (family && fawn.feel(px, py)) loved = true; } } else stroke = 0;
  if (still.matches) {
    const q = box.wild && box.wild.held; if (q && Math.hypot(adult.mx - q.x, adult.my - q.y + 12) < 40) { box.wild.eat(q); adult.joy = 1; adult.draw(0); return; }
    if (on) { fond += Math.min(.5, now - lastFeel); if (fond >= FOND && !family) { family = true; fawn.show(true); pause(); } }
    if (adult.joy !== +on) { adult.joy = fawn.joy = +on; adult.draw(0); fawn.draw(0); }
  }
  lastFeel = now;
};
box.addEventListener('pointermove', feel); box.addEventListener('pointerdown', feel);
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => held = false);
box.addEventListener('pointerleave', () => { spot = null; held = false; if (still.matches && adult.joy) { adult.joy = fawn.joy = 0; adult.draw(0); fawn.draw(0); } });
// a fringe of grass along the panel's top edge, in front of the hooves
const grass = el('path', {fill: 'none', stroke: 'var(--edge)', 'stroke-width': 1.7, 'stroke-linecap': 'round'}, base), turf = el('path', {fill: 'var(--turf)'}, base);
const fit = () => {
  const w = box.querySelector('.in').offsetWidth / 2; let d = '', n = 7; const r = () => (n = n * 16807 % 2147483647) / 2147483647;
  for (let i = -w + 3; i < w - 2; i += 5 + r() * 9) { const h = 6 + r() * 8, y = ridge(i) + 7; d += `M${i.toFixed(0)} ${y}q${(r() * 2 - 1).toFixed(1)} ${(-h * .6).toFixed(1)} ${(r() * 8 - 4).toFixed(1)} ${(-h).toFixed(1)}`; }
  grass.setAttribute('d', d); turf.setAttribute('d', `M${-w} ${LEDGE - 1}H${w}V${LEDGE + 6}` + Array.from({length: Math.round(w / 6)}, (_, i) => `q-6 ${3 + i * 7 % 5} -12 0`).join('') + `H${-w}Z`);
  d = ''; if (box.wild) for (let i = -half(); i < half(); i += 9 + r() * 34) for (let k = 0, y = path1(i) + 8 + r() * 5; k < 3; k++) d += `M${(i + k * 3).toFixed(0)} ${y.toFixed(0)}q${(k - 1) * 1} ${(-5 - r() * 4).toFixed(1)} ${((k - 1) * 4 + r() * 3).toFixed(1)} ${(-9 - r() * 8).toFixed(1)}`;
  tufts.setAttribute('d', d); field.setAttribute('transform', `translate(${half()} 0)`); base.setAttribute('transform', `translate(${half()} 0)`); if (still.matches) pause();
};
new ResizeObserver(fit).observe(box);
still.addEventListener('change', () => requestAnimationFrame(loop)); requestAnimationFrame(loop);
}
