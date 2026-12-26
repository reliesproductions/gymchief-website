/* GymChief new design: the walk through the gym and the small things you can try. No libraries. */
(() => {
if (!document.documentElement.classList.contains('js')) return;          /* Opera Mini and the like: the plain page stays as it is */
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, soft = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const between = (list, f) => { const i = clamp(Math.floor(f), 0, list.length - 1), j = Math.min(i + 1, list.length - 1), a = clamp(f - i), p = list[i], q = list[j]; return typeof p === 'number' ? mix(p, q, a) : p.map((v, k) => mix(v, q[k], a)); };
const ask = location.search, still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(ask), touch = matchMedia('(pointer: coarse)').matches;
const net = navigator.connection || {}, thrifty = !!net.saveData || /2g/.test(net.effectiveType || ''), weak = thrifty || /[?&]lite/.test(ask) || (navigator.deviceMemory || 8) <= 2;
/* where the parts of the page are: measured once and after every change of size, so scrolling itself never has to measure */
const spots = new Map(); let Y = 0;
function measure() { const y = scrollY; for (const e of spots.keys()) { const r = e.getBoundingClientRect(); spots.set(e, [r.top + y, r.height]); } }
const spot = e => { const [t, h] = spots.get(e); return { top: t - Y, bottom: t - Y + h, height: h }; };
const jobs = []; let running = false, last = 0;
function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
function loop(t) { const dt = clamp(t - last, 1, 60); last = t; let more = run ? stepRun(dt) : tour ? stepTour(dt) : false; if (!light && (run || tour?.t >= 0)) feel(dt); Y = scrollY; remember(t); for (const j of jobs) more = j(dt, t) || more; if (more) requestAnimationFrame(loop); else running = false; }
addEventListener('scroll', wake, { passive: true });
/* a phone that cannot keep up (more than half of the last 14 pictures too late) gets a lighter film: fewer dots, nothing melted. Everybody else never notices this */
let light = false, slow = 0, few = 0;
function feel(dt) { slow += dt > 40 ? 1 : 0; /* 33 is normal on a phone that saves its battery */ if (++few < 14) return; if (slow > 7) { light = true; size(film, fx, vw, lvh); dirty = true; layoutGate(); layoutEnd(); } slow = few = 0; }

/* ---------- sizes ---------- */
const probe = document.createElement('div'); probe.setAttribute('style', 'position:absolute;top:0;visibility:hidden;width:0;height:100vh;height:100svh'); document.body.append(probe);
let vw = 0, lvh = 0, svh = 0, kind = '', T = null, reel = null, man = null, manEye = null, fine = null, fineEye = null, half = null, halfEye = null, eye = null, gateEye = null, endEye = null, dpr = 1;
const walk = $('.walk'), stage = $('#stage'), film = $('#film'), fx = film.getContext('2d', { alpha: false }), poster = $('#poster');
const paint = $('#paint'), mat = $('#mat'), finger = $('#finger'), shade = $('#shade'), says = $$('.say'), tagS = $('#tag-s'), tagT = $('#tag-t'), onward = $('#onward');
const lime = $('#lime'), tell = $('#tell'), steps = $$('.step'), phone = $('#phone'), shots = $$('.glass img'), lifts = $('#lifts'), picks = $$('#picks button'), bar = $('#bar');
const LAST = 179, STOPS = [0, 44, 70, 104, 150, 179];

/* the walk goes slower where there is something to read or see */
const pace = f => f === 100 || f === 101 ? 3.4 : f < 3 ? 1.5 : f < 30 ? 1.05 : f > 84 && f < 112 ? 1.35 : f >= 112 && f < 134 ? .72 : f > 136 && f < 154 ? 1.2 : 1;
const sum = [0]; for (let f = 1; f <= LAST; f++) sum[f] = sum[f - 1] + pace(f);
let ppf = 20, FILM = 0, LIME = 0, STEP = 0, S = 1, ox = 0, oxMid = 0, oxHero = 0, oyMid = 0, oyHero = 0, phoneTo = null, pw = 240, limeAt = null;
const yOf = f => between(sum, f) * ppf;
function frameAt(y) { const v = clamp(y / ppf, 0, sum[LAST]); let a = 0, b = LAST; while (b - a > 1) { const m = (a + b) >> 1; sum[m] <= v ? a = m : b = m; } return a + (v - sum[a]) / (sum[b] - sum[a]); }

/* ---------- words painted on the two halves of a door ---------- */
const WORDS = {
  hero: { tall: ['Run your', 'whole gym', 'from one', 'phone.'], wide: ['Run your', 'whole gym', 'from one phone.'] },
  end: { tall: ['Try it', 'free for', '30 days.'], wide: ['Try it free', 'for 30 days.'] },
  ask: { tall: ['Who is', 'at the', 'door?'], wide: ['Who is', 'at the door?'] },
  ajay: { tall: ['Come in,', 'Ajay.'], wide: ['Come in,', 'Ajay.'] },
  arjun: { tall: ['Not yet,', 'Arjun.'], wide: ['Not yet,', 'Arjun.'] },
  you: { tall: ['Opened', 'by you.'], wide: ['Opened', 'by you.'] }
};
function letter(box, what) {
  const lines = WORDS[what][kind], [x0, y0, x1, y1] = T.door[0], W = x1 - x0, H = y1 - y0;
  let l = $('.leaf.l', box), r = $('.leaf.r', box);
  if (!l) { l = document.createElement('div'); l.className = 'leaf l'; box.append(l); }
  if (!r) { r = document.createElement('div'); r.className = 'leaf r'; r.setAttribute('aria-hidden', 'true'); box.append(r); }
  box.style.width = W + 'px'; box.style.height = H + 'px'; box._w = what;
  for (const e of [l, r]) { e.replaceChildren(...lines.flatMap((t, i) => { const s = document.createElement('span'); s.className = 'ln'; s.textContent = t; s.style.fontSize = '200px'; return i ? [' ', s] : [s]; })); e.classList.add('fit'); }
  const wide = $$('.ln', l).map(s => s.offsetWidth), full = W * (kind === 'tall' ? .83 : .8); let size = wide.map(w => 200 * full / w);
  const tall = size.reduce((a, v) => a + v * .8, 0), room = H * (kind === 'tall' ? .72 : .74), k = Math.min(1, room / tall);
  for (const e of [l, r]) $$('.ln', e).forEach((s, i) => s.style.fontSize = (size[i] * k).toFixed(1) + 'px');
}
function doors(box, f, s, x, y) {                        /* puts the words exactly on the doors of picture f */
  const vis = f < 26.5; box.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) return;
  const d = between(T.door, f), g = clamp(between(T.slide, f), 0, 1.02), W = T.door[0][2] - T.door[0][0];
  box.style.transform = `translate(${(x + d[0] * s).toFixed(2)}px,${(y + d[1] * s).toFixed(2)}px) scale(${((d[2] - d[0]) / W * s).toFixed(5)})`;
  box.children[0].style.transform = `translateX(${(-50 * g).toFixed(3)}%)`; box.children[1].style.transform = `translateX(${(50 * g).toFixed(3)}%)`;
}

/* ---------- how much of what the start needs has arrived: the ring of the finger machine fills, the word below it counts ---------- */
const word = finger.lastElementChild, WALK = word.textContent;
let most = 0, came = 0 /* when the last picture arrived */;
/* a band under the top bar, as long as the doors are shut: it counts, it always moves, it answers whoever taps or swipes too early, and it says so when the line is slow or gone */
const band = document.createElement('div'); band.className = 'wait'; band.setAttribute('role', 'progressbar'); band.setAttribute('aria-label', 'The gym is loading'); band.innerHTML = '<p><b></b><span></span></p><i><u></u></i>'; stage.append(band);
let early = 0;
function tellWait() {
  const n = performance.now(), on = finger.classList.contains('load') && !taken; band.classList.toggle('on', on); if (!on) return;
  const t = n - came > 5000 ? 'No internet, waiting …' : n - early < 2600 ? 'Opens by itself in a moment' : n > 14000 ? 'Slow internet, still loading …' : 'Getting the gym ready …';
  const b = band.querySelector('b'); if (b.textContent !== t) b.textContent = t; const q = Math.floor(most * 100); band.querySelector('span').textContent = q + '%'; band.setAttribute('aria-valuenow', q); band.style.setProperty('--load', most.toFixed(3));
}
function tooEarly() { const n = performance.now(); if (n - early < 700) return; early = n; tellWait(); band.classList.remove('hey'); void band.offsetWidth; band.classList.add('hey'); }
function showLoad() { let a = 0, b = 0; for (const r of [reel, man, half, fine]) if (r) { const n = r.need(); a += Math.min(r.got, n); b += n; } a = b ? a / b : 1; came = performance.now(); most = a = Math.max(most, a); finger.style.setProperty('--load', a.toFixed(3)); word.textContent = a < 1 && finger.classList.contains('load') ? 'Opening\n' + Math.floor(a * 100) + '%' : WALK; tellWait(); }

/* ---------- layout ---------- */
function size(c, ctx, w, h, most = 2) { const q = Math.min(dpr, light ? 1.35 : most); const W = Math.round(w * q), H = Math.round(h * q); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } ctx.setTransform(q, 0, 0, q, 0, 0); ctx.imageSmoothingQuality = light ? 'low' : 'high'; }
function layout(force) {
  const w = document.documentElement.clientWidth, l = stage.offsetHeight, s = probe.offsetHeight;
  if (!force && w === vw && Math.abs(l - lvh) < 2 && Math.abs(s - svh) < 90) return;
  vw = w; lvh = l; svh = Math.min(s, l); dpr = devicePixelRatio || 1;
  const k = vw / svh < .9 ? 'tall' : 'wide';
  if (k !== kind) {
    kind = k; T = window.TRACKS[k]; const old = reel;
    reel = new Reel({ base: 'film/' + (k === 'tall' ? 'tall-' : Math.max(vw, lvh * 2) * Math.min(dpr, 2) > 1600 && !weak ? 'wide-' : 'mid-'), parts: still ? [0, 1] : thrifty ? [0, 1, 3] : [0, 1, 2, 3, 4], n: LAST + 1, shrink: weak && k === 'tall' ? 560 : 0, first: still ? 1 : 99, count: T.count });          /* every picture of the walk, on every line: a film with holes looks jerky (owner, 26 Dec 2026) */
    /* the athlete goes on while the camera stands still: 47 positions, only the part of the picture that changes */
    man = still || thrifty || !T.loop ? null : new Reel({ base: reel.base + 'loop-', parts: [0], n: T.loop.n, count: [T.loop.n] }); manEye = man?.eye((navigator.deviceMemory || 4) <= 4 ? 9 : 47, wake); man?.ready.then(wake);
    /* one more position between every two, so his slow movement has no double edges. Never needed for the start: it comes afterwards, on a good line, and not on small phones */
    fine = !man || weak || !T.loop.half || (navigator.deviceMemory || 8) <= 4 ? null : new Reel({ base: man.base, parts: [1], n: T.loop.half, count: [0, T.loop.half], asks: [0, 3] }); fineEye = fine?.eye(12, wake);
    /* one picture between every two of the whole walk (part 0: up to the athlete, part 1: after him), so that the slow film has no double edges */
    half = still || weak || !T.half ? null : new Reel({ base: reel.base + 'half-', parts: T.half[2] ? [0, 1] : [0], n: T.half[1], count: T.half[2] ? [T.half[2], T.half[1] - T.half[2]] : [T.half[1]], asks: [3, 3] }); halfEye = half?.eye((navigator.deviceMemory || 4) <= 4 ? 3 : 7); if (half) { const h = half, from = T.half[0]; reel.mid = i => h.pic.get(i - from); }
    most = 0; for (const r of [reel, man, half, fine]) if (r) r.onshare = showLoad;
    const keep = k === 'tall' ? (navigator.deviceMemory || 4) <= 4 ? 9 : 13 : 12, news = () => { dirty = true; wake(); };
    eye = reel.eye(keep, news); gateEye = reel.eye(8, news); endEye = reel.eye(8, news); if (old || started) loadFilm();
    const src = `film/hero-${k}.webp`; $$('.poster').forEach(p => { if (p !== poster) p.src = src; }); film.style.opacity = 0;
    if (gate._w) letter($('.paint', gate), 'ask');
  }
  S = Math.max(vw / T.w, lvh / T.h); oxMid = (vw - T.w * S) / 2; oyMid = (lvh - T.h * S) / 2;
  /* closed doors: if the right edge cuts the finger machine off, the picture starts a little further left and slides to the middle while the doors open */
  const cut = oxMid + T.reader[0][0] * S + 30 - vw, words = oxMid + (T.door[0][0] + (T.door[0][2] - T.door[0][0]) * .085) * S; ox = oxHero = oxMid - (cut < 62 ? Math.max(0, Math.min(cut, -oxMid, words - 14)) : 0);
  const base = T.door[0][3] * S, free = svh - mat.firstElementChild.offsetHeight - (kind === 'tall' ? 158 : 172);
  oyHero = clamp(free - base, lvh - T.h * S, 0);
  Object.assign(poster.style, { inset: 'auto', left: ox + 'px', top: oyHero + 'px', width: T.w * S + 'px', height: T.h * S + 'px' });
  size(film, fx, vw, lvh, kind === 'tall' ? 2 : T.w / vw * 1.02);
  finger.style.setProperty('--fb', Math.max(52, 104 * S).toFixed(0) + 'px'); finger.style.setProperty('--rg', ((kind === 'tall' ? 45 : 38) * S).toFixed(1) + 'px');
  finger.style.setProperty('--dx', Math.min(0, vw - 9 - Math.min(oxHero + T.reader[0][0] * S, vw - 20) - finger.lastElementChild.offsetWidth / 2).toFixed(1) + 'px');
  letter(paint, 'hero'); letter($('.paint', stage2), 'end');
  /* lengths */
  ppf = still ? 9 : kind === 'tall' ? 18 : 23; FILM = yOf(LAST); LIME = svh * (still ? .3 : .85); STEP = svh * (kind === 'tall' ? .82 : .9);
  walk.style.height = Math.round(FILM + LIME + STEP * 5 + svh * .12 + lvh) + 'px'; $('#app').style.top = Math.round(FILM + LIME + 90) + 'px';
  /* the phone and the enlarged parts on the lime page */
  const roomy = matchMedia('(min-width:1000px),(min-aspect-ratio:5/4)').matches;
  if (roomy) { const h = Math.min(svh * .77, 800); pw = h * .45; phoneTo = { x: vw * .27 - pw / 2, y: (svh - h) / 2 + 24 }; }
  else { const low = Math.max(...steps.map(e => e.offsetHeight)); pw = clamp(vw * .6, 200, Math.min(330, svh * .42)); phoneTo = { x: (vw - pw) / 2, y: bar.offsetHeight + 12 + low + 26 }; }
  stage.style.setProperty('--w', pw.toFixed(1) + 'px');
  $$('.lift').forEach((e, i) => {
    const c = LIFT[i], [cx, cy, cw, ch] = c.cut, w = roomy ? Math.min(clamp(pw * 1.72, Math.min(300, vw * .42), 500), vw * .48 - 52) : Math.min(vw - 28, 430), z = w / cw, h = ch * z, x = phoneTo.x + pw / 2 - w / 2; let y = phoneTo.y + (cy + ch / 2) / 594 * pw - h / 2; y = Math.min(y, svh - h - (roomy ? 40 : 26));
    Object.assign(e.style, { width: w + 'px', height: h + 'px', backgroundSize: `${594 * z}px ${1320 * z}px`, backgroundPosition: `${-cx * z}px ${-cy * z}px` }); e.style.setProperty('--x', x.toFixed(1) + 'px'); e.style.setProperty('--y', y.toFixed(1) + 'px'); e.style.setProperty('--k', (pw / 594 / z).toFixed(3));
  });
  layoutGate(); layoutEnd(); measure(); dirty = true; ys = null; wake();
}

/* turning the phone: the page stands at the same place of the film again, and a film that was running goes on. The last place is written down with every picture (a = running), because the browser moves the page while it turns */
let mark = { k: '', w: 0, f: 0, s: -1, a: false, t: 0 }, turned = null;
function remember(now) {
  if (innerWidth !== vw || turned) return keepOn(); const y = Y - (spots.get(walk)?.[0] || 0), a = !!(run || tour);
  mark = { k: kind, w: vw, f: frameAt(clamp(y, 0, FILM)), s: y > FILM ? (y - FILM - LIME) / STEP : -1, in: y > 9 && y < spots.get(walk)?.[1] - lvh, a, t: now }; keepOn();
}
function afterTurn() {
  const m = mark; if (still || !m.in || m.w === vw || m.k === kind || !menu.hidden) return;
  const y = m.f < LAST - .01 ? yOf(m.f) : m.s < 0 ? FILM + (1 + Math.max(-1, m.s * STEP / LIME)) * LIME : FILM + LIME + m.s * STEP, r = reel; run = tour = null; noSlide(); turned = r; let by = false; const stop = () => { by = true; };
  for (const e of ['touchstart', 'wheel', 'keydown', 'pointerdown']) addEventListener(e, stop, { passive: true, capture: true, once: true });
  const put = () => { if (!by && reel === r) { ys = null; scrollTo(0, spots.get(walk)[0] + y); wake(); } }; put(); requestAnimationFrame(put); setTimeout(put, 180);
  Promise.race([Promise.all([r.ready, man?.ready]), new Promise(q => setTimeout(q, 9000))]).then(() => new Promise(q => setTimeout(q, 420))).then(() => { if (turned === r) turned = null; if (by || !m.a || reel !== r || run || tour || !menu.hidden) return; if (m.f < STAND - 1) startRun(); else startTour(scrollY - spots.get(walk)[0]); });
}
/* the film needs a minute and nobody touches the screen: without this many phones go dark after 30 seconds. Only while it runs; the phone may refuse (battery saver) */
let lit1 = null, asked1 = 0;
function keepOn() {
  const on = !!(run || tour); if (on && !lit1 && !document.hidden && performance.now() - asked1 > 3000 && navigator.wakeLock) { asked1 = performance.now(); navigator.wakeLock.request('screen').then(l => { if (!(run || tour)) return l.release(); lit1 = l; l.addEventListener('release', () => { lit1 = null; }); setTimeout(() => l.release().catch(() => {}), 90000); }).catch(() => {}); }
  else if (!on && lit1) { const l = lit1; lit1 = null; l.release().catch(() => {}); }
}

/* ---------- the enlarged parts of the screens ---------- */
const LIFT = [
  { img: 'members', cut: [6, 902, 582, 104] }, { img: 'payment', cut: [16, 776, 562, 226] }, { img: 'saved', cut: [14, 134, 562, 380] },
  { img: 'reminder', cut: [92, 766, 410, 336] }, { img: 'tomorrow', cut: [22, 258, 552, 252] }, { img: 'report', cut: [24, 270, 546, 325] }
];
LIFT.forEach(c => { const e = document.createElement('div'); e.className = 'lift'; lifts.append(e); });
/* the app pictures wait until the visitor is on the way to the counter, so the first screen has the line for itself */
const screen1 = $('.glass img'); let picsOn = false;
function pics() { if (picsOn) return; picsOn = true; $$('img[data-src]').forEach(e => { e.src = e.dataset.src; e.decode?.().catch(() => {}); }); $$('.lift', lifts).forEach((e, i) => { e.style.backgroundImage = `url(assets/app/${LIFT[i].img}.webp)`; }); screen1.addEventListener('load', () => wake()); }

/* ---------- the walk ---------- */
let was = 0, fast = 0, way = 0 /* pictures in a thousandth of a second, with direction */, lastF = 0, toward = 1 /* which way the page moved last: the film comes to rest in this direction, never backwards */, ys = null, shown = 0, seen = 0 /* the picture really on the screen: everything that sticks to the film follows it */, drawn = -1, drawnY = 0, drawnOy = 0, dirty = true, started = false, nowShot = -2, nowStep = -2;
function setStep(step, shot) {
  if (step !== nowStep) { nowStep = step; steps.forEach((e, i) => { e.classList.toggle('on', i === step); e.classList.toggle('past', i < step); }); picks.forEach((b, i) => b.setAttribute('aria-current', i === step)); }
  if (shot !== nowShot) { nowShot = shot; const s = Math.max(0, shot); shots.forEach((e, i) => { e.classList.toggle('now', i === s); e.classList.toggle('past', i < s); }); $$('.lift').forEach((e, i) => e.classList.toggle('on', i === shot)); }
}
jobs.push(dt => {
  const w = spot(walk), top = w.top, len = w.height - lvh;
  if (-top > len + lvh * 1.05) { reel.rest(eye); ys = null; return false; }
  const y = clamp(-top, 0, len); const led = tour && tour.t >= 0; if (ys === null || still || run || led) ys = run ? run.y : led ? tour.y : y; ys += run || led ? 0 : (y - ys) * (1 - Math.exp(-dt / (touch ? 24 : 50)));
  let more = true; if (!led && Math.abs(y - ys) < .5) { ys = y; more = false; }
  let f = frameAt(ys); if (still) f = STOPS.reduce((a, b) => Math.abs(b - f) < Math.abs(a - f) ? b : a);
  const walking = more, before = lastF; if (Math.abs(f - lastF) > .004) toward = Math.sign(f - lastF); lastF = f;
  if (run || still) { shown = f; pull = 0; more ||= !!run; }
  else if (more) { if (life && !led && Math.abs(pose - POSE) > 4) { shown = STAND; pull = STAND - f; } else { pull *= pull * (f - before) > 0 ? Math.exp(-Math.min(Math.abs(f - before), dt / 40)) : Math.exp(-dt / 55); if (Math.abs(pull) < .02) pull = 0; shown = f + pull; } }
  else { const goal = Math.abs(f - STAND) < 3.5 && ready() ? STAND : reel.near(clamp(toward > 0 ? Math.ceil(f - .1) : Math.floor(f + .1), 0, LAST)); shown += (goal - shown) * (landed ? 1 : 1 - Math.exp(-dt / 70)); landed = false; if (Math.abs(goal - shown) < .02) shown = goal; else more = true; pull = shown - f; }
  const pps = Math.abs(shown - was) / dt * 1000; way += ((shown - was) / dt - way) * .3; was = shown; fast += (pps - fast) * .2;                    /* pictures a second: a quick swipe needs no pictures in between */
  const can = Reel.can(); if (half) { if ((walking || run || tour) && ys < FILM + LIME && fast < (run || led ? 26 : 13) && fast * 2 < can && shown > T.half[0] - 18 && shown < T.half[0] + half.n + 1) half.look(halfEye, clamp(shown - T.half[0], 0, half.n - 1)); else half.rest(halfEye); }
  const p = clamp((ys - FILM) / LIME), shut = 1 - soft(shown / 25), oy = mix(oyMid, oyHero, shut); ox = mix(oxMid, oxHero, shut);
  drawnOy = oy;
  /* the picture */
  if (p < 1) {
    if (started) reel.look(eye, shown, run ? run.v * 90 : led ? tour.v * 90 : clamp(way * (Reel.cost + 20), -eye.keep * .6, eye.keep * .6), fast > can * 1.4 ? 4 : fast > can * .7 ? 2 : 1);          /* a quick swipe on a phone that unpacks slowly: every 2nd or 4th picture in time is smoother than every picture too late */ const alive = goOn(dt, walking || !!run); more ||= alive;
    if (alive && !dirty && shown === drawn && oy === drawnY) drawMan();                                    /* only his part of the picture is painted again */
    else if (dirty || shown !== drawn || oy !== drawnY) { const s = reel.draw(fx, shown, ox, oy, T.w * S, T.h * S, !still && !light); if (s >= 0) { film.style.opacity = 1; seen = s; if (alive) drawMan(); drawn = shown; drawnY = oy; } dirty = false; }
    if (film.style.opacity !== '1') poster.style.transform = `translateY(${oy - oyHero}px)`;
  } else { reel.rest(eye); drawn = -1; }
  /* things that stick to the picture; from the lime page on it is always the last one */
  if (p > 0) seen = LAST;
  doors(paint, seen, S, ox, oy);
  const o = 1 - clamp((shown - 1) / 6); mat.style.opacity = o; mat.style.visibility = o ? 'visible' : 'hidden'; mat.style.transform = `translateY(${(1 - o) * 46}px)`;
  const r = between(T.reader, Math.min(seen, 26)), fo = 1 - clamp((shown - 2) / 5); finger.style.visibility = fo && ox + r[0] * S < vw + 30 ? 'visible' : 'hidden'; finger.style.opacity = fo; finger.style.transform = `translate(${Math.min(ox + r[0] * S, vw - 20).toFixed(1)}px,${(oy + (r[1] + (kind === 'tall' ? 15 : 17)) * S).toFixed(1)}px)`;
  let talk = false; for (const e of says) { const on = shown >= +e.dataset.a && shown <= +e.dataset.b && !p && !(run && +e.dataset.b < 80); if (on !== e._on) { e._on = on; e.classList.toggle('on', on); } talk ||= on; } shade.classList.toggle('on', talk);
  const tg = T.tags, lab = shown >= 90 && shown <= 107 && seen >= 84 && seen <= 110; if (lab !== tagS._on) { tagS._on = lab; tagS.classList.toggle('on', lab); tagT.classList.toggle('on', lab); }
  if (lab) { const w = life ? T.loop : null, a = w ? between(w.s, pose) : between(tg.s, seen - tg.from), b = w ? between(w.t, pose) : between(tg.t, seen - tg.from); tagS.style.transform = `translate(${ox + a[0] * S}px,${oy + a[1] * S - 8}px)`; tagT.style.transform = `translate(${ox + b[0] * S}px,${oy + b[1] * S - 8}px)`; }
  /* phone, lime page, screens */
  if (shown > 56 && !run) pics();
  const P = T.phone, see = shown >= P.from && seen >= P.from && (p > 0 || (screen1.complete && screen1.naturalWidth > 0)); phone.classList.toggle('on', see);
  if (see) {
    const q = between(P.at, seen - P.from), t = soft((p - .1) / .8), x = mix(ox + q[0] * S, phoneTo.x, t), yy = mix(oy + q[1] * S, phoneTo.y, t), k = mix((q[2] - q[0]) * S / pw, 1, t);
    phone.style.transform = `translate(${x.toFixed(2)}px,${yy.toFixed(2)}px) scale(${k.toFixed(4)})`;
    /* the lime page grows out of the phone itself, so the phone in the picture is always covered */
    const e = soft(p / .74), m = (q[2] - q[0]) * S * .045, gx0 = ox + q[0] * S - m, gy0 = oy + q[1] * S - m, gx1 = ox + q[2] * S + m, gy1 = oy + q[3] * S + m;
    lime.style.visibility = p ? 'visible' : 'hidden'; lime.style.clipPath = e >= 1 ? 'none' : `inset(${(Math.max(0, gy0) * (1 - e)).toFixed(1)}px ${(Math.max(0, vw - gx1) * (1 - e)).toFixed(1)}px ${(Math.max(0, lvh - gy1) * (1 - e)).toFixed(1)}px ${(Math.max(0, gx0) * (1 - e)).toFixed(1)}px round ${((q[2] - q[0]) * S * .12 * (1 - e)).toFixed(1)}px)`;
  } else lime.style.visibility = 'hidden';
  const g = (ys - FILM - LIME) / STEP, on = p > .72; tell.classList.toggle('on', on); const step = on ? clamp(Math.floor(g), 0, 4) : -1, shot = step < 0 ? -1 : p < .98 ? -1 : [0, 1, 3, 4, 5][step] + (step === 1 && g - 1 > .5 ? 1 : 0);
  setStep(step, shot);
  limeAt = p > .8;
  onward.classList.toggle('on', !run && shown > STAND - 1.5); onward.classList.toggle('dark', p > .3);
  return more;
});

/* The camera stops beside the athlete, but he never freezes: he goes on at the same natural speed while you read.
   When you walk on, he first comes back (in a wink) to the position he has in the film, then the picture follows your finger again */
const STAND = 100, SLOW = 2700, POSE = 24.5, ARRIVE = .32;                             /* picture where the camera stops; one repetition in thousandths of a second, as fast as in the film (it was slow motion, 5600, until 26 Dec 2026); his position in that picture (0 = squat, 46 = arms up); the part of his speed he has when the camera stops */
let gait = 1, life = 0, pose = POSE, turn = 0, lived = 0, ease = 0, pull = 0 /* how far the picture still is behind the finger */;
const ready = () => !!man && man.got === man.n, HOME = Math.acos(1 - POSE / 23);
function goOn(dt, walking) {
  if (!ready() || Math.abs(shown - STAND) > .5) {
    if (run && ready() && shown > 91 && shown < STAND) { man.look(manEye, POSE); fine?.look(fineEye, POSE - .5); }        /* unpacks his next pictures shortly before the camera arrives, so nothing halts there */
    else { man?.rest(manEye); fine?.rest(fineEye); }
    life = 0; return false;
  }
  if (!life) { life = 1; lived = 0; ease = run ? 1 : 0; gait = run ? ARRIVE : 1; pose = POSE; turn = eye.dir < 0 ? HOME : 2 * Math.PI - HOME; }                  /* he goes on in the direction in which the film moved him */
  const bye = tour && tour.t < 0 && tour.bye;                               /* the camera wants to go on: he finishes his repetition a little slower, up to the position he has in the film; after a tap on "Next" he glides there at once */
  if (bye === 'now') { const g = tour.glide ||= { t: 0, from: pose, ms: 250 + 30 * Math.abs(POSE - pose) }, u = clamp((g.t += dt) / g.ms); pose = mix(g.from, POSE, u * u * (3 - 2 * u)); if (u === 1) tour.off = true; }
  else if (!walking && Math.abs(shown - STAND) < .004) {
    if (!menu.hidden || (lived > 60000 && Math.abs(pose - POSE) < .5)) return false;                                      /* a minute is enough, then the phone can rest */
    ease = Math.min(1, ease + dt / 1100); const left = 2 * Math.PI - ((turn + HOME) % (2 * Math.PI)); gait += ((bye ? mix(PACE, 1, clamp(left / 1.1)) : 1) - gait) * (1 - Math.exp(-dt / (bye ? 120 : 220)));
    let d = dt / SLOW * 2 * Math.PI * ease * ease * (3 - 2 * ease) * gait; if (bye && d >= left) { d = left; tour.off = true; } turn += d; lived += dt; pose = 23 - 23 * Math.cos(turn);
  } else { const p = POSE - (shown - STAND) * 46 / 15; pose = run || tour?.t >= 0 ? p : pose + (POSE - pose) * (1 - Math.exp(-dt / 26));      /* he and the film move together while one fades into the other */
    turn = Math.sin(turn) > 0 ? HOME : 2 * Math.PI - HOME; ease = run ? 1 : 0; }
  man.look(manEye, pose); fine?.look(fineEye, pose - .5); return true;
}
function drawMan() {
  const [x, y, w, h] = T.loop.box, a = 1 - clamp((Math.abs(shown - STAND) - .12) / .3); if (a <= 0) return;
  const i = Math.min(Math.floor(pose), man.n - 2), m = pose - i, p = man.pic.get(i), q = man.pic.get(i + 1), at = [ox + x * S, drawnOy + y * S, w * S, h * S];
  if (!p && !q) { const b = man.best(Math.round(pose)); if (b) { fx.globalAlpha = a; fx.drawImage(b[0], ...at); } }
  else {
    const h = p && q && fine?.pic.get(i), [r, s, t] = h ? m < .5 ? [p, h, m * 2] : [h, q, m * 2 - 1] : [p || q, p && q, m];
    fx.globalAlpha = a; fx.drawImage(r, ...at); if (s && t > .03) { fx.globalAlpha = a * t; fx.drawImage(s, ...at); }
  }
  fx.globalAlpha = 1;
}

/* ---------- the walk starts by itself ----------
   Only when everything it needs has arrived. The doors open, you walk in at an even pace and stand beside the athlete; he moves at a natural speed all the time.
   It is real scrolling, so whoever touches the screen, turns the wheel or presses a key takes over at exactly this place. */
const RUN = [[0, 0], [600, 1.6], [2600, 19], [7600, 77], [8800, 91], [10000, STAND]];          /* thousandths of a second, place in the film. 30 pictures are one whole repetition: about 2.6 seconds, the natural speed (owner, 26 Dec 2026: 2.2 with quick doors was too fast, 3 with slow motion beside him too slow) */
/* a smooth curve through such a list; v0 = speed at its beginning */
const curve = (K, v0 = 0, v1 = 0) => {
  const V = K.map(([t, f], i) => { if (!i) return v0; const [s, e] = K[i - 1], a = (f - e) / (t - s); if (i === K.length - 1) return v1; const [u, g] = K[i + 1], b = (g - f) / (u - t); return 2 * a * b / (a + b); });
  return t => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const [a, p] = K[i], [b, q] = K[i + 1], h = b - a, u = clamp((t - a) / h), v = u * u, w = v * u; return (2 * w - 3 * v + 1) * p + (w - 2 * v + u) * h * V[i] + (3 * v - 2 * w) * q + (w - v) * h * V[i + 1]; };
}, GAIT = 23 * 2 * Math.PI / SLOW * Math.sin(HOME) * 15 / 46 /* pictures of the film in a thousandth of a second that are as fast as his slow repetition */, runAt = curve(RUN, 0, ARRIVE * GAIT);
/* from the athlete on to the counter: begins at the speed he has just then (.3 of his usual speed), so neither he nor the camera makes a jump */
const PACE = .3, OUT = [[0, STAND], [900, 105.6], [4500, 142], [5600, 147]], outAt = curve(OUT, PACE * GAIT);
let run = null, landed = false /* the film has just arrived beside the athlete: he goes straight on, without a short stop */, taken = false;                                                                              /* taken = the visitor walks by himself */
function startRun() {
  if (run || still || shut) return; const y = scrollY - spots.get(walk)[0]; let t = 0; while (t < RUN[RUN.length - 1][0] - 200 && yOf(runAt(t)) < y) t += 16;                  /* begins where the page stands */
  Reel.slots = 4; run = { t, y, v: 0, hold: false, set: scrollY, go: t > 60 ? .15 : 1 }; walkBy('go'); wake();
}
function stepRun(dt) {
  if (Math.abs(scrollY - run.set) > 3) { run = null; return true; }                                       /* somebody else moved the page */
  if (run.hold) return true;
  run.go = Math.min(1, run.go + dt / 500); const t = run.t += dt * run.go, f = runAt(t), top = spots.get(walk)[0]; run.v = Math.max(0, (f - runAt(t - 16)) / 16); run.y = yOf(f); scrollTo(0, top + run.y); run.set = scrollY;
  if (t >= RUN[RUN.length - 1][0]) { run = null; ys = null; landed = true; Reel.go(); startTour(); }      /* the finer pictures of the rest of the walk only now, so nothing disturbs the run */
  return true;
}
function walkBy(how) { finger.classList.toggle('go', how === 'go'); finger.classList.toggle('load', how === 'load'); showLoad(); if (how === 'go') setTimeout(() => finger.classList.remove('go'), 2500); }
const takeOver = () => { if (shut) return; taken = true; run = tour = null; };
for (const e of ['wheel', 'keydown']) addEventListener(e, takeOver, { passive: true, capture: true });
/* a finger on the screen stops it; if the finger only rested there, it goes on */
const press = () => { if (run) run.hold = true; }, letGo = () => { const r = run; if (r) setTimeout(() => { r.hold = false; }, 260); };
addEventListener('touchstart', press, { passive: true, capture: true }); for (const e of ['touchend', 'touchcancel']) addEventListener(e, letGo, { passive: true, capture: true });
addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') press(); }, true); addEventListener('pointerup', e => { if (e.pointerType === 'mouse') letGo(); }, true);
addEventListener('scroll', () => { if (!run && scrollY > 9) { taken = true; open(); } }, { passive: true });          /* a link, the browser's own place after a reload, the Tab key: never held back */
/* the doors stay shut until every picture of the film is here (owner, 26 Dec 2026): neither a tap, a swipe nor the wheel opens them before. The finger machine counts up meanwhile.
   Nobody is locked in: buttons, the menu and links work all the time, and if nothing arrives for 15 seconds (line gone) or it takes longer than 45, the page can be scrolled again */
let shut = false;
const block = e => { if (menu.hidden && !e.ctrlKey && !(e.touches?.length > 1) && e.cancelable) { e.preventDefault(); tooEarly(); } }, keys = e => { if (menu.hidden && ([' ', 'PageDown', 'ArrowDown', 'End'].includes(e.key)) && !(e.key === ' ' && e.target.closest?.('a,button'))) { e.preventDefault(); tooEarly(); } };
function close() { shut = true; for (const n of ['wheel', 'touchmove']) addEventListener(n, block, { passive: false }); addEventListener('keydown', keys); }
function open() { if (!shut) return; shut = false; for (const n of ['wheel', 'touchmove']) removeEventListener(n, block, { passive: false }); removeEventListener('keydown', keys); }
async function byItself(lit) {
  if (still || location.hash || scrollY > 9) return; walkBy('load'); close(); came = performance.now();
  const watch = setInterval(() => { const n = performance.now(); tellWait(); if (!finger.classList.contains('load')) clearInterval(watch); else if (!shut) return; if (started && (n - came > 15000 || n > 45000)) open(); }, 500);
  for (let r = null; r !== reel;) { r = reel; await r.ready; await Promise.all([man, half, fine].map(q => q?.ready)); }                       /* turned the phone meanwhile: other pictures */
  came = Infinity; pics(); await Promise.race([Promise.all(shots.map(e => e.decode?.().catch(() => {}))), new Promise(r => setTimeout(r, 4000))]);              /* the screens of the app too, so nothing has to arrive during the walk */
  await lit; await new Promise(r => setTimeout(r, Math.max(0, 2600 - performance.now() + litAt)));          /* time to read the words on the doors */
  while (document.hidden) await new Promise(r => document.addEventListener('visibilitychange', r, { once: true }));
  walkBy(''); open(); Reel.go(); if (!taken && !run && scrollY < 9 && menu.hidden && reel.share() > .97) startRun();
}

/* ---------- and it goes on by itself to the end (owner, 25 Dec 2026) ----------
   After the athlete: the counter, then the phone with every screen of the app. At every stop there is time to read. Same rule as before: the visitor is always first.
   A finger that only rests on the screen makes it wait; swiping, the wheel, a key, the menu or any button ends it for good. */
let tour = null, finger1 = false;
const places = () => [[yOf(147), 5400, 4200], [FILM + LIME + STEP * .2, 3800, 4200], ...[1.2, 1.75, 2.2, 3.2, 4.2].map((s, i) => [FILM + LIME + STEP * s, i === 1 ? 700 : 1000, i === 1 ? 2600 : 5400])];       /* where to, time of the way, time to read before it */
function startTour(at, only) {                                                                                      /* at = place where the visitor let go; without it: beside the athlete */
  if (still) return; const list = places(), i = at === undefined ? 0 : list.findIndex(p => p[0] > at + 40); if (i < 0) return; pics(); let wait = list[0][2], k = 1;
  if (at !== undefined) { const a = i ? list[i - 1][0] : yOf(STAND); k = clamp((list[i][0] - at) / (list[i][0] - a), .3, 1); wait = at > FILM + LIME * .72 ? 3600 : at > yOf(134) && at < yOf(157) ? 2400 : 0; }         /* time to read what he stopped at */
  const me = tour = { i, list, wait, k, t: -1, from: 0, y: 0, v: 0, set: scrollY, reel, all: false, only, bye: only ? 'now' : false, off: false, go: 1 };
  if (at !== undefined && !i && at > yOf(STAND)) { let t = 0; const f = frameAt(at); while (t < OUT.at(-1)[0] - 300 && outAt(t) < f) t += 4; me.skip = t; }          /* on the way to the counter: goes on with the speed the film has here */
  if (only) me.wait = 0; reel.loading?.then(() => { me.all = true; }); wake();
}
function stepTour(dt) {
  const me = tour; if (!menu.hidden || reel !== me.reel || Math.abs(scrollY - me.set) > 3) { tour = null; return true; }               /* somebody else moved the page, or the phone was turned */
  if (finger1 && me.t < 0) { me.wait = Math.max(me.wait, 900); me.off = false; if (me.bye === 'soon') me.bye = false; }
  else if (finger1) me.wait = Math.max(me.wait, 900);
  else if (me.t < 0) {
    me.wait -= dt; if (me.wait <= 0 && (me.all || me.only || me.wait < -15000)) {
      const here = !me.i && life && Math.abs(shown - STAND) < .01; if (here && !me.off) { me.bye ||= 'soon'; return true; }                                /* beside the athlete: he finishes first */
      me.t = me.skip || 0; me.go = me.skip ? .3 : 1; me.from = me.y = scrollY - spots.get(walk)[0]; me.list = places(); me.out = here || !!me.skip; me.skip = 0;
    }
  }        /* waits for the finer pictures, but not for ever */
  else {
    const [to, ms] = me.list[me.i], u = clamp((me.t += dt * (me.go = Math.min(1, me.go + dt / 500))) / (me.out ? OUT.at(-1)[0] : ms * me.k)), e = .5 - Math.cos(Math.PI * u) / 2, y = me.out ? yOf(outAt(me.t)) : me.i ? mix(me.from, to, e) : yOf(mix(frameAt(me.from), 147, e)); me.v = (frameAt(y) - frameAt(me.y)) / dt; me.y = y; scrollTo(0, spots.get(walk)[0] + y); me.set = scrollY;
    if (u === 1) { me.t = -1; me.k = 1; me.out = me.bye = me.off = false; if (++me.i === me.list.length || me.only) tour = null; else me.wait = me.list[me.i][2]; }
  }
  return true;
}
addEventListener('touchstart', () => { finger1 = true; }, { passive: true, capture: true }); for (const e of ['touchend', 'touchcancel']) addEventListener(e, e => { finger1 = e.touches.length > 0; }, { passive: true, capture: true });
/* whoever slides down by hand and lets go: from there the film goes on by itself (owner, 25 Dec 2026). Sliding up, a key, a button or two fingers: it stays where it is */
let slidFrom = Infinity, sliding = 0, byFinger = false;
addEventListener('scrollend', () => { if (sliding && !finger1 && byFinger) slid(40); });                   /* newer phones say when the page has come to rest; a mouse wheel rests after every notch, so there it waits */
const slid = ms => { clearTimeout(sliding); sliding = setTimeout(letSlide, ms || (byFinger ? 200 : 260)); }, noSlide = () => { clearTimeout(sliding); sliding = 0; slidFrom = Infinity; };
function letSlide() {
  sliding = 0; if (finger1) return; if (still || run || tour || !menu.hidden || scrollY - slidFrom < 8 || (self.visualViewport?.scale || 1) > 1.05) return noSlide();
  const y = scrollY - spots.get(walk)[0]; if (y < 9 || y > places().at(-1)[0] - 40) return noSlide();
  if (!reel.isIn || (man && man.got < man.n)) return slid(300);                                             /* the pictures are still on their way */
  noSlide(); if (y < yOf(STAND) - 20) startRun(); else startTour(y);
}
addEventListener('touchstart', e => { if (e.touches.length > 1) return noSlide(); clearTimeout(sliding); slidFrom = scrollY; byFinger = true; }, { passive: true, capture: true });
addEventListener('touchend', () => { if (slidFrom < Infinity) slid(); }, { passive: true });
addEventListener('wheel', e => { byFinger = false; if (e.ctrlKey || e.deltaY < 0) return noSlide(); if (!e.deltaY) return; if (!sliding) slidFrom = scrollY - 9; slid(); }, { passive: true });
addEventListener('scroll', () => { if (sliding) slid(); }, { passive: true }); addEventListener('keydown', noSlide, true);
addEventListener('click', e => { if (e.target.closest?.('a,button')) { tour = null; noSlide(); } }, true);

/* walking in with the finger machine, and the buttons under the app words */
let ride = 0;
function go(to, ms) {
  const from = scrollY, t0 = performance.now(), id = ++ride; if (still) return scrollTo(0, to);
  const tick = t => { if (id !== ride) return; const u = clamp((t - t0) / ms), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; scrollTo(0, mix(from, to, e)); if (u < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}
for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, () => ride++, { passive: true, capture: true });
const walkTop = () => walk.getBoundingClientRect().top + scrollY;
const buzz = p => { if (!still && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(p); } catch (e) {} };          /* a short tick in the hand on phones that can */
finger.addEventListener('click', () => { buzz(18); if (still) go(walkTop() + yOf(66)); else if (shut) tooEarly(); else startRun(); });
/* the button "Next": always to the next stop, after the last screen of the app to the workouts */
onward.addEventListener('click', () => {
  buzz(10); const y = scrollY - walkTop(), next = [[yOf(147), 3000], [FILM + LIME + STEP * .2, 2600], ...[1, 2, 3, 4].map(i => [FILM + LIME + STEP * (i + .2), 700]), [$('#workouts').getBoundingClientRect().top + scrollY - walkTop(), 1100]].find(([to]) => to > y + 30);
  if (next && !still && life && Math.abs(shown - STAND) < 3) return startTour(undefined, true);                /* beside the athlete: the same smooth way as the film itself */
  if (next) go(walkTop() + next[0], next[1]);
});
picks.forEach((b, i) => b.addEventListener('click', () => go(walkTop() + FILM + LIME + STEP * (i + .2), 700)));

/* ---------- top bar takes the colour of the part below it ---------- */
const parts = $$('[data-on]').filter(e => e !== bar);
jobs.push(() => { let on = 'film'; for (const e of parts) { const r = spot(e); if (r.top <= 34 && r.bottom > 34) { on = e.dataset.on; if (e === walk && limeAt) on = 'lime'; } } if (bar.dataset.on !== on && !document.body.classList.contains('open')) bar.dataset.on = on; return false; });
const menu = $('#menu'), burger = $('#burger');
function openMenu(v) { menu.hidden = !v; burger.setAttribute('aria-expanded', v); document.body.classList.toggle('open', v); document.documentElement.style.overflow = v ? 'hidden' : ''; $('#main').inert = $('.foot').inert = v; if (v) bar.dataset.on = 'night'; else wake(); }
burger.addEventListener('click', () => openMenu(menu.hidden)); menu.addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { openMenu(false); burger.focus(); } });

/* ---------- workouts: an athlete you can turn ---------- */
const EX = [
  { k: 'bench_press', n: 'Bench press', m: 'Chest, shoulders, triceps', s: ['Lie on the bench with eyes under the bar and feet flat on the floor.', 'Lower the bar under control to the middle of the chest.', 'Press it straight up until the arms are straight.'], t: 'Always have someone to spot you, or use safety bars.' },
  { k: 'squat', n: 'Barbell squat', m: 'Quadriceps, glutes', s: ['Rest the bar across the upper back, feet shoulder-width apart.', 'Sit back and down until the thighs are level with the floor.', 'Push through the heels to stand.'], t: 'Use a rack with safety bars, or a spotter.' },
  { k: 'deadlift', n: 'Deadlift', m: 'Lower back, glutes, hamstrings', s: ['Stand with the bar over the middle of the feet, bend down and grip it with a flat back.', 'Stand up by pushing the floor away, keeping the bar close to the legs.', 'Lower the bar along the legs by pushing the hips back.'], t: 'Never lift with a rounded back.' },
  { k: 'barbell_curl', n: 'Barbell curl', m: 'Biceps', s: ['Hold the bar with palms up, hands shoulder-width apart.', 'Curl it to the shoulders.', 'Lower slowly until the arms are straight.'], t: 'Do not lean back to lift.' },
  { k: 'dumbbell_row', n: 'One-arm row', m: 'Lats, middle back, biceps', s: ['Rest one hand on a bench with the back flat and the other arm hanging straight down.', 'Pull the dumbbell up to the side of the waist, elbow close to the body.', 'Lower it until the arm is straight, then change sides.'], t: 'Pull with the elbow, not by curling the wrist.' },
  { k: 'lunge', n: 'Dumbbell lunge', m: 'Quadriceps, glutes', s: ['Take a long step forward.', 'Lower until both knees are bent to about 90 degrees.', 'Push off the front foot to return, then change legs.'], t: 'The front knee stays above the ankle, not past the toes.' }
];
const plate = $('#plate'), pc = $('canvas', plate), px = pc.getContext('2d'), how = $('#how'), picker = $('#picker'), turns = {};
let ex = -1, spun = still, tr = null, te = null, tpos = 0, spin = 0, hold = null, plateNear = false, plateSeen = false, tDirty = false, tDrawn = -1;
function turnOf(i) { const k = EX[i].k; return turns[k] ||= new Reel({ base: `film/${k}-${plate.clientWidth * Math.min(devicePixelRatio, 2) > 900 && !weak ? 'b' : 's'}`, parts: weak || still ? [0, 1] : thrifty ? [0, 1, 2] : [0, 1, 2, 3], n: 240, wrap: true, asks: [0, 0, 0, 3] }); }
function pick(i) {
  if (i === ex) return; ex = i; const e = EX[i];
  $$('button', picker).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  how.innerHTML = `<h3>${e.n}</h3><p class="mus">${e.m}</p><ol>${e.s.map(t => `<li>${t}</li>`).join('')}</ol><p class="tip">Tip: ${e.t}</p>`;
  if (tr && te) tr.rest(te); tr = turnOf(i); te = [...tr.eyes][0] || tr.eye(weak ? 18 : 14, () => { tDirty = true; wake(); }); tDirty = true; if (plateNear) tr.load(); wake();
}
EX.forEach((e, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = e.n; b.addEventListener('click', () => { pick(i); if (picker.scrollWidth > picker.clientWidth) picker.scrollTo({ left: b.offsetLeft - (picker.clientWidth - b.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' }); }); picker.append(b); });
new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { plateNear = true; tr?.load(); } }, { rootMargin: '140% 0px' }).observe(plate);
new IntersectionObserver(es => { plateSeen = es[es.length - 1].isIntersecting; if (!plateSeen && tr) tr.rest(te); wake(); }).observe(plate);
plate.addEventListener('pointerdown', e => { hold = { x: e.clientX, id: e.pointerId, v: 0, t: e.timeStamp }; spin = 0; plate.setPointerCapture(e.pointerId); wake(); });
plate.addEventListener('pointermove', e => { if (!hold || e.pointerId !== hold.id) return; const d = (e.clientX - hold.x) * 120 / (plate.clientWidth * 1.25), dt = Math.max(1, e.timeStamp - hold.t); tpos += d; hold.v = mix(hold.v, d / dt, .5); hold.x = e.clientX; hold.t = e.timeStamp; if (Math.abs(d) > .4) plate.classList.add('used'); wake(); });
for (const n of ['pointerup', 'pointercancel']) plate.addEventListener(n, e => { if (hold && e.pointerId === hold.id) { spin = e.timeStamp - hold.t < 90 ? hold.v : 0; hold = null; wake(); } });
plate.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); if (still) { tpos += d * 5; tDirty = true; } else spin = d * .17; plate.setAttribute('aria-valuenow', ((Math.round(tpos / 5) + d) * 15 + 360) % 360); plate.classList.add('used'); wake(); });
jobs.push(dt => {
  if (!plateSeen || !tr) return false;
  const auto = still ? 0 : 120 / 11000; if (!spun && tr.got > 28 && spot(plate).top < lvh * .6) { spun = true; spin = .13; } if (!hold) { spin += (auto - spin) * (1 - Math.exp(-dt / 520)); tpos += spin * dt; } tpos = (tpos % 120 + 120) % 120;
  const at = tpos * 2, fast = Math.abs(spin) * 32; tr.look(te, at, spin * 90, fast > 3 ? 4 : fast > 1.5 ? 2 : 1);                    /* two pictures for every place: 240 all the way round */
  const two = !still && !hold && Math.abs(spin) < .05 ? tr.pair(at) : null, now = !two ? at : two[2] <= 0 ? two[3] : two[2] >= 1 ? two[4] : `${two[3]} ${two[2]}`;
  if (tDirty || now !== tDrawn) {
    size(pc, px, plate.clientWidth, plate.clientHeight); const w = plate.clientWidth;
    if (tr.pic.size) {
      px.clearRect(0, 0, w, w);
      if (!two) tr.draw(px, at, 0, 0, w, w); else if (two[2] <= 0 || two[2] >= 1) px.drawImage(two[two[2] >= 1 ? 1 : 0], 0, 0, w, w);
      else { px.globalCompositeOperation = 'lighter'; px.globalAlpha = 1 - two[2]; px.drawImage(two[0], 0, 0, w, w); px.globalAlpha = two[2]; px.drawImage(two[1], 0, 0, w, w); px.globalAlpha = 1; px.globalCompositeOperation = 'source-over'; }
      tDrawn = now;
    }
    tDirty = false;
  }
  return !still || !!hold;
});

/* ---------- diet: add foods, the numbers add up (values from the app) ---------- */
const FOOD = [['Ragi mudde', 220, 5], ['Huruli saaru', 150, 9], ['Soppu palya', 80, 4], ['Boiled egg', 75, 6.3], ['Jolada rotti', 120, 3.5], ['Bisi bele bath', 290, 9], ['Kosambari', 110, 6], ['Majjige', 40, 2], ['Neer dosa', 150, 2.5], ['Puttu', 170, 3.5], ['Kadala curry', 200, 9], ['Appam', 240, 4], ['Meen curry', 220, 24], ['Nadan chicken curry', 290, 26], ['Thoran', 90, 3], ['Curd rice', 230, 7], ['Idli', 120, 4], ['Sambar', 130, 6], ['Paneer', 265, 18], ['Banana', 105, 1.3]];
const foods = $('#foods'), kcal = $('#kcal'), prot = $('#prot'), told = $('#told'), num = { k: 0, p: 0, tk: 0, tp: 0 }, plateOf = new Set([0, 1, 3]);
FOOD.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = f[0]; b.setAttribute('aria-pressed', plateOf.has(i)); b.title = `${f[1]} kcal, ${f[2]} g protein`; b.addEventListener('click', () => { plateOf.has(i) ? plateOf.delete(i) : plateOf.add(i); b.setAttribute('aria-pressed', plateOf.has(i)); addUp(); told.textContent = `Together ${num.tk} kcal and ${Math.round(num.tp)} grams of protein`; }); foods.append(b); });
function addUp() { num.tk = num.tp = 0; for (const i of plateOf) { num.tk += FOOD[i][1]; num.tp += FOOD[i][2]; } if (still) { num.k = num.tk; num.p = num.tp; } wake(); showSum(); }
function showSum() { kcal.textContent = Math.round(num.k); prot.textContent = Math.round(num.p); }
jobs.push(dt => { if (num.k === num.tk && num.p === num.tp) return false; const q = 1 - Math.exp(-dt / 90); num.k += (num.tk - num.k) * q; num.p += (num.tp - num.p) * q; if (Math.abs(num.tk - num.k) < .5 && Math.abs(num.tp - num.p) < .3) { num.k = num.tk; num.p = num.tp; } showSum(); return true; });
addUp();

/* ---------- the door: three fingers ---------- */
const gate = $('#gate'), gc = $('canvas', gate), gx = gc.getContext('2d', { alpha: false }), led = $('.led', gate), verdict = $('.verdict', gate); let gs = 1, gox = 0, goy = 0, gSeen = 0, gf = 0, gDrawn = -1, plan = null, gateSeen = false;
function layoutGate() {
  const w = gate.clientWidth, h = gate.clientHeight, under = $('.people', gate).offsetHeight + (vw >= 1000 ? 92 : 58); size(gc, gx, w, h, kind === 'tall' ? 2 : 1.5); gs = Math.max(w / T.w, (h - under + (vw >= 1000 ? 60 : 0)) / T.h); if (kind === 'wide') gs = Math.max(w / T.w, h / T.h);
  gc.style.opacity = 0; gox = (w - T.w * gs) / 2; goy = clamp(h - under - T.door[0][3] * gs, h - T.h * gs - under, 0); if (!gate._w) { gate._w = 1; } letter($('.paint', gate), 'ask'); gDrawn = -1;
  Object.assign($('.poster', gate).style, { inset: 'auto', left: gox + 'px', top: goy + 'px', width: T.w * gs + 'px', height: T.h * gs + 'px' });
}
/* the dates of the examples are counted from today, so the page never shows an old one */
const day = (n, short) => { const d = new Date(Date.now() + n * 864e5), m = 'January February March April May June July August September October November December'.split(' ')[d.getMonth()]; return short ? `${d.getDate()} ${m.slice(0, 3)} ${d.getFullYear()}` : `${d.getDate()} ${m} ${d.getFullYear()}`; };
const SAY = { ajay: `Ajay is in. The plan runs till ${day(16)}.`, arjun: 'The door stays shut until the fee is paid, or until you open it.', you: 'You tapped “Open door” in the app. From home, if you like.' };
$$('button', gate).forEach(b => b.addEventListener('click', () => {
  const who = b.dataset.who, yes = who !== 'arjun', t = performance.now(); letter($('.paint', gate), who); led.className = 'led ' + (yes ? 'yes' : 'no'); buzz(yes ? 18 : [40, 60, 40]); verdict.textContent = SAY[who]; gate.classList.remove('shake');
  if (!yes) { void gate.offsetWidth; gate.classList.add('shake'); }
  plan = { t, from: gf, yes, until: t + (yes ? 5200 : 3600) }; wake();
}));
new IntersectionObserver(es => { gateSeen = es[es.length - 1].isIntersecting; if (!gateSeen) reel?.rest(gateEye); wake(); }, { rootMargin: '30% 0px' }).observe(gate);
jobs.push((dt, now) => {
  if (!gateSeen) return false; let more = false;
  if (plan) {
    const t = now - plan.t; more = true;
    if (plan.yes) gf = t < 480 ? mix(plan.from, 0, soft(t / 300)) : t < 3300 ? 24 * soft((t - 480) / 1500) : 24 * (1 - soft((t - 3300) / 1200)); else gf = mix(plan.from, 0, soft(t / 300)); if (still) gf = plan.yes && t < 3300 ? 24 : 0;
    if (now > plan.until) { plan = null; gf = 0; led.className = 'led'; letter($('.paint', gate), 'ask'); }
  }
  if (started) reel.look(gateEye, gf); if (gDrawn !== gf || dirtyGate) { const s = reel.draw(gx, gf, gox, goy, T.w * gs, T.h * gs, true); if (s >= 0) { gSeen = s; gDrawn = gf; dirtyGate = false; gc.style.opacity = 1; } }
  doors($('.paint', gate), gSeen, gs, gox, goy); const r = between(T.reader, Math.min(gSeen, 26)); led.style.transform = `translate(${gox + r[0] * gs}px,${goy + (r[1] + (kind === 'tall' ? 15 : 17)) * gs}px)`; return more;
});
let dirtyGate = true; const freshGate = () => { dirtyGate = true; };

/* ---------- four languages (words and messages from the app) ---------- */
const TALK = {
  en: { t: ['Home', 'Members', 'Money', 'Door', 'More'], m: ['Hi Arjun,', '*Membership Ended*', 'Your membership ended on @. Please renew to continue training.', '*Renewal Fee : ₹3,300*', 'Regards,\nClub V Fitness'] },
  kn: { t: ['ಮುಖಪುಟ', 'ಸದಸ್ಯರು', 'ಹಣ', 'ಬಾಗಿಲು', 'ಇನ್ನಷ್ಟು'], m: ['ನಮಸ್ಕಾರ Arjun,', '*ಸದಸ್ಯತ್ವ ಮುಗಿದಿದೆ*', 'ನಿಮ್ಮ ಸದಸ್ಯತ್ವ @ ರಂದು ಮುಗಿದಿದೆ. ಮುಂದುವರಿಸಲು ದಯವಿಟ್ಟು ನವೀಕರಿಸಿ.', '*ನವೀಕರಣ ಶುಲ್ಕ : ₹3,300*', 'ವಂದನೆಗಳು,\nClub V Fitness'] },
  hi: { t: ['होम', 'सदस्य', 'पैसा', 'दरवाज़ा', 'और'], m: ['नमस्ते Arjun,', '*सदस्यता समाप्त*', 'आपकी सदस्यता @ को समाप्त हो गई है। जारी रखने के लिए कृपया नवीनीकरण करें।', '*नवीनीकरण शुल्क : ₹3,300*', 'धन्यवाद,\nClub V Fitness'] },
  ml: { t: ['ഹോം', 'അംഗങ്ങൾ', 'പണം', 'വാതിൽ', 'കൂടുതൽ'], m: ['നമസ്കാരം Arjun,', '*അംഗത്വ കാലാവധി കഴിഞ്ഞു*', 'നിങ്ങളുടെ അംഗത്വം @-ന് തീർന്നു. ട്രെയിനിംഗ് തുടരാൻ ദയവായി പുതുക്കുക.', '*പുതുക്കൽ ഫീസ് : ₹3,300*', 'ആശംസകളോടെ,\nClub V Fitness'] }
};
const note = $('#note'), tabs = $('#tabs'), tongues = $$('#tongues button'), ICON = ['home', 'members', 'money', 'door', 'more'];
function speak(l) {
  tongues.forEach(b => { const on = b.dataset.l === l; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  note.lang = tabs.lang = l; note.replaceChildren(...TALK[l].m.map(t => { const p = document.createElement('p'), bold = /^\*(.*)\*$/s.exec(t); (bold ? p.appendChild(document.createElement('b')) : p).append(...(bold ? bold[1] : t).replace('@', day(-21, true)).split(/([A-Z0-9][A-Za-z0-9]*(?: [A-Z0-9][A-Za-z0-9]*)+)/).map((s, i) => { if (!(i % 2)) return s; const e = document.createElement('span'); e.lang = 'en'; e.textContent = s; return e; })); p.style.whiteSpace = 'pre-line'; return p; }));
  tabs.innerHTML = TALK[l].t.map((t, i) => `<span><svg><use href="#i-${ICON[i]}"/></svg>${t}</span>`).join('');
}
tongues.forEach((b, i) => { b.addEventListener('click', () => speak(b.dataset.l)); b.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = tongues[(i + d + 4) % 4]; n.focus(); speak(n.dataset.l); } }); });
speak('en');
/* the Indian scripts are fetched only when this part comes near. Never add text= here: Google then drops joined letters and Kannada vowel signs come out broken */
new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Anek+Devanagari:wght@400..800&family=Anek+Kannada:wght@400..800&family=Anek+Malayalam:wght@400..800&display=swap'; document.head.append(l); } }, { rootMargin: '200% 0px' }).observe($('#languages'));

/* ---------- the receipt comes out of the printer ---------- */
const printer = $('#printer'), paper = $('.paper', printer), bill = $('#price'); let printed = 0;
jobs.push(dt => { const s = spot(bill); if (s.top > lvh * 1.2 || s.bottom < 0) return false; const r = printer.getBoundingClientRect(); if (r.top > lvh * 1.2 || r.bottom < 0) return false; const goal = still ? 1 : Math.max(printed, clamp((svh * .9 - r.top) / (Math.min(r.height, svh) * .78))); if (Math.abs(goal - printed) < .002) { printed = goal; paper.style.setProperty('--p', printed.toFixed(4)); return false; } printed += (goal - printed) * (1 - Math.exp(-dt / 120)); paper.style.setProperty('--p', printed.toFixed(4)); return true; });

/* ---------- the end: the doors close and the words come together ---------- */
const end = $('.end'), stage2 = $('#stage2'), ec = $('canvas', stage2), ecx = ec.getContext('2d', { alpha: false }), emat = $('.mat', stage2), eposter = $('.poster', stage2); let es_ = 1, eox = 0, eoy = 0, eSeen = 0, ef = 25, eWant = 25, eRest = 0, eDrawn = -1, dirtyEnd = true;
function layoutEnd() {
  size(ec, ecx, vw, lvh, kind === 'tall' ? 2 : 1.5); es_ = S; eox = oxHero; const base = T.door[0][3] * S; eoy = clamp(svh - emat.offsetHeight + parseFloat(getComputedStyle(emat).paddingBottom) - 18 - base - (lvh - svh) * 0 - 16, lvh - T.h * S, 0);
  end.style.height = Math.round(lvh + (still ? 0 : kind === 'tall' ? 620 : 820)) + 'px'; Object.assign(eposter.style, { inset: 'auto', left: eox + 'px', top: eoy + 'px', width: T.w * S + 'px', height: T.h * S + 'px' }); eDrawn = -1;
}
jobs.push(dt => {
  const r = spot(end); if (r.top > lvh * 1.3 || r.bottom < 0) { reel?.rest(endEye); return false; }
  const p = still ? 1 : clamp(-r.top / Math.max(1, r.height - lvh)); want = still ? 0 : 25 * (1 - soft(p * 1.12));
  eRest = Math.abs(want - eWant) < .01 ? eRest + dt : 0; eWant = want; const goal = eRest > 80 ? Math.round(want) : want;      /* standing still: one whole picture, not two mixed */
  ef = eRest > 80 ? ef + (goal - ef) * (1 - Math.exp(-dt / 60)) : want; if (Math.abs(goal - ef) < .02) ef = goal; if (started) reel.look(endEye, ef);
  eox = mix(oxMid, oxHero, 1 - soft(ef / 25));
  if (eDrawn !== ef || dirtyEnd) { const s = reel.draw(ecx, ef, eox, eoy, T.w * es_, T.h * es_, true); if (s >= 0) { eSeen = s; eDrawn = ef; dirtyEnd = false; ec.style.opacity = 1; } }
  doors($('.paint', stage2), eSeen, es_, eox, eoy); const o = clamp((p - .62) / .2); emat.style.opacity = o; emat.style.visibility = o ? 'visible' : 'hidden'; return eRest <= 80 || ef !== goal;
});

/* ---------- start ---------- */
let wt = 0; addEventListener('resize', () => { clearTimeout(wt); wt = setTimeout(() => { layout(); afterTurn(); }, 120); });
for (const e of [walk, end, bill, plate, ...parts]) spots.set(e, [1e9, 1]);
layout(true); pick(0); setStep(-1, -1); measure(); if (self.ResizeObserver) new ResizeObserver(() => { measure(); wake(); }).observe(document.body);
let isLit = false, litAt = 0; const lit = () => { if (isLit) return; isLit = true; litAt = performance.now(); layout(true); $$('.paint').forEach(e => e.classList.add('lit')); }; setTimeout(lit, 1100);
const letters = $('#letters'), sheet = new Promise(r => { if (!letters || letters.media !== 'print') r(); else for (const n of ['load', 'error']) letters.addEventListener(n, r, { once: true }); });
byItself(sheet.then(() => document.fonts?.load("800 60px 'Anek Latin'")).then(lit, lit)); sheet.then(() => document.fonts?.ready).then(() => layout(true));
window.GC = { lamp: () => !!lit1, at: () => ({ shown, seen, ys, step: nowStep, shot: nowShot, kind, speed: Reel.speed, have: reel.raw.filter(Boolean).length, open: reel.pic.size, mid: half ? half.pic.size : 0, run: run && Math.round(run.t), light, tour: tour && [tour.i, Math.round(tour.wait), Math.round(tour.t)], life, pose: +pose.toFixed(1), round: +tpos.toFixed(1), spin: +spin.toFixed(4) }), him: () => [man, fine, pose], turner: () => [tr, te, tpos * 2, spin, tDrawn], hold: v => { if (run) run.hold = v; }, want: () => frameAt(scrollY - walkTop()), y: f => walkTop() + yOf(f), app: s => walkTop() + FILM + LIME + STEP * s, lime: p => walkTop() + FILM + LIME * p };
const loadFilm = () => { const m = man, h = half, f = fine; reel.load(); reel.ready.then(() => m?.load()).then(() => Promise.all([h?.load(), f?.load()])); };
const begin = () => { started = true; loadFilm(); reel.ready.then(() => setTimeout(() => { if (Reel.speed > 4) pics(); }, 9000)); for (const e of ['scroll', 'touchstart', 'wheel', 'keydown']) addEventListener(e, () => { if (!run) Reel.go(); }, { passive: true }); if (scrollY > 9) Reel.go(); for (const e of [eye, gateEye, endEye]) { const f = e.onpic; e.onpic = i => { dirtyGate = dirtyEnd = true; f(i); }; } wake(); };
/* the first screen comes first; the film starts to load right behind it */
const soon = () => (self.requestIdleCallback || (f => setTimeout(f, 250)))(begin, { timeout: 900 });
if (document.readyState === 'complete') soon(); else addEventListener('load', soon);
/* links to a part of the page, also the names of the old website (#faq, #features ...) */
const part = decodeURIComponent(location.hash.slice(1)); if (part) requestAnimationFrame(() => document.getElementById({ faq: 'questions', features: 'app', inside: 'app', hero: 'top' }[part] || part)?.scrollIntoView());
})();
