import { t, lang, esc, loadData, frame, FLAG, secName, countryName, posterSize } from "./common.js";
import { icon } from "./icons.js";
import PhotoSwipeLightbox from "../vendor/photoswipe-lightbox.esm.min.js";

const code = (new URLSearchParams(location.search).get("id") || "").toUpperCase();
const data = await loadData();
const p = data.projects.find((x) => x.code === code);
if (p) document.title = `${p.code} ${p.title} · TJ-SIF 2026`;
const { main } = frame(p ? p.country : "", { crumb: p ? p.code : "" });
const foot = main.querySelector(".pagefoot");
if (!p) {
  main.innerHTML = `<div class="pane" style="margin:10px 0"><h1 class="pane-title">${icon("search")}${esc(t.notFound)}</h1><div class="pane-body"><a class="btn small" href="index.html#map">${esc(t.map)}</a></div></div>`;
  main.append(foot);
  await new Promise(() => {}); // nothing more to show on this page
}
const SEC = Object.fromEntries(data.sections.map((s) => [s.id, s]));
const sec = SEC[p.section];

const tabs = [["abstract", t.tabAbstract]];
if (p.paper) tabs.push(["paper", t.tabPaper]);
if (p.poster) tabs.push(["poster", t.tabPoster]);
const startTab = tabs.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : "abstract";
const summary = p.summary[lang] || p.summary.en;
const rel = p.related.map((c) => data.projects.find((x) => x.code === c)).filter(Boolean);

main.innerHTML = `
<section class="pane proj-head">
  <div class="leafstrip" aria-hidden="true"></div>
  <div class="pane-body">
    <div class="crumbs">
      <a class="pill" href="country.html?c=${p.country}">${FLAG[p.country]} ${esc(countryName(p.country))}</a>
      <span class="pill"><span class="orb" style="--c:${sec.color}"></span>${esc(secName(sec))}</span>
      <span class="pill code">${esc(p.code)}</span>
    </div>
    <h1>${esc(p.title)}</h1>
    <dl class="people">
      ${p.students.length ? `<div><dt>${esc(t.students)}</dt><dd>${esc(p.students.join(", "))}</dd></div>` : ""}
      ${p.advisors.length ? `<div><dt>${esc(t.advisors)}</dt><dd>${esc(p.advisors.join(", "))}</dd></div>` : ""}
      ${p.affiliation ? `<div><dt>${esc(t.school)}</dt><dd>${esc(p.affiliation)}</dd></div>` : ""}
      ${p.emails.length ? `<div class="emails"><dt>${esc(t.email)}</dt><dd>${p.emails.map((e) => `<a href="mailto:${esc(e)}">${esc(e)}</a>`).join("<br>")}</dd></div>` : ""}
    </dl>
  </div>
</section>
<div class="playout">
  <div class="pmain">
    ${tabs.length > 1 ? `<div class="ptabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" id="tab-${k}" aria-controls="pane-${k}" aria-selected="${k === startTab}" data-k="${k}">${icon({ abstract: "rss", paper: "poster", poster: "photo" }[k], 18)}${esc(l)}</button>`).join("")}</div>` : ""}
    <section class="pane tabpane" role="tabpanel" id="pane-abstract" aria-labelledby="tab-abstract"><div class="pane-body">
      ${summary ? `<div class="summary-box"><h2>${icon("leaf", 20)}${esc(t.summary)}</h2><p>${esc(summary)}</p></div>` : ""}
      <h2 class="h2">${esc(t.original)}</h2>
      <p class="abstract" lang="en">${esc(p.abstract)}</p>
      ${p.keywords.length ? `<ul class="kw" aria-label="${esc(t.keywords)}">${p.keywords.map((k) => `<li>${esc(k)}</li>`).join("")}</ul>` : ""}
    </div></section>
    ${p.paper ? `<section class="pane tabpane" role="tabpanel" id="pane-paper" aria-labelledby="tab-paper" hidden><div class="pane-body">
      <div class="toolrow"><a class="btn small" href="${p.paper.url}" download="${p.code}.pdf">${esc(t.download)}</a>
      <a class="btn small white" href="${p.paper.url}" target="_blank" rel="noopener">${esc(t.openNew)}</a>
      <span class="result-note">${esc(t.pages(p.paper.pages))}</span></div>
      <div class="pdf-pages" data-pdf="${p.paper.url}"><div class="loading"><span class="spinner" aria-hidden="true"></span></div></div></div></section>` : ""}
    ${p.poster ? `<section class="pane tabpane" role="tabpanel" id="pane-poster" aria-labelledby="tab-poster" hidden><div class="pane-body">
      <div class="toolrow">${p.poster.pdf.map((u, i) => `<a class="btn small" href="${u}" download>${esc(t.download)}${p.poster.pdf.length > 1 ? " " + (i + 1) : ""}</a>`).join("")}
      <span class="result-note">${esc(t.tapZoom)}</span></div>
      <div class="poster-full">${p.poster.images.map((im, i) => { const s = posterSize(im); return `<a href="${im.full}" data-i="${i}" data-pswp-width="${s.w}" data-pswp-height="${s.h}"><img loading="lazy" src="${im.full}" alt="${esc(t.tabPoster)} ${i + 1}: ${esc(p.title)}" width="${s.w}" height="${s.h}"></a>`; }).join("")}</div>
    </div></section>` : ""}
  </div>
  <aside class="pside">
    ${rel.length ? `<section class="pane"><h2 class="pane-title aqua">${icon("star")}${esc(t.related)}</h2><div class="rel">${rel.map((r) => `<a href="project.html?id=${r.code}">
      ${r.poster ? `<img loading="lazy" src="${r.poster.images[0].thumb}" alt="">` : `<span class="ph" style="--c:${SEC[r.section].color}"></span>`}
      <span><small>${esc(r.code)}</small>${esc(r.title)}</span></a>`).join("")}</div></section>` : ""}
    <a class="btn white" href="country.html?c=${p.country}">${FLAG[p.country]}${esc(t.backTo(countryName(p.country)))}</a>
  </aside>
</div>`;
main.append(foot);

// tabs (arrow keys move between them)
const tabBtns = [...document.querySelectorAll('.ptabs [role="tab"]')];
function show(k, focus) {
  tabBtns.forEach((b) => { const on = b.dataset.k === k; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  document.querySelectorAll('[role="tabpanel"]').forEach((s) => (s.hidden = s.id !== `pane-${k}`));
  history.replaceState(null, "", k === "abstract" ? location.pathname + location.search : `#${k}`);
  if (k === "paper") renderPdf();
}
tabBtns.forEach((b, i) => {
  b.addEventListener("click", () => show(b.dataset.k));
  b.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) show(tabBtns[(i + d + tabBtns.length) % tabBtns.length].dataset.k, true);
  });
});
// full paper drawn page by page with PDF.js (inline PDFs fail on most phones)
let pdfStarted = false;
async function renderPdf() {
  if (pdfStarted) return; pdfStarted = true;
  const box = document.querySelector("[data-pdf]");
  const pdfjs = await import("../vendor/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("../vendor/pdf.worker.min.mjs", import.meta.url).href;
  const doc = await pdfjs.getDocument(box.dataset.pdf).promise;
  box.innerHTML = "";
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const io = new IntersectionObserver((ents) => ents.forEach(async (en) => {
    if (!en.isIntersecting || en.target.dataset.done) return;
    en.target.dataset.done = 1; io.unobserve(en.target);
    const page = await doc.getPage(+en.target.dataset.n);
    const vp = page.getViewport({ scale: (Math.min(900, box.clientWidth) / page.getViewport({ scale: 1 }).width) * ratio });
    en.target.width = vp.width; en.target.height = vp.height;
    await page.render({ canvasContext: en.target.getContext("2d"), viewport: vp }).promise;
  }), { rootMargin: "600px" });
  for (let n = 1; n <= doc.numPages; n++) {
    const c = document.createElement("canvas"); c.dataset.n = n; c.width = 850; c.height = 1100;
    c.setAttribute("aria-label", `${t.tabPaper} ${n}/${doc.numPages}`); box.appendChild(c); io.observe(c);
  }
}

if (p.poster) {
  const lb = new PhotoSwipeLightbox({ gallery: ".poster-full", children: "a", pswpModule: () => import("../vendor/photoswipe.esm.min.js"),
    initialZoomLevel: "fit", secondaryZoomLevel: 1, maxZoomLevel: 2, bgOpacity: 0.98 });
  lb.init();
}

show(startTab);
