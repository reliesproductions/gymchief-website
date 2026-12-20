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

/* ---------- opening: a finger on the machine, the door opens, the gym lights up ----------
   Times in ms. The last frame puts the gym's middle lamp exactly on the headline lamp, then the scene fades. */
const WARM = '255,236,204', VOLT = '210,242,75', CEIL = 3.5, LAMP_R = .44;
const ease = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); }, out = t => 1 - Math.pow(1 - clamp(t), 3);
const span = (t, a, b) => ease((t - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;
const T = {touch: 380, ok: 720, open: 860, opened: 1650, inside: 2600, end: 2850};
const DOOR = {w: .82, h: 2.35}, PAD = {x: 1.23, y: 1.4, w: .27, h: .42, sy: 1.285};
const LAMPS = [];
for (const z of [17, 13, 9.6, 6.6, 4.7]) for (const x of [-2.8, 0, 2.8]) LAMPS.push({x, z});
const RACK = LAMPS.find(l => l.x === 0 && l.z === 6.6);
LAMPS.forEach(l => l.on = (17 - l.z) / 12.3 * .6 + Math.abs(l.x) * .03);
/* the 3D gym: three finished pictures (back lamps on, middle lamps on, all on) made by gym-3d/gym_hall.py.
   In each, the front lamp is 150 px wide with its centre 99 px from the top; hor is the height of the horizon. If they are not here in time, gym() draws a simple one. */
const PICS = window.GYM || null, STEPS = [[860, 1040], [1120, 1300], [1400, 1640]];
const picsReady = () => !!PICS && PICS.img.every(i => i.complete && i.naturalWidth);
let locked; // once the door moves, keep to the pictures or to the simple gym: never swap in the middle
function photo(c, w, h, cam, t, goal, push) {
  const k = Math.max(goal.r / 75, w / PICS.w, (h - goal.y) / (PICS.h - 99)), zoom = 9 / (9 + cam.end - cam.z) * k;
  const x = w / 2 - cam.x * h * .9 / (9 + cam.end - cam.z), y = mix(h * .45, goal.y + (PICS.hor - 99) * k, push);
  const a = STEPS.map(s => span(t, s[0], s[1])); let i = 0; while (i < 2 && a[i + 1] >= 1) i++;
  for (; i < 3 && a[i] > 0; i++) { c.globalAlpha = a[i]; c.drawImage(PICS.img[i], x - PICS.w / 2 * zoom, y - PICS.hor * zoom, PICS.w * zoom, PICS.h * zoom); }
  c.globalAlpha = 1;
}
function gym(c, w, h, cam, lit) {
  const f = h * .9, hor = h * .45, cx = w / 2, W = WARM, D = z => Math.max(.05, z - cam.z);
  const P = (x, y, z) => [cx + (x - cam.x) * f / D(z), hor + (cam.y - y) * f / D(z)];
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.fillStyle = '#050504'; c.fillRect(0, 0, w, h);
  const B = LAMPS.map(l => ease((lit - l.on) / .22)), amb = B.reduce((a, b) => a + b, 0) / B.length, rb = B[B.length - 1];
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
    const fx = P(l.x, 0, l.z)[0], fy = (yN + yF) / 2, rx = R * f / D(l.z), ry = Math.max(2, (yN - yF) / 2), tw = .16 * f / D(l.z);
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
  c.fillStyle = 'rgba(0,0,0,.5)'; c.save(); const sh = P(0, 0, 7); c.translate(sh[0], sh[1]); c.scale(1, .16); c.beginPath(); c.arc(0, 0, 1.25 * f / D(7), 0, 7); c.fill(); c.restore();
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
    const b = B[i], q = P(l.x, CEIL, l.z), rx = LAMP_R * f / D(l.z), ry = rx * .09;
    if (b) { const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], rx * 2.6); g.addColorStop(0, `rgba(${W},${.42 * b})`); g.addColorStop(1, `rgba(${W},0)`); c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], rx * 2.6, 0, 7); c.fill(); }
    c.fillStyle = b ? `rgba(255,250,238,${.15 + .85 * b})` : 'rgba(255,255,255,.06)';
    c.beginPath(); c.ellipse(q[0], q[1], rx, ry, 0, 0, 7); c.fill();
  });
  c.globalCompositeOperation = 'source-over';
}
/* a light grey hand, the same look as the 3D exercise figures; (0,0) is the fingertip */
function hand(c, u) {
  const round = (x0, x1, d = 1) => { const g = c.createLinearGradient(x0 * u, 0, x1 * u, 0), v = n => Math.round(n * d); g.addColorStop(0, `rgb(${v(168)},${v(170)},${v(174)})`); g.addColorStop(.28, `rgb(${v(236)},${v(236)},${v(234)})`); g.addColorStop(.62, `rgb(${v(188)},${v(190)},${v(193)})`); g.addColorStop(1, `rgb(${v(84)},${v(86)},${v(91)})`); return g; };
  const path = (pts, fill) => { c.beginPath(); c.moveTo(pts[0] * u, pts[1] * u); for (let i = 2; i < pts.length; i += 6) c.bezierCurveTo(...pts.slice(i, i + 6).map(v => v * u)); c.closePath(); c.fillStyle = fill; c.fill(); };
  const drop = (blur, y, a) => { c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = blur * u; c.shadowOffsetY = y * u; };
  c.save(); drop(.05, .03, .6);
  /* back of the hand running into the wrist and forearm */
  path([-.026,.15, -.04,.2,-.036,.25,-.022,.3, -.012,.345,-.014,.4,-.03,.62, -.03,.8,.13,.8,.125,.62, .118,.45,.098,.36,.1,.3, .118,.25,.118,.2,.1,.145, .07,.11,0,.11,-.026,.15], round(-.035, .125, .92)); c.restore();
  /* three fingers folded under */
  for (const [x, y, w, h, d] of [[.074,.137,.031,.07,.66],[.047,.124,.034,.082,.78],[.018,.118,.035,.086,.88]]) { c.save(); drop(.012, .006, .5); c.translate((x + w / 2) * u, y * u); c.rotate(-.06); c.beginPath(); c.roundRect(-w / 2 * u, 0, w * u, h * u, [w * .5 * u, w * .5 * u, w * .42 * u, w * .42 * u]); c.fillStyle = round(-w / 2, w / 2, d); c.fill(); c.restore(); }
  /* thumb, tucked along the side */
  c.save(); drop(.012, .006, .4); path([-.03,.275, -.05,.24,-.056,.2,-.046,.168, -.04,.15,-.022,.152,-.02,.172, -.02,.2,-.008,.23,-.004,.26, -.006,.285,-.022,.29,-.03,.275], round(-.056, 0, .9)); c.restore();
  /* pointing finger: narrow tip, slightly thicker at the joints */
  c.save(); drop(.025, .014, .55);
  path([-.0125,.004, -.012,-.011,.012,-.011,.0125,.004, .0145,.02,.0145,.035,.0155,.05, .0165,.07,.0165,.085,.018,.1, .021,.12,.024,.15,.026,.175, .02,.2,-.02,.2,-.024,.175, -.022,.14,-.019,.12,-.018,.1, -.0165,.085,-.0165,.07,-.0155,.05, -.0145,.035,-.0145,.02,-.0125,.004], round(-.018, .019)); c.restore();
  path([-.008,.006, -.008,-.003,.008,-.003,.008,.006, .0088,.014,.0085,.019,.0075,.0225, .004,.0255,-.004,.0255,-.0075,.0225, -.0085,.019,-.0088,.014,-.008,.006], 'rgba(255,255,255,.42)');
  c.strokeStyle = 'rgba(70,72,78,.38)'; c.lineWidth = Math.max(1, .0015 * u);
  for (const [y, k] of [[.047, .011], [.0515, .0125], [.099, .012], [.104, .0135]]) { c.beginPath(); c.moveTo(-k * u, y * u); c.quadraticCurveTo(0, (y + .0035) * u, k * u, y * u); c.stroke(); }
}
function camera(t, w, h, goal) {
  const f = h * .9, tall = w / h < .8;
  const near = tall ? 1.02 : .98, far = tall ? 3.3 : 2.75;
  const czEnd = 4.7 - LAMP_R * f / goal.r, wall = czEnd - .35;
  const back = span(t, T.ok - 40, 1420), push = span(t, 1180, T.inside);
  return {wall, push, end: czEnd, x: mix(tall ? PAD.x : PAD.x - .2, 0, back), y: mix(mix(tall ? 1.27 : 1.33, 1.45, back), CEIL - (h * .45 - goal.y) / f * (4.7 - czEnd), push),
    z: mix(wall - mix(near, far, back) + .05 * out(t / T.ok), czEnd, push)};
}
function scene(c, w, h, t, goal) {
  const f = h * .9, hor = h * .45, cx = w / 2, cam = camera(t, w, h, goal);
  const ok = out((t - T.ok) / 160), gap = span(t, T.open, T.opened), lit = span(t, T.open - 60, 2000) * 1.0;
  const zw = cam.wall - cam.z, S = f / Math.max(zw, .02), X = x => cx + (x - cam.x) * S, Y = y => hor + (cam.y - y) * S;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.fillStyle = '#050504'; c.fillRect(0, 0, w, h);
  const dl = X(-DOOR.w), dr = X(DOOR.w), dt = Y(DOOR.h), db = Y(0);
  const inFront = zw > .06;
  if (gap > 0) { c.save(); if (inFront) { c.beginPath(); c.rect(dl, dt, dr - dl, db - dt); c.clip(); } if (locked ?? picsReady()) photo(c, w, h, cam, t, goal, cam.push); else gym(c, w, h, cam, lit); c.restore(); }
  if (inFront) {
    const glow = gap * clamp(lit * 1.6);
    /* door leaves */
    c.save(); c.beginPath(); c.rect(dl, dt, dr - dl, db - dt); c.clip();
    const hw = DOOR.w * S, sl = gap * hw * .97;
    for (const s of [-1, 1]) {
      const x = s < 0 ? dl - sl : X(0) + sl, edge = s < 0 ? x + hw : x;
      const g = c.createLinearGradient(x, 0, x + hw, 0); const lo = '#0d0e0e', hi = '#1b1d1d';
      g.addColorStop(0, s < 0 ? lo : hi); g.addColorStop(1, s < 0 ? hi : lo); c.fillStyle = g; c.fillRect(x, dt, hw, db - dt);
      c.fillStyle = 'rgba(255,255,255,.035)'; c.beginPath(); c.moveTo(x + hw * .2, dt); c.lineTo(x + hw * .55, dt); c.lineTo(x + hw * .1, db); c.lineTo(x - hw * .25, db); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.09)'; c.lineWidth = .03 * S; c.strokeRect(x + .015 * S, dt, hw - .03 * S, db - dt);
      c.fillStyle = '#8d8e8c'; c.beginPath(); c.roundRect(edge - s * -.09 * S - .014 * S, Y(1.5), .028 * S, .6 * S, .014 * S); c.fill();
      c.fillStyle = `rgba(${WARM},${.85 * clamp(gap * 6)})`; c.fillRect(edge - .006 * S, dt, .012 * S, db - dt);
    }
    c.restore();
    /* wall */
    c.beginPath(); c.rect(0, 0, w, h); c.rect(dl, dt, dr - dl, db - dt); c.fillStyle = '#121312'; c.fill('evenodd');
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.rect(dl, dt, dr - dl, db - dt); c.clip('evenodd');
    let g = c.createRadialGradient(X(PAD.x), Y(PAD.y + .25), 0, X(PAD.x), Y(PAD.y), 1.15 * S);
    g.addColorStop(0, 'rgba(255,250,240,.17)'); g.addColorStop(1, 'rgba(255,250,240,0)'); c.fillStyle = g; c.fillRect(0, 0, w, db);
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = Math.max(1, .006 * S);
    for (const y of [.55, 1.1, 1.65, 2.2, 2.75, 3.3]) { c.beginPath(); c.moveTo(0, Y(y)); c.lineTo(w, Y(y)); c.stroke(); }
    if (ok) { g = c.createRadialGradient(X(PAD.x), Y(PAD.sy), 0, X(PAD.x), Y(PAD.sy), .62 * S); g.addColorStop(0, `rgba(${VOLT},${.3 * ok * (1 - gap * .6)})`); g.addColorStop(1, `rgba(${VOLT},0)`); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    /* floor outside, and the light falling on it */
    const F = (x, d) => { const z = Math.max(.12, zw - d); return [cx + (x - cam.x) * f / z, hor + cam.y * f / z]; };
    if (db < h) {
      c.fillStyle = '#0a0b0a'; c.fillRect(0, db, w, h - db);
      if (glow) { const o = DOOR.w * gap, q = [F(-o, 0), F(o, 0), F(o * 1.9, zw - .35), F(-o * 1.9, zw - .35)]; g = c.createLinearGradient(0, db, 0, h * 1.1); g.addColorStop(0, `rgba(${WARM},${.5 * glow})`); g.addColorStop(1, `rgba(${WARM},.04)`); c.fillStyle = g; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); }
    }
    if (glow) for (const s of [-1, 1]) { c.save(); c.translate(s < 0 ? dl : dr, (dt + db) / 2); c.scale(.45, 1); g = c.createRadialGradient(0, 0, 0, 0, 0, 1.5 * S); g.addColorStop(0, `rgba(${WARM},${.17 * glow})`); g.addColorStop(1, `rgba(${WARM},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1.5 * S, 0, 7); c.fill(); c.restore(); }
    c.restore();
    /* door frame, with a light strip that turns green */
    const fr = .035 * S; c.beginPath(); c.moveTo(dl - fr, db); c.lineTo(dl - fr, dt - fr); c.lineTo(dr + fr, dt - fr); c.lineTo(dr + fr, db); c.strokeStyle = '#2b2d2c'; c.lineWidth = .07 * S; c.stroke();
    c.strokeStyle = ok ? `rgba(${VOLT},${.25 + .75 * ok})` : 'rgba(255,255,255,.14)'; c.lineWidth = Math.max(1.5, .012 * S); c.shadowColor = `rgba(${VOLT},.9)`; c.shadowBlur = S < h * .6 ? ok * .06 * S : 0;
    c.stroke(); c.shadowBlur = 0;
    /* the fingerprint machine */
    if (X(PAD.x - PAD.w) < w) {
    const px = X(PAD.x - PAD.w / 2), py = Y(PAD.y + PAD.h / 2), pw = PAD.w * S, ph = PAD.h * S, r = .03 * S, mx = X(PAD.x);
    c.save(); c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = .07 * S; c.shadowOffsetY = .03 * S; g = c.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#34373a'); g.addColorStop(1, '#17191a'); c.fillStyle = g; c.beginPath(); c.roundRect(px, py, pw, ph, r); c.fill(); c.restore();
    c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = Math.max(1, .003 * S); c.beginPath(); c.roundRect(px, py, pw, ph, r); c.stroke();
    const sx = px + .022 * S, sy = py + .024 * S, sw = pw - .044 * S, sh = .17 * S;
    c.fillStyle = '#0b1210'; c.beginPath(); c.roundRect(sx, sy, sw, sh, .012 * S); c.fill();
    c.fillStyle = `rgba(${VOLT},${ok})`; c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (ok < .5) { c.globalAlpha = 1 - ok * 2; c.fillStyle = '#eef0ea'; c.font = `500 ${.058 * S}px system-ui,sans-serif`; c.fillText('05:00', mx, sy + sh * .4); c.fillStyle = 'rgba(238,240,234,.6)'; c.font = `${.021 * S}px system-ui,sans-serif`; c.fillText(t < T.touch ? 'Place your finger' : 'Reading…', mx, sy + sh * .75); c.globalAlpha = 1; }
    else { c.strokeStyle = '#14170f'; c.lineWidth = .014 * S; c.lineCap = c.lineJoin = 'round'; const k = out((t - T.ok - 40) / 220), pts = [[-.036, .0], [-.01, .026], [.042, -.03]]; c.beginPath(); c.moveTo(mx + pts[0][0] * S, sy + sh * .38 + pts[0][1] * S); const a = clamp(k * 3), b = clamp(k * 1.5 - .5); c.lineTo(mx + mix(pts[0][0], pts[1][0], a) * S, sy + sh * .38 + mix(pts[0][1], pts[1][1], a) * S); if (b) c.lineTo(mx + mix(pts[1][0], pts[2][0], b) * S, sy + sh * .38 + mix(pts[1][1], pts[2][1], b) * S); c.stroke(); c.lineCap = 'butt'; c.fillStyle = '#14170f'; c.font = `600 ${.027 * S}px system-ui,sans-serif`; c.fillText('Welcome', mx, sy + sh * .8); }
    /* finger pad */
    const fy = Y(PAD.sy), R = .052 * S, on = clamp((t - T.touch + 120) / 160);
    c.fillStyle = '#08090a'; c.beginPath(); c.arc(mx, fy, R * 1.22, 0, 7); c.fill();
    c.shadowColor = ok ? `rgb(${VOLT})` : 'rgb(120,200,255)'; c.shadowBlur = (.02 + .05 * on) * S; c.strokeStyle = ok > .5 ? `rgb(${VOLT})` : `rgba(130,205,255,${.45 + .55 * on})`; c.lineWidth = .007 * S;
    c.beginPath(); c.arc(mx, fy, R * 1.22, 0, 7); c.stroke(); c.shadowBlur = 0;
    c.lineWidth = .0035 * S; for (let i = 1; i < 6; i++) { c.beginPath(); c.ellipse(mx, fy + .008 * S, R * i * .15, R * i * .185, 0, Math.PI * (.95 + i * .012), Math.PI * (2.05 + i * .05)); c.stroke(); }
    /* the hand comes in, presses, and leaves */
    const come = out(t / T.touch), go = span(t, T.ok + 60, T.ok + 480);
    if (go < 1) { const away = (1 - come) * .3 + go * .75, press = t > T.touch && go === 0 ? .985 : 1; c.save(); c.translate(mx + away * .55 * S, fy - .012 * S + away * S); c.rotate(-.34); hand(c, S * 1.2 * press); c.restore(); g = c.createLinearGradient(mx, Y(PAD.sy - .24), mx, Y(PAD.sy - .62)); g.addColorStop(0, 'rgba(10,11,10,0)'); g.addColorStop(1, 'rgba(10,11,10,.92)'); c.globalAlpha = 1 - go; c.fillStyle = g; c.fillRect(0, Y(PAD.sy - .24), w, h); c.globalAlpha = 1; }
    }
  }
  const v = c.createRadialGradient(cx, h * .48, h * .3, cx, h * .5, Math.max(w, h) * .8);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.65)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
}
function opening() {
  if (!root.classList.contains('loading')) { root.classList.add('ready'); return; }
  const ld = $('ld'), lc = $('lc'), c = lc.getContext('2d'), say = $('say'); let t0 = performance.now(), held = 0, warm = false;
  let done = false, said = '', goal, Q = Math.min(DPR, 1.5), last = 0, slow = 0; // Q: picture sharpness, lowered on slow phones
  const size = () => {
    lc.width = innerWidth * Q; lc.height = innerHeight * Q;
    const b = document.querySelector('.hero .lamp').getBoundingClientRect();
    goal = {y: (b.top + b.height / 2) * Q, r: b.width / 2 * Q};
  };
  size(); addEventListener('resize', size);
  const finish = () => { if (done) return; done = true; try { localStorage.setItem('gc-intro', '2'); } catch (e) {} ld.classList.add('out'); root.classList.remove('loading'); root.classList.add('ready'); setTimeout(() => { ld.remove(); removeEventListener('resize', size); }, 600); };
  $('skip').addEventListener('click', finish);
  addEventListener('keydown', e => { if (e.key === 'Escape') finish(); });
  const step = n => {
    if (!ld.isConnected) return;
    let t = n - t0;
    if (last && t < T.open && n - last > 42 && ++slow === 4 && Q > .8) { Q = .8; size(); }
    /* wait a moment at the green light if the gym pictures are still on their way */
    if (PICS && t > T.open - 30 && !picsReady() && held < 900 && last) { held += n - last; t0 += n - last; t = n - t0; }
    last = n;
    if (t >= T.open) locked ??= picsReady();
    const line = t < T.ok ? '' : t < 1500 ? '<span class="ok">Fees paid.</span>' : t < 2250 ? '<span>Door open.</span>' : '';
    if (!warm && picsReady()) { warm = true; PICS.img.forEach(i => c.drawImage(i, 0, 0, 4, 4)); }
    scene(c, lc.width, lc.height, Math.min(t, T.end), goal);
    if (line !== said) say.innerHTML = said = line;
    if (t > T.end - 200) finish();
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

/* ---------- play the opening again (top right of the first screen) ---------- */
const again = $('again');
if (again && !reduce) { again.hidden = false; again.addEventListener('click', () => { try { localStorage.removeItem('gc-intro'); } catch (e) {} history.scrollRestoration = 'manual'; scrollTo(0, 0); if (location.hash) location.href = '/'; else location.reload(); }); }

/* ---------- start ---------- */
setTheme(root.dataset.theme || 'black', false);
opening();
}
