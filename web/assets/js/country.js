import { t, esc, loadData, frame, FLAG, secName, countryName, posterSize } from "./common.js";
import { icon } from "./icons.js";
import PhotoSwipeLightbox from "../vendor/photoswipe-lightbox.esm.min.js";

const qp = new URLSearchParams(location.search), cp = qp.get("c");
const iso = cp === "JP" ? "JP" : cp === "ALL" ? "ALL" : "TH";
const cName = iso === "ALL" ? `${t.thailand} + ${t.japan}` : countryName(iso);
document.title = `${cName} · TJ-SIF 2026`;
frame(iso === "ALL" ? "" : iso, { crumb: cName, wide: true });
document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t[el.dataset.t]));
document.querySelector(".sico").innerHTML = icon("search", 20);

const data = await loadData();
const all = data.projects.filter((p) => iso === "ALL" || p.country === iso);
const SEC = Object.fromEntries(data.sections.map((s) => [s.id, s]));

document.querySelector(".banner h1").innerHTML = `${iso === "ALL" ? FLAG.TH + FLAG.JP : FLAG[iso]}<span>${esc(cName)}</span>`;
document.querySelector(".banner p").textContent = t.countryLede(all.length);
const input = document.querySelector(".search input");
input.placeholder = t.search;

// filters: topic chips + school select
const active = new Set(data.sections.map((s) => s.id));
const schools = [...new Set(all.map((p) => p.affiliation))].sort((a, b) => a.localeCompare(b));
const row = document.querySelector(".filter-row");
row.setAttribute("aria-label", t.allTopics);
row.innerHTML = data.sections.filter((s) => all.some((p) => p.section === s.id)).map((s) =>
  `<button class="chip" type="button" aria-pressed="true" data-sec="${s.id}"><span class="orb" style="--c:${s.color}"></span>${esc(secName(s))}</button>`).join("") +
  `<select class="field" aria-label="${esc(t.school)}"><option value="">${esc(t.allSchools)}</option>${schools.map((s) => `<option>${esc(s)}</option>`).join("")}</select>`;
const select = row.querySelector("select");

const norm = (s) => s.toLowerCase().normalize("NFKD");
const hay = new Map(all.map((p) => [p.code, norm([p.code, p.title, p.students.join(" "), p.advisors.join(" "), p.affiliation, p.keywords.join(" ")].join(" "))]));

function card(p) {
  const sec = SEC[p.section];
  const top = p.poster
    ? `<button class="poster-btn" type="button" data-pswp="${p.code}" aria-label="${esc(t.tapZoom)}: ${esc(p.title)}"><img loading="lazy" src="${p.poster.images[0].thumb}" alt="" width="600" height="${Math.round(600 * p.poster.images[0].h / p.poster.images[0].w)}"></button>`
    : `<a class="noposter" style="--c:${sec.color}" href="project.html?id=${p.code}" tabindex="-1" aria-hidden="true">${esc(p.title)}</a>`;
  return `<article class="card">${top}<div class="body">
    <span class="code"><span class="orb" style="--c:${sec.color}"></span>${esc(p.code)}${iso === "ALL" ? FLAG[p.country] : ""}</span>
    <a class="t" href="project.html?id=${p.code}" style="color:inherit;text-decoration:none">${esc(p.title)}</a>
    <a class="more" href="project.html?id=${p.code}">${esc(t.viewDetails)}</a></div></article>`;
}

let shown = [];
function render() {
  const q = norm(input.value.trim()), school = select.value;
  shown = all.filter((p) => active.has(p.section) && (!school || p.affiliation === school) && (!q || q.split(/\s+/).every((w) => hay.get(p.code).includes(w))));
  document.querySelector(".result-note").textContent = t.showing(shown.length, all.length);
  const g = document.getElementById("gallery");
  if (!shown.length) {
    g.innerHTML = `<div class="empty pane"><p>${esc(t.noMatch)}</p><button class="btn small white" type="button" id="reset">${esc(t.clear)}</button></div>`;
    g.querySelector("#reset").onclick = () => { input.value = ""; select.value = ""; data.sections.forEach((s) => active.add(s.id)); row.querySelectorAll("[data-sec]").forEach((b) => b.setAttribute("aria-pressed", "true")); render(); };
    return;
  }
  g.innerHTML = data.sections.map((s) => {
    const ps = shown.filter((p) => p.section === s.id); if (!ps.length) return "";
    return `<section class="pane cat" aria-labelledby="h-${s.id}" style="--c:${s.color}"><h2 class="pane-title" id="h-${s.id}"><span class="orb"></span>${esc(secName(s))}<span class="sub">${ps.length}</span></h2>
      <div class="pane-body"><div class="grid">${ps.map(card).join("")}</div></div></section>`;
  }).join("");
}
input.addEventListener("input", render);
select.addEventListener("change", render);
row.addEventListener("click", (e) => {
  const b = e.target.closest("[data-sec]"); if (!b) return;
  const id = b.dataset.sec; active.has(id) ? active.delete(id) : active.add(id);
  if (!active.size) data.sections.forEach((s) => active.add(s.id));
  row.querySelectorAll("[data-sec]").forEach((x) => x.setAttribute("aria-pressed", active.has(x.dataset.sec)));
  render();
});
if (qp.get("q")) { input.value = qp.get("q").slice(0, 100); const gq = document.getElementById("gq"); if (gq) gq.value = input.value; }
render();

// full-screen poster viewer with pinch-zoom; swipes through the posters currently shown
const lightbox = new PhotoSwipeLightbox({
  dataSource: [], pswpModule: () => import("../vendor/photoswipe.esm.min.js"),
  bgOpacity: 0.98, wheelToZoom: true, initialZoomLevel: "fit", secondaryZoomLevel: 1, maxZoomLevel: 2,
});
lightbox.on("uiRegister", () => {
  lightbox.pswp.ui.registerElement({
    name: "details", order: 9, isButton: false, appendTo: "root",
    onInit: (el, pswp) => {
      el.style.cssText = "position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:10";
      const upd = () => { const s = pswp.currSlide?.data; if (!s) return; el.innerHTML = `<a class="btn small" href="project.html?id=${s.code}">${esc(t.viewDetails)}</a>`; };
      pswp.on("change", upd); pswp.on("afterInit", upd);
    },
  });
});
lightbox.init();
document.getElementById("gallery").addEventListener("click", (e) => {
  const b = e.target.closest("[data-pswp]"); if (!b) return;
  const slides = []; let start = 0;
  shown.filter((p) => p.poster).forEach((p) => p.poster.images.forEach((im, i) => {
    if (p.code === b.dataset.pswp && i === 0) start = slides.length;
    const { w, h } = posterSize(im);
    slides.push({ src: im.full, msrc: im.thumb, width: w, height: h, alt: p.title, code: p.code });
  }));
  lightbox.options.dataSource = slides;
  lightbox.loadAndOpen(start);
});
