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
frame("aquarium", { crumb: t.aquarium, wide: true });

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lowfx = document.documentElement.classList.contains("lowfx");
const [data, AN] = await Promise.all([loadData(), fetch("data/analysis.json").then((r) => r.json())]);
const SEC = Object.fromEntries(data.sections.map((s) => [s.id, s]));
const G = {
  en: { fishTab: "Fish", journal: "Journal", pick: "Tap a fish to meet its project. Tap anywhere in the water to drop food.", level: (n) => `Level ${n}`, xp: (a, b) => `${a}/${b} food to next level`, maxed: "Fully grown",
    feedThis: "Feed this fish", food: "Food", pearls: "Pearls", refillIn: (s) => `+1 in ${s}s`, full: "Full", upgrades: "Upgrades", noFood: (s) => `Out of food. +1 in ${s}s`,
    locked: (n) => `Feed ${n} more to unlock`, helps: "Who it helps", good: "Its strength", sdgs: "Sustainable Development Goals", links: "Connections",
    same: "Same goal", works: "Works well with", golden: "Golden fish: every insight unlocked", up: (c, l) => `${c} grew to level ${l}!`, unlockedSDG: "New SDG in your album",
    insights: (n) => `${n} of 128 projects analysed`, album: "SDG album", albumNote: "A goal lights up when a fish that supports it reaches level 3.",
    panels: "Fair analysis", unlockAt: (n) => `Unlocks at ${n} analysed projects`, chartCountry: "Projects per SDG, Thailand vs Japan", chartTopic: "Topics and the goals they serve",
    collab: "Thai–Japanese collaboration ideas", collabNote: "Pairs that share a goal and could complement each other.",
    capUp: "Bigger food jar", refillUp: "Faster refill", richUp: "Richer food", autoUp: "Auto-feeder", coral: "Coral reef", chest: "Treasure chest", stone: "Bubble stone",
    capD: "+5 food storage", refillD: "Food refills 20% faster", richD: "+1 growth per bite", autoD: "Drops food by itself", coralD: "Colourful coral garden", chestD: "Gives a pearl every 30 s", stoneD: "A column of bubbles",
    buy: "Buy", owned: "Owned", max: "Max", close: "Close", reset: "Reset game", resetSure: "Tap again to erase your aquarium progress", saved: "Progress saves on this device.",
    roles: { sense: "Sensing", analyse: "AI analysis", act: "Robot / device", app: "App / service", learn: "Learning", science: "Science study" }, detailsBelow: "Details below", feedAll: "Scatter food" },
  th: { fishTab: "ปลา", journal: "สมุดบันทึก", pick: "แตะปลาเพื่อดูโครงงาน แตะตรงไหนในน้ำก็ได้เพื่อโปรยอาหาร", level: (n) => `เลเวล ${n}`, xp: (a, b) => `กินอีก ${b - a} ครั้งเพื่อเลเวลถัดไป (${a}/${b})`, maxed: "โตเต็มที่แล้ว",
    feedThis: "ให้อาหารปลาตัวนี้", food: "อาหาร", pearls: "ไข่มุก", refillIn: (s) => `+1 ใน ${s} วิ`, full: "เต็ม", upgrades: "อัปเกรด", noFood: (s) => `อาหารหมด +1 ใน ${s} วิ`,
    locked: (n) => `ให้อาหารอีก ${n} ครั้งเพื่อปลดล็อก`, helps: "ช่วยใคร", good: "จุดเด่น", sdgs: "เป้าหมายการพัฒนาที่ยั่งยืน (SDGs)", links: "ความเชื่อมโยง",
    same: "เป้าหมายเดียวกัน", works: "ทำงานร่วมกันได้ดีกับ", golden: "ปลาทอง: ปลดล็อกข้อมูลครบแล้ว", up: (c, l) => `${c} โตถึงเลเวล ${l}!`, unlockedSDG: "ได้ SDG ใหม่ในอัลบั้ม",
    insights: (n) => `วิเคราะห์แล้ว ${n} จาก 128 โครงงาน`, album: "อัลบั้ม SDGs", albumNote: "เป้าหมายจะสว่างขึ้นเมื่อปลาที่สนับสนุนเป้าหมายนั้นถึงเลเวล 3",
    panels: "บทวิเคราะห์ภาพรวมงาน", unlockAt: (n) => `ปลดล็อกเมื่อวิเคราะห์ครบ ${n} โครงงาน`, chartCountry: "จำนวนโครงงานต่อ SDG ไทยเทียบญี่ปุ่น", chartTopic: "หมวดโครงงานกับเป้าหมายที่สนับสนุน",
    collab: "ไอเดียความร่วมมือไทย–ญี่ปุ่น", collabNote: "คู่โครงงานที่มีเป้าหมายเดียวกันและเสริมกันได้",
    capUp: "โหลอาหารใหญ่ขึ้น", refillUp: "เติมอาหารเร็วขึ้น", richUp: "อาหารคุณภาพสูง", autoUp: "เครื่องให้อาหารอัตโนมัติ", coral: "แนวปะการัง", chest: "หีบสมบัติ", stone: "หินฟองอากาศ",
    capD: "เก็บอาหารเพิ่ม 5", refillD: "เติมเร็วขึ้น 20%", richD: "โตเพิ่ม +1 ต่อคำ", autoD: "โปรยอาหารเอง", coralD: "สวนปะการังหลากสี", chestD: "ให้ไข่มุกทุก 30 วิ", stoneD: "สายฟองอากาศ",
    buy: "ซื้อ", owned: "มีแล้ว", max: "สูงสุด", close: "ปิด", reset: "เริ่มเกมใหม่", resetSure: "แตะอีกครั้งเพื่อลบความคืบหน้าทั้งหมด", saved: "ความคืบหน้าบันทึกไว้ในเครื่องนี้",
    roles: { sense: "เซนเซอร์", analyse: "วิเคราะห์ด้วย AI", act: "หุ่นยนต์/อุปกรณ์", app: "แอป/บริการ", learn: "การเรียนรู้", science: "งานวิจัยวิทยาศาสตร์" }, detailsBelow: "ดูรายละเอียดด้านล่าง", feedAll: "โปรยอาหาร" },
  ja: { fishTab: "魚", journal: "観察日記", pick: "魚をタップすると研究が開きます。水の中をタップするとえさが落ちます。", level: (n) => `レベル${n}`, xp: (a, b) => `次のレベルまで ${a}/${b}`, maxed: "最大まで成長",
    feedThis: "この魚にえさをあげる", food: "えさ", pearls: "真珠", refillIn: (s) => `${s}秒で+1`, full: "満タン", upgrades: "アップグレード", noFood: (s) => `えさ切れ。${s}秒で+1`,
    locked: (n) => `あと${n}回えさで解放`, helps: "だれの役に立つ", good: "強み", sdgs: "持続可能な開発目標（SDGs）", links: "つながり",
    same: "同じ目標", works: "相性の良い研究", golden: "金色の魚：すべて解放済み", up: (c, l) => `${c}がレベル${l}に成長！`, unlockedSDG: "アルバムに新しいSDG",
    insights: (n) => `128件中${n}件を分析済み`, album: "SDGsアルバム", albumNote: "その目標を支える魚がレベル3になると点灯します。",
    panels: "フェア全体の分析", unlockAt: (n) => `${n}件分析すると解放`, chartCountry: "SDGごとの研究数（タイ・日本）", chartTopic: "分野とSDGsの関係",
    collab: "日タイ協力のアイデア", collabNote: "同じ目標をもち、補い合える研究のペア。",
    capUp: "大きなえさ入れ", refillUp: "補充を速く", richUp: "栄養たっぷりのえさ", autoUp: "自動えさやり機", coral: "サンゴ礁", chest: "宝箱", stone: "エアストーン",
    capD: "えさ+5", refillD: "補充が20%速い", richD: "1口ごとの成長+1", autoD: "自動でえさを落とす", coralD: "色とりどりのサンゴ", chestD: "30秒ごとに真珠1つ", stoneD: "泡の柱",
    buy: "購入", owned: "所持", max: "最大", close: "閉じる", reset: "ゲームをリセット", resetSure: "もう一度タップで進行状況を消去", saved: "進行状況はこの端末に保存されます。",
    roles: { sense: "センシング", analyse: "AI分析", act: "ロボット・装置", app: "アプリ・サービス", learn: "学び", science: "科学研究" }, detailsBelow: "詳細は下に", feedAll: "えさをまく" },
}[lang];
const sdgName = (g) => AN.sdgs[g][lang] || AN.sdgs[g].en;
const sdgImg = (g, cls = "sdg") => `<img class="${cls}" src="assets/img/sdg/sdg-${String(g).padStart(2, "0")}.webp" alt="SDG ${g}: ${esc(AN.sdgs[g].en)}" title="SDG ${g}: ${esc(sdgName(g))}" width="64" height="64" loading="lazy">`;

// ---------- game state (saved on this device) ----------
const KEY = "tjsif-aqua-v1", LV = [0, 3, 6, 10, 15];
const UP = { cap: [10, 25, 50, 90], refill: [15, 35, 70, 120], rich: [30, 80, 160], auto: [40, 100, 200] }, DECO = { coral: 20, stone: 30, chest: 40 };
const fresh = () => ({ v: 1, pearls: 0, food: 10, t: Date.now(), up: { cap: 0, refill: 0, rich: 0, auto: 0 }, deco: {}, xp: {} });
let game = (() => { try { const g = JSON.parse(localStorage.getItem(KEY)); if (g && g.v === 1) return { ...fresh(), ...g, up: { ...fresh().up, ...g.up } }; } catch {} return fresh(); })();
let saveTimer = 0;
const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(game)); } catch {} }, 300); };
const saveNow = () => { try { localStorage.setItem(KEY, JSON.stringify(game)); } catch {} };
addEventListener("pagehide", saveNow); document.addEventListener("visibilitychange", () => document.hidden && saveNow());
const cap = () => 10 + 5 * game.up.cap, refillMs = () => 6000 * Math.pow(0.8, game.up.refill), bite = () => 1 + game.up.rich;
const lvlOf = (xp) => { let l = 1; for (let i = 1; i < LV.length; i++) if (xp >= LV[i]) l = i + 1; return l; };
const xpOf = (code) => game.xp[code] || 0;
function refill() { // food comes back over time, even while away
  const now = Date.now(), ms = refillMs();
  if (game.food >= cap()) { game.t = now; return; }
  const n = Math.floor((now - game.t) / ms);
  if (n > 0) { game.food = Math.min(cap(), game.food + n); game.t = game.food >= cap() ? now : game.t + n * ms; save(); }
}
refill();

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
const listEl = document.querySelector(".fish-list");
const chipsEl = document.querySelector(".aq-chips");
const searchEl = document.querySelector(".aq-search input");
const noteEl = document.querySelector(".aq-note");
searchEl.placeholder = t.aqSearch;

// ---------- tank size ----------
let W = 0, H = 0, DPR = 1, L = 40, bg = null, caustic = null;
function resize() {
  W = Math.max(300, tankEl.clientWidth); H = Math.max(320, tankEl.clientHeight);
  DPR = Math.min(window.devicePixelRatio || 1, lowfx ? 1 : 1.75);
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  canvas.style.width = W + "px"; canvas.style.height = H + "px";
  L = clamp(Math.min(W / 19, H / 10.5), 30, 74);
  bg = paintBackground();
  fish.forEach((f) => f.setHome());
}

// static background: the underwater seabed photo, brightened toward the surface, plus a glass reflection
const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
const [seabed, algaRound, algaGrape] = await Promise.all([
  loadImg(`assets/img/bg/seabed-${innerWidth > 800 ? 1280 : 720}.webp`), loadImg("assets/img/bg/alga-round.webp"), loadImg("assets/img/bg/alga-grape.webp")]);
function paintBackground() {
  const c = document.createElement("canvas"); c.width = canvas.width; c.height = canvas.height;
  const g = c.getContext("2d"); g.scale(DPR, DPR);
  if (seabed) { // cover, keeping the sand at the bottom
    const s = Math.max(W / seabed.width, H / seabed.height), w = seabed.width * s, h = seabed.height * s;
    g.drawImage(seabed, (W - w) / 2, H - h, w, h);
  } else { g.fillStyle = "#1597d6"; g.fillRect(0, 0, W, H); }
  // Aero colouring: clear bright water near the surface, cooler blue in the middle, sand left natural
  const tint = g.createLinearGradient(0, 0, 0, H);
  tint.addColorStop(0, "rgba(150,235,255,.55)"); tint.addColorStop(0.35, "rgba(40,170,235,.35)"); tint.addColorStop(0.7, "rgba(20,140,210,.12)"); tint.addColorStop(1, "rgba(255,240,210,.05)");
  g.fillStyle = tint; g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W * 0.22, -H * 0.1, 10, W * 0.22, -H * 0.1, H * 0.9);
  glow.addColorStop(0, "rgba(255,255,235,.5)"); glow.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = glow; g.fillRect(0, 0, W, H);
  const rg = g.createLinearGradient(0, 0, W, H); rg.addColorStop(0, "rgba(255,255,255,.16)"); rg.addColorStop(0.25, "rgba(255,255,255,0)"); rg.addColorStop(0.7, "rgba(255,255,255,0)"); rg.addColorStop(0.72, "rgba(255,255,255,.07)"); rg.addColorStop(0.78, "rgba(255,255,255,0)");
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
  len() { return L * this.k * (1 + 0.12 * (lvlOf(xpOf(this.p.code)) - 1)); }
  seg() { return this.len() / (N - 1) * (this.kind === "koi" ? 0.8 : 0.74); }
}
const fish = data.projects.map((p) => new Fish(p));
const sameTopic = (a, b) => a.p.section === b.p.section;
const related = new Map(data.projects.map((p) => [p.code, new Set(p.related || [])]));

// ---------- state ----------
const pellets = [], bubbles = [], sparks = []; let autoT = 3, chestT = 30;
let selected = null, hovered = null, active = new Set(data.sections.map((s) => s.id)), query = "";
const kelp = [[0.03, 0.34, 1, 0], [0.13, 0.24, 0, 1], [0.27, 0.2, 1, 1], [0.44, 0.28, 0, 0], [0.6, 0.22, 1, 0], [0.74, 0.3, 0, 1], [0.88, 0.36, 1, 1], [0.97, 0.22, 0, 0]]
  .map(([x, h, kind, flip], i) => ({ x, h, img: kind ? algaRound : algaGrape, flip, ph: hash("kp" + i) * 6, back: i % 2 === 1 }));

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
    for (const pl of pellets) { if (pl.for && pl.for !== f) continue; const d = (pl.x - f.pos.x) ** 2 + (pl.y - f.pos.y) ** 2; if (d < bd) { bd = d; best = pl; } }
    if (best) { const dx = best.x - f.pos.x, dy = best.y - f.pos.y, d = Math.sqrt(bd) || 1; ax += (dx / d) * maxF * 2.4; ay += (dy / d) * maxF * 2.4; if (d < L0 * 0.3 && !best.eaten) { best.eaten = true; best.by = f; } }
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
  for (let i = pellets.length - 1; i >= 0; i--) { const pl = pellets[i]; if (pl.eaten || pl.life <= 0) { pellets.splice(i, 1); if (pl.by) fed(pl.by, pl.xp); } }
  // auto-feeder and treasure chest
  if (game.up.auto) { autoT -= dt; if (autoT <= 0) { autoT = 12 / game.up.auto; pellets.push({ x: W * 0.9, y: H * 0.1, vy: 0, ph: Math.random() * 6, life: 2.5, xp: bite() }); } }
  if (game.deco.chest) { chestT -= dt; if (chestT <= 0) { chestT = 30; game.pearls++; save(); paintGame(); burst(W * 0.82, H * 0.86, "#ffe27a"); } }
  for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy -= 10 * dt; s.life -= dt; }
  for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].life <= 0) sparks.splice(i, 1);
  if (!lowfx && Math.random() < dt * (game.deco.stone ? 12 : 4)) bubbles.push({ x: (game.deco.stone && Math.random() < 0.6 ? 0.36 : [0.08, 0.5, 0.93][Math.floor(Math.random() * 3)]) * W + (Math.random() - 0.5) * 12, y: H * 0.9, r: 1.5 + Math.random() * 4, ph: Math.random() * 6 });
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
  const gold = lvlOf(xpOf(f.p.code)) >= 5;
  if (f === selected || f.lit || gold) { ctx.shadowColor = f === selected ? "rgba(255,255,255,.95)" : "rgba(255,214,0,.95)"; ctx.shadowBlur = gold && f !== selected && !f.lit ? 12 : 18; }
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
  // seaweed (behind the fish), the rest is drawn after the fish
  drawWeed(true);
  drawDeco();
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
  drawWeed(false);
  for (const s of sparks) { ctx.globalAlpha = Math.max(0, s.life); ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, 2.2, 0, 6.283); ctx.fill(); } ctx.globalAlpha = 1;
  if (game.up.auto) { // feeder on the rim
    const x = W * 0.9, y = H * 0.02; ctx.fillStyle = "#e9f6fd"; ctx.strokeStyle = "#5a8fbf"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(x - 16, y, 32, 22, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#c8742a"; ctx.fillRect(x - 10, y + 6, 20, 8); }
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

function drawDeco() {
  const base = H * 0.95;
  if (game.deco.coral) for (const [px, c, s] of [[0.2, "#ff7a8a", 1], [0.25, "#ffb347", 0.75], [0.66, "#ff6fb5", 0.9], [0.7, "#9b7bff", 0.65]]) {
    const x = px * W, h = H * 0.16 * s; ctx.strokeStyle = c; ctx.lineCap = "round"; ctx.lineWidth = Math.max(3, L * 0.12 * s);
    const branch = (x0, y0, a, len, d) => { if (d > 3) return; const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); branch(x1, y1, a - 0.45, len * 0.72, d + 1); branch(x1, y1, a + 0.4, len * 0.68, d + 1); };
    branch(x, base, -Math.PI / 2, h * 0.42, 0);
  }
  if (game.deco.stone) { const x = W * 0.36; const g = ctx.createRadialGradient(x - 4, base - 6, 1, x, base - 2, 14); g.addColorStop(0, "#d9e3ea"); g.addColorStop(1, "#6b7d8a"); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, base - 2, 16, 9, 0, 0, 6.283); ctx.fill(); }
  if (game.deco.chest) {
    const x = W * 0.82, y = base - 18, open = Math.max(0, Math.sin(time * 0.8)) * 0.5;
    ctx.fillStyle = "#8a5a2b"; ctx.strokeStyle = "#4a2e12"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - 22, y, 44, 22, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e0b040"; ctx.fillRect(x - 3, y + 4, 6, 8);
    ctx.save(); ctx.translate(x - 22, y); ctx.rotate(-open); ctx.fillStyle = "#9b6a35"; ctx.beginPath(); ctx.roundRect(0, -10, 44, 11, [6, 6, 1, 1]); ctx.fill(); ctx.stroke(); ctx.restore();
    if (open > 0.3) { ctx.fillStyle = "rgba(255,230,120,.7)"; ctx.beginPath(); ctx.arc(x, y + 2, 6, 0, 6.283); ctx.fill(); }
  }
}
function burst(x, y, c) { for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, v = 20 + Math.random() * 50; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.9, c }); } }

function drawWeed(back) {
  for (const k of kelp) {
    if (k.back !== back || !k.img) continue;
    const h = k.h * H, w = h * (k.img.width / k.img.height), x = k.x * W, base = H * 0.97, sway = Math.sin(time * 0.8 + k.ph) * 0.09;
    ctx.save(); ctx.translate(x, base); ctx.transform(1, 0, sway, 1, 0, 0); if (k.flip) ctx.scale(-1, 1);
    ctx.globalAlpha = back ? 0.85 : 0.95; ctx.drawImage(k.img, -w / 2, -h, w, h); ctx.restore();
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
  const [x, y] = local(e), f = pick(x, y, Math.max(18, L * 0.42));
  if (f) select(f); else if (y < H * 0.8) dropFood(x, Math.max(y, H * 0.06)); else if (selected) unselect();
});

function select(f) {
  selected = f; tip.hidden = true; sound.whoosh(); sideTab("fish"); paintInfo();
  if (matchMedia("(max-width: 900px)").matches) { mini.hidden = false; mini.textContent = `${f.p.code} · ${G.detailsBelow} ↓`; }
  if (calm) draw();
}
function unselect() { selected = null; mini.hidden = true; paintInfo(); if (calm) draw(); }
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
foodBtn.querySelector("span").textContent = G.feedAll;
if (calm) foodBtn.disabled = true; // still fish cannot chase food; "Feed this fish" feeds directly instead
foodBtn.addEventListener("click", () => { for (let i = 0; i < 5; i++) if (!dropFood(W * (0.15 + Math.random() * 0.7), H * (0.06 + Math.random() * 0.2), true)) break; });

// ---------- feeding, growth, unlocks ----------
const toastEl = document.querySelector(".aq-toast"), mini = document.querySelector(".aq-mini");
mini.addEventListener("click", () => document.querySelector(".aq-side").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }));
let toastT = 0;
function toast(msg) { toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (toastEl.hidden = true), 2600); }
function dropFood(x, y, quiet) {
  if (calm) return false;
  refill();
  if (game.food <= 0) { if (!quiet) toast(G.noFood(Math.ceil((refillMs() - (Date.now() - game.t)) / 1000))); return false; }
  if (game.food >= cap()) game.t = Date.now();
  game.food--; save();
  pellets.push({ x, y, vy: 0, ph: Math.random() * 6, life: 2.5, xp: bite() });
  if (!quiet) sound.click();
  paintGame(); return true;
}
function albumSet() { const s = new Set(); for (const c in game.xp) if (lvlOf(game.xp[c]) >= 3) AN.projects[c]?.sdg.forEach((g) => s.add(g)); return s; }
function fed(f, xp) {
  const code = f.p.code, before = lvlOf(xpOf(code)), albumBefore = albumSet().size;
  game.xp[code] = Math.min(LV[4], xpOf(code) + xp); game.pearls += 1;
  const after = lvlOf(game.xp[code]);
  if (after > before) { game.pearls += 5; burst(f.pos.x, f.pos.y, after >= 5 ? "#ffd700" : "#ffffff"); sound.chime(); toast(G.up(code, after)); if (albumSet().size > albumBefore) setTimeout(() => toast(G.unlockedSDG), 1400); }
  save(); paintGame(); if (selected === f || sideMode === "journal") paintInfo();
}
const feedThis = () => { if (!selected) return; if (calm) { if (game.food > 0) { game.food--; fed(selected, bite()); } else toast(G.noFood(Math.ceil((refillMs() - (Date.now() - game.t)) / 1000))); }
  else { const fsel = selected; if (dropFood(fsel.pos.x, Math.max(H * 0.04, fsel.pos.y - fsel.len() * 0.45))) pellets[pellets.length - 1].for = fsel; } }; // reserved for this fish

// ---------- sidebar ----------
const side = document.querySelector(".aq-side"), info = side.querySelector(".side-info"), gameEl = side.querySelector(".side-game"), sheet = side.querySelector(".up-sheet");
let sideMode = "fish";
side.querySelectorAll("[data-st]").forEach((b) => { b.textContent = G[b.dataset.st === "fish" ? "fishTab" : "journal"]; b.onclick = () => sideTab(b.dataset.st); });
function sideTab(m) { sideMode = m; side.querySelectorAll("[data-st]").forEach((b) => b.setAttribute("aria-selected", b.dataset.st === m)); paintInfo(); }
const lockBox = (need, html) => need > 0 ? `<div class="lockbox"><span class="lk">🔒</span>${esc(G.locked(need))}</div>` : html;
function fishLink(c) { const p = data.projects.find((x) => x.code === c), s = SEC[p.section]; return `<button class="flink" type="button" data-pick="${c}"><span class="orb" style="--c:${s.color}"></span><b>${c}</b>${FLAG[p.country]}<span>${esc(p.title)}</span></button>`; }
function paintInfo() {
  if (sideMode === "journal") return paintJournal();
  if (!selected) { info.innerHTML = `<div class="pick-hint"><span class="big">🐟</span><p>${esc(G.pick)}</p><p class="small">${esc(t.aqBetta)}<br>${esc(t.aqKoi)}</p></div>`; return; }
  const f = selected, p = f.p, s = SEC[p.section], a = AN.projects[p.code], xp = xpOf(p.code), l = lvlOf(xp), next = LV[Math.min(l, 4)];
  const sum = (p.summary && (p.summary[lang] || p.summary.en)) || "";
  const img = p.poster ? `<img class="thumb" src="${p.poster.images[0].thumb}" alt="">` : `<div class="thumb none" style="background:linear-gradient(180deg,${s.color}88,${s.color})">${esc(p.code)}</div>`;
  const need = (lv) => Math.max(0, LV[lv - 1] - xp);
  info.innerHTML = `<div class="fi-head" style="--c:${s.color}"><span class="orb"></span><b>${esc(p.code)}</b>${FLAG[p.country]}<span class="kind">${esc(f.kind === "betta" ? t.aqBettaShort : t.aqKoiShort)}</span>
      <button class="xbtn" type="button" aria-label="${esc(G.close)}">✕</button></div>
    <div class="fi-level"><span class="lv ${l >= 5 ? "gold" : ""}">${esc(G.level(l))}</span><span class="bar"><i style="width:${l >= 5 ? 100 : Math.round((xp - LV[l - 1]) / (next - LV[l - 1]) * 100)}%"></i></span>
      <small>${esc(l >= 5 ? G.maxed : G.xp(xp, next))}</small></div>
    <button class="btn green small feed1" type="button">${esc(G.feedThis)}</button>
    <div class="fi-main">${img}<div><h3 id="fish-title">${esc(p.title)}</h3><p class="meta">${esc(secName(s))}<br>${esc(p.affiliation)}</p></div></div>
    <p class="sum">${esc(sum)}</p>
    <a class="btn small" href="project.html?id=${p.code}">${esc(t.openProject)}</a>
    <section class="fi-sec"><h4>${esc(G.helps)} · ${esc(G.good)}</h4>${lockBox(need(2), `<p><b>${esc(a.helps[lang] || a.helps.en)}</b></p><p>${esc(a.good[lang] || a.good.en)}</p><p class="role">${esc(G.roles[a.role])}</p>`)}</section>
    <section class="fi-sec"><h4>${esc(G.sdgs)}</h4>${lockBox(need(3), `<ul class="sdg-list">${a.sdg.map((g, i) => `<li>${sdgImg(g)}<div><b>${g}. ${esc(sdgName(g))}</b><span lang="en">${esc(a.why[i])}</span></div></li>`).join("")}</ul>`)}</section>
    <section class="fi-sec"><h4>${esc(G.links)}</h4>${lockBox(need(4), `${a.same.length ? `<p class="lt">${esc(G.same)}</p>${a.same.map(fishLink).join("")}` : ""}${a.works.length ? `<p class="lt">${esc(G.works)}</p>${a.works.map(fishLink).join("")}` : ""}`)}</section>
    ${l >= 5 ? `<p class="golden">★ ${esc(G.golden)}</p>` : `<section class="fi-sec"><h4>★</h4>${lockBox(need(5), "")}</section>`}
    <p class="ai-note" lang="en">${esc(AN.note)}</p>`;
  info.querySelector(".xbtn").onclick = unselect;
  info.querySelector(".feed1").onclick = feedThis;
}
info.addEventListener("click", (e) => { const b = e.target.closest("[data-pick]"); if (!b) return; const f = fish.find((x) => x.p.code === b.dataset.pick); if (f) { if (f.dim) { active = new Set(data.sections.map((s) => s.id)); query = ""; searchEl.value = ""; chipsEl.querySelectorAll("[data-sec]").forEach((x) => x.setAttribute("aria-pressed", "true")); applyFilters(); } select(f); info.scrollTop = 0; } });
function paintJournal() {
  const done = Object.values(game.xp).filter((x) => lvlOf(x) >= 3).length, album = albumSet();
  const st = AN.stats, max = Math.max(...Object.values(st.sdg).map((v) => v.all));
  const panel = (n, title, body) => `<section class="fi-sec"><h4>${esc(title)}</h4>${done >= n ? body : `<div class="lockbox"><span class="lk">🔒</span>${esc(G.unlockAt(n))}</div>`}</section>`;
  const bars = Object.entries(st.sdg).filter(([, v]) => v.all).sort((a, b) => b[1].all - a[1].all).map(([g, v]) =>
    `<div class="brow"><img src="assets/img/sdg/sdg-${String(g).padStart(2, "0")}.webp" alt="SDG ${g}" width="22" height="22"><span class="bars"><i class="th" style="width:${v.TH / max * 100}%"></i><i class="jp" style="width:${v.JP / max * 100}%"></i></span><small>${v.TH}+${v.JP}</small></div>`).join("");
  const goals = [...new Set(Object.values(st.topic).flatMap((o) => Object.entries(o).filter(([, n]) => n).map(([g]) => +g)))].sort((a, b) => a - b);
  const heat = `<table class="heat"><tr><th></th>${goals.map((g) => `<th><img src="assets/img/sdg/sdg-${String(g).padStart(2, "0")}.webp" alt="SDG ${g}" width="18" height="18"></th>`).join("")}</tr>${data.sections.map((s) =>
    `<tr><th><span class="orb" style="--c:${s.color}"></span>${s.id}</th>${goals.map((g) => { const n = st.topic[s.id][g]; return `<td style="background:rgba(0,119,190,${n ? 0.12 + Math.min(1, n / 20) * 0.8 : 0})">${n || ""}</td>`; }).join("")}</tr>`).join("")}</table>`;
  const coll = `<p class="small">${esc(G.collabNote)}</p>${AN.collab.map((c) => `<div class="pair">${fishLink(c.th)}${fishLink(c.jp)}<div class="pg">${c.sdg.map((g) => sdgImg(g, "sdg xs")).join("")}</div></div>`).join("")}`;
  info.innerHTML = `<div class="jr-head"><b>${esc(G.insights(done))}</b><span class="bar"><i style="width:${done / 128 * 100}%"></i></span></div>
    <section class="fi-sec"><h4>${esc(G.album)} <small>${album.size}/17</small></h4><div class="album">${Array.from({ length: 17 }, (_, i) => i + 1).map((g) =>
      `<span class="${album.has(g) ? "on" : ""}">${sdgImg(g, "sdg")}</span>`).join("")}</div><p class="small">${esc(G.albumNote)}</p></section>
    ${panel(5, G.chartCountry, `<div class="legend2"><span class="th">${FLAG.TH} ${esc(t.thailand)}</span><span class="jp">${FLAG.JP} ${esc(t.japan)}</span></div>${bars}`)}
    ${panel(15, G.chartTopic, heat)}
    ${panel(30, G.collab, coll)}
    <p class="ai-note" lang="en">${esc(AN.note)}</p>`;
}
function paintGame(tick) {
  refill();
  const left = game.food >= cap() ? G.full : G.refillIn(Math.max(1, Math.ceil((refillMs() - (Date.now() - game.t)) / 1000)));
  gameEl.innerHTML = `<div class="g-row"><span class="g-food" title="${esc(G.food)}">🍤 <b>${game.food}</b>/${cap()} <small>${esc(left)}</small></span><span class="g-pearl" title="${esc(G.pearls)}">⚪ <b>${game.pearls}</b></span></div>
    <span class="g-bar"><i style="width:${game.food / cap() * 100}%"></i></span>
    <div class="g-row"><button class="btn white small" type="button" data-up>${esc(G.upgrades)}</button><small class="g-note">${esc(G.saved)}</small></div>`;
  gameEl.querySelector("[data-up]").onclick = openSheet;
  if (!sheet.hidden && !tick) paintSheet();
}
function openSheet() { sheet.hidden = false; paintSheet(); sheet.querySelector("button")?.focus(); }
let resetArm = false;
function paintSheet() {
  const row = (id, lvls, name, desc) => {
    const lv = game.up[id], cost = lvls[lv];
    return `<li><div><b>${esc(name)} ${lv ? `<small>Lv ${lv}</small>` : ""}</b><small>${esc(desc)}</small></div>${cost == null ? `<span class="own">${esc(G.max)}</span>` : `<button class="btn small ${game.pearls >= cost ? "green" : "white"}" type="button" data-buy="${id}" ${game.pearls >= cost ? "" : "disabled"}>⚪ ${cost}</button>`}</li>`;
  };
  const deco = (id, name, desc) => `<li><div><b>${esc(name)}</b><small>${esc(desc)}</small></div>${game.deco[id] ? `<span class="own">${esc(G.owned)}</span>` : `<button class="btn small ${game.pearls >= DECO[id] ? "green" : "white"}" type="button" data-deco="${id}" ${game.pearls >= DECO[id] ? "" : "disabled"}>⚪ ${DECO[id]}</button>`}</li>`;
  sheet.innerHTML = `<div class="pane-title aqua">${esc(G.upgrades)} <span class="sub" style="color:#fff">⚪ ${game.pearls}</span><button class="xbtn" type="button" aria-label="${esc(G.close)}">✕</button></div>
    <ul class="ups">${row("cap", UP.cap, G.capUp, G.capD)}${row("refill", UP.refill, G.refillUp, G.refillD)}${row("rich", UP.rich, G.richUp, G.richD)}${row("auto", UP.auto, G.autoUp, G.autoD)}
      ${deco("coral", G.coral, G.coralD)}${deco("stone", G.stone, G.stoneD)}${deco("chest", G.chest, G.chestD)}</ul>
    <button class="btn white small reset" type="button">${esc(resetArm ? G.resetSure : G.reset)}</button>`;
  sheet.querySelector(".xbtn").onclick = () => { sheet.hidden = true; resetArm = false; };
  sheet.querySelectorAll("[data-buy]").forEach((b) => (b.onclick = () => { const id = b.dataset.buy, c = UP[id][game.up[id]]; if (game.pearls < c) return; refill(); game.pearls -= c; game.up[id]++; sound.chime(); save(); paintGame(); }));
  sheet.querySelectorAll("[data-deco]").forEach((b) => (b.onclick = () => { const id = b.dataset.deco; if (game.pearls < DECO[id]) return; game.pearls -= DECO[id]; game.deco[id] = true; sound.chime(); save(); paintGame(); if (calm) draw(); }));
  sheet.querySelector(".reset").onclick = () => { if (!resetArm) { resetArm = true; paintSheet(); return; } resetArm = false; game = fresh(); saveNow(); sheet.hidden = true; paintGame(); paintInfo(); if (calm) draw(); };
}
setInterval(() => paintGame(true), 1000); // live food timer; the upgrade list only redraws after a purchase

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
paintInfo(); paintGame();
if (new URLSearchParams(location.search).has("debug")) window.__aq = { fish, select, game: () => game }; // used by automated tests
new ResizeObserver(() => { resize(); if (calm || !running) draw(); }).observe(tankEl);
if (calm) { for (let i = 0; i < 60; i++) step(1 / 30); draw(); } // settle the fish once, then hold still
else start();
