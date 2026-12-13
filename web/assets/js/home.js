import { t, lang, esc, loadData, frame, FLAG, secName, countryName, sound } from "./common.js";
import { icon } from "./icons.js";

document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t[el.dataset.t]));
document.querySelectorAll("[data-ico]").forEach((el) => el.insertAdjacentHTML("afterbegin", icon(el.dataset.ico)));
frame("home", { bg: "water" });
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// bubbles rising inside the hero photo
const hb = document.querySelector(".hbubbles");
if (!calm) { let h = ""; for (let i = 0; i < 9; i++) { const s = 10 + Math.random() * 34; h += `<i class="bub" style="--s:${s.toFixed(0)}px;left:${(40 + Math.random() * 58).toFixed(0)}%;--dur:${(10 + Math.random() * 10).toFixed(1)}s;animation-delay:-${(Math.random() * 18).toFixed(1)}s;--drift:${(Math.random() * 50 - 25).toFixed(0)}px"></i>`; } hb.innerHTML = h; }

// ---------- data ----------
const NS = "http://www.w3.org/2000/svg";
const [data, geo] = await Promise.all([loadData(), fetch("data/countries.json").then((r) => r.json())]);
const SEC = Object.fromEntries(data.sections.map((s) => [s.id, s]));
const active = new Set(data.sections.map((s) => s.id));

document.querySelector(".stats").innerHTML = [
  [t.statProjects, data.meta.total], [t.thailand, data.meta.th], [t.japan, data.meta.jp], [t.statPosters, data.meta.with_poster],
].map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("");

// featured project: a random one with a poster, different each visit
const withPoster = data.projects.filter((p) => p.poster);
const f = withPoster[Math.floor(Math.random() * withPoster.length)], fs = SEC[f.section];
const sum = (f.summary && (f.summary[lang] || f.summary.en)) || "";
document.querySelector(".feat").innerHTML = `<a href="project.html?id=${f.code}" tabindex="-1" aria-hidden="true"><img src="${f.poster.images[0].thumb}" alt="" loading="lazy"></a>
  <div><p style="margin:0 0 2px"><span class="orb" style="--c:${fs.color};width:10px;height:10px;vertical-align:middle"></span> ${esc(f.code)} ${FLAG[f.country].replace('class="flag"', 'class="flag" style="width:16px;height:11px;display:inline-block;vertical-align:middle"')}</p>
  <h3><a href="project.html?id=${f.code}">${esc(f.title)}</a></h3><p>${esc(sum.length > 150 ? sum.slice(0, 148) + "…" : sum)}</p>
  <a class="btn white small" href="project.html?id=${f.code}">${esc(t.openProject)}</a></div>`;

// AIDA starter questions
document.querySelector(".askcard .qs").innerHTML = t.aidaStarters.slice(0, 2).map((q) => `<a class="q" href="chat.html?q=${encodeURIComponent(q)}">“${esc(q)}”</a>`).join("");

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
    <g class="clabel" transform="translate(${cx},34)"><rect x="-100" y="-22" width="200" height="42" rx="6" fill="#fff" opacity=".92" stroke="#7aa7c7"/>
      <text text-anchor="middle" y="7" font-weight="700" font-size="22" fill="#0d3553">${esc(countryName(iso))} (${list.length})</text></g>
    <path class="land" d="${d}"/><path class="land-gloss" d="${d}"/>`);
  for (const { p, x, y } of placed) {
    all.push({ p, x, y });
    svg.insertAdjacentHTML("beforeend", `<circle class="dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="url(#orb-${p.section})" tabindex="0" role="button" data-code="${p.code}" data-sec="${p.section}" aria-label="${esc(p.code + " " + p.title)}"/>`);
  }
}
document.querySelector(".map-holder").innerHTML = ""; document.querySelector(".map-holder").appendChild(svg);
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
  peekEl.innerHTML = `<div class="pane"><div class="pane-title"><span class="orb" style="--c:${sec.color}"></span>${esc(p.code)}, ${esc(secName(sec))}
      <button class="xbtn" type="button" aria-label="Close">✕</button></div>
    <div class="pane-body">${img}<div><h4 id="peek-title">${esc(p.title)}</h4><p class="meta">${esc(p.affiliation)}</p>
      <a class="btn small" href="project.html?id=${p.code}">${esc(t.openProject)}</a></div></div></div>`;
  peekEl.hidden = false; peekEl.querySelector(".btn").focus({ preventScroll: true }); sound.whoosh();
  peekEl.querySelector(".xbtn").onclick = closePeek;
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

// topics card: show one topic on the map
const topics = document.querySelector(".topics");
topics.innerHTML = data.sections.map((s) => `<li><button type="button" data-only="${s.id}"><span class="orb" style="--c:${s.color}"></span>${esc(secName(s))}<span class="n">${data.projects.filter((p) => p.section === s.id).length}</span></button></li>`).join("");
topics.addEventListener("click", (e) => {
  const b = e.target.closest("[data-only]"); if (!b) return;
  active.clear(); active.add(b.dataset.only);
  legend.querySelectorAll("[data-sec]").forEach((x) => x.setAttribute("aria-pressed", active.has(x.dataset.sec)));
  document.querySelectorAll(".dot").forEach((d) => d.classList.toggle("dim", !active.has(d.dataset.sec)));
  document.getElementById("map").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
});
