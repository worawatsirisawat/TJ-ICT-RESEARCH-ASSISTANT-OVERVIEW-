// AIDA chat: Cloudflare Pages Function at /api/chat
// - GET  /api/chat?d=<deviceId>  -> { left, limit }
// - POST /api/chat { d, q, history?, lang? } -> { answer, sources, left, limit }
// Finds the projects that best match the question (BM25 over data/aida.json),
// then asks Typhoon to answer from those projects only.
// Secrets/bindings (set in the Cloudflare dashboard, never in code):
//   TYPHOON_API_KEY (secret), AIDA_KV (KV namespace)
// Optional vars: TYPHOON_URL, TYPHOON_MODEL, DAILY_PER_DEVICE (20), DAILY_PER_IP (300), DAILY_GLOBAL (1000)

import { buildIndex, search } from "../_lib/search.js";

let INDEX = null; // cached per worker instance

// ---------- helpers ----------
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

const bangkokDay = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const num = (v, d) => (Number.isFinite(+v) && +v > 0 ? +v : d);
const okDevice = (d) => typeof d === "string" && /^[a-z0-9-]{16,64}$/i.test(d);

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

// ---------- rate limit ----------
async function counts(env, day, device, ip) {
  const [d, i, g] = await Promise.all([
    env.AIDA_KV.get(`d:${day}:${device}`), env.AIDA_KV.get(`i:${day}:${ip}`), env.AIDA_KV.get(`g:${day}`),
  ]);
  return { d: +d || 0, i: +i || 0, g: +g || 0 };
}
async function bump(env, day, device, ip, c) {
  const ttl = { expirationTtl: 60 * 60 * 48 };
  await Promise.all([
    env.AIDA_KV.put(`d:${day}:${device}`, String(c.d + 1), ttl),
    env.AIDA_KV.put(`i:${day}:${ip}`, String(c.i + 1), ttl),
    env.AIDA_KV.put(`g:${day}`, String(c.g + 1), ttl),
  ]);
}

// ---------- handlers ----------
export async function onRequestGet({ request, env }) {
  const device = new URL(request.url).searchParams.get("d");
  const limit = num(env.DAILY_PER_DEVICE, 20);
  if (!okDevice(device) || !env.AIDA_KV) return json({ left: limit, limit });
  const ip = request.headers.get("cf-connecting-ip") || "local";
  const c = await counts(env, bangkokDay(), device, ip);
  return json({ left: Math.max(0, limit - c.d), limit });
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  if (!env.TYPHOON_API_KEY || !env.AIDA_KV) return json({ error: "setup" }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ error: "bad_request" }, 400); }
  const device = body.d, q = String(body.q || "").trim().slice(0, 500);
  const lang = ["en", "th", "ja"].includes(body.lang) ? body.lang : "en";
  if (!okDevice(device) || !q) return json({ error: "bad_request" }, 400);

  const limit = num(env.DAILY_PER_DEVICE, 20);
  const day = bangkokDay(), ip = request.headers.get("cf-connecting-ip") || "local";
  const c = await counts(env, day, device, ip);
  if (c.d >= limit) return json({ error: "device_limit", left: 0, limit }, 429);
  if (c.i >= num(env.DAILY_PER_IP, 300) || c.g >= num(env.DAILY_GLOBAL, 1000)) return json({ error: "busy", left: limit - c.d, limit }, 429);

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
  } catch { return json({ error: "model_down", left: limit - c.d, limit }, 502); }
  if (r.status === 429) return json({ error: "busy", left: limit - c.d, limit }, 429);
  if (!r.ok) return json({ error: "model_down", left: limit - c.d, limit }, 502);

  const out = await r.json();
  let answer = String(out?.choices?.[0]?.message?.content || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  if (!answer) return json({ error: "model_down", left: limit - c.d, limit }, 502);

  await bump(env, day, device, ip, c); // count only questions that got an answer
  const cited = [...new Set((answer.match(/\b(?:RAC|AVI|SSE|IOT|RLT)-\d{2}\b/g) || []))].filter((x) => idx.byCode.has(x));
  const sources = (cited.length ? cited : hits.slice(0, 3).map((p) => p.code))
    .map((code) => { const p = idx.byCode.get(code); return { code, title: p.title, country: p.country }; });
  return json({ answer, sources, left: Math.max(0, limit - c.d - 1), limit });
}
