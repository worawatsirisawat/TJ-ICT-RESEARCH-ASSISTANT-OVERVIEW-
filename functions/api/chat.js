// AIDA chat: Cloudflare Pages Function at /api/chat
// - GET  /api/chat -> { unlimited: true }
// - POST /api/chat { q, history?, lang? } -> { answer, sources }
// Finds the projects that best match the question (BM25 over data/aida.json),
// then asks Typhoon to answer from those projects only.
// Secrets/bindings (set in the Cloudflare dashboard, never in code):
//   TYPHOON_API_KEY (secret)
// Optional vars: TYPHOON_URL, TYPHOON_MODEL, BURST_PER_MIN (120). AIDA_KV is no longer needed.

import { buildIndex, search } from "../_lib/search.js";

let INDEX = null; // cached per worker instance

// ---------- helpers ----------
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

const num = (v, d) => (Number.isFinite(+v) && +v > 0 ? +v : d);

function sameOrigin(request) {
  const o = request.headers.get("origin");
  if (!o) return true; // same-origin GETs may omit it
  try { return new URL(o).host === new URL(request.url).host; } catch { return false; }
}

async function getIndex(env, request) {
  if (INDEX) return INDEX;
  const r = await env.ASSETS.fetch(new URL("/data/aida.json", request.url));
  if (!r.ok) throw new Error("index " + r.status);
  INDEX = buildIndex(await r.json());
  return INDEX;
}

// ---------- prompt ----------
const LANG_NAME = { en: "English", th: "Thai", ja: "Japanese" };

function systemPrompt(idx, hits, lang) {
  const m = idx.data.meta;
  const catalogue = idx.data.projects.map((p) => `${p.code} | ${p.country} | ${p.title}`).join("\n");
  const detail = hits.map((p) => [
    `### ${p.code} — ${p.title}`,
    `Country: ${p.country === "TH" ? "Thailand" : "Japan"} | Topic: ${p.section}`,
    `School: ${p.school}`,
    `Students: ${p.students.join(", ") || "-"} | Advisors: ${p.advisors.join(", ") || "-"}`,
    `Keywords: ${p.keywords.join(", ")}`,
    `Abstract: ${p.abstract}`,
  ].join("\n")).join("\n\n");
  return `You are AIDA, the research assistant of ${m.event}, held ${m.dates} at ${m.venue}.
There are ${m.total} projects (${m.th} from Thailand, ${m.jp} from Japan). Visitors are students, teachers and judges.

Rules:
- Answer only from the project information below. If the answer is not there, say you could not find it in the fair's projects. Never invent projects, results, names, numbers or emails.
- Each time you mention a project, write its code in square brackets, like [AVI-24].
- Reply in ${LANG_NAME[lang] || "the same language as the question"}, unless the visitor clearly writes in another language; then use theirs.
- Be friendly and plain. Keep answers under about 180 words. Use short bullet lists when comparing projects.
- You cannot see posters or full papers, only the abstracts below. For details, tell the visitor to open the project page.

## All projects (code | country | title)
${catalogue}

## Projects most related to this question
${detail}`;
}

// ---------- burst guard ----------
// No daily limit. Cloudflare's free KV allows only 1,000 writes a day, so counting every question there would
// itself break AIDA on a busy day. Instead, a best-effort in-memory guard stops floods from one network address
// (BURST_PER_MIN, default 120 questions a minute per address, high because a school WiFi shares one address, per server instance). Typhoon's own rate limits also apply.
const hits = new Map();
function tooFast(ip, perMin) {
  const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (list.length >= perMin) { hits.set(ip, list); return true; }
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

// ---------- handlers ----------
export async function onRequestGet() {
  return json({ unlimited: true });
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  if (!env.TYPHOON_API_KEY) return json({ error: "setup" }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ error: "bad_request" }, 400); }
  const q = String(body.q || "").trim().slice(0, 500);
  const lang = ["en", "th", "ja"].includes(body.lang) ? body.lang : "en";
  if (!q) return json({ error: "bad_request" }, 400);

  const ip = request.headers.get("cf-connecting-ip") || "local";
  if (tooFast(ip, num(env.BURST_PER_MIN, 120))) return json({ error: "busy" }, 429);

  const idx = await getIndex(env, request);
  const history = (Array.isArray(body.history) ? body.history : []).slice(-4)
    .filter((h) => h && (h.role === "user" || h.role === "assistant") && typeof h.content === "string")
    .map((h) => ({ role: h.role, content: h.content.slice(0, 1500) }));
  // Search with the last question too, so follow-ups like "who is the advisor?" keep context.
  const lastUser = [...history].reverse().find((h) => h.role === "user");
  // Projects named in AIDA's last answer stay in view, so "the first one" can be resolved.
  const lastBot = [...history].reverse().find((h) => h.role === "assistant");
  const carry = [...new Set((lastBot?.content.match(/\b(?:RAC|AVI|SSE|IOT|RLT)-\d{2}\b/g) || []))].slice(0, 3);
  const hits = search(idx, q + " " + (lastUser ? lastUser.content : ""), carry.length ? 8 : 6, carry);

  let r;
  try {
    r = await fetch(env.TYPHOON_URL || "https://api.opentyphoon.ai/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${env.TYPHOON_API_KEY}` },
      body: JSON.stringify({
        model: env.TYPHOON_MODEL || "typhoon-v2.5-30b-a3b-instruct",
        messages: [{ role: "system", content: systemPrompt(idx, hits, lang) }, ...history, { role: "user", content: q }],
        temperature: 0.3, max_tokens: 700,
      }),
    });
  } catch { return json({ error: "model_down" }, 502); }
  if (r.status === 429) return json({ error: "busy" }, 429);
  if (!r.ok) return json({ error: "model_down" }, 502);

  const out = await r.json();
  let answer = String(out?.choices?.[0]?.message?.content || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  if (!answer) return json({ error: "model_down" }, 502);

  const cited = [...new Set((answer.match(/\b(?:RAC|AVI|SSE|IOT|RLT)-\d{2}\b/g) || []))].filter((x) => idx.byCode.has(x));
  const sources = (cited.length ? cited : hits.slice(0, 3).map((p) => p.code))
    .map((code) => { const p = idx.byCode.get(code); return { code, title: p.title, country: p.country }; });
  return json({ answer, sources });
}
