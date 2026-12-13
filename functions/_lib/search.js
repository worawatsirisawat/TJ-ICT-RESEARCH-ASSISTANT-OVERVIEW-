// Search over data/aida.json: BM25 with words for English and character pairs for Thai/Japanese.
import { expand } from "./synonyms.js";
const TOP_K = 6;
// ---------- search ----------
const STOP = new Set("a an the and or of to in on for with by from is are was were be this that these those it its as at we our you your how what which who whom whose why when where do does did can could would should about into using use used based project projects study system there their them they any some more most than then also not no yes".split(" "));

// Question words that say nothing about the topic.
const STOP_PHRASES = /โครงงาน|โปรเจกต์|โปรเจค|เกี่ยวกับ|เรื่อง|อะไร|บ้าง|ไหน|มี|ที่|ของ|และ|หรือ|ช่วย|แนะนำ|ครับ|ค่ะ|คะ|หน่อย|อยาก|รู้|ให้|กับ|ใน|การ|ความ|ได้|ไหม|プロジェクト|研究|について|ありますか|ある|教えて|ください|どんな|ですか|です|ます|もの|こと|[のはがをにでとへもや]/g;

export function tokens(text, query = false) {
  let s = String(text || "").toLowerCase();
  if (query) s = s.replace(STOP_PHRASES, " ");
  const out = [];
  for (const w of s.match(/[a-z0-9]+(?:[-'][a-z0-9]+)*/g) || []) {
    if (w.length > 1 && !STOP.has(w)) out.push(w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w);
  }
  // Thai and Japanese have no spaces: use overlapping character pairs.
  for (const run of s.match(/[฀-๿぀-ヿ一-鿿]+/g) || []) {
    if (run.length === 1) out.push(run);
    for (let i = 0; i + 1 < run.length; i++) out.push(run.slice(i, i + 2));
  }
  return out;
}

export function buildIndex(data) {
  const docs = data.projects.map((p) => {
    const text = [
      p.code, p.title, p.title, p.title, p.keywords.join(" "), p.keywords.join(" "), p.section,
      p.students.join(" "), p.advisors.join(" "), p.school,
      p.summary.en, p.summary.th, p.summary.ja, p.abstract,
    ].join(" \n ");
    const tf = new Map();
    const tk = tokens(text);
    for (const w of tk) tf.set(w, (tf.get(w) || 0) + 1);
    return { p, tf, len: tk.length };
  });
  const df = new Map();
  for (const d of docs) for (const w of d.tf.keys()) df.set(w, (df.get(w) || 0) + 1);
  const avg = docs.reduce((a, d) => a + d.len, 0) / docs.length;
  return { data, docs, df, avg, byCode: new Map(data.projects.map((p) => [p.code, p])) };
}

export function search(idx, query, k = TOP_K, carry = []) {
  const q = [...new Set(tokens(expand(query), true))];
  const N = idx.docs.length, k1 = 1.4, b = 0.7;
  const scored = idx.docs.map((d) => {
    let s = 0;
    for (const w of q) {
      const f = d.tf.get(w); if (!f) continue;
      const n = idx.df.get(w);
      s += (/^[a-z0-9]/.test(w) ? 1 : 0.5) * Math.log(1 + (N - n + 0.5) / (n + 0.5)) * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / idx.avg));
    }
    return { p: d.p, s };
  }).filter((x) => x.s > 0).sort((a, c) => c.s - a.s);
  // Project codes typed in the question always come first.
  const named = (query.toUpperCase().match(/\b(RAC|AVI|SSE|IOT|RLT)\s*-?\s*(\d{1,2})\b/g) || [])
    .map((c) => c.replace(/\s*-?\s*(\d+)$/, (_, n) => "-" + n.padStart(2, "0")).replace(/\s+/g, ""))
    .map((c) => idx.byCode.get(c)).filter(Boolean);
  const seen = new Set(); const out = [];
  const prev = carry.map((c) => idx.byCode.get(c)).filter(Boolean);
  for (const p of [...named, ...prev, ...scored.map((x) => x.p)]) { if (!seen.has(p.code)) { seen.add(p.code); out.push(p); } if (out.length >= k) break; }
  return out;
}

