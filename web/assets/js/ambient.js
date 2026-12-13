// Living background: drifting clouds, rising bubbles, a few floating leaves, light parallax.
// Calm (reduced motion) shows a still scene; slow devices get fewer pieces.
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lowfx = document.documentElement.classList.contains("lowfx");
let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

const LEAF = `<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lf-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9f59a"/><stop offset=".55" stop-color="#5cc152"/><stop offset="1" stop-color="#22873a"/></linearGradient></defs>
  <path d="M35 5C18 5 6 14 6 27c0 3 1 6 2 8 3-8 9-14 17-18-7 5-12 11-14 18 16 2 26-10 24-30z" fill="url(#lf-g)"/><path d="M31 8C21 9 13 14 10 22" stroke="#fff" stroke-width="1.5" fill="none" opacity=".65" stroke-linecap="round"/></svg>`;

export function mountAmbient(host = document.body, opts = {}) {
  const layer = document.createElement("div");
  layer.className = "ambient" + (calm ? " still" : "");
  layer.setAttribute("aria-hidden", "true");
  const nClouds = opts.clouds ?? 4, nBubbles = calm ? 6 : lowfx ? 7 : (opts.bubbles ?? 16), nLeaves = calm || lowfx ? 0 : (opts.leaves ?? 4);
  let html = "";
  for (let i = 0; i < nClouds; i++) {
    const w = 260 + rnd() * 320;
    html += `<span class="cloud" style="--w:${w.toFixed(0)}px;top:${(4 + rnd() * 34).toFixed(1)}%;--dur:${(90 + rnd() * 80).toFixed(0)}s;animation-delay:-${(rnd() * 160).toFixed(0)}s;opacity:${(0.45 + rnd() * 0.4).toFixed(2)}"></span>`;
  }
  for (let i = 0; i < nBubbles; i++) {
    const s = 8 + rnd() * 42;
    html += `<i class="bub" style="--s:${s.toFixed(0)}px;left:${(rnd() * 100).toFixed(1)}%;--dur:${(16 + rnd() * 22).toFixed(1)}s;animation-delay:-${(rnd() * 38).toFixed(1)}s;--drift:${(rnd() * 90 - 45).toFixed(0)}px;${calm ? `top:${(10 + rnd() * 80).toFixed(0)}%` : ""}"></i>`;
  }
  for (let i = 0; i < nLeaves; i++) {
    html += `<span class="leaf" style="--s:${(18 + rnd() * 18).toFixed(0)}px;top:${(rnd() * 60).toFixed(0)}%;--dur:${(28 + rnd() * 22).toFixed(0)}s;animation-delay:-${(rnd() * 40).toFixed(0)}s">${LEAF}</span>`;
  }
  layer.innerHTML = html;
  host.prepend(layer);

  // gentle parallax for photo layers marked data-parallax="0.15"
  const items = [...document.querySelectorAll("[data-parallax]")];
  if (!calm && items.length) {
    let ticking = false;
    const run = () => { ticking = false; const y = scrollY; items.forEach((el) => (el.style.setProperty("--py", (y * +el.dataset.parallax).toFixed(1) + "px"))); };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }
  // pause CSS motion while the tab is hidden
  document.addEventListener("visibilitychange", () => layer.classList.toggle("paused", document.hidden));
  return layer;
}
