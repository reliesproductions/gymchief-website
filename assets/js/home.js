/* GymChief homepage: opening scene, scroll scenes, the working app model and the exercise animations. */
{
const root = document.documentElement, $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, DPR = Math.min(devicePixelRatio || 1, 2);
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eo = t => 1 - Math.pow(1 - t, 3);
const pad = n => String(n).padStart(2, '0');
const now = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
let tt;
const toast = h => { const t = $('toast'); t.innerHTML = h; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2900); };
if (reduce) root.classList.add('still');

/* ---------- theme ---------- */
const col = {};
const readCols = () => { const s = getComputedStyle(root); for (const k of ['ink','mute','line','acc','card','bg','volt','on']) col[k] = s.getPropertyValue('--' + k).trim(); col.light = root.dataset.theme === 'light'; };
const tBtns = document.querySelectorAll('.themes button');
function setTheme(t, save) {
  root.dataset.theme = t;
  tBtns.forEach(b => b.setAttribute('aria-checked', String(b.dataset.t === t)));
  if (save) try { localStorage.setItem('gc-theme', t); } catch (e) {}
  readCols(); if (reduce) drawStill();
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
const LIVE = [['05:02', '<b>Ravi K.</b> came in'], ['06:15', "<b>Morning batch</b> got today's workout"], ['07:12', '<b>Mohammed I.</b> paid ₹4,000 by UPI'], ['08:40', 'Reminder ready for <b>Anitha S.</b> · plan ends in 3 days'], ['09:05', '<b>Deepa R.</b> has 12 PT sessions left'], ['18:42', '<b>Kiran B.</b> stopped at the door · ₹750 due'], ['23:00', 'Backup done on <b>Google Drive</b>']];
if (!reduce) { let li = 0; setInterval(() => { const el = $('live'); li = (li + 1) % LIVE.length; el.style.opacity = 0; setTimeout(() => { el.innerHTML = LIVE[li][0] + ' · ' + LIVE[li][1]; el.style.opacity = 1; }, 320); }, 2800); }

/* ---------- fees funnel ---------- */
const DUES = [['July', 86400], ['August', 61200], ['September', 44800], ['October', 29500], ['November', 17900], ['December', 8200]], BH = [46, 40, 34, 28, 23, 18];
$('funnel').innerHTML = DUES.map(([m, v], i) => `<div class="row" style="--w:${(v / DUES[0][1] * 100).toFixed(1)};--h:${BH[i]}px"><span class="m">${m.slice(0, 3)}</span><div class="bar"></div><span class="a">${inr(v)}</span></div>`).join('');
const rows = [...document.querySelectorAll('.row')], duesEl = $('fees');
function duesFrame(p) {
  rows.forEach((r, i) => {
    const lp = clamp((p - .04 - i * .075) / .22), x = (1 - eo(lp)) * (i % 2 ? 75 : -75);
    r.style.transform = `translateX(${x.toFixed(2)}vw)`; r.style.opacity = lp.toFixed(3); r.style.setProperty('--lo', lp > .96 ? 1 : 0);
  });
  $('total').style.opacity = clamp((p - .58) / .12).toFixed(3);
}

/* ---------- front desk fly-through ---------- */
const CARDS = [
  ['Door', '05:02', 'Ravi K. came in', 'Main door · allowed', ''],
  ['Fees', '07:12', '₹4,000 received', 'Mohammed I. · UPI', '<span class="pill">✓ Receipt sent</span>'],
  ['WhatsApp', '08:40', 'Reminder ready', 'For Anitha S.', '<div class="bub">Hi Anitha, your plan ends in 3 days. Renewal ₹1,500.</div>'],
  ['New member', '09:15', 'Kiran B. joined', 'Monthly plan · ₹1,200', ''],
  ['Workout', 'Today', 'Leg day', 'Morning batch · 46 members', '<small>Barbell squat 4 × 8 · Dumbbell lunge 3 × 10</small>'],
  ['Diet', 'Plan', '2,100 kcal a day', 'Veg · for Sahana', '<div class="meter"><i style="width:72%"></i></div><small>Protein 140 g</small>'],
  ['Weight', '90 days', '82.4 → 78.2 kg', 'Mohammed I. · report as PDF', '<svg viewBox="0 0 200 40" width="100%" height="40" aria-hidden="true"><polyline points="0,6 30,10 60,9 90,17 120,21 150,26 180,31 200,34" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--acc)"/></svg>'],
  ['Personal training', 'PT', '12 sessions left', 'Deepa R.', ''],
  ['Door', '18:42', 'Kiran B. stopped', 'At the main door', '<span class="pill red">₹750 still due</span>'],
  ['Batches', 'Groups', 'Evening batch', '52 members · one message reaches all', ''],
  ['Languages', 'App', 'English · हिन्दी · ಕನ್ನಡ', 'Use the app in your language', ''],
  ['Backup', '23:00', 'Backup done', 'Google Drive · members and payments', '<span class="pill">✓ Saved</span>']
];
const LANES = [[-.74, -.36], [.74, .3], [-.7, .44], [.78, -.36], [-.8, .04], [.72, -.02], [-.66, -.52], [.7, .5], [-.76, .34], [.8, -.44], [-.72, -.14], [.76, .16]];
$('world').innerHTML = CARDS.map(c => `<div class="fc"><div class="k"><span>${c[0]}</span><span>${c[1]}</span></div><b>${c[2]}</b><small>${c[3]}</small>${c[4] ? '<div class="x">' + c[4] + '</div>' : ''}</div>`).join('');
const fcs = [...document.querySelectorAll('.fc')], deskEl = $('desk'), GAP = 560;
let lastDesk = -1;
function deskFrame(p) {
  const st = deskEl.querySelector('.stick'), W = st.clientWidth, H = st.clientHeight, narrow = W < 700, cam = p * ((fcs.length - 1) * GAP + 1200);
  let near = 0, best = 1e9;
  fcs.forEach((el, i) => {
    const z = -500 - i * GAP + cam, [lx, ly] = LANES[i];
    const X = lx * (narrow ? .34 : 1) * W / 2, Y = narrow ? H * .2 + ly * H * .2 : ly * H / 2;
    const op = narrow ? Math.min(clamp((z + 1500) / 800), clamp((240 - z) / 260)) : Math.min(clamp((z + 2600) / 1700), clamp((560 - z) / 300));
    el.style.opacity = op.toFixed(3);
    el.style.visibility = op > 0 ? 'visible' : 'hidden';
    if (op > 0) el.style.transform = `translate(-50%,-50%) translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,${z.toFixed(1)}px)`;
    if (Math.abs(z) < best) { best = Math.abs(z); near = i; }
  });
  if (near !== lastDesk) { lastDesk = near; $('deskn').textContent = pad(near + 1) + ' / ' + fcs.length + ' · ' + CARDS[near][0]; }
}
const starC = $('stars'), sx = starC.getContext('2d');
const SP = Array.from({length: 260}, (_, i) => ({x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), v: i % 9 === 0}));
let vel = 0;
function stars(dt) {
  const w = starC.clientWidth * DPR, h = starC.clientHeight * DPR;
  if (starC.width !== w || starC.height !== h) { starC.width = w; starC.height = h; }
  sx.clearRect(0, 0, w, h);
  const sp = .045 + Math.min(3, Math.abs(vel)) * .55, cx = w / 2, cy = h / 2, S = Math.max(w, h) * .32;
  sx.lineCap = 'round';
  for (const s of SP) {
    const pz = s.z; s.z -= sp * dt;
    if (s.z <= .03) { s.z = 1; s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; continue; }
    const a = [cx + s.x / pz * S, cy + s.y / pz * S], b = [cx + s.x / s.z * S, cy + s.y / s.z * S];
    sx.globalAlpha = clamp((1 - s.z) * (col.light ? .55 : .8));
    sx.strokeStyle = s.v ? col.acc : col.ink;
    sx.lineWidth = (1 - s.z) * 2.4 * DPR + .4;
    sx.beginPath(); sx.moveTo(a[0], a[1]); sx.lineTo(b[0] + .01, b[1]); sx.stroke();
  }
  sx.globalAlpha = 1;
}

/* ---------- sample gym data ---------- */
let seed = 11;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(); return (u - 3) / .7071; };
const ENT = [5 + 2 / 60];
const addE = (n, mu, sd) => { for (let i = 0; i < n; i++) ENT.push(clamp(mu + gauss() * sd, 5.06, 22.75)); };
addE(24, 6.8, .7); addE(9, 11.3, 1.4); addE(27, 18.9, 1.0);
ENT.sort((a, b) => a - b);
const HOURS = Array(24).fill(0); ENT.forEach(t => HOURS[Math.floor(t)]++);
const h12 = h => (h % 12 || 12) + (h < 12 || h === 24 ? ' am' : ' pm');
const busy = HOURS.indexOf(Math.max(...HOURS));
const tFmt = t => pad(Math.floor(t)) + ':' + pad(Math.floor((t % 1) * 60));

const M = [
  {n:'Ravi K.', p:'Monthly', d:20, due:0, came:1},
  {n:'Anitha S.', p:'Monthly', d:3, due:1500, came:0},
  {n:'Mohammed I.', p:'Quarterly', d:64, due:0, came:1},
  {n:'Deepa R.', p:'Monthly + PT', d:11, due:0, came:1},
  {n:'Prakash N.', p:'Monthly', d:2, due:0, came:0},
  {n:'Kiran B.', p:'Monthly', d:-4, due:750, came:0},
  {n:'Sahana', p:'Half-yearly', d:140, due:0, came:1},
  {n:'Suresh M.', p:'Monthly', d:9, due:0, came:0},
  {n:'Lakshmi P.', p:'Monthly', d:27, due:0, came:1},
  {n:'Arjun Rao', p:'Quarterly', d:5, due:2000, came:0}
];
const PLAN = {Monthly:30, Quarterly:90, 'Monthly + PT':30, 'Half-yearly':180};
const DAILY = [9800, 14200, 11600, 8900, 15100, 6200, 12800, 16400, 10300, 13900, 9100, 4800, 7600, 13200, 12400];
const S = {today: 12400, goal: 280000, month: 176800, came: 38, pays: [['Mohammed I.', 4000, 'UPI', '07:12'], ['Sahana', 6000, 'Cash', '08:40'], ['Deepa R.', 2400, 'UPI', '09:05']], log: [['09:38', 'Lakshmi P.', 'in'], ['09:21', 'Sahana', 'in'], ['09:02', 'Deepa R.', 'in'], ['08:47', 'Kiran B.', 'stop']]};
const blocked = new Set(['Kiran B.']);
let tab = 'home', filt = 'all', q = '', method = 'UPI', doorT = 0, doorI, payFor = 1;

const ring = m => { const f = clamp(m.d / (PLAN[m.p] || 30)), cls = m.d < 0 ? 'st-bad' : m.d <= 7 ? 'st-warn' : 'st-ok', C = 2 * Math.PI * 17;
  return `<svg class="ring ${cls}" width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><circle class="t" cx="22" cy="22" r="17" fill="none" stroke-width="4"/><circle cx="22" cy="22" r="17" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(f * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 22 22)"/><text x="22" y="26" text-anchor="middle" font-size="12" font-weight="600">${esc(m.n[0])}</text></svg>`; };
const status = m => m.d < 0 ? `<small class="st-bad">Ended ${-m.d} days ago${m.due ? ' · ' + inr(m.due) + ' due' : ''}</small>` : m.due ? `<small class="st-bad">${inr(m.due)} due · ${m.d} days left</small>` : m.d <= 7 ? `<small class="st-warn">${m.d} days left</small>` : `<small class="st-ok">${m.d} days left</small>`;
const row = (m, right) => `<div class="li">${ring(m)}<div class="nm"><b>${esc(m.n)}</b>${status(m)}</div>${right}</div>`;
const pct = () => Math.round(S.month / S.goal * 100);
const todo = () => M.filter(m => m.due > 0 || (m.d >= 0 && m.d <= 3)).slice(0, 2);
const act = m => { const i = M.indexOf(m); return m.due > 0 ? `<button class="mini pri" type="button" data-pay="${i}">Payment</button>` : `<button class="mini" type="button" data-remind="${i}">Remind</button>`; };
const remindMsg = m => m.d < 0 ? `plan ended ${-m.d} days ago` : m.due ? `${inr(m.due)} due` : `plan ends in ${m.d} days`;

const V = $('view');
function screen() {
  if (tab === 'home') V.innerHTML = `<div class="hi"><small>Good morning, Vignesh</small><b>Sample Gym</b></div>
    <div class="mcard"><small>Money in today</small><strong>${inr(S.today)}</strong><div class="gb"><i style="width:${pct()}%"></i></div><small>${pct()}% of December goal</small></div>
    <p class="h6">Do now</p>${todo().map(m => row(m, act(m))).join('')}
    <div class="li"><span class="dd ${doorT ? 'on' : ''}"></span><div class="nm"><b>Main door</b><small class="st-mute">${doorT ? 'Open · ' + doorT + ' s' : 'Online · ' + S.came + ' came in today'}</small></div><button class="mini pri" type="button" data-open>Open</button></div>`;
  if (tab === 'members') { V.innerHTML = `<p class="h6" style="margin-top:6px">Members · ${M.length}</p><input class="inp" id="q" type="search" placeholder="Search by name" aria-label="Search members" value="${esc(q)}">
    <div class="chips" role="group" aria-label="Filter members">${[['all','All'],['dues','Has dues'],['soon','Ending soon'],['today','Came today']].map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${filt === k}">${l}</button>`).join('')}</div><div id="mlist"></div>`; mlist(); }
  if (tab === 'fees') V.innerHTML = `<p class="h6" style="margin-top:6px">Record a payment</p><form id="pf"><label class="fl">Member<select class="inp" id="pm">${M.map((m, i) => `<option value="${i}" ${i === payFor ? 'selected' : ''}>${esc(m.n)}${m.due ? ' · ' + inr(m.due) + ' due' : ''}</option>`).join('')}</select></label>
    <label class="fl">Amount (₹)<input class="inp" id="pa" inputmode="numeric" value="${M[payFor].due || 1200}"></label>
    <div class="seg" role="group" aria-label="Paid by">${['UPI', 'Cash', 'Card'].map(k => `<button type="button" data-m="${k}" aria-pressed="${method === k}">${k}</button>`).join('')}</div>
    <button class="btn pri wide" type="submit">Save payment</button></form>
    <p class="h6">Paid today</p>${S.pays.slice().reverse().map(p => `<div class="li"><div class="nm"><b>${esc(p[0])}</b><small class="st-mute">${p[2]} · ${p[3]}</small></div><b style="font-weight:500;padding-right:6px">${inr(p[1])}</b></div>`).join('')}`;
  if (tab === 'door') V.innerHTML = `<button class="bigdoor ${doorT ? 'open' : ''}" type="button" data-open>${doorT ? 'Door open · ' + doorT + ' s' : 'Open main door'}<small>${doorT ? 'Closes by itself' : 'Opens for 5 seconds'}</small></button>
    <p class="h6">Who can come in</p>${M.filter(m => m.due > 0 || m.d < 0 || m.n === 'Ravi K.').map(m => { const ok = !blocked.has(m.n); return `<div class="li"><div class="nm"><b>${esc(m.n)}</b>${status(m)}</div><button class="sw" type="button" role="switch" aria-checked="${ok}" aria-label="${esc(m.n)} can come in" data-sw="${M.indexOf(m)}"></button></div>`; }).join('')}
    <p class="h6">Today at the door · ${S.came}</p>${S.log.slice(0, 4).map(l => `<div class="li"><div class="nm"><b>${esc(l[1])}</b><small class="${l[2] === 'stop' ? 'st-bad' : 'st-mute'}">${l[0]} · ${l[2] === 'stop' ? 'stopped' : l[2] === 'open' ? 'opened from the app' : 'came in'}</small></div></div>`).join('')}`;
}
function mlist() {
  const L = M.filter(m => m.n.toLowerCase().includes(q.toLowerCase()) && (filt === 'all' || (filt === 'dues' && m.due > 0) || (filt === 'soon' && m.d >= 0 && m.d <= 7) || (filt === 'today' && m.came)));
  $('mlist').innerHTML = L.length ? L.map(m => row(m, act(m))).join('') : '<p class="st-mute" style="font-size:13px;padding:10px 4px">No member matches.</p>';
}
function setTab(t) {
  tab = t;
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
  document.querySelectorAll('.pn').forEach(p => p.classList.toggle('hot', p.dataset.for === t));
  screen(); V.scrollTop = 0;
}
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
function openDoor() {
  if (doorT) return;
  doorT = 5; S.log.unshift([now(), 'You', 'open']); doorLog(); screen();
  clearInterval(doorI); doorI = setInterval(() => { doorT--; if (doorT <= 0) { doorT = 0; clearInterval(doorI); } if (tab === 'home' || tab === 'door') screen(); }, 1000);
}
const remind = m => toast(`WhatsApp message ready for <b>${esc(m.n)}</b> · ${remindMsg(m)}`);
document.addEventListener('click', e => {
  const t = e.target.closest('[data-remind],[data-pay],[data-open],[data-f],[data-m],[data-sw]'); if (!t) return;
  if (t.dataset.remind) remind(M[+t.dataset.remind]);
  else if (t.dataset.pay) { payFor = +t.dataset.pay; setTab('fees'); }
  else if (t.hasAttribute('data-open')) openDoor();
  else if (t.dataset.f) { filt = t.dataset.f; V.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', String(b === t))); mlist(); }
  else if (t.dataset.m) { method = t.dataset.m; V.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b === t))); }
  else if (t.dataset.sw) { const m = M[+t.dataset.sw]; if (blocked.has(m.n)) { blocked.delete(m.n); toast(`<b>${esc(m.n)}</b> can come in again`); } else { blocked.add(m.n); toast(`<b>${esc(m.n)}</b> is blocked at the door`); } screen(); }
});
V.addEventListener('input', e => { if (e.target.id === 'q') { q = e.target.value; mlist(); } });
V.addEventListener('change', e => { if (e.target.id === 'pm') { payFor = +e.target.value; $('pa').value = M[payFor].due || 1200; } });
V.addEventListener('submit', e => {
  e.preventDefault();
  const m = M[+$('pm').value], a = parseInt(String($('pa').value).replace(/[^0-9]/g, ''), 10);
  if (!a || a <= 0) { toast('Enter the amount first'); return; }
  S.today += a; S.month += a; S.pays.push([m.n, a, method, now()]); m.due = Math.max(0, m.due - a);
  toast(`${inr(a)} saved for <b>${esc(m.n)}</b> · receipt ready to send`);
  panels(); screen();
});

/* panels around the phone */
function panels() {
  $('pmv').textContent = inr(S.month);
  $('pmb').style.width = Math.min(100, pct()) + '%';
  $('pmg').textContent = `${pct()}% of the ₹2.8 lakh goal · today ${inr(S.today)}`;
  const mx = Math.max(...DAILY), pts = DAILY.map((v, i) => [i / (DAILY.length - 1) * 300, 60 - v / mx * 52]);
  const line = pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  $('spark').innerHTML = `<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".32"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><polygon points="0,64 ${line} 300,64" fill="url(#sg)"/><polyline points="${line}" fill="none" stroke="var(--acc)" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
  const soon = M.filter(m => m.d >= 0 && m.d <= 7);
  $('pec').textContent = soon.length;
  $('pend').innerHTML = soon.map(m => `<li>${ring(m)}<span class="nm">${esc(m.n)}<small>${m.d === 0 ? 'Ends today' : 'Ends in ' + m.d + ' days'}${m.due ? ' · ' + inr(m.due) + ' due' : ''}</small></span><button class="mini" type="button" data-remind="${M.indexOf(m)}">Remind</button></li>`).join('');
  $('phc').textContent = S.came;
  const hn = new Date().getHours(), upto = Math.max(6, Math.min(22, hn)), hs = [];
  for (let h = 5; h <= upto; h++) hs.push(h);
  const hm = Math.max(1, ...hs.map(h => HOURS[h])), bw = 300 / hs.length;
  $('hrs').innerHTML = hs.map((h, i) => { const v = HOURS[h], bh = Math.max(3, v / hm * 80); return `<rect x="${(i * bw + 1.5).toFixed(1)}" y="${(88 - bh).toFixed(1)}" width="${(bw - 3).toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${i === hs.length - 1 ? 'var(--acc)' : 'var(--line)'}"/>`; }).join('');
}
function doorLog() { $('dlog').innerHTML = S.log.slice(0, 5).map(l => `<li><span class="tm">${l[0]}</span><span>${esc(l[1])}</span><span class="${l[2] === 'stop' ? 'st-bad' : l[2] === 'open' ? 'st-ok' : 'st-mute'}" style="font-size:12px">${l[2] === 'stop' ? 'Stopped' : l[2] === 'open' ? 'Opened' : 'In'}</span></li>`).join(''); }
let labOn = false, wk = 0;
const WALK = ['Suresh M.', 'Ravi K.', 'Kiran B.', 'Mohammed I.', 'Arjun Rao', 'Prakash N.', 'Anitha S.'];
setInterval(() => {
  if (!labOn || reduce) return;
  const n = WALK[wk++ % WALK.length], st = blocked.has(n) ? 'stop' : 'in';
  S.log.unshift([now(), n, st]); if (st === 'in') { S.came++; HOURS[new Date().getHours()]++; }
  doorLog(); panels(); if (tab === 'home' || tab === 'door') { const y = V.scrollTop; screen(); V.scrollTop = y; }
}, 3400);
const tick = () => { $('clock').textContent = now(); };
tick(); setInterval(tick, 20000);

/* ---------- one day, barcode ---------- */
$('bcs').innerHTML = ENT.map((t, i) => `<line class="${i ? '' : 'first'}" x1="${((t - 5) / 18 * 1000).toFixed(1)}" x2="${((t - 5) / 18 * 1000).toFixed(1)}" y1="6" y2="250" style="transition-delay:${(i * 16)}ms"/>`).join('');
$('stats').innerHTML = [[String(ENT.length), 'came in today'], ['05:02', 'first one in: Ravi K.'], [`<em>${h12(busy).replace(/ (am|pm)/, '')}–${h12(busy + 1)}</em>`, 'the busiest hour'], ['23:00', 'lights off · backup done']].map(s => `<div class="stat rv"><div class="n">${s[0]}</div><p>${s[1]}</p></div>`).join('');
const bc = $('bc'), scrub = $('scrub');
bc.addEventListener('pointermove', e => {
  const r = bc.getBoundingClientRect(), fx = clamp((e.clientX - r.left) / r.width), t = 5 + fx * 18, h = Math.min(22, Math.floor(t));
  bc.classList.add('hov'); scrub.style.left = (fx * 100) + '%'; scrub.classList.toggle('flip', fx > .7);
  $('scrubt').textContent = `${h12(h)}–${h12(h + 1)} · ${HOURS[h]} came in`;
});
bc.addEventListener('pointerleave', () => bc.classList.remove('hov'));

/* ---------- workout figures: the GymChief app's own exercise animations (assets/exercises.json, drawn the way exercise/Figure.kt draws them) ---------- */
const APP_EX = window.GC_EXERCISES || {};
const F = {G:.94, T:.225, NK:.03, HD:.05, UA:.12, FA:.115, TH:.185, SN:.185, SHH:.075, HPH:.04, FT:.045};
const RR = {THIGH:.029, KNEE:.02, ANKLE:.013, TOE:.009, SHOULDER:.02, ELBOW:.015, WRIST:.0115, HAND:.013, HIP:.031, CHEST:.039, NECK:.016};
const dirv = deg => { const r = deg * Math.PI / 180; return {x: Math.sin(r), y: -Math.cos(r)}; };
const lp = (a, b, t) => a + (b - a) * t;
const limbOf = o => o.to ? {reach: 1, x: o.to[0], y: o.to[1], bend: o.bend == null ? 1 : o.bend} : {reach: 0, u: o.a[0], l: o.a[1]};
const parseAnim = o => ({front: o.view === 'front', seconds: o.seconds || 2.2, cycle: o.loop === 'cycle', props: o.props || [],
  frames: o.frames.map(f => ({hx: f.hip[0], hy: f.hip[1], torso: f.torso || 0, head: f.head || 0, armL: limbOf(f.armL), armR: limbOf(f.armR), legL: limbOf(f.legL), legR: limbOf(f.legR), lift: f.lift || 0}))});
const mixL = (a, b, t) => a.reach && b.reach ? {reach: 1, x: lp(a.x, b.x, t), y: lp(a.y, b.y, t), bend: a.bend} : !a.reach && !b.reach ? {reach: 0, u: lp(a.u, b.u, t), l: lp(a.l, b.l, t)} : a;
function poseAt(an, t) {
  const fr = an.frames, n = fr.length; if (n === 1) return fr[0];
  const ph = t - Math.floor(t), pos = an.cycle ? ph * n : (1 - Math.abs(2 * ph - 1)) * (n - 1);
  const i = ((Math.floor(pos) % n) + n) % n, j = an.cycle ? (i + 1) % n : Math.min(i + 1, n - 1);
  let f = pos - Math.floor(pos); f = f * f * (3 - 2 * f);
  const a = fr[i], b = fr[j];
  return {hx: lp(a.hx, b.hx, f), hy: lp(a.hy, b.hy, f), torso: lp(a.torso, b.torso, f), head: lp(a.head, b.head, f), armL: mixL(a.armL, b.armL, f), armR: mixL(a.armR, b.armR, f), legL: mixL(a.legL, b.legL, f), legR: mixL(a.legR, b.legR, f), lift: lp(a.lift, b.lift, f)};
}
function solve(root, L, l1, l2) {
  if (L.reach) {
    const dx = L.x - root.x, dy = L.y - root.y, dist = Math.max(1e-6, Math.hypot(dx, dy));
    const reach = Math.min(Math.max(dist, Math.abs(l1 - l2) + 1e-4), l1 + l2 - 1e-4), base = Math.atan2(dy, dx);
    const al = Math.acos(clamp((l1 * l1 + reach * reach - l2 * l2) / (2 * l1 * reach), -1, 1)), ang = base + L.bend * al;
    return [{x: root.x + l1 * Math.cos(ang), y: root.y + l1 * Math.sin(ang)}, {x: root.x + dx / dist * reach, y: root.y + dy / dist * reach}];
  }
  const d1 = dirv(L.u), d2 = dirv(L.l), mid = {x: root.x + l1 * d1.x, y: root.y + l1 * d1.y};
  return [mid, {x: mid.x + l2 * d2.x, y: mid.y + l2 * d2.y}];
}
function footOf(knee, ankle, front, sign) {
  const sx = ankle.x - knee.x, sy = ankle.y - knee.y, len = Math.max(1e-6, Math.hypot(sx, sy)), facing = front ? sign : 1, h = F.G - ankle.y, upright = Math.abs(sy) > Math.abs(sx);
  if (h >= -.005 && h < F.FT && upright) { const hh = Math.max(0, h); return {x: ankle.x + facing * Math.sqrt(F.FT * F.FT - hh * hh), y: F.G}; }
  if (front) return {x: ankle.x + facing * F.FT, y: ankle.y};
  let fx = sy / len, fy = -sx / len;
  if (fx < 0 && upright) { fx = -fx; fy = -fy; }
  if (h >= -.04 && h < F.FT && ankle.y + F.FT * fy > F.G + .004) { const hh = Math.max(0, h), r = Math.sqrt(F.FT * F.FT - hh * hh); return {x: ankle.x + (sx >= 0 ? r : -r), y: F.G}; }
  return {x: ankle.x + F.FT * fx, y: ankle.y + F.FT * fy};
}
function jointsOf(p, front) {
  const j = {}; j.hip = {x: p.hx, y: p.hy}; j.up = dirv(p.torso); j.across = {x: -j.up.y, y: j.up.x};
  j.neck = {x: j.hip.x + (F.T + p.lift) * j.up.x, y: j.hip.y + (F.T + p.lift) * j.up.y};
  const hd = dirv(p.torso + p.head);
  j.head = {x: j.neck.x + (F.NK + F.HD) * hd.x, y: j.neck.y + (F.NK + F.HD) * hd.y};
  j.headBase = {x: j.neck.x + F.NK * 1.4 * hd.x, y: j.neck.y + F.NK * 1.4 * hd.y};
  const sh = front ? F.SHH : 0, hh = front ? F.HPH : 0;
  j.shoulderL = {x: j.neck.x - sh * j.across.x, y: j.neck.y - sh * j.across.y}; j.shoulderR = {x: j.neck.x + sh * j.across.x, y: j.neck.y + sh * j.across.y};
  j.hipL = {x: j.hip.x - hh, y: j.hip.y}; j.hipR = {x: j.hip.x + hh, y: j.hip.y};
  [j.elbowL, j.handL] = solve(j.shoulderL, p.armL, F.UA, F.FA); [j.elbowR, j.handR] = solve(j.shoulderR, p.armR, F.UA, F.FA);
  [j.kneeL, j.ankleL] = solve(j.hipL, p.legL, F.TH, F.SN); [j.kneeR, j.ankleR] = solve(j.hipR, p.legR, F.TH, F.SN);
  j.toeL = footOf(j.kneeL, j.ankleL, front, -1); j.toeR = footOf(j.kneeR, j.ankleR, front, 1);
  j.hands = {x: (j.handL.x + j.handR.x) / 2, y: (j.handL.y + j.handR.y) / 2};
  j.all = [j.hip, j.neck, j.head, j.shoulderL, j.shoulderR, j.elbowL, j.handL, j.elbowR, j.handR, j.kneeL, j.ankleL, j.kneeR, j.ankleR, j.toeL, j.toeR];
  return j;
}
const FOCUS_WORDS = [['chest','CHEST'],['pec','CHEST'],['back','BACK'],['lat','BACK'],['trap','BACK'],['rhomboid','BACK'],['shoulder','SHOULDERS'],['delt','SHOULDERS'],['bicep','UPPER_ARMS'],['tricep','UPPER_ARMS'],['arm','UPPER_ARMS'],['forearm','FOREARMS'],['grip','FOREARMS'],['core','CORE'],['abs','CORE'],['abdomin','CORE'],['oblique','CORE'],['glute','GLUTES'],['hip','GLUTES'],['quad','THIGHS'],['hamstring','THIGHS'],['thigh','THIGHS'],['leg','THIGHS'],['calf','CALVES'],['calves','CALVES']];
function focusOf(cat, muscles) {
  const t = muscles.toLowerCase(), s = new Set(FOCUS_WORDS.filter(w => t.includes(w[0])).map(w => w[1]));
  if (t.includes('forearm') && !t.includes('bicep') && !t.includes('tricep') && !/\barms?\b/.test(t)) s.delete('UPPER_ARMS');
  if (s.size) return s;
  return new Set({CHEST:['CHEST'], BACK:['BACK'], SHOULDERS:['SHOULDERS'], BICEPS:['UPPER_ARMS'], TRICEPS:['UPPER_ARMS'], ARMS:['UPPER_ARMS'], LEGS:['THIGHS'], GLUTES:['GLUTES','THIGHS'], CORE:['CORE'], CARDIO:['THIGHS','CALVES'], FULL_BODY:['THIGHS','CORE','SHOULDERS']}[cat] || []);
}
function bodyShapes(out, j, front, near, far, focus, effort) {
  const cap = (a, b, r1, r2, ink) => out.push(['cap', a.x, a.y, r1, b.x, b.y, r2, ink]);
  const swell = .44 + .16 * effort;
  const worked = (a, b, r1, r2, part, from = 0, to = 1, shift = 0) => {
    if (!focus.has(part)) return;
    const ox = j.across.x * shift, oy = j.across.y * shift;
    const p = {x: a.x + (b.x - a.x) * from + ox, y: a.y + (b.y - a.y) * from + oy}, q = {x: a.x + (b.x - a.x) * to + ox, y: a.y + (b.y - a.y) * to + oy};
    cap(p, q, (r1 + (r2 - r1) * from) * swell, (r1 + (r2 - r1) * to) * swell, 'FOCUS');
  };
  const leg = (hip, knee, ankle, toe, ink) => { cap(hip, knee, RR.THIGH, RR.KNEE, ink); worked(hip, knee, RR.THIGH, RR.KNEE, 'THIGHS', .12, .92); worked(hip, knee, RR.THIGH, RR.KNEE, 'GLUTES', 0, .35); cap(knee, ankle, RR.KNEE, RR.ANKLE, ink); worked(knee, ankle, RR.KNEE, RR.ANKLE, 'CALVES', .08, .62); cap(ankle, toe, RR.ANKLE, RR.TOE, ink); };
  const arm = (s, e, h, ink) => { cap(s, e, RR.SHOULDER, RR.ELBOW, ink); worked(s, e, RR.SHOULDER, RR.ELBOW, 'UPPER_ARMS', .25, .9); worked(s, e, RR.SHOULDER, RR.ELBOW, 'SHOULDERS', 0, .38); cap(e, h, RR.ELBOW, RR.WRIST, ink); worked(e, h, RR.ELBOW, RR.WRIST, 'FOREARMS', .08, .75); out.push(['dot', h.x, h.y, RR.HAND, ink, 1]); };
  leg(j.hipL, j.kneeL, j.ankleL, j.toeL, far); arm(j.shoulderL, j.elbowL, j.handL, far);
  const chest = {x: j.hip.x + F.T * .66 * j.up.x, y: j.hip.y + F.T * .66 * j.up.y};
  if (front) {
    const down = {x: -j.up.x, y: -j.up.y};
    const waistL = {x: j.hip.x - .05 * j.across.x + .03 * j.up.x, y: j.hip.y - .05 * j.across.y + .03 * j.up.y}, waistR = {x: j.hip.x + .05 * j.across.x + .03 * j.up.x, y: j.hip.y + .05 * j.across.y + .03 * j.up.y};
    out.push(['poly', [j.shoulderL.x, j.shoulderL.y, j.shoulderR.x, j.shoulderR.y, waistR.x, waistR.y, waistL.x, waistL.y], near]);
    cap(j.shoulderL, j.shoulderR, .027, .027, near); cap(j.hipL, j.hipR, RR.HIP, RR.HIP, near);
    cap({x: j.hip.x + .02 * j.up.x, y: j.hip.y + .02 * j.up.y}, j.neck, .045, .03, near);
    const pecL = {x: j.shoulderL.x + .05 * down.x + .02 * j.across.x, y: j.shoulderL.y + .05 * down.y + .02 * j.across.y}, pecR = {x: j.shoulderR.x + .05 * down.x - .02 * j.across.x, y: j.shoulderR.y + .05 * down.y - .02 * j.across.y};
    if (focus.has('CHEST')) cap(pecL, pecR, .022 * (swell / .52), .022 * (swell / .52), 'FOCUS');
    if (focus.has('BACK')) for (const [s, w, inw] of [[j.shoulderL, waistL, 1], [j.shoulderR, waistR, -1]]) {
      const top = {x: s.x + .045 * down.x + inw * .012 * j.across.x, y: s.y + .045 * down.y + inw * .012 * j.across.y}, bot = {x: w.x + .03 * j.up.x + inw * .008 * j.across.x, y: w.y + .03 * j.up.y + inw * .008 * j.across.y};
      cap(top, bot, .014 * (swell / .52), .008 * (swell / .52), 'FOCUS');
    }
    worked(j.hip, j.neck, .04, .04, 'CORE', .12, .5); worked(j.hipL, j.hipR, RR.HIP, RR.HIP, 'GLUTES');
  } else {
    cap(j.hip, chest, RR.HIP, RR.CHEST, near); cap(chest, j.neck, RR.CHEST, RR.NECK + .008, near);
    worked(j.hip, chest, RR.HIP, RR.CHEST, 'CORE', .18, .92, .008); worked(chest, j.neck, RR.CHEST, RR.NECK + .008, 'CHEST', 0, .62, .014);
    worked(j.hip, chest, RR.HIP, RR.CHEST, 'BACK', .45, 1, -.012); worked(chest, j.neck, RR.CHEST, RR.NECK + .008, 'BACK', 0, .5, -.014);
    worked(j.hip, chest, RR.HIP, RR.CHEST, 'GLUTES', 0, .18, -.01);
  }
  cap(j.neck, j.headBase, RR.NECK, RR.NECK, near); out.push(['dot', j.head.x, j.head.y, F.HD, near, 1]);
  leg(j.hipR, j.kneeR, j.ankleR, j.toeR, near); arm(j.shoulderR, j.elbowR, j.handR, near);
}
function dumbbell(out, h, front) {
  if (!front) { out.push(['dot', h.x, h.y, .031, 'GEAR', 1], ['dot', h.x, h.y, .012, 'GEAR_SOFT', 1]); return; }
  out.push(['seg', h.x - .03, h.y, h.x + .03, h.y, .012, 'GEAR'], ['box', h.x - .047, h.y - .022, .022, .044, 'GEAR'], ['box', h.x + .025, h.y - .022, .022, .044, 'GEAR']);
}
function figShapes(an, t, focus, ghost) {
  const front = an.front, j = jointsOf(poseAt(an, t), front), out = [];
  out.push(['seg', .04, F.G + .012, .96, F.G + .012, .006, 'GROUND']);
  const low = j.all.filter(p => p.y > F.G - .3);
  if (low.length) {
    const l = Math.min(...low.map(p => p.x)), r = Math.max(...low.map(p => p.x)), h = F.G - Math.max(...low.map(p => p.y)), shrink = clamp(1 - h * 2.2, .45, 1), c = (l + r) / 2;
    const rx = Math.min(((r - l) / 2 + .07) * shrink, Math.min(c - .02, .98 - c));
    if (rx > 0) out.push(['oval', c, F.G + .004, rx, .018 * shrink, 'SHADOW']);
  }
  if (ghost && !an.cycle && an.frames.length > 1) bodyShapes(out, jointsOf(an.frames[an.frames.length - 1], front), front, 'GHOST', 'GHOST', new Set(), 0);
  for (const p of an.props) {
    if (p.type === 'line') out.push(['seg', p.from[0], p.from[1], p.to[0], p.to[1], p.w == null ? .02 : p.w, 'GEAR']);
    else if (p.type === 'rect') out.push(['box', p.x, p.y, p.w, p.h, 'GEAR']);
    else if (p.type === 'cable') { const ends = p.at === 'mid' ? [j.hands] : [j.handR, j.handL]; p.from.forEach((s, i) => { const e = ends[i]; if (e) out.push(['seg', s[0], s[1], e.x, e.y, p.w == null ? .008 : p.w, 'GEAR']); }); }
  }
  const ph = t - Math.floor(t);
  bodyShapes(out, j, front, 'NEAR', front ? 'NEAR' : 'FAR', focus, an.cycle ? .6 : 1 - Math.abs(2 * ph - 1));
  for (const p of an.props) {
    if (p.type === 'barbell') {
      const sh = p.at === 'shoulders', c = sh ? {x: j.neck.x - .01, y: j.neck.y + .005} : j.hands;
      if (!front) out.push(['dot', c.x, c.y, .075, 'GEAR', 1], ['dot', c.x, c.y, .056, 'GEAR_SOFT', 0], ['dot', c.x, c.y, .016, 'GEAR_SOFT', 1]);
      else {
        const L = sh ? c.x - .17 : Math.min(j.handL.x, j.handR.x), R = sh ? c.x + .17 : Math.max(j.handL.x, j.handR.x);
        out.push(['seg', L - .11, c.y, R + .11, c.y, .014, 'GEAR']);
        for (const x of [L - .11, R + .11]) out.push(['box', x - .013, c.y - .065, .026, .13, 'GEAR']);
      }
    } else if (p.type === 'handlebar') out.push(front ? ['seg', j.handL.x - .05, j.hands.y, j.handR.x + .05, j.hands.y, .014, 'GEAR'] : ['dot', j.hands.x, j.hands.y, .017, 'GEAR', 1]);
    else if (p.type === 'dumbbells') { dumbbell(out, j.handL, front); dumbbell(out, j.handR, front); }
    else if (p.type === 'kettlebell') out.push(['dot', j.hands.x, j.hands.y + .047, .046, 'GEAR', 1], ['dot', j.hands.x, j.hands.y + .012, .02, 'GEAR', 0]);
    else if (p.type === 'dumbbell') dumbbell(out, (p.hand || 'R') !== 'L' ? j.handR : j.handL, front);
    else if (p.type === 'pad') { const mx = (j.ankleL.x + j.ankleR.x) / 2, my = (j.ankleL.y + j.ankleR.y) / 2, al = dirv(p.angle || 0), hf = (p.len || .001) / 2; out.push(['seg', mx - al.x * hf, my - al.y * hf, mx + al.x * hf, my + al.y * hf, p.w == null ? .05 : p.w, 'GEAR']); }
  }
  return out;
}
const capSides = (x1, y1, r1, x2, y2, r2) => {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
  if (L <= Math.abs(r1 - r2) || L < 1e-6) return null;
  const ux = dx / L, uy = dy / L, an = Math.acos(clamp((r1 - r2) / L, -1, 1)), c = Math.cos(an), s = Math.sin(an);
  const ax = ux * c - uy * s, ay = ux * s + uy * c, bx = ux * c + uy * s, by = -ux * s + uy * c;
  return [x1 + r1 * ax, y1 + r1 * ay, x2 + r2 * ax, y2 + r2 * ay, x2 + r2 * bx, y2 + r2 * by, x1 + r1 * bx, y1 + r1 * by];
};
const hexRgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const mixC = (a, b, t) => { const A = hexRgb(a), B = hexRgb(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; };
let inkKey = '', INK = {};
function inksNow() {
  const key = col.card + col.ink;
  if (key !== inkKey) {
    inkKey = key; const s = col.card, n = col.ink, dark = !col.light;
    INK = {GROUND: mixC(s, n, .14), SHADOW: mixC(s, n, dark ? .16 : .1), GHOST: mixC(s, n, dark ? .12 : .075), GEAR: mixC(s, n, .62), GEAR_SOFT: mixC(s, n, .3), FAR: mixC(s, n, dark ? .5 : .42), NEAR: n, FOCUS: dark ? '#D2F24B' : '#B8DD22'};
  }
  return INK;
}
function fig(cv, e, t) {
  const w = cv.clientWidth * DPR, h = cv.clientHeight * DPR;
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = cv.getContext('2d'), I = inksNow(), s = Math.min(w, h), ox = (w - s) / 2, oy = (h - s) / 2;
  c.clearRect(0, 0, w, h); c.save(); c.translate(ox, oy); c.lineCap = 'round';
  for (const q of figShapes(e.a, t, e.focus, true)) {
    const k = q[0];
    if (k === 'seg') { c.strokeStyle = I[q[6]]; c.lineWidth = q[5] * s; c.beginPath(); c.moveTo(q[1] * s, q[2] * s); c.lineTo(q[3] * s, q[4] * s); c.stroke(); }
    else if (k === 'dot') { c.beginPath(); c.arc(q[1] * s, q[2] * s, q[3] * s, 0, 7); if (q[5]) { c.fillStyle = I[q[4]]; c.fill(); } else { c.strokeStyle = I[q[4]]; c.lineWidth = .006 * s; c.stroke(); } }
    else if (k === 'box') { c.fillStyle = I[q[5]]; c.fillRect(q[1] * s, q[2] * s, q[3] * s, q[4] * s); }
    else if (k === 'cap') {
      c.fillStyle = I[q[7]]; c.beginPath(); c.arc(q[1] * s, q[2] * s, q[3] * s, 0, 7); c.fill(); c.beginPath(); c.arc(q[4] * s, q[5] * s, q[6] * s, 0, 7); c.fill();
      const p = capSides(q[1], q[2], q[3], q[4], q[5], q[6]); if (p) { c.beginPath(); c.moveTo(p[0] * s, p[1] * s); for (let i = 2; i < 8; i += 2) c.lineTo(p[i] * s, p[i + 1] * s); c.closePath(); c.fill(); }
    }
    else if (k === 'oval') { c.fillStyle = I[q[5]]; c.beginPath(); c.ellipse(q[1] * s, q[2] * s, q[3] * s, q[4] * s, 0, 0, 7); c.fill(); }
    else if (k === 'poly') { const p = q[1]; c.fillStyle = I[q[2]]; c.beginPath(); c.moveTo(p[0] * s, p[1] * s); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i] * s, p[i + 1] * s); c.closePath(); c.fill(); }
  }
  c.restore();
}
for (const k in APP_EX) { const e = APP_EX[k]; e.a = parseAnim(e.a); e.focus = focusOf(e.c, e.m); }
const ORDER = Object.keys(APP_EX), picked = new Set();
// The app's 3D animations (app assets/anim3d, same files), with the GymChief mark the app puts on every animation.
$('grid8').innerHTML = ORDER.map(k => `<button class="mv rv" type="button" data-ex="${k}" aria-pressed="false"><span class="a3"><img src="/assets/anim/${k}.webp" alt="" width="480" height="480" loading="lazy" decoding="async"><i class="mk" aria-hidden="true">GymChief</i></span><span class="cap"><span><b>${esc(APP_EX[k].n)}</b><small>${esc(APP_EX[k].m)}</small></span><span class="plus" aria-hidden="true">+</span></span></button>`).join('');
const scenes = []; // the 3D animations play by themselves; the old drawn figures are no longer shown
function drawStill() { for (const s of scenes) fig(s.cv, s.e, s.e.a.cycle ? .4 : .5); }
$('grid8').addEventListener('click', e => {
  const b = e.target.closest('.mv'); if (!b) return;
  const k = b.dataset.ex; picked.has(k) ? picked.delete(k) : picked.add(k);
  b.setAttribute('aria-pressed', String(picked.has(k))); b.querySelector('.plus').textContent = picked.has(k) ? '✓' : '+';
  $('plan').textContent = picked.size ? `Today's plan: ${ORDER.filter(x => picked.has(x)).map(x => APP_EX[x].n).join(', ')}` : "Tap exercises to build today's plan";
});
$('send').addEventListener('click', () => toast(picked.size ? `Today's plan (${picked.size} exercise${picked.size > 1 ? 's' : ''}) ready to send on WhatsApp to <b>Morning batch</b> · 46 members` : 'Pick at least one exercise first'));

/* ---------- lights off ---------- */
const lamps = [...document.querySelectorAll('#lamps i')], endEl = $('end'), word = $('word');
let offDone = false;
function lightsOff() {
  if (offDone) return; offDone = true;
  const order = [0, 6, 1, 5, 2, 4, 3];
  order.forEach((k, i) => setTimeout(() => lamps[k].classList.add('off'), reduce ? 0 : 420 + i * 300));
  setTimeout(() => $('done').classList.add('on'), reduce ? 0 : 420 + order.length * 300 + 200);
}
endEl.addEventListener('pointermove', e => { const r = word.getBoundingClientRect(); word.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); word.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); });

/* ---------- watchers ---------- */
const io = new IntersectionObserver(es => es.forEach(en => {
  const el = en.target;
  if (el.classList.contains('rv') && en.isIntersecting) el.classList.add('in');
  if (el === bc && en.isIntersecting) bc.classList.add('on');
  if (el.classList.contains('mv')) { const s = scenes.find(x => x.el === el); if (s) s.on = en.isIntersecting; }
  if (el.classList.contains('lab')) labOn = en.isIntersecting;
  if (el === endEl && en.isIntersecting) lightsOff();
}), {threshold: .18});
document.querySelectorAll('.rv,.lab,.mv').forEach(el => io.observe(el)); io.observe(bc); io.observe(endEl);

/* ---------- start ---------- */
setTheme(root.dataset.theme || 'black', false);
panels(); doorLog(); setTab('home');
opening();
if (reduce) drawStill();
else {
  const secP = el => { const r = el.getBoundingClientRect(); return {p: clamp(-r.top / Math.max(1, r.height - innerHeight)), vis: r.bottom > 0 && r.top < innerHeight}; };
  let last = performance.now(), lastDP = 0;
  const loop = n => {
    const dt = Math.min(.05, (n - last) / 1000), t = n / 1000; last = n;
    const d = secP(duesEl); if (d.vis) duesFrame(d.p);
    const k = secP(deskEl);
    vel = vel * .9 + ((k.p - lastDP) / Math.max(dt, .001)) * 1.2; lastDP = k.p;
    if (k.vis) { deskFrame(k.p); stars(dt); }
    for (const s of scenes) if (s.on) fig(s.cv, s.e, t / s.e.a.seconds);
    requestAnimationFrame(loop);
  };
  duesFrame(secP(duesEl).p); deskFrame(secP(deskEl).p);
  requestAnimationFrame(loop);
}
}
