// AIDA chat page: sends questions to /api/chat and shows answers with project links.
import { t, lang, esc, frame, sound } from "./common.js";
import { icon } from "./icons.js";

document.title = `${t.aidaTitle} · TJ-SIF 2026`;
document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t[el.dataset.t]));
frame("ask", { crumb: "AIDA" });
document.querySelector(".cico").innerHTML = icon("chat", 22);

const log = document.querySelector(".log");
const form = document.querySelector(".composer");
const box = document.querySelector("#q");
const sendBtn = form.querySelector(".send");
const leftEl = document.querySelector(".left");
const starters = document.querySelector(".starters");
const newBtn = document.querySelector("[data-new]");
newBtn.textContent = t.aidaNew;

// A random ID kept in this browser, used only to count today's questions.
function deviceId() {
  let id = null;
  try { id = localStorage.getItem("tjsif-device"); } catch {}
  if (!id || !/^[a-z0-9-]{16,64}$/i.test(id)) {
    id = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^a-z0-9-]/gi, "");
    try { localStorage.setItem("tjsif-device", id); } catch {}
  }
  return id;
}
const DEVICE = deviceId();

let history = [];   // {role, content} sent back for follow-up questions
let busy = false;

function setLeft(left, limit) {
  if (left == null) return;
  leftEl.textContent = t.aidaLeft(left, limit);
  leftEl.classList.toggle("none", left <= 0);
}

// Very small formatter: escape everything, then allow **bold**, bullet lines and [CODE] chips.
function format(text) {
  const lines = esc(text).split(/\n/);
  let html = "", inList = false;
  for (const raw of lines) {
    const line = raw.trim();
    const m = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (m) { if (!inList) { html += "<ul>"; inList = true; } html += `<li>${m[1]}</li>`; continue; }
    if (inList) { html += "</ul>"; inList = false; }
    if (line) html += `<p>${line}</p>`;
  }
  if (inList) html += "</ul>";
  return html
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[((?:RAC|AVI|SSE|IOT|RLT)-\d{2})\]/g, (_, c) => `<a class="code-chip c-${c.slice(0, 3)}" href="project.html?id=${c}">${c}</a>`);
}

function bubble(role, html, extra = "") {
  const li = document.createElement("li");
  li.className = `msg ${role} ${extra}`;
  li.innerHTML = role === "bot"
    ? `<img class="ava" src="assets/img/mascot.webp" alt="AIDA"><div class="bubble">${html}</div>`
    : `<div class="bubble">${html}</div>`;
  log.append(li);
  li.scrollIntoView({ block: "end", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return li;
}

function sources(list) {
  if (!list?.length) return "";
  return `<div class="srcs"><p>${esc(t.aidaSources)}</p>${list.map((s) =>
    `<a class="src c-${s.code.slice(0, 3)}" href="project.html?id=${s.code}"><b>${s.code}</b><span>${esc(s.title)}</span></a>`).join("")}</div>`;
}

async function ask(q) {
  q = q.trim();
  if (!q || busy) return;
  busy = true; sendBtn.disabled = true; starters.hidden = true;
  bubble("me", esc(q)); sound.whoosh();
  box.value = ""; grow();
  const wait = bubble("bot", `<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr-only">${esc(t.aidaThinking)}</span>`, "waiting");
  let data, err;
  try {
    const r = await fetch("api/chat", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ d: DEVICE, q, lang, history }),
    });
    data = await r.json().catch(() => ({}));
    if (!r.ok) err = data.error || "model_down";
  } catch { err = navigator.onLine === false ? "offline" : "model_down"; }
  wait.remove();
  if (err) {
    bubble("bot", `<p>${esc(t.aidaErr[err] || t.aidaErr.model_down)}</p>`, "error");
  } else {
    bubble("bot", format(data.answer) + sources(data.sources)); sound.chime();
    history.push({ role: "user", content: q }, { role: "assistant", content: data.answer });
    history = history.slice(-6);
  }
  if (data && data.left != null) setLeft(data.left, data.limit);
  busy = false; sendBtn.disabled = false;
  if (!matchMedia("(pointer: coarse)").matches) box.focus();
}

function grow() { box.style.height = "auto"; box.style.height = Math.min(box.scrollHeight, 160) + "px"; }
box.placeholder = t.aidaPlaceholder;
box.addEventListener("input", grow);
box.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(box.value); }
});
form.addEventListener("submit", (e) => { e.preventDefault(); ask(box.value); });

// starter questions
const row = starters.querySelector(".starter-row");
row.innerHTML = t.aidaStarters.map((s) => `<button type="button" class="starter">${esc(s)}</button>`).join("");
row.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => ask(b.textContent)));

newBtn.addEventListener("click", () => {
  history = []; log.innerHTML = ""; starters.hidden = false;
  bubble("bot", `<p>${esc(t.aidaHello)}</p>`);
  box.focus();
});

bubble("bot", `<p>${esc(t.aidaHello)}</p>`);
// A question passed in the link, e.g. chat.html?q=..., is asked straight away.
const preset = new URLSearchParams(location.search).get("q");
fetch(`api/chat?d=${DEVICE}`).then((r) => r.ok ? r.json() : null).then((d) => d && setLeft(d.left, d.limit)).catch(() => {});
if (preset) ask(preset.slice(0, 500));
