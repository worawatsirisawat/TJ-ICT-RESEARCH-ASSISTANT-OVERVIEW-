import { t, lang, esc, loadData, topbar, footer, FLAG, secName, countryName, posterSize } from "./common.js";
import PhotoSwipeLightbox from "../vendor/photoswipe-lightbox.esm.min.js";

const code = (new URLSearchParams(location.search).get("id") || "").toUpperCase();
const data = await loadData();
const p = data.projects.find((x) => x.code === code);
const main = document.getElementById("main");
footer();
if (!p) {
  topbar("");
  main.innerHTML = `<div class="panel" style="margin:30px 0"><p>${esc(t.notFound)}</p><a class="btn small" href="index.html#map">${esc(t.map)}</a></div>`;
  throw new Error("not found");
}
topbar(p.country);
const SEC = Object.fromEntries(data.sections.map((s) => [s.id, s]));
const sec = SEC[p.section];
document.title = `${p.code} ${p.title} · TJ-SIF 2026`;

const tabs = [["abstract", t.tabAbstract]];
if (p.paper) tabs.push(["paper", t.tabPaper]);
if (p.poster) tabs.push(["poster", t.tabPoster]);
const startTab = tabs.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : "abstract";
const summary = p.summary[lang] || p.summary.en;
const rel = p.related.map((c) => data.projects.find((x) => x.code === c)).filter(Boolean);

main.innerHTML = `
<section class="proj-head glass">
  <div class="crumbs">
    <a class="pill" href="country.html?c=${p.country}" style="text-decoration:none;color:inherit">${FLAG[p.country]} ${esc(countryName(p.country))}</a>
    <span class="pill"><span class="orb" style="--c:${sec.color}"></span>${esc(secName(sec))}</span>
    <span class="pill">${esc(p.code)}</span>
  </div>
  <h1>${esc(p.title)}</h1>
  <dl class="people">
    ${p.students.length ? `<div><dt>${esc(t.students)}</dt><dd>${esc(p.students.join(", "))}</dd></div>` : ""}
    ${p.advisors.length ? `<div><dt>${esc(t.advisors)}</dt><dd>${esc(p.advisors.join(", "))}</dd></div>` : ""}
    ${p.affiliation ? `<div><dt>${esc(t.school)}</dt><dd>${esc(p.affiliation)}</dd></div>` : ""}
    ${p.emails.length ? `<div class="emails"><dt>${esc(t.email)}</dt><dd>${p.emails.map((e) => `<a href="mailto:${esc(e)}">${esc(e)}</a>`).join("<br>")}</dd></div>` : ""}
  </dl>
</section>
${tabs.length > 1 ? `<div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" id="tab-${k}" aria-controls="pane-${k}" aria-selected="${k === startTab}" data-k="${k}">${esc(l)}</button>`).join("")}</div>` : ""}
<div class="layout">
  <div>
    <section class="panel" role="tabpanel" id="pane-abstract" aria-labelledby="tab-abstract">
      ${summary ? `<div class="summary-box"><h2>${esc(t.summary)}</h2><p>${esc(summary)}</p></div>` : ""}
      <h2>${esc(t.original)}</h2>
      <p class="abstract" lang="en">${esc(p.abstract)}</p>
      ${p.keywords.length ? `<ul class="kw" aria-label="${esc(t.keywords)}">${p.keywords.map((k) => `<li>${esc(k)}</li>`).join("")}</ul>` : ""}
    </section>
    ${p.paper ? `<section class="panel" role="tabpanel" id="pane-paper" aria-labelledby="tab-paper" hidden>
      <div class="toolrow"><a class="btn small" href="${p.paper.url}" download="${p.code}.pdf">${esc(t.download)}</a>
      <a class="btn small white" href="${p.paper.url}" target="_blank" rel="noopener">${esc(t.openNew)}</a>
      <span class="result-note">${esc(t.pages(p.paper.pages))}</span></div>
      <div class="pdf-pages" data-pdf="${p.paper.url}"><p class="result-note">${esc(t.loading)}</p></div></section>` : ""}
    ${p.poster ? `<section class="panel" role="tabpanel" id="pane-poster" aria-labelledby="tab-poster" hidden>
      <div class="toolrow">${p.poster.pdf.map((u, i) => `<a class="btn small" href="${u}" download>${esc(t.download)}${p.poster.pdf.length > 1 ? " " + (i + 1) : ""}</a>`).join("")}
      <span class="result-note">${esc(t.tapZoom)}</span></div>
      <div class="poster-full">${p.poster.images.map((im, i) => { const s = posterSize(im); return `<a href="${im.full}" data-i="${i}" data-pswp-width="${s.w}" data-pswp-height="${s.h}"><img loading="lazy" src="${im.full}" alt="${esc(t.tabPoster)} ${i + 1}: ${esc(p.title)}" width="${s.w}" height="${s.h}"></a>`; }).join("")}</div>
    </section>` : ""}
  </div>
  <aside class="side">
    ${rel.length ? `<section class="panel"><h2>${esc(t.related)}</h2><div class="rel">${rel.map((r) => `<a href="project.html?id=${r.code}">
      ${r.poster ? `<img loading="lazy" src="${r.poster.images[0].thumb}" alt="">` : `<span class="ph" style="--c:${SEC[r.section].color}"></span>`}
      <span>${esc(r.title)}</span></a>`).join("")}</div></section>` : ""}
    <a class="btn white" href="country.html?c=${p.country}">${esc(t.backTo(countryName(p.country)))}</a>
  </aside>
</div>`;

// tabs (arrow keys move between them)
const tabBtns = [...document.querySelectorAll('[role="tab"]')];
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
