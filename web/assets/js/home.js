import { t, esc, loadData, topbar, footer, FLAG, secName, countryName } from "./common.js";

topbar("map");
footer();
document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t[el.dataset.t]));
document.querySelectorAll("[data-flag]").forEach((el) => (el.outerHTML = FLAG[el.dataset.flag]));
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lowfx = document.documentElement.classList.contains("lowfx");
let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

// ---------- sky: bubbles, IT stickers, grass ----------
const fl = document.querySelector(".floaters");
if (fl && !calm) for (let i = 0; i < 16; i++) {
  const s = 10 + rnd() * 46, b = document.createElement("i");
  Object.assign(b.style, { width: s + "px", height: s + "px", left: rnd() * 100 + "%", animationDuration: 14 + rnd() * 18 + "s", animationDelay: -rnd() * 30 + "s" });
  b.style.setProperty("--drift", (rnd() * 80 - 40).toFixed(0) + "px"); fl.appendChild(b);
}

const GL = `<defs>
  <linearGradient id="gW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d8ecfa"/></linearGradient>
  <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdcff"/><stop offset=".55" stop-color="#1d8ff0"/><stop offset="1" stop-color="#0b5fd0"/></linearGradient>
  <linearGradient id="gG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f58a"/><stop offset=".55" stop-color="#46bd3f"/><stop offset="1" stop-color="#23912b"/></linearGradient>
  <linearGradient id="gO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd49a"/><stop offset=".55" stop-color="#ff8a3d"/><stop offset="1" stop-color="#e2651b"/></linearGradient>
  <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2ccff"/><stop offset=".55" stop-color="#9b5cff"/><stop offset="1" stop-color="#6d32d6"/></linearGradient>
  <linearGradient id="hi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
const ICONS = {
  pc: `<rect x="6" y="8" width="52" height="38" rx="8" fill="url(#gW)" stroke="#9cc8ea"/><rect x="11" y="13" width="42" height="27" rx="4" fill="url(#gB)"/>
       <circle cx="25" cy="25" r="2.6" fill="#fff"/><circle cx="39" cy="25" r="2.6" fill="#fff"/><path d="M25 31 q7 6 14 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
       <path d="M24 46 h16 l3 9 h-22z" fill="url(#gW)" stroke="#9cc8ea"/><ellipse cx="26" cy="16" rx="14" ry="4" fill="url(#hi)"/>`,
  wifi: `<circle cx="32" cy="32" r="27" fill="url(#gG)"/><path d="M16 28 a23 23 0 0 1 32 0 M21 34 a15 15 0 0 1 22 0 M26 40 a7 7 0 0 1 12 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="32" cy="46" r="3.4" fill="#fff"/><ellipse cx="32" cy="15" rx="18" ry="7" fill="url(#hi)"/>`,
  cloud: `<path d="M18 48 a12 12 0 0 1 1-24 a15 15 0 0 1 28-3 a11 11 0 0 1 2 27z" fill="url(#gW)" stroke="#9cc8ea"/><path d="M32 42 v-14 m-6 6 l6-6 6 6" stroke="#1d8ff0" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  disk: `<rect x="10" y="8" width="44" height="48" rx="6" fill="url(#gO)"/><rect x="20" y="8" width="24" height="14" rx="2" fill="#fff" opacity=".9"/><rect x="36" y="10" width="5" height="10" fill="#e2651b"/><rect x="16" y="32" width="32" height="20" rx="3" fill="#fff"/><path d="M20 38h24M20 44h18" stroke="#ffb27a" stroke-width="2.4"/><ellipse cx="26" cy="14" rx="14" ry="4" fill="url(#hi)" opacity=".6"/>`,
  pad: `<path d="M14 22 h36 a12 12 0 0 1 12 12 v4 a10 10 0 0 1-18 6 l-4-4 h-16 l-4 4 a10 10 0 0 1-18-6 v-4 a12 12 0 0 1 12-12z" fill="url(#gP)"/><path d="M14 33 h10 M19 28 v10" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="44" cy="30" r="3" fill="#fff"/><circle cx="50" cy="36" r="3" fill="#fff"/><ellipse cx="32" cy="25" rx="18" ry="3.5" fill="url(#hi)"/>`,
  chip: `<rect x="16" y="16" width="32" height="32" rx="6" fill="url(#gB)"/>${[22, 32, 42].map((v) => `<path d="M${v} 8v8M${v} 48v8M8 ${v}h8M48 ${v}h8" stroke="#7fb9e6" stroke-width="3" stroke-linecap="round"/>`).join("")}<text x="32" y="38" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" font-family="sans-serif">AI</text><ellipse cx="32" cy="22" rx="12" ry="4" fill="url(#hi)"/>`,
  heart: `<path d="M32 54 C 8 38, 6 20, 20 14 c 6-2 10 1 12 6 c 2-5 6-8 12-6 c 14 6 12 24-12 40z" fill="#ff6f91"/><ellipse cx="22" cy="22" rx="6" ry="3.5" fill="#fff" opacity=".8"/>`,
};
const placements = [["pc", 88, 46, 74, 0], ["wifi", 50, 7, 54, 1.2], ["cloud", 43, 68, 58, 2.1], ["chip", 86, 13, 52, 2.6], ["disk", 95, 26, 46, 0.6], ["pad", 62, 80, 58, 1.8], ["heart", 53, 40, 32, 0.9]];
const st = document.querySelector(".stickers");
st.innerHTML = placements.map(([k, x, y, s, d], i) =>
  `<svg class="sticker${i > 1 ? " opt" : ""}" viewBox="0 0 64 64" style="left:${x}%;top:${y}%;width:${s}px;animation-delay:-${d}s">${GL}${ICONS[k]}</svg>`).join("");

const blades = document.querySelector(".blades"), hill = document.querySelector(".hill-line");
if (blades && hill) {
  const L = hill.getTotalLength(); let html = "";
  for (let i = 0; i < 150; i++) {
    const pt = hill.getPointAtLength((i / 150) * L * 0.5); // first half of the path is the crest
    if (pt.y > 150) continue;
    const h = 14 + rnd() * 22, w = 4 + rnd() * 3, lean = (rnd() - 0.5) * 10;
    html += `<path d="M${(pt.x - w / 2).toFixed(1)} ${(pt.y + 6).toFixed(1)} Q${(pt.x + lean / 2).toFixed(1)} ${(pt.y - h / 2).toFixed(1)} ${(pt.x + lean).toFixed(1)} ${(pt.y - h).toFixed(1)} Q${(pt.x + w / 2).toFixed(1)} ${(pt.y - h / 3).toFixed(1)} ${(pt.x + w / 2).toFixed(1)} ${(pt.y + 6).toFixed(1)}Z" fill="url(#bladeG)" style="animation-delay:-${(rnd() * 3).toFixed(2)}s"/>`;
  }
  blades.innerHTML = html;
}

// ---------- data ----------
const NS = "http://www.w3.org/2000/svg";
const [data, geo] = await Promise.all([loadData(), fetch("data/countries.json").then((r) => r.json())]);
const SEC = Object.fromEntries(data.sections.map((s) => [s.id, s]));
const active = new Set(data.sections.map((s) => s.id));

document.querySelector(".stats").innerHTML = [
  [t.statProjects, data.meta.total], [t.thailand, data.meta.th], [t.japan, data.meta.jp], [t.statPosters, data.meta.with_poster],
].map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("");

// ---------- 3D stage (falls back to the mascot bubble) ----------
const stage = document.querySelector(".stage3d");
const fallback = () => { stage.remove(); document.querySelector(".fallback").hidden = false; document.querySelector(".drag-hint")?.remove(); };
if (lowfx) fallback();
else import("./scene3d.js").then((m) => { if (!m.mountScene(stage, { still: calm })) fallback(); }).catch(fallback);

// ---------- one map window, Thailand and Japan side by side ----------
function shade(hex) { const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(v * 0.62); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
const rank = (arr) => { const o = arr.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]); const r = new Array(arr.length); o.forEach(([, i], k) => (r[i] = k / Math.max(1, arr.length - 1))); return r; };

function layoutCountry(feature, list, box, r) {
  const proj = d3.geoMercator().fitExtent([[box.x0, box.y0], [box.x1, box.y1]], feature);
  const path = d3.geoPath(proj); const [[x0, y0], [x1, y1]] = path.bounds(feature);
  const inside = (x, y) => d3.geoContains(feature, proj.invert([x, y]));
  const step = Math.sqrt(path.area(feature) / (list.length * 1.25)) / 2.2;
  const cand = [];
  for (let y = y0 + step / 2, row = 0; y < y1; y += step * 0.866, row++)
    for (let x = x0 + (row % 2 ? step : step / 2); x < x1; x += step)
      if (inside(x, y) && inside(x + r, y) && inside(x - r, y) && inside(x, y + r) && inside(x, y - r)) cand.push([x, y]);
  const pick = [cand.reduce((a, b) => (b[1] < a[1] ? b : a))];
  const dmin = cand.map((c) => (c[0] - pick[0][0]) ** 2 + (c[1] - pick[0][1]) ** 2);
  while (pick.length < list.length && pick.length < cand.length) {
    let bi = 0; for (let i = 1; i < cand.length; i++) if (dmin[i] > dmin[bi]) bi = i;
    const c = cand[bi]; pick.push(c);
    for (let i = 0; i < cand.length; i++) dmin[i] = Math.min(dmin[i], (cand[i][0] - c[0]) ** 2 + (cand[i][1] - c[1]) ** 2);
  }
  const px = rank(list.map((p) => p.x)), py = rank(list.map((p) => p.y)), qx = rank(pick.map((c) => c[0])), qy = rank(pick.map((c) => c[1]));
  const pairs = []; list.forEach((_, i) => pick.forEach((_, j) => pairs.push([(px[i] - qx[j]) ** 2 + (py[i] - qy[j]) ** 2, i, j])));
  pairs.sort((a, b) => a[0] - b[0]);
  const uP = new Set(), uQ = new Set(), placed = [];
  for (const [, i, j] of pairs) { if (uP.has(i) || uQ.has(j)) continue; uP.add(i); uQ.add(j); placed.push({ p: list[i], x: pick[j][0], y: pick[j][1] }); }
  return { d: path(feature), placed };
}

const W = 1000, H = 760, gap = 30, half = (W - gap) / 2;
const svg = document.createElementNS(NS, "svg");
svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("class", "map-svg");
svg.setAttribute("role", "group"); svg.setAttribute("aria-label", t.mapTitle);
svg.innerHTML = `<defs>
  <linearGradient id="landGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".97"/><stop offset="1" stop-color="#bfe9ff" stop-opacity=".92"/></linearGradient>
  <linearGradient id="landGloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <filter id="landShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" flood-color="#0b4fa8" flood-opacity=".3"/></filter>
  ${data.sections.map((s) => `<radialGradient id="orb-${s.id}" cx=".34" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="#fff" stop-opacity=".9"/><stop offset=".32" stop-color="${s.color}" stop-opacity=".9"/><stop offset=".8" stop-color="${s.color}"/><stop offset="1" stop-color="${shade(s.color)}"/></radialGradient>`).join("")}
</defs>`;
const r = 8.5, all = [];
for (const [iso, box] of [["TH", { x0: 10, y0: 70, x1: half - 10, y1: H - 14 }], ["JP", { x0: half + gap + 10, y0: 70, x1: W - 10, y1: H - 14 }]]) {
  const feature = geo.features.find((f) => f.properties.iso === iso);
  const list = data.projects.filter((p) => p.country === iso).sort((a, b) => a.code.localeCompare(b.code));
  const { d, placed } = layoutCountry(feature, list, box, r);
  const cx = (box.x0 + box.x1) / 2;
  svg.insertAdjacentHTML("beforeend", `
    <g class="clabel" transform="translate(${cx},34)"><rect x="-96" y="-24" width="192" height="46" rx="23" fill="#fff" opacity=".9"/>
      <text text-anchor="middle" y="8" font-weight="800" font-size="24" fill="#0a2b57">${esc(countryName(iso))} (${list.length})</text></g>
    <path class="land" d="${d}"/><path class="land-gloss" d="${d}"/>`);
  for (const { p, x, y } of placed) {
    all.push({ p, x, y });
    svg.insertAdjacentHTML("beforeend", `<circle class="dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="url(#orb-${p.section})" tabindex="0" role="button" data-code="${p.code}" data-sec="${p.section}" aria-label="${esc(p.code + " " + p.title)}"/>`);
  }
}
document.querySelector(".map-holder").appendChild(svg);
document.querySelector(".map-links").innerHTML = ["TH", "JP"].map((iso) =>
  `<a class="btn small ${iso === "JP" ? "green" : ""}" href="country.html?c=${iso}">${FLAG[iso]}${esc(countryName(iso))}: ${esc(t.openGallery)}</a>`).join("");

const byCode = Object.fromEntries(data.projects.map((p) => [p.code, p]));
svg.addEventListener("keydown", (e) => { const c = e.target.closest?.(".dot"); if (c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); peek(byCode[c.dataset.code]); } });
// tap picks the nearest bubble within ~26 css px, so small bubbles stay easy to hit on phones
svg.addEventListener("click", (e) => {
  const m = svg.getScreenCTM().inverse(); const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
  const scale = W / svg.getBoundingClientRect().width, lim = (26 * scale) ** 2;
  let best = null, bd = Infinity;
  for (const a of all) { if (!active.has(a.p.section)) continue; const d = (a.x - pt.x) ** 2 + (a.y - pt.y) ** 2; if (d < bd) { bd = d; best = a; } }
  if (best && bd <= lim) { e.stopPropagation(); peek(best.p); }
});

const peekEl = document.querySelector(".peek");
let lastFocus = null;
function peek(p) {
  lastFocus = document.activeElement; const sec = SEC[p.section];
  document.querySelectorAll(".dot.on").forEach((d) => d.classList.remove("on"));
  document.querySelector(`.dot[data-code="${p.code}"]`)?.classList.add("on");
  const img = p.poster ? `<img class="thumb" src="${p.poster.images[0].thumb}" alt="">` : `<div class="thumb none" style="background:linear-gradient(160deg,${sec.color}99,${sec.color})">${esc(p.code)}</div>`;
  peekEl.innerHTML = `${img}<div>
      <p class="meta"><span class="orb" style="--c:${sec.color};display:inline-block;width:10px;height:10px;vertical-align:middle"></span> ${esc(p.code)}, ${esc(secName(sec))}</p>
      <h4 id="peek-title">${esc(p.title)}</h4><p class="meta">${esc(p.affiliation)}</p>
      <a class="btn small" href="project.html?id=${p.code}">${esc(t.openProject)}</a></div>
    <button class="close" type="button" aria-label="Close">×</button>`;
  peekEl.hidden = false; peekEl.querySelector(".btn").focus({ preventScroll: true });
  peekEl.querySelector(".close").onclick = closePeek;
}
function closePeek() { peekEl.hidden = true; document.querySelectorAll(".dot.on").forEach((d) => d.classList.remove("on")); lastFocus?.focus?.({ preventScroll: true }); }
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !peekEl.hidden) closePeek(); });
document.addEventListener("click", (e) => { if (!peekEl.hidden && !peekEl.contains(e.target)) closePeek(); });

const legend = document.querySelector(".legend");
legend.innerHTML = data.sections.map((s) => `<li><button class="chip" type="button" aria-pressed="true" data-sec="${s.id}">
  <span class="orb" style="--c:${s.color}"></span>${esc(secName(s))}<span class="n">${data.projects.filter((p) => p.section === s.id).length}</span></button></li>`).join("");
legend.addEventListener("click", (e) => {
  const b = e.target.closest("[data-sec]"); if (!b) return;
  const id = b.dataset.sec; active.has(id) ? active.delete(id) : active.add(id);
  if (!active.size) data.sections.forEach((s) => active.add(s.id));
  legend.querySelectorAll("[data-sec]").forEach((x) => x.setAttribute("aria-pressed", active.has(x.dataset.sec)));
  document.querySelectorAll(".dot").forEach((d) => d.classList.toggle("dim", !active.has(d.dataset.sec)));
});
