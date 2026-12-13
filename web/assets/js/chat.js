// AIDA chat page: sends questions to /api/chat and shows answers with project links.
import { T, t, lang, esc, frame, sound } from "./common.js";
import { icon } from "./icons.js";

document.title = `${t.aidaTitle} · TJ-SIF 2026`;
document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t[el.dataset.t]));
frame("ask", { crumb: "AIDA" });
document.querySelector(".chat-foot .note").textContent = T.en.aidaNote; // disclaimers stay in English
document.querySelector(".cico").innerHTML = icon("chat", 22);

const log = document.querySelector(".log");
const form = document.querySelector(".composer");
const box = document.querySelector("#q");
const sendBtn = form.querySelector(".send");
const leftEl = document.querySelector(".left");
const starters = document.querySelector(".starters");
const newBtn = document.querySelector("[data-new]");
newBtn.textContent = t.aidaClear;

// The conversation is kept only on this device (localStorage) and can be erased with the clear button.
const KEY = "tjsif-aida-chat-v1";
let saved = (() => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; } })();
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(saved.slice(-120))); } catch {} };
let history = saved.filter((m) => m.role !== "err").slice(-6).map((m) => ({ role: m.role === "me" ? "user" : "assistant", content: m.text }));
let busy = false;
leftEl.textContent = t.aidaSavedHere;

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

function bubble(role, html, extra = "", instant = false) {
  const li = document.createElement("li");
  li.className = `msg ${role} ${extra}`;
  li.innerHTML = role === "bot"
    ? `<img class="ava" src="assets/img/mascot.webp" alt="AIDA"><div class="bubble">${html}</div>`
    : `<div class="bubble">${html}</div>`;
  log.append(li);
  li.scrollIntoView({ block: "end", behavior: instant || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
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
  bubble("me", esc(q)); sound.whoosh(); saved.push({ role: "me", text: q }); store();
  box.value = ""; grow();
  const wait = bubble("bot", `<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr-only">${esc(t.aidaThinking)}</span>`, "waiting");
  let data, err;
  try {
    const r = await fetch("api/chat", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ q, lang, history }),
    });
    data = await r.json().catch(() => ({}));
    if (!r.ok) err = data.error || "model_down";
  } catch { err = navigator.onLine === false ? "offline" : "model_down"; }
  wait.remove();
  if (err) {
    bubble("bot", `<p>${esc(t.aidaErr[err] || t.aidaErr.model_down)}</p>`, "error");
  } else {
    bubble("bot", format(data.answer) + sources(data.sources)); sound.chime();
    saved.push({ role: "bot", text: data.answer, sources: data.sources || [] }); store();
    history.push({ role: "user", content: q }, { role: "assistant", content: data.answer });
    history = history.slice(-6);
  }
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

let clearArm = 0;
newBtn.addEventListener("click", () => {
  if (!clearArm) { newBtn.textContent = t.aidaClearSure; clearArm = setTimeout(() => { clearArm = 0; newBtn.textContent = t.aidaClear; }, 4000); return; }
  clearTimeout(clearArm); clearArm = 0; newBtn.textContent = t.aidaClear;
  saved = []; history = []; try { localStorage.removeItem(KEY); } catch {}
  log.innerHTML = ""; starters.hidden = false;
  bubble("bot", `<p>${esc(t.aidaHello)}</p>`);
  box.focus();
});

bubble("bot", `<p>${esc(t.aidaHello)}</p>`, "", true);
for (const m of saved) { // bring back the saved conversation
  if (m.role === "me") bubble("me", esc(m.text), "", true);
  else bubble("bot", format(m.text) + sources(m.sources), "", true);
}
if (saved.length) starters.hidden = true;
// A question passed in the link, e.g. chat.html?q=..., is asked straight away.
const preset = new URLSearchParams(location.search).get("q");
if (preset) ask(preset.slice(0, 500));
