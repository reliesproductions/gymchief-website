/* A reel: numbered pictures that arrive in a few parts and are unpacked only shortly before they are needed,
   so a phone never holds more than a handful of large pictures in memory. */
class Reel {
  /* first = how many parts are needed before the film may start by itself, count = pictures in every part, asks = Mbit a second a part is worth loading for */
  constructor({ base, parts, n, wrap = false, shrink = 0, first = 99, count = [], asks = [] }) {
    Object.assign(this, { base, parts, n, wrap, shrink, first, count, asks }); this.got = 0; this.ready = new Promise(r => { this.isReady = () => { this.isIn = true; r(); }; });
    this.raw = new Array(n); this.pic = new Map(); this.low = new Map(); this.busy = new Set(); this.eyes = new Set(); this.w = 0; this.h = 0;
  }
  /* loads the parts one after the other; the first part covers the whole length roughly */
  load() {
    return this.loading ||= (async () => {
      for (const p of this.parts) {
        if (p >= this.first) { this.isReady(); await Reel.moved; await this.watched(); }      /* the rest only for visitors who walk, and only while they are looking at the film */
        if (this.count.length && !this.count[p]) continue;
        if (this.tooMuch(p)) continue;                            /* measured, not guessed: on a slow line the finest parts are left out and the page stays light */
        /* a line that breaks off (lift, train) comes back: wait longer every time, or until the phone says it is online again */
        for (let tries = 0; ; tries++) try { await this.part(p); break; } catch (e) { if (tries > 1 && +e.message >= 400) break; await new Promise(q => { setTimeout(q, Math.min(30000, 700 * 2 ** tries)); addEventListener('online', q, { once: true }); }); }
      }
      this.isReady();
    })();
  }
  tooMuch(p) { return Reel.speed > 0 && Reel.speed < (this.asks[p] || 0); }
  put(i, b) { if (!this.raw[i]) { this.raw[i] = b; this.got++; } }
  /* how much of what the start needs has arrived, 0 to 1 */
  need() { let n = 0; for (const p of this.parts) if (p < this.first && !this.tooMuch(p)) n += this.count[p] || 0; return n; }
  share() { const n = this.need(); return n ? Math.min(1, this.got / n) : 1; }
  /* reads one part while it arrives, picture by picture, so the first ones are on the screen long before the rest is here.
     The real site has .reel files: number (2 bytes), length (4 bytes), picture, again and again. The preview has .json: one picture a line, as text */
  async part(p) {
    const small = await Reel.avif, from = small ? this.base.replace('film/', 'film/avif/') : this.base;
    const t0 = performance.now(), sum0 = Reel.sum ||= 0, plain = Reel.ext === '.reel', r = await fetch(from + p + Reel.ext); if (!r.ok) { if (small) Reel.avif = false; throw new Error(r.status); }
    const done = size => { if (size > 2e5) Reel.speed = (Reel.sum - sum0) * 8 / 1000 / Math.max(1, performance.now() - t0); };   /* Mbit a second of the whole line: several files arrive at the same time, so everything that came in counts */
    if (plain) {
      let left = new Uint8Array(0), size = 0;
      const cut = c => {
        let b = c; if (left.length) { b = new Uint8Array(left.length + c.length); b.set(left); b.set(c, left.length); }
        const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let a = 0;
        while (a + 6 <= b.length) { const end = a + 6 + v.getUint32(a + 2); if (end > b.length) break; this.put(v.getUint16(a), Reel.pic(b.subarray(a + 6, end))); a = end; }
        left = a ? b.slice(a) : b; size += c.length; Reel.sum += c.length; if (a) { this.onshare?.(); this.pump(); }
      };
      if (r.body?.getReader) for (let rd = r.body.getReader(), c; !(c = await rd.read()).done;) cut(c.value); else cut(new Uint8Array(await r.arrayBuffer()));
      if (left.length) throw new Error('cut off'); return done(size);
    }
    let rest = '', size = 0;
    const cut = () => {
      let a = 0, k; for (; (k = rest.indexOf('\n', a)) >= 0; a = k + 1) { const q = rest.indexOf('"', a); if (q >= 0 && q < k) this.put(parseInt(rest.slice(a + 1, q)), rest.slice(q + 1, rest.lastIndexOf('"', k))); }
      if (a) { rest = rest.slice(a); this.onshare?.(); this.pump(); }
    };
    if (r.body && self.TextDecoder) for (let rd = r.body.getReader(), dec = new TextDecoder(), c; !(c = await rd.read()).done; cut()) { size += c.value.length; Reel.sum += c.value.length * .77; rest += dec.decode(c.value, { stream: true }); }
    else { rest = await r.text(); size = rest.length; }
    rest += '\n'; cut(); done(size * .77);
  }
  /* unpacks one picture; older browsers that cannot shrink or have no bitmaps still get the picture */
  static async unpack(b, w) {
    if (self.createImageBitmap) { if (w) try { return await createImageBitmap(b, { resizeWidth: w, resizeQuality: 'medium' }); } catch (e) {} try { return await createImageBitmap(b); } catch (e) {} }
    const u = URL.createObjectURL(b), m = new Image(); m.src = u; try { await m.decode(); } finally { URL.revokeObjectURL(u); } return m;
  }
  /* an eye looks at one place in the reel; every canvas has its own. The first one is the main one */
  eye(keep, onpic) { const e = { at: 0, dir: 1, lead: 0, keep, on: false, onpic }; this.eyes.add(e); this.main ||= e; return e; }
  /* lead: how far ahead to unpack when it goes fast; step: then only every 2nd or 4th picture is worth unpacking */
  look(e, at, lead = 0, step = 1) { if (at !== e.at) e.dir = Math.sign(at - e.at) || e.dir; e.at = at; e.lead = lead; e.step = step; e.on = true; if (e === this.main) this.woken?.(); this.pump(); }
  async watched() { while (this.main && !this.main.on) await new Promise(r => { this.woken = r; }); }
  rest(e) { if (e.on) { e.on = false; this.trim(); } }
  gap(a, b) { const d = Math.abs(a - b); return this.wrap ? Math.min(d, this.n - d) : d; }
  blob(i) {
    const s = this.raw[i]; if (!s || typeof s !== 'string') return s;
    const b = atob(s), u = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k);
    return this.raw[i] = Reel.pic(u);
  }
  next() {
    let best = -1, cost = 1e9;
    for (const e of this.eyes) if (e.on) {
      const c = Math.round(e.at + e.lead);
      for (let d = -e.keep; d <= e.keep; d++) {
        let i = c + d; if (this.wrap) i = (i % this.n + this.n) % this.n; else if (i < 0 || i >= this.n) continue;
        if (!this.raw[i] || this.pic.has(i) || this.busy.has(i) || i % (e.step || 1) || this.gap(i, Math.round(e.at)) > e.keep) continue;
        const ahead = d * e.dir >= 0, k = Math.abs(d) * (ahead ? 1 : 2.6); if (k > e.keep) continue;
        if (k < cost) { cost = k; best = i; }
      }
    }
    return best;
  }
  pump() {
    while (this.busy.size < Reel.slots) { const i = this.next(); if (i < 0) break; this.open(i); }
    if (!this.busy.size && !this.wrap) this.rough();
  }
  async open(i) {
    this.busy.add(i); const t0 = performance.now();
    try {
      const img = await Reel.unpack(this.blob(i), this.shrink);
      Reel.cost += (Math.min(400, performance.now() - t0) - Reel.cost) * .15; if (!this.shrink) { this.w = img.width; this.h = img.height; }
      this.pic.set(i, img); this.trim(); for (const e of this.eyes) if (e.on) e.onpic?.(i);
    } catch (e) { this.raw[i] = null; }
    this.busy.delete(i); this.pump();
  }
  /* small copies of every 8th picture always stay: they fill in during a very fast swipe */
  async rough() {
    if (this.roughing) return; this.roughing = true;
    for (let i = 0, last = -9; i < this.n; i++) if (this.raw[i] && i - last >= 8) {
      last = i; if ([...this.low.keys()].some(k => Math.abs(k - i) < 7)) continue;
      try { this.low.set(i, await Reel.unpack(this.blob(i), 320)); } catch (e) { return; }
      if (this.busy.size) break;
    }
    this.roughing = false;
  }
  trim() {
    for (const [i, p] of this.pic) {
      let keep = false; for (const e of this.eyes) if (e.on && this.gap(i, Math.round(e.at)) <= e.keep + 1) keep = true;
      if (!keep) { this.pic.delete(i); p.close?.(); }
    }
  }
  /* the nearest picture that has arrived: this is where the film comes to rest, so a resting picture is always sharp */
  near(i) { for (let d = 0; d < 9; d++) { if (this.raw[i - d]) return i - d; if (this.raw[i + d]) return i + d; } return i; }
  /* the picture itself, or the nearest one there is: [picture, its number] */
  best(i) {
    if (this.pic.has(i)) return [this.pic.get(i), i]; let b = null, d = 1e9;
    for (const [k, p] of this.pic) { const g = this.gap(k, i); if (g < d) { d = g; b = [p, k]; } }
    if (d <= 3) return b;
    for (const [k, p] of this.low) { const g = this.gap(k, i); if (g < d) { d = g; b = [p, k]; } }
    return b;
  }
  /* the athlete you can turn: the two pictures around place `at` that are there, and how much of the second one to show: [picture, picture, share, number, number].
     Every picture stands most of the time and melts quickly into the next one: a long melt shows two heads */
  pair(at) {
    const m = k => (k % this.n + this.n) % this.n, i = Math.floor(at); let lo = i, hi = i + 1;
    while (lo > i - 4 && !this.pic.has(m(lo))) lo--; while (hi < i + 5 && !this.pic.has(m(hi))) hi++;
    const p = this.pic.get(m(lo)), q = this.pic.get(m(hi)); if (!p || !q) return null;
    return [p, q, Math.round(20 * Math.min(1, Math.max(0, ((at - lo) / (hi - lo) - .5) * 2.5 + .5))) / 20, m(lo), m(hi)];
  }
  blend(ctx, p, q, a, x, y, w, h) { ctx.drawImage(p, x, y, w, h); ctx.globalAlpha = a; ctx.drawImage(q, x, y, w, h); ctx.globalAlpha = 1; }
  /* draws place `at` (may lie between two pictures) into the box x, y, w, h; gives back the place that is really on the screen, or -1 */
  draw(ctx, at, x, y, w, h, melt) {
    const i = Math.floor(at), a = at - i, j = this.wrap ? (i + 1) % this.n : Math.min(i + 1, this.n - 1), near = a > .5 ? j : i;
    if (melt && a > .06 && a < .94 && this.pic.has(i) && this.pic.has(j)) {
      const p = this.pic.get(i), q = this.pic.get(j), m = this.mid?.(i);                    /* mid = a picture half way between the two, where the film gets very slow */
      return m ? a < .5 ? this.blend(ctx, p, m, a * 2, x, y, w, h) : this.blend(ctx, m, q, a * 2 - 1, x, y, w, h) : this.blend(ctx, p, q, a, x, y, w, h), at;
    }
    /* pictures in between are missing (slow line, small phone): melt over the gap instead of jumping, but never while the doors move */
    if (melt && !this.wrap && at > 27 && !(this.pic.has(i) && this.pic.has(j))) {
      let lo = i, hi = i + 1; while (lo > i - 5 && !this.pic.has(lo)) lo--; while (hi < i + 5 && !this.pic.has(hi)) hi++;
      if (this.pic.has(lo) && this.pic.has(hi)) return this.blend(ctx, this.pic.get(lo), this.pic.get(hi), (at - lo) / (hi - lo), x, y, w, h), at;
    }
    const p = this.best(near); if (!p) return -1; ctx.drawImage(p[0], x, y, w, h); return p[1];
  }
}
Reel.moved = new Promise(r => { Reel.go = () => { Reel.slots = 4; r(); }; });
Reel.pic = u => new Blob([u], { type: u[4] === 102 && u[5] === 116 ? 'image/avif' : 'image/webp' });   /* 'ft': the picture itself says what it is */
Reel.ext = document.documentElement.dataset.film || '.json';
/* the same pictures are here twice: AVIF (about 40 % smaller) for every browser that can read it, WebP for the older ones */
Reel.avif = /[?&]webp/.test(location.search) ? false : (() => { const i = new Image(); i.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAAGGbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAACxpbG9jAAAAAEQAAAIAAQAAAAEAAAG/AAAAGgACAAAAAQAAAa4AAAARAAAAQmlpbmYAAAAAAAIAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAABppbmZlAgAAAAACAABhdjAxQWxwaGEAAAAAGmlyZWYAAAAAAAAADmF1eGwAAgABAAEAAADDaXBycAAAAJ1pcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAAA5waXhpAAAAAAEIAAAADGF2MUOBABwAAAAAOGF1eEMAAAAAdXJuOm1wZWc6bXBlZ0I6Y2ljcDpzeXN0ZW1zOmF1eGlsaWFyeTphbHBoYQAAAAAeaXBtYQAAAAAAAAACAAEEAQKDBAACBAEFhgcAAAAzbWRhdBIACgQYADYVMgcZgEEBABCgEgAKBRgANgQgMg8ZgBBBBAQAALASp2KJs9A='; return i.decode().then(() => i.naturalWidth === 2, () => false); })();
Reel.cost = 12; Reel.can = () => Reel.slots * 1000 / Math.max(1, Reel.cost);      /* measured: how long this phone needs to unpack a picture, and how many it can do a second */
Reel.slots = 2;                                                 /* two pictures at a time until the visitor moves, then four */
