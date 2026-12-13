// Research Aquarium: every fish is one project.
// Thai projects are Siamese fighting fish (betta), Japanese projects are koi. Colour = topic.
// Movement: boids (separation for all, alignment + cohesion within the same topic) plus a pull toward a
// "home" taken from the project's map position, so similar projects swim near each other.
// Bodies: a chain of spine points with fixed spacing that follows the head, drawn as a smooth outline.
import { t, lang, esc, loadData, frame, FLAG, secName, countryName, sound } from "./common.js";
import { icon } from "./icons.js";

document.title = `${t.aqTitle} · TJ-SIF 2026`;
document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t[el.dataset.t]));
document.querySelectorAll("[data-ico]").forEach((el) => el.insertAdjacentHTML("afterbegin", icon(el.dataset.ico)));
frame("aquarium", { crumb: t.aquarium });

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lowfx = document.documentElement.classList.contains("lowfx");
const data = await loadData();
const SEC = Object.fromEntries(data.sections.map((s) => [s.id, s]));

// ---------- helpers ----------
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const rgba = (hex, a) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; };
const mix = (hex, to, k) => { const a = rgb(hex), b = rgb(to); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- DOM ----------
const tankEl = document.querySelector(".tank");
const canvas = document.createElement("canvas");
canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", t.aqLede);
tankEl.prepend(canvas);
const ctx = canvas.getContext("2d");
const tip = document.querySelector(".fish-tip");
const card = document.querySelector(".fish-card");
const listEl = document.querySelector(".fish-list");
const chipsEl = document.querySelector(".aq-chips");
const searchEl = document.querySelector(".aq-search input");
const noteEl = document.querySelector(".aq-note");
searchEl.placeholder = t.aqSearch;

// ---------- tank size ----------
let W = 0, H = 0, DPR = 1, L = 40, bg = null, caustic = null;
function resize() {
  const r = tankEl.getBoundingClientRect();
  W = Math.max(300, r.width); H = Math.max(320, r.height);
  DPR = Math.min(window.devicePixelRatio || 1, lowfx ? 1 : 1.75);
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  canvas.style.width = W + "px"; canvas.style.height = H + "px";
  L = clamp(Math.min(W / 19, H / 10.5), 30, 74);
  bg = paintBackground();
  fish.forEach((f) => f.setHome());
}

// static background: water gradient, distant light, sand and pebbles
function paintBackground() {
  const c = document.createElement("canvas"); c.width = canvas.width; c.height = canvas.height;
  const g = c.getContext("2d"); g.scale(DPR, DPR);
  const wg = g.createLinearGradient(0, 0, 0, H);
  wg.addColorStop(0, "#bff6ff"); wg.addColorStop(0.12, "#5fd0f2"); wg.addColorStop(0.55, "#1597d6"); wg.addColorStop(1, "#0a5f9c");
  g.fillStyle = wg; g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W * 0.22, -H * 0.1, 10, W * 0.22, -H * 0.1, H * 0.9);
  glow.addColorStop(0, "rgba(255,255,235,.55)"); glow.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = glow; g.fillRect(0, 0, W, H);
  // far plants silhouette
  g.fillStyle = "rgba(10,90,120,.25)";
  for (let i = 0; i < 26; i++) { const x = (i / 26) * W + hash("p" + i) * 30, h = H * (0.12 + hash("q" + i) * 0.22);
    g.beginPath(); g.moveTo(x - 8, H); g.quadraticCurveTo(x + 10, H - h * 0.6, x, H - h); g.quadraticCurveTo(x + 4, H - h * 0.5, x + 10, H); g.fill(); }
  // sand
  const sy = H * 0.87;
  const sg = g.createLinearGradient(0, sy - 10, 0, H); sg.addColorStop(0, "#f6ebc8"); sg.addColorStop(1, "#d6bd86");
  g.fillStyle = sg; g.beginPath(); g.moveTo(0, sy);
  for (let x = 0; x <= W; x += 40) g.quadraticCurveTo(x + 20, sy + Math.sin(x * 0.013) * 9 - 6, x + 40, sy + Math.sin((x + 40) * 0.011) * 7);
  g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
  let sd = 12345; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) { const x = rr() * W, y = sy + 10 + rr() * (H - sy - 14), r = 2 + rr() * 5;
    const pg = g.createRadialGradient(x - r / 3, y - r / 3, 0, x, y, r); pg.addColorStop(0, "#fff"); pg.addColorStop(0.4, ["#c9b48a", "#a8c2c9", "#e0c8a8", "#9fb59b"][i % 4]); pg.addColorStop(1, "#a08a64");
    g.fillStyle = pg; g.beginPath(); g.ellipse(x, y, r * 1.3, r, 0, 0, 6.283); g.fill(); }
  // glass reflection on the front pane
  const rg = g.createLinearGradient(0, 0, W, H); rg.addColorStop(0, "rgba(255,255,255,.18)"); rg.addColorStop(0.25, "rgba(255,255,255,0)"); rg.addColorStop(0.7, "rgba(255,255,255,0)"); rg.addColorStop(0.72, "rgba(255,255,255,.08)"); rg.addColorStop(0.78, "rgba(255,255,255,0)");
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
  return c;
}

// caustic light: a tileable cellular (Worley F2-F1) texture, drifted in two layers. An approximation, not ray traced.
function makeCaustic() {
  const S = 192, c = document.createElement("canvas"); c.width = c.height = S;
  const g = c.getContext("2d"), img = g.createImageData(S, S), pts = [];
  for (let i = 0; i < 18; i++) pts.push([hash("cx" + i) * S, hash("cy" + i) * S]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let f1 = 1e9, f2 = 1e9;
    for (const [px, py] of pts) for (let ox = -S; ox <= S; ox += S) for (let oy = -S; oy <= S; oy += S) {
      const d = Math.hypot(x - px - ox, y - py - oy); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
    }
    const v = Math.pow(clamp(1 - (f2 - f1) / 9, 0, 1), 3) * 255, k = (y * S + x) * 4;
    img.data[k] = 255; img.data[k + 1] = 255; img.data[k + 2] = 240; img.data[k + 3] = v;
  }
  g.putImageData(img, 0, 0);
  return ctx.createPattern(c, "repeat");
}

// ---------- fish ----------
const N = 10;
class Fish {
  constructor(p) {
    this.p = p; this.kind = p.country === "TH" ? "betta" : "koi"; this.col = SEC[p.section].color;
    this.k = 0.85 + hash(p.code) * 0.3; this.phase = hash(p.code + "ph") * 6.28; this.wander = hash(p.code + "w") * 6.28;
    this.spots = [0, 1, 2].map((i) => ({ at: 1 + Math.floor(hash(p.code + "s" + i) * 6), side: hash(p.code + "d" + i) - 0.5, r: 0.8 + hash(p.code + "r" + i) * 0.6 }));
    this.dim = false; this.lit = false; this.speed = 0;
  }
  setHome() {
    const { p } = this, sandTop = H * 0.84;
    const x0 = p.country === "TH" ? 0.06 : 0.4;
    this.home = { x: (x0 + p.x * 0.54) * W, y: H * 0.12 + p.y * (sandTop - H * 0.2) };
    if (!this.pos) {
      this.pos = { x: this.home.x + (hash(p.code + "x") - 0.5) * L * 2, y: this.home.y + (hash(p.code + "y") - 0.5) * L * 2 };
      const a = hash(p.code + "a") * 6.28; this.vel = { x: Math.cos(a) * L, y: Math.sin(a) * L * 0.4 };
      this.spine = Array.from({ length: N }, (_, i) => ({ x: this.pos.x - Math.cos(a) * i * this.seg(), y: this.pos.y - Math.sin(a) * i * this.seg() }));
    }
  }
  len() { return L * this.k; }
  seg() { return this.len() / (N - 1) * (this.kind === "koi" ? 0.8 : 0.74); }
}
const fish = data.projects.map((p) => new Fish(p));
const sameTopic = (a, b) => a.p.section === b.p.section;
const related = new Map(data.projects.map((p) => [p.code, new Set(p.related || [])]));

// ---------- state ----------
const pellets = [], bubbles = [];
let selected = null, hovered = null, active = new Set(data.sections.map((s) => s.id)), query = "";
const kelp = Array.from({ length: 9 }, (_, i) => ({ x: (0.04 + i * 0.12 + hash("k" + i) * 0.05), h: 0.25 + hash("kh" + i) * 0.3, ph: hash("kp" + i) * 6 }));

// ---------- simulation ----------
function step(dt) {
  const sandTop = H * 0.84;
  for (const f of fish) {
    const L0 = f.len(), maxS = L0 * (f.kind === "betta" ? 1.35 : 1.6), maxF = L0 * 2.4;
    let ax = 0, ay = 0, cx = 0, cy = 0, vx = 0, vy = 0, n = 0;
    for (const o of fish) {
      if (o === f) continue;
      const dx = f.pos.x - o.pos.x, dy = f.pos.y - o.pos.y, d2 = dx * dx + dy * dy;
      const sep = L0 * 1.05;
      if (d2 < sep * sep && d2 > 0.01) { const d = Math.sqrt(d2), s = (sep - d) / sep; ax += (dx / d) * s * maxF * 2.2; ay += (dy / d) * s * maxF * 2.2; }
      const R = L0 * (related.get(f.p.code).has(o.p.code) ? 4.5 : 3);
      if (d2 < R * R && (sameTopic(f, o) || related.get(f.p.code).has(o.p.code))) { cx += o.pos.x; cy += o.pos.y; vx += o.vel.x; vy += o.vel.y; n++; }
    }
    if (n) {
      cx /= n; cy /= n; vx /= n; vy /= n;
      const vm = Math.hypot(vx, vy) || 1; ax += ((vx / vm) * maxS - f.vel.x) * 0.55; ay += ((vy / vm) * maxS - f.vel.y) * 0.55;
      const dx = cx - f.pos.x, dy = cy - f.pos.y, dm = Math.hypot(dx, dy) || 1; ax += (dx / dm) * maxF * 0.35; ay += (dy / dm) * maxF * 0.35;
    }
    // home pull grows with distance (soft spring)
    const hx = f.home.x - f.pos.x, hy = f.home.y - f.pos.y; ax += hx * 0.22; ay += hy * 0.2;
    // wander
    f.wander += (Math.random() - 0.5) * 2.2 * dt; ax += Math.cos(f.wander) * maxF * 0.4; ay += Math.sin(f.wander) * maxF * 0.1;
    // food
    let best = null, bd = (W * 0.35) ** 2;
    for (const pl of pellets) { const d = (pl.x - f.pos.x) ** 2 + (pl.y - f.pos.y) ** 2; if (d < bd) { bd = d; best = pl; } }
    if (best) { const dx = best.x - f.pos.x, dy = best.y - f.pos.y, d = Math.sqrt(bd) || 1; ax += (dx / d) * maxF * 2.4; ay += (dy / d) * maxF * 2.4; if (d < L0 * 0.28) best.eaten = true; }
    // glass and sand
    const m = L0 * 1.1;
    if (f.pos.x < m) ax += (m - f.pos.x) * 7; if (f.pos.x > W - m) ax -= (f.pos.x - (W - m)) * 7;
    if (f.pos.y < H * 0.08 + m * 0.4) ay += (H * 0.08 + m * 0.4 - f.pos.y) * 7; if (f.pos.y > sandTop - m * 0.4) ay -= (f.pos.y - (sandTop - m * 0.4)) * 7;
    // integrate
    if (f === selected) { f.vel.x *= Math.pow(0.04, dt); f.vel.y *= Math.pow(0.04, dt); ax = ay = 0; }
    const am = Math.hypot(ax, ay), lim = maxF * 3; if (am > lim) { ax *= lim / am; ay *= lim / am; }
    f.vel.x += ax * dt; f.vel.y += ay * dt;
    f.vel.y *= 1 - Math.min(0.9, 1.4 * dt); // fish mostly swim level
    let sp = Math.hypot(f.vel.x, f.vel.y);
    const minS = f === selected ? 0 : maxS * 0.28;
    if (sp > maxS) { f.vel.x *= maxS / sp; f.vel.y *= maxS / sp; sp = maxS; }
    if (sp < minS && sp > 0.001) { f.vel.x *= minS / sp; f.vel.y *= minS / sp; sp = minS; }
    f.pos.x += f.vel.x * dt; f.pos.y += f.vel.y * dt;
    f.speed = sp / maxS;
    f.phase += dt * (4 + f.speed * 9);
    // spine follows the head with fixed spacing and a bend limit
    const sp0 = f.spine, seg = f.seg(); sp0[0].x = f.pos.x; sp0[0].y = f.pos.y;
    for (let i = 1; i < N; i++) {
      let dx = sp0[i].x - sp0[i - 1].x, dy = sp0[i].y - sp0[i - 1].y; let d = Math.hypot(dx, dy) || 1;
      if (i > 1) { // limit the bend between segments
        const px = sp0[i - 1].x - sp0[i - 2].x, py = sp0[i - 1].y - sp0[i - 2].y, pa = Math.atan2(py, px), a = Math.atan2(-dy, -dx);
        let da = a - pa; da = Math.atan2(Math.sin(da), Math.cos(da)); const lim2 = 0.42;
        if (Math.abs(da) > lim2) { const na = pa + Math.sign(da) * lim2; dx = -Math.cos(na) * d; dy = -Math.sin(na) * d; }
      }
      sp0[i].x = sp0[i - 1].x + (dx / d) * seg; sp0[i].y = sp0[i - 1].y + (dy / d) * seg;
    }
  }
  for (const pl of pellets) { pl.vy = Math.min(pl.vy + 30 * dt, 34); pl.y += pl.vy * dt; pl.x += Math.sin(pl.y * 0.05 + pl.ph) * 6 * dt; if (pl.y > sandTop + 10) pl.life -= dt; }
  for (let i = pellets.length - 1; i >= 0; i--) if (pellets[i].eaten || pellets[i].life <= 0) pellets.splice(i, 1);
  if (!lowfx && Math.random() < dt * 4) bubbles.push({ x: [0.08, 0.5, 0.93][Math.floor(Math.random() * 3)] * W + (Math.random() - 0.5) * 12, y: H * 0.9, r: 1.5 + Math.random() * 4, ph: Math.random() * 6 });
  for (const b of bubbles) { b.y -= (28 + b.r * 9) * dt; b.x += Math.sin(b.y * 0.04 + b.ph) * 10 * dt; }
  for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].y < H * 0.06) bubbles.splice(i, 1);
}

// ---------- drawing ----------
const WIDTH = { koi: [0.12, 0.17, 0.19, 0.19, 0.175, 0.15, 0.115, 0.08, 0.05, 0.03], betta: [0.1, 0.14, 0.15, 0.15, 0.14, 0.12, 0.1, 0.08, 0.06, 0.045] };
function bodyPoints(f) {
  const s = f.spine, Lf = f.len(), w = WIDTH[f.kind], amp = Lf * (0.035 + f.speed * 0.05), pts = [];
  for (let i = 0; i < N; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(N - 1, i + 1)];
    let tx = a.x - b.x, ty = a.y - b.y; const tm = Math.hypot(tx, ty) || 1; tx /= tm; ty /= tm;
    const nx = -ty, ny = tx, wave = Math.sin(f.phase - i * 0.75) * amp * Math.pow(i / (N - 1), 1.3);
    pts.push({ x: s[i].x + nx * wave, y: s[i].y + ny * wave, tx, ty, nx, ny, w: w[i] * Lf });
  }
  return pts;
}
function outline(pts) {
  const left = pts.map((q) => [q.x + q.nx * q.w, q.y + q.ny * q.w]), right = pts.map((q) => [q.x - q.nx * q.w, q.y - q.ny * q.w]).reverse();
  const h = pts[0], tip = [h.x + h.tx * h.w * 1.1, h.y + h.ty * h.w * 1.1];
  const path = new Path2D(); path.moveTo(...tip);
  const all = [...left, ...right, tip];
  for (let i = 0; i < all.length - 1; i++) { const m = [(all[i][0] + all[i + 1][0]) / 2, (all[i][1] + all[i + 1][1]) / 2]; path.quadraticCurveTo(all[i][0], all[i][1], m[0], m[1]); }
  path.closePath(); return path;
}
function smoothClosed(pts) {
  const p = new Path2D(), n = pts.length, mid = (i) => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
  p.moveTo(...mid(n - 1));
  for (let i = 0; i < n; i++) { const m = mid(i); p.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
  p.closePath(); return p;
}
// a rounded fan: base point, direction, half-angle, length, flutter phase
function fin(base, dirx, diry, spread, len, flutter, notch = 0) {
  const a0 = Math.atan2(diry, dirx), pts = [[base.x, base.y]], n = 6;
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = a0 - spread + 2 * spread * u + Math.sin(flutter + u * 3) * 0.08;
    const l = len * (1 - notch * Math.sin(u * Math.PI) ** 2) * (0.9 + 0.1 * Math.sin(flutter * 1.3 + i));
    pts.push([base.x + Math.cos(a) * l, base.y + Math.sin(a) * l]);
  }
  return smoothClosed(pts);
}
function finFill(base, len, c, a0, a1) {
  const g = ctx.createRadialGradient(base.x, base.y, 0, base.x, base.y, len);
  g.addColorStop(0, rgba(c, a0)); g.addColorStop(1, rgba(c, a1)); return g;
}
function drawFish(f) {
  const pts = bodyPoints(f), Lf = f.len(), c = f.col, tail = pts[N - 1], back = { x: -tail.tx, y: -tail.ty };
  ctx.save();
  ctx.globalAlpha = f.dim ? 0.16 : 1;
  if (f === selected || f.lit) { ctx.shadowColor = f === selected ? "rgba(255,255,255,.95)" : "rgba(255,214,0,.95)"; ctx.shadowBlur = 18; }
  if (f.kind === "betta") {
    // flowing tail and long fins sit behind the body, fading toward the edges
    const tl = Lf * 0.48;
    ctx.fillStyle = finFill(tail, tl, c, 0.85, 0.25);
    ctx.fill(fin(tail, back.x, back.y, 0.85, tl, f.phase * 0.7, 0.12));
    const sideFin = (from, to, sign, ext) => {
      const pts = [];
      for (let i = from; i <= to; i++) { const q = pts_[i]; pts.push([q.x + sign * q.nx * q.w * 0.6, q.y + sign * q.ny * q.w * 0.6]); }
      for (let i = to; i >= from; i--) { const q = pts_[i], e = Lf * ext * Math.sin(((i - from) / (to - from)) * Math.PI * 0.85 + 0.25) * (1 + 0.12 * Math.sin(f.phase * 0.8 + i));
        pts.push([q.x + sign * q.nx * (q.w + e) - q.tx * e * 0.5, q.y + sign * q.ny * (q.w + e) - q.ty * e * 0.5]); }
      return smoothClosed(pts);
    };
    const pts_ = pts;
    ctx.fillStyle = rgba(c, 0.45); ctx.fill(sideFin(3, 8, 1, 0.13)); ctx.fill(sideFin(4, 9, -1, 0.17));
    const body = outline(pts);
    const g = ctx.createLinearGradient(pts[0].x, pts[0].y, tail.x, tail.y); g.addColorStop(0, mix(c, "#ffffff", 0.3)); g.addColorStop(1, mix(c, "#001a40", 0.3));
    ctx.fillStyle = g; ctx.fill(body);
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgba(120,220,255,.14)"; ctx.fill(body); ctx.globalCompositeOperation = "source-over";
  } else {
    ctx.fillStyle = finFill(tail, Lf * 0.3, "#ffffff", 0.85, 0.35);
    ctx.fill(fin(tail, back.x, back.y, 0.5, Lf * 0.3, f.phase * 0.9, 0.35));
    for (const side of [1, -1]) { const q = pts[2]; ctx.beginPath(); ctx.ellipse(q.x + q.nx * q.w * side * 1.3, q.y + q.ny * q.w * side * 1.3, Lf * 0.12, Lf * 0.05, Math.atan2(q.ty, q.tx) + side * 2.3, 0, 6.283); ctx.fill(); }
    const body = outline(pts);
    const g = ctx.createLinearGradient(pts[0].x, pts[0].y, tail.x, tail.y); g.addColorStop(0, "#fffdf8"); g.addColorStop(1, "#f1e6d6");
    ctx.fillStyle = g; ctx.fill(body);
    ctx.shadowBlur = 0;
    ctx.save(); ctx.clip(body); ctx.fillStyle = c;
    for (const s of f.spots) { const q = pts[s.at]; ctx.beginPath(); ctx.arc(q.x + q.nx * q.w * s.side * 1.2, q.y + q.ny * q.w * s.side * 1.2, q.w * s.r, 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
  // back highlight and eyes
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = Math.max(1, Lf * 0.025); ctx.beginPath();
  for (let i = 1; i < 6; i++) { const q = pts[i], x = q.x + q.nx * q.w * 0.55, y = q.y + q.ny * q.w * 0.55; i === 1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  const h = pts[0];
  for (const side of [1, -1]) { const ex = h.x + h.tx * h.w * 0.35 + h.nx * h.w * 0.55 * side, ey = h.y + h.ty * h.w * 0.35 + h.ny * h.w * 0.55 * side;
    ctx.fillStyle = "#06223b"; ctx.beginPath(); ctx.arc(ex, ey, Math.max(1.2, Lf * 0.02), 0, 6.283); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex - 0.6, ey - 0.6, Math.max(0.5, Lf * 0.01), 0, 6.283); ctx.fill(); }
  ctx.restore();
}

let time = 0;
function draw() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.drawImage(bg, 0, 0, W, H);
  // sun rays
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 5; i++) {
    const a = 0.25 + i * 0.13 + Math.sin(time * 0.15 + i) * 0.03, x0 = W * (0.1 + i * 0.07), alpha = 0.05 + 0.03 * Math.sin(time * 0.4 + i * 1.7);
    const g = ctx.createLinearGradient(x0, 0, x0 + Math.cos(a) * H, H); g.addColorStop(0, `rgba(255,255,235,${alpha})`); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - 20, 0); ctx.lineTo(x0 + 30 + i * 6, 0); ctx.lineTo(x0 + H * 0.9 + 120, H); ctx.lineTo(x0 + H * 0.9 - 40, H); ctx.fill();
  }
  // caustics
  if (caustic) {
    for (const [sx, sy, sc, al] of [[18, 9, 1.6, 0.16], [-12, 14, 2.3, 0.12]]) {
      ctx.save(); ctx.globalAlpha = al; ctx.translate((time * sx) % (192 * sc), (time * sy) % (192 * sc)); ctx.scale(sc, sc);
      ctx.fillStyle = caustic; ctx.fillRect(-200, -200, W / sc + 400, H / sc + 400); ctx.restore();
    }
  }
  ctx.restore();
  // kelp
  for (const k of kelp) {
    const x = k.x * W, h = k.h * H, base = H * 0.9;
    ctx.strokeStyle = "rgba(40,150,70,.85)"; ctx.lineWidth = Math.max(4, L * 0.16); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, base);
    const sw = Math.sin(time * 0.9 + k.ph) * L * 0.6;
    ctx.bezierCurveTo(x + sw * 0.3, base - h * 0.35, x - sw * 0.5, base - h * 0.7, x + sw, base - h); ctx.stroke();
    ctx.strokeStyle = "rgba(170,240,140,.5)"; ctx.lineWidth = Math.max(1.5, L * 0.05); ctx.stroke();
  }
  // bubbles
  for (const b of bubbles) {
    const g = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 0, b.x, b.y, b.r);
    g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.5, "rgba(255,255,255,.15)"); g.addColorStop(1, "rgba(255,255,255,.55)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill();
  }
  // pellets
  for (const p of pellets) { ctx.fillStyle = "#c8742a"; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(2, L * 0.06), 0, 6.283); ctx.fill(); }
  // fish: dimmed first, then the rest, selected last
  for (const f of fish) if (f.dim) drawFish(f);
  for (const f of fish) if (!f.dim && f !== selected) drawFish(f);
  if (selected) drawFish(selected);
  // surface: light band and lily pads
  const sg = ctx.createLinearGradient(0, 0, 0, H * 0.07); sg.addColorStop(0, "rgba(255,255,255,.75)"); sg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H * 0.07);
  for (const [px, r, rot] of [[0.12, 0.05, 0.4], [0.2, 0.034, 2], [0.7, 0.045, 4.2], [0.83, 0.03, 1.1]]) {
    const x = px * W + Math.sin(time * 0.3 + rot) * 4, y = H * 0.025, rr = r * W;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.3); ctx.rotate(rot + Math.sin(time * 0.2) * 0.05);
    const g = ctx.createRadialGradient(-rr * 0.3, -rr * 0.3, 0, 0, 0, rr); g.addColorStop(0, "#c9f59a"); g.addColorStop(0.6, "#4fbf4a"); g.addColorStop(1, "#23873a");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, rr, 0.25, 6.03); ctx.closePath(); ctx.fill(); ctx.restore();
  }
}

// ---------- loop ----------
let last = 0, running = true, raf = 0, visible = true;
function loop(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts; time += dt;
  step(dt); draw();
  if (running && visible && !document.hidden) raf = requestAnimationFrame(loop);
}
function start() { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); }
new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible && running && !calm) start(); }).observe(tankEl);
document.addEventListener("visibilitychange", () => { if (!document.hidden && running && !calm) start(); });

// ---------- picking ----------
function pick(x, y, radius) {
  let best = null, bd = radius * radius;
  for (const f of fish) { if (f.dim) continue; for (let i = 0; i < 7; i++) { const s = f.spine[i], d = (s.x - x) ** 2 + (s.y - y) ** 2; if (d < bd) { bd = d; best = f; } } }
  return best;
}
const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
canvas.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  const [x, y] = local(e); hovered = pick(x, y, Math.max(16, L * 0.45));
  canvas.style.cursor = hovered ? "pointer" : "default";
  if (hovered && hovered !== selected) { tip.hidden = false; tip.textContent = `${hovered.p.code} ${hovered.p.title}`; tip.style.left = clamp(x + 14, 0, W - 260) + "px"; tip.style.top = clamp(y + 16, 0, H - 40) + "px"; }
  else tip.hidden = true;
});
canvas.addEventListener("pointerleave", () => (tip.hidden = true));
canvas.addEventListener("click", (e) => {
  const [x, y] = local(e), f = pick(x, y, Math.max(26, L * 0.6));
  if (f) select(f); else if (selected) unselect();
});

function select(f) {
  selected = f; tip.hidden = true; sound.whoosh();
  const p = f.p, s = SEC[p.section], sum = (p.summary && (p.summary[lang] || p.summary.en)) || "";
  const img = p.poster ? `<img class="thumb" src="${p.poster.images[0].thumb}" alt="">` : `<div class="thumb none" style="background:linear-gradient(180deg,${s.color}88,${s.color})">${esc(p.code)}</div>`;
  card.innerHTML = `<div class="pane"><div class="pane-title"><span class="orb" style="--c:${s.color}"></span>${esc(p.code)} ${FLAG[p.country]}
    <span class="sub">${esc(f.kind === "betta" ? t.aqBettaShort : t.aqKoiShort)}</span><button class="xbtn" type="button" aria-label="Close">✕</button></div>
    <div class="pane-body">${img}<div><h3 id="fish-title">${esc(p.title)}</h3><p class="meta">${esc(secName(s))}<br>${esc(p.affiliation)}</p>
    <p class="sum">${esc(sum.length > 170 ? sum.slice(0, 168) + "…" : sum)}</p>
    <a class="btn small" href="project.html?id=${p.code}">${esc(t.openProject)}</a></div></div></div>`;
  card.hidden = false; card.querySelector(".xbtn").onclick = unselect;
  card.querySelector(".btn").focus({ preventScroll: true });
  if (calm) draw();
}
function unselect() { selected = null; card.hidden = true; if (calm) draw(); }
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && selected) unselect(); });

// ---------- controls ----------
chipsEl.innerHTML = data.sections.map((s) => `<button class="chip" type="button" aria-pressed="true" data-sec="${s.id}"><span class="orb" style="--c:${s.color}"></span>${esc(secName(s))}</button>`).join("");
function applyFilters() {
  const q = query.trim().toLowerCase(); let lit = 0;
  for (const f of fish) {
    const p = f.p, hay = `${p.code} ${p.title} ${p.affiliation} ${p.students.join(" ")} ${p.advisors.join(" ")}`.toLowerCase();
    f.lit = !!q && q.split(/\s+/).every((w) => hay.includes(w));
    f.dim = !active.has(p.section) || (!!q && !f.lit);
    if (f.lit) lit++;
  }
  noteEl.textContent = q ? t.aqMatch(lit) : t.aqCount(fish.filter((f) => !f.dim).length);
  if (selected && selected.dim) unselect();
  renderList(); if (calm) draw();
}
chipsEl.addEventListener("click", (e) => {
  const b = e.target.closest("[data-sec]"); if (!b) return;
  const id = b.dataset.sec; active.has(id) ? active.delete(id) : active.add(id);
  if (!active.size) data.sections.forEach((s) => active.add(s.id));
  chipsEl.querySelectorAll("[data-sec]").forEach((x) => x.setAttribute("aria-pressed", active.has(x.dataset.sec)));
  applyFilters();
});
searchEl.addEventListener("input", () => { query = searchEl.value; applyFilters(); });

const foodBtn = document.querySelector("[data-food]");
foodBtn.addEventListener("click", () => {
  const cx = W * (0.15 + Math.random() * 0.7);
  for (let i = 0; i < 14; i++) pellets.push({ x: cx + (Math.random() - 0.5) * W * 0.25, y: H * 0.05 + Math.random() * 10, vy: 0, ph: Math.random() * 6, life: 2.5 });
  sound.chime();
});
if (calm) foodBtn.disabled = true;

const listBtn = document.querySelector("[data-list]");
listBtn.addEventListener("click", () => {
  const on = listBtn.getAttribute("aria-pressed") !== "true";
  listBtn.setAttribute("aria-pressed", on); listBtn.querySelector("span").textContent = on ? t.aqTank : t.aqList;
  tankEl.hidden = on; listEl.hidden = !on; running = !on;
  if (!on && !calm) start(); if (!on) { resize(); draw(); }
});
function renderList() {
  listEl.innerHTML = data.sections.map((s) => {
    const ps = fish.filter((f) => f.p.section === s.id && !f.dim); if (!ps.length) return "";
    return `<section><h3><span class="orb" style="--c:${s.color}"></span>${esc(secName(s))} <span class="n">${ps.length}</span></h3><ul>${ps.map((f) =>
      `<li><a href="project.html?id=${f.p.code}">${FLAG[f.p.country]}<b>${esc(f.p.code)}</b> ${esc(f.p.title)}</a> <small>${esc(f.kind === "betta" ? t.aqBettaShort : t.aqKoiShort)}</small></li>`).join("")}</ul></section>`;
  }).join("");
}

// ---------- start ----------
resize();
if (!lowfx) caustic = makeCaustic();
applyFilters();
new ResizeObserver(() => { resize(); if (calm || !running) draw(); }).observe(tankEl);
if (calm) { for (let i = 0; i < 60; i++) step(1 / 30); draw(); } // settle the fish once, then hold still
else start();
