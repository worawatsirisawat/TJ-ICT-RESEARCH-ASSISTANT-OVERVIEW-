// Shared helpers: data, language, top bar, flags.
export const T = {
  en: {
    aidaTitle: "Ask AIDA", aidaLede: "AIDA is the fair's research assistant. Ask about any of the 128 projects and it answers from their abstracts, with links to each project.",
    aidaHello: "Hi! I'm AIDA. Ask me about the projects at TJ-SIF 2026, for example a topic, a school or a project code.",
    aidaTry: "Try asking", aidaStarters: ["Which projects use AI for health?", "Show me projects about agriculture", "Compare the seizure detection projects"],
    aidaPlaceholder: "Type your question", aidaSend: "Send", aidaThinking: "AIDA is reading the abstracts…",
    aidaLeft: (n, m) => `${n} of ${m} questions left today`, aidaSources: "Projects in this answer",
    aidaNote: "AIDA answers from the abstracts only and can make mistakes. Check the project page before you quote it.",
    aidaErr: { device_limit: "You've used all your questions for today. You can ask again tomorrow.", busy: "AIDA is busy right now. Wait a minute and send your question again.", model_down: "AIDA couldn't reach its language model. Send your question again in a moment.", setup: "AIDA isn't switched on yet on this site.", offline: "No connection. Check your internet and send again.", bad_request: "That question couldn't be sent. Try typing it again.", origin: "AIDA only works on the fair website." },
    aidaNew: "New chat",
    brand: "TJ-SIF 2026 Research Map", map: "Map", thailand: "Thailand", japan: "Japan", ask: "Ask AIDA",
    heroTitle: "Thailand–Japan Student ICT Fair 2026",
    heroLede: "128 student projects from Thailand and Japan. Explore them on the map, open any poster, and read the abstract and full paper.",
    dates: "21–23 December 2026", venue: "Princess Chulabhorn Science High School Buriram",
    exploreTH: "Thai projects", exploreJP: "Japanese projects",
    mapTitle: "Projects on the map", mapNote: "Each bubble is one project. Projects with similar topics sit close together. Tap a bubble to preview it.",
    projects: "projects", openProject: "Open project", openGallery: "See all posters",
    countryLede: n => `${n} projects, grouped by topic. Tap a poster to view it full screen.`,
    search: "Search title, code, student, advisor or school", allSchools: "All schools", allTopics: "All topics",
    showing: (n, t) => `Showing ${n} of ${t}`, noMatch: "No project matches. Clear the search or turn a topic back on.",
    clear: "Clear search",
    viewDetails: "View details", tabAbstract: "Abstract", tabPaper: "Full paper", tabPoster: "Poster",
    summary: "In short", original: "Original abstract", keywords: "Keywords",
    students: "Students", advisors: "Advisors", school: "School", email: "Contact",
    page: "Abstract Book page", download: "Download PDF", openNew: "Open in new tab", loading: "Loading…",
    related: "Similar projects", backTo: c => `Back to ${c}`, pages: n => `${n} pages`, tapZoom: "Tap the poster to zoom",
    notFound: "This project code was not found.", dragHint: "Drag the island to turn it", statProjects: "Projects", statPosters: "Posters", statPapers: "Full papers", footer: "Data from the TJ-SIF 2026 Abstract Book and full papers.",
  },
  th: {
    aidaTitle: "ถาม AIDA", aidaLede: "AIDA คือผู้ช่วยวิจัยของงาน ถามเรื่องโครงงานไหนก็ได้จาก 128 เรื่อง AIDA จะตอบจาก abstract และลิงก์ไปที่หน้าโครงงานให้",
    aidaHello: "สวัสดี! เราคือ AIDA ถามเรื่องโครงงานในงาน TJ-SIF 2026 ได้เลย เช่น หัวข้อที่สนใจ ชื่อโรงเรียน หรือรหัสโครงงาน",
    aidaTry: "ลองถามแบบนี้", aidaStarters: ["มีโครงงานไหนใช้ AI ด้านสุขภาพบ้าง", "โครงงานเกี่ยวกับการเกษตรมีอะไรบ้าง", "เปรียบเทียบโครงงานตรวจจับอาการลมชัก"],
    aidaPlaceholder: "พิมพ์คำถาม", aidaSend: "ส่ง", aidaThinking: "AIDA กำลังอ่าน abstract…",
    aidaLeft: (n, m) => `วันนี้ถามได้อีก ${n} จาก ${m} คำถาม`, aidaSources: "โครงงานในคำตอบนี้",
    aidaNote: "AIDA ตอบจาก abstract เท่านั้นและอาจผิดพลาดได้ ตรวจสอบที่หน้าโครงงานก่อนนำไปอ้างอิง",
    aidaErr: { device_limit: "วันนี้ใช้คำถามครบแล้ว พรุ่งนี้ถามใหม่ได้", busy: "ตอนนี้ AIDA มีคนใช้เยอะ รอสักครู่แล้วส่งคำถามอีกครั้ง", model_down: "AIDA ติดต่อโมเดลภาษาไม่ได้ ลองส่งคำถามอีกครั้งในอีกสักครู่", setup: "เว็บนี้ยังไม่ได้เปิดใช้ AIDA", offline: "ไม่มีอินเทอร์เน็ต ตรวจการเชื่อมต่อแล้วส่งอีกครั้ง", bad_request: "ส่งคำถามนี้ไม่ได้ ลองพิมพ์ใหม่อีกครั้ง", origin: "AIDA ใช้ได้เฉพาะบนเว็บของงานเท่านั้น" },
    aidaNew: "เริ่มแชตใหม่",
    brand: "แผนที่โครงงาน TJ-SIF 2026", map: "แผนที่", thailand: "ไทย", japan: "ญี่ปุ่น", ask: "ถาม AIDA",
    heroTitle: "Thailand–Japan Student ICT Fair 2026",
    heroLede: "โครงงานนักเรียน 128 เรื่องจากไทยและญี่ปุ่น สำรวจบนแผนที่ เปิดดูโปสเตอร์ และอ่าน abstract กับ full paper ได้ทุกเรื่อง",
    dates: "21–23 ธันวาคม 2569", venue: "โรงเรียนวิทยาศาสตร์จุฬาภรณราชวิทยาลัย บุรีรัมย์",
    exploreTH: "โครงงานไทย", exploreJP: "โครงงานญี่ปุ่น",
    mapTitle: "โครงงานบนแผนที่", mapNote: "ฟองแต่ละลูกคือหนึ่งโครงงาน เรื่องที่หัวข้อใกล้กันจะอยู่ใกล้กัน แตะฟองเพื่อดูตัวอย่าง",
    projects: "โครงงาน", openProject: "เปิดโครงงาน", openGallery: "ดูโปสเตอร์ทั้งหมด",
    countryLede: n => `${n} โครงงาน จัดตามหมวด แตะโปสเตอร์เพื่อดูเต็มจอ`,
    search: "ค้นหาชื่อเรื่อง รหัส นักเรียน ครูที่ปรึกษา หรือโรงเรียน", allSchools: "ทุกโรงเรียน", allTopics: "ทุกหมวด",
    showing: (n, t) => `แสดง ${n} จาก ${t}`, noMatch: "ไม่พบโครงงานที่ตรงกัน ลองล้างคำค้นหรือเปิดหมวดกลับมา",
    clear: "ล้างคำค้น",
    viewDetails: "ดูรายละเอียด", tabAbstract: "Abstract", tabPaper: "Full paper", tabPoster: "โปสเตอร์",
    summary: "สรุปสั้น", original: "Abstract ต้นฉบับ", keywords: "คำสำคัญ",
    students: "นักเรียน", advisors: "ครูที่ปรึกษา", school: "สถานศึกษา", email: "ติดต่อ",
    page: "หน้าในเล่ม Abstract", download: "ดาวน์โหลด PDF", openNew: "เปิดในแท็บใหม่", loading: "กำลังโหลด…",
    related: "โครงงานที่คล้ายกัน", backTo: c => `กลับไปหน้า${c}`, pages: n => `${n} หน้า`, tapZoom: "แตะโปสเตอร์เพื่อซูม",
    notFound: "ไม่พบรหัสโครงงานนี้", dragHint: "ลากเกาะเพื่อหมุนดู", statProjects: "โครงงาน", statPosters: "โปสเตอร์", statPapers: "Full paper", footer: "ข้อมูลจากเล่ม Abstract และ Full paper ของงาน TJ-SIF 2026",
  },
  ja: {
    aidaTitle: "AIDAに質問", aidaLede: "AIDAはこのフェアの研究アシスタントです。128件のプロジェクトについて質問すると、アブストラクトをもとに答え、各プロジェクトへのリンクを示します。",
    aidaHello: "こんにちは、AIDAです。TJ-SIF 2026のプロジェクトについて、テーマや学校名、プロジェクトコードなどで質問してください。",
    aidaTry: "質問の例", aidaStarters: ["AIを健康に使っているプロジェクトは？", "農業に関するプロジェクトを教えて", "てんかん発作検知のプロジェクトを比べて"],
    aidaPlaceholder: "質問を入力", aidaSend: "送信", aidaThinking: "AIDAがアブストラクトを読んでいます…",
    aidaLeft: (n, m) => `今日の残り：${m}問中${n}問`, aidaSources: "この回答のプロジェクト",
    aidaNote: "AIDAはアブストラクトだけをもとに答えるため、誤りがあることもあります。引用する前にプロジェクトページで確認してください。",
    aidaErr: { device_limit: "今日の質問回数を使い切りました。明日また質問できます。", busy: "ただいま混み合っています。少し待ってからもう一度送信してください。", model_down: "AIDAが言語モデルに接続できませんでした。少し待ってからもう一度送信してください。", setup: "このサイトではまだAIDAが有効になっていません。", offline: "インターネットに接続されていません。接続を確認してもう一度送信してください。", bad_request: "この質問は送信できませんでした。もう一度入力してください。", origin: "AIDAはフェアのサイトでのみ使えます。" },
    aidaNew: "新しいチャット",
    brand: "TJ-SIF 2026 研究マップ", map: "マップ", thailand: "タイ", japan: "日本", ask: "AIDAに質問",
    heroTitle: "Thailand–Japan Student ICT Fair 2026",
    heroLede: "タイと日本の生徒による128の研究。マップで探し、ポスターを開き、要旨と論文を読めます。",
    dates: "2026年12月21日〜23日", venue: "チュラポーン王女科学高校ブリーラム校",
    exploreTH: "タイの研究", exploreJP: "日本の研究",
    mapTitle: "マップで見る研究", mapNote: "泡ひとつがひとつの研究です。テーマが近い研究は近くに並びます。泡をタップしてプレビュー。",
    projects: "件", openProject: "研究を開く", openGallery: "ポスター一覧",
    countryLede: n => `${n}件の研究を分野別に掲載。ポスターをタップすると全画面で見られます。`,
    search: "タイトル・番号・生徒・指導教員・学校で検索", allSchools: "すべての学校", allTopics: "すべての分野",
    showing: (n, t) => `${t}件中${n}件を表示`, noMatch: "該当する研究がありません。検索語を消すか、分野を戻してください。",
    clear: "検索を消す",
    viewDetails: "詳細を見る", tabAbstract: "要旨", tabPaper: "論文", tabPoster: "ポスター",
    summary: "やさしい要約", original: "要旨（原文）", keywords: "キーワード",
    students: "生徒", advisors: "指導教員", school: "学校", email: "連絡先",
    page: "要旨集のページ", download: "PDFをダウンロード", openNew: "新しいタブで開く", loading: "読み込み中…",
    related: "似ている研究", backTo: c => `${c}に戻る`, pages: n => `${n}ページ`, tapZoom: "ポスターをタップして拡大",
    notFound: "この研究番号は見つかりません。", dragHint: "島をドラッグして回せます", statProjects: "研究", statPosters: "ポスター", statPapers: "論文", footer: "データはTJ-SIF 2026の要旨集と論文集によります。",
  },
};

const LANGS = ["en", "th", "ja"];
export function getLang() {
  const q = new URLSearchParams(location.search).get("lang");
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem("tjsif-lang"); if (LANGS.includes(s)) return s; } catch (e) {}
  const nav = (navigator.language || "en").slice(0, 2);
  return LANGS.includes(nav) ? nav : "en";
}
export const lang = getLang();
export const t = T[lang];
document.documentElement.lang = lang;

export function setLang(l) {
  try { localStorage.setItem("tjsif-lang", l); } catch (e) {}
  const u = new URL(location.href); u.searchParams.delete("lang"); location.href = u.toString();
}

let _data;
export async function loadData() {
  if (!_data) _data = fetch("data/projects.json").then(r => r.json());
  return _data;
}
export const secName = (s) => s[lang] || s.en;
export const countryName = (c) => (c === "TH" ? t.thailand : t.japan);

export const FLAG = {
  TH: `<svg class="flag" viewBox="0 0 9 6" aria-hidden="true"><rect width="9" height="6" fill="#A51931"/><rect y="1" width="9" height="4" fill="#F4F5F8"/><rect y="2" width="9" height="2" fill="#2D2A4A"/></svg>`,
  JP: `<svg class="flag" viewBox="0 0 9 6" aria-hidden="true"><rect width="9" height="6" fill="#fff"/><circle cx="4.5" cy="3" r="1.8" fill="#BC002D"/></svg>`,
};

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function topbar(current) {
  const el = document.querySelector("[data-topbar]");
  if (!el) return;
  el.className = "topbar";
  el.innerHTML = `<div class="wrap"><div class="bar glass">
    <a class="brand" href="index.html"><img src="assets/img/tj_logo.png" alt="TJ-SIF 2026"><span>${esc(t.brand)}</span></a>
    <nav aria-label="Main">
      <a class="navlink optional" href="index.html#map" ${current === "map" ? 'aria-current="page"' : ""}>${esc(t.map)}</a>
      <a class="navlink" href="country.html?c=TH" ${current === "TH" ? 'aria-current="page"' : ""}>${esc(t.thailand)}</a>
      <a class="navlink" href="country.html?c=JP" ${current === "JP" ? 'aria-current="page"' : ""}>${esc(t.japan)}</a>
      <a class="navlink ask" href="chat.html" ${current === "ask" ? 'aria-current="page"' : ""}>AIDA</a>
      <div class="lang" role="group" aria-label="Language">
        ${LANGS.map((l) => `<button type="button" data-l="${l}" aria-pressed="${l === lang}">${{ en: "EN", th: "ไทย", ja: "日本" }[l]}</button>`).join("")}
      </div>
    </nav></div></div>`;
  el.querySelectorAll("[data-l]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.l)));
}

export function footer() {
  const el = document.querySelector("[data-footer]");
  if (el) el.innerHTML = `<div class="wrap"><span>${esc(t.footer)}</span><span>Thailand–Japan Student ICT Fair 2026, PCSHS Buriram</span></div>`;
}

// Turn effects down on slow or data-saving devices.
(function lowfx() {
  const c = navigator.connection || {};
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3 || c.saveData;
  if (weak) document.documentElement.classList.add("lowfx");
})();

export function posterSize(img) { // size of the full WebP, for the zoom viewer
  const fw = Math.min(2400, img.w); return { w: fw, h: Math.round(img.h * fw / img.w) };
}
