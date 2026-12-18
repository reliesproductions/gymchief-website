/* GymChief homepage: the opening scene (the gym's lights switch on), the hero lamp, and reveal-on-scroll. */
{
const root = document.documentElement, $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, DPR = Math.min(devicePixelRatio || 1, 2);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
if (reduce) root.classList.add('still');

/* ---------- theme ---------- */
const col = {};
const readCols = () => { const s = getComputedStyle(root); for (const k of ['ink','mute','line','acc','card','bg','volt','on']) col[k] = s.getPropertyValue('--' + k).trim(); col.light = root.dataset.theme === 'light'; };
const tBtns = document.querySelectorAll('.themes button');
function setTheme(t, save) {
  root.dataset.theme = t;
  tBtns.forEach(b => b.setAttribute('aria-checked', String(b.dataset.t === t)));
  if (save) try { localStorage.setItem('gc-theme', t); } catch (e) {}
  readCols();
}
tBtns.forEach(b => b.addEventListener('click', () => setTheme(b.dataset.t, true)));

/* ---------- opening: the gym's lights switch on ---------- */
const LAMPS = [];
for (const z of [17, 13, 9.6, 6.6, 4.7]) for (const x of [-2.8, 0, 2.8]) LAMPS.push({x, z});
const RACK = LAMPS.find(l => l.x === 0 && l.z === 6.6);
LAMPS.splice(LAMPS.indexOf(RACK), 1); LAMPS.push(RACK);
LAMPS.forEach((l, i) => l.on = .05 + i * (.74 / (LAMPS.length - 1)));
const flick = d => d < 0 ? 0 : d < .03 ? 1 : d < .055 ? .12 : d < .08 ? .85 : d < .1 ? .25 : 1;
function gym(c, w, h, p) {
  const f = h * .9, hor = h * .45, cx = w / 2, CAM = 1.6, CEIL = 3.5, W = '255,236,204';
  const P = (x, y, z) => [cx + x * f / z, hor + (CAM - y) * f / z];
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.fillStyle = '#050504'; c.fillRect(0, 0, w, h);
  const B = LAMPS.map(l => flick(p - l.on)), amb = B.reduce((a, b) => a + b, 0) / B.length, rb = B[B.length - 1];
  const seg = (a, b) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
  c.lineWidth = Math.max(1, DPR * .8);
  c.strokeStyle = `rgba(${W},${.03 + .08 * amb})`;
  for (let z = 2.6; z <= 24; z *= 1.16) seg(P(-7, 0, z), P(7, 0, z));
  for (let x = -7; x <= 7.01; x += 1.4) seg(P(x, 0, 2.4), P(x, 0, 24));
  c.strokeStyle = `rgba(${W},${.015 + .04 * amb})`;
  for (let z = 3; z <= 24; z *= 1.35) seg(P(-7, CEIL, z), P(7, CEIL, z));
  const back = P(-7, CEIL, 24), back2 = P(7, 0, 24);
  c.fillStyle = `rgba(${W},${.02 + .05 * amb})`; c.fillRect(back[0], back[1], back2[0] - back[0], back2[1] - back[1]);
  c.globalCompositeOperation = 'lighter';
  LAMPS.forEach((l, i) => {
    const b = B[i]; if (!b) return;
    const big = l === RACK, R = big ? 1.8 : 1.2, k = big ? 1.5 : 1;
    const top = P(l.x, CEIL - .05, l.z), yN = P(l.x, 0, l.z - R)[1], yF = P(l.x, 0, l.z + R)[1];
    const fx = P(l.x, 0, l.z)[0], fy = (yN + yF) / 2, rx = R * f / l.z, ry = Math.max(2, (yN - yF) / 2), tw = .16 * f / l.z;
    const g = c.createLinearGradient(0, top[1], 0, fy);
    g.addColorStop(0, `rgba(${W},${.2 * b * k})`); g.addColorStop(1, `rgba(${W},${.025 * b * k})`);
    c.fillStyle = g; c.beginPath(); c.moveTo(top[0] - tw, top[1]); c.lineTo(top[0] + tw, top[1]); c.lineTo(fx + rx, fy); c.lineTo(fx - rx, fy); c.closePath(); c.fill();
    c.save(); c.translate(fx, fy); c.scale(1, ry / rx);
    const pg = c.createRadialGradient(0, 0, 0, 0, 0, rx); pg.addColorStop(0, `rgba(${W},${.26 * b * k})`); pg.addColorStop(1, `rgba(${W},0)`);
    c.fillStyle = pg; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore();
  });
  c.globalCompositeOperation = 'source-over';
  const L = s => `rgb(${Math.round(10 + 92 * rb * s)},${Math.round(10 + 86 * rb * s)},${Math.round(9 + 74 * rb * s)})`;
  const box = (x0, y0, x1, y1, z, fill) => { const a = P(x0, y1, z), b = P(x1, y0, z); c.fillStyle = fill; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); };
  const rbox = (x0, y0, x1, y1, z, fill, rim) => { const a = P(x0, y1, z), b = P(x1, y0, z), r = Math.min((b[0] - a[0]) / 2, 6 * DPR); c.beginPath(); c.roundRect(a[0], a[1], b[0] - a[0], b[1] - a[1], r); c.fillStyle = fill; c.fill(); if (rim) { c.strokeStyle = rim; c.lineWidth = Math.max(1, DPR); c.stroke(); } };
  const ZB = 7.5, ZF = 6.6;
  c.fillStyle = 'rgba(0,0,0,.5)'; c.save(); const sh = P(0, 0, 7); c.translate(sh[0], sh[1]); c.scale(1, .16); c.beginPath(); c.arc(0, 0, 1.25 * f / 7, 0, 7); c.fill(); c.restore();
  for (const s of [-1, 1]) box(s * .66 - .04, 0, s * .66 + .04, 2.3, ZB, L(.45));
  box(-.7, 2.24, .7, 2.3, ZB, L(.5));
  for (const s of [-1, 1]) { const q = [P(s * .74, .05, ZF - .1), P(s * .58, .05, ZF - .1), P(s * .58, .05, ZB + .1), P(s * .74, .05, ZB + .1)]; c.fillStyle = L(.55); c.beginPath(); q.forEach((v, i) => i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); c.closePath(); c.fill(); }
  for (const s of [-1, 1]) { box(s * .66 - .045, 0, s * .66 + .045, 2.3, ZF, L(.8)); box(s > 0 ? .53 : -.62, 1.33, s > 0 ? .62 : -.53, 1.38, ZF - .02, L(1)); }
  box(-.7, 2.24, .7, 2.3, ZF, L(.75));
  const Z = ZF - .08, BY = 1.42;
  box(-.78, BY - .014, .78, BY + .014, Z, L(1));
  for (const s of [-1, 1]) {
    box(s > 0 ? .78 : -1.1, BY - .025, s > 0 ? 1.1 : -.78, BY + .025, Z, L(.95));
    rbox(s > 0 ? .8 : -.855, BY - .225, s > 0 ? .855 : -.8, BY + .225, Z, L(.38), `rgba(${W},${.55 * rb})`);
    rbox(s > 0 ? .862 : -.912, BY - .225, s > 0 ? .912 : -.862, BY + .225, Z, L(.34), `rgba(${W},${.45 * rb})`);
    box(s > 0 ? .918 : -.95, BY - .045, s > 0 ? .95 : -.918, BY + .045, Z, L(.9));
  }
  c.globalCompositeOperation = 'lighter';
  LAMPS.forEach((l, i) => {
    const b = B[i], q = P(l.x, CEIL, l.z), rx = .44 * f / l.z, ry = .075 * f / l.z;
    if (b) { const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], rx * 2.6); g.addColorStop(0, `rgba(${W},${.42 * b})`); g.addColorStop(1, `rgba(${W},0)`); c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], rx * 2.6, 0, 7); c.fill(); }
    c.fillStyle = b ? `rgba(255,250,238,${.15 + .85 * b})` : 'rgba(255,255,255,.06)';
    c.beginPath(); c.ellipse(q[0], q[1], rx, ry, 0, 0, 7); c.fill();
  });
  c.globalCompositeOperation = 'source-over';
  const vg = c.createRadialGradient(cx, h * .5, h * .25, cx, h * .5, Math.max(w, h) * .8);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.7)'); c.fillStyle = vg; c.fillRect(0, 0, w, h);
}
function opening() {
  if (!root.classList.contains('loading')) { root.classList.add('ready'); return; }
  const ld = $('ld'), lc = $('lc'), c = lc.getContext('2d'), DUR = 2900, t0 = performance.now();
  let done = false;
  const size = () => { lc.width = innerWidth * DPR; lc.height = innerHeight * DPR; };
  size(); addEventListener('resize', size);
  const finish = () => { if (done) return; done = true; try { sessionStorage.setItem('gc-intro', '1'); } catch (e) {} ld.classList.add('out'); root.classList.remove('loading'); root.classList.add('ready'); setTimeout(() => { ld.remove(); removeEventListener('resize', size); }, 1150); };
  $('skip').addEventListener('click', finish);
  addEventListener('keydown', e => { if (e.key === 'Escape') finish(); });
  const step = n => {
    if (!ld.isConnected) return;
    const el = n - t0, p = clamp(el / DUR);
    gym(c, lc.width, lc.height, p);
    $('ldp').textContent = Math.round(p * 100);
    $('ldt').textContent = ['04:58', '04:59', '05:00'][Math.min(2, Math.floor(p * 3))];
    if (el > DUR + 500) finish();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- hero ---------- */
const hero = $('hero'), cone = $('cone');
hero.addEventListener('pointermove', e => cone.style.setProperty('--rot', (-(e.clientX / innerWidth - .5) * 16).toFixed(2) + 'deg'));
hero.addEventListener('pointerleave', () => cone.style.setProperty('--rot', '0deg'));

/* ---------- footer word follows the pointer ---------- */
const word = $('word');
if (word) $('end').addEventListener('pointermove', e => { const r = word.getBoundingClientRect(); word.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); word.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); });

/* ---------- reveal sections as they come into view ---------- */
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), {threshold: .12});
document.querySelectorAll('.rv').forEach(el => io.observe(el));

/* ---------- start ---------- */
setTheme(root.dataset.theme || 'black', false);
opening();
}
