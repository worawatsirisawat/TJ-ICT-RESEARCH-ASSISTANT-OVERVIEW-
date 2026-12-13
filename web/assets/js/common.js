// Shared helpers: data, language, browser frame, flags.
import { icon, mountIconDefs } from "./icons.js";
import * as sound from "./sound.js";
import { mountAmbient } from "./ambient.js";
export const T = {
  en: {
    aidaClear: "Clear chat history", aidaClearSure: "Tap again to erase", aidaSavedHere: "Your chat is saved only on this device.",
    rights: "© 2026 Mr. Worawat Sirisawat. All rights reserved. Data analysis and vibe coding by Mr. Worawat Sirisawat.",
    aquarium: "Aquarium", aqTitle: "Research Aquarium", aqLede: "Every fish is one project. Siamese fighting fish (betta) are projects from Thailand and koi are projects from Japan. The colour shows the topic, and similar projects swim together. Tap a fish to meet it.",
    aqBetta: "Betta: projects from Thailand (Thailand's national aquatic animal)", aqKoi: "Koi: projects from Japan (Japan's beloved koi)", aqBettaShort: "Betta, Thailand", aqKoiShort: "Koi, Japan",
    aqSearch: "Find a fish by title, code, student or school", aqFood: "Drop food", aqList: "List view", aqTank: "Tank view",
    aqCount: (n) => `${n} fish in the tank`, aqMatch: (n) => (n === 1 ? "1 fish found" : `${n} fish found`), aqCard: "Meet 128 project fish swimming by topic.",
    home: "Home", statusDone: "Done", statusCount: (p, q) => `${p} projects, ${q} posters`, internet: "Internet",
    gsearch: "Search all 128 projects", searchBtn: "Search", back: "Back", forward: "Forward",
    sound: "Sound", nowPlaying: "Now playing", ambName: "Nature ambience", ambSub: "Water, breeze and birds", ambOn: "Nature sounds", uiOn: "Click sounds",
    vol: "Volume", playAmb: "Play nature sounds", pauseAmb: "Pause nature sounds", soundNote: "Made live in your browser. Starts after your first tap or key press.",
    countTitle: "Fair countdown", countDays: (n) => (n === 1 ? "day to go" : "days to go"), countNow: "The fair is on now", countAfter: "Thank you for visiting TJ-SIF 2026",
    quick: "Quick links", featured: "Featured project", topics: "Topics", topicsNote: "Tap a topic to show only it on the map",
    askLede: "Not sure where to start? Ask AIDA in English, Thai or Japanese.", askOpen: "Open AIDA",
    heroTag: "128 projects, two countries, one map.", startMap: "Explore the map", credits: "Photos from Pixabay (Pixabay Content License).",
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
    aidaClear: "ลบประวัติแชต", aidaClearSure: "แตะอีกครั้งเพื่อลบ", aidaSavedHere: "ประวัติแชตบันทึกไว้ในเครื่องนี้เท่านั้น",
    rights: "© 2569 นายวรวรรธน์ ศิริสวัสดิ์ สงวนลิขสิทธิ์ วิเคราะห์ข้อมูลและ Vibe Coding โดย นายวรวรรธน์ ศิริสวัสดิ์",
    aquarium: "อควาเรียม", aqTitle: "อควาเรียมงานวิจัย", aqLede: "ปลาแต่ละตัวคือหนึ่งโครงงาน ปลากัดคือโครงงานจากไทย ปลาคาร์ปคือโครงงานจากญี่ปุ่น สีของปลาบอกหมวด และโครงงานที่คล้ายกันจะว่ายอยู่ด้วยกัน แตะปลาเพื่อทำความรู้จัก",
    aqBetta: "ปลากัด: โครงงานจากไทย (สัตว์น้ำประจำชาติไทย)", aqKoi: "ปลาคาร์ป (โค่ย): โครงงานจากญี่ปุ่น", aqBettaShort: "ปลากัด ไทย", aqKoiShort: "ปลาคาร์ป ญี่ปุ่น",
    aqSearch: "หาปลาจากชื่อเรื่อง รหัส นักเรียน หรือโรงเรียน", aqFood: "โปรยอาหาร", aqList: "ดูแบบรายการ", aqTank: "ดูแบบตู้ปลา",
    aqCount: (n) => `ปลาในตู้ ${n} ตัว`, aqMatch: (n) => `พบปลา ${n} ตัว`, aqCard: "พบปลา 128 ตัวจาก 128 โครงงาน ว่ายเป็นฝูงตามหมวด",
    home: "หน้าแรก", statusDone: "เสร็จสิ้น", statusCount: (p, q) => `${p} โครงงาน โปสเตอร์ ${q} เรื่อง`, internet: "อินเทอร์เน็ต",
    gsearch: "ค้นหาจากทั้ง 128 โครงงาน", searchBtn: "ค้นหา", back: "ย้อนกลับ", forward: "ไปข้างหน้า",
    sound: "เสียง", nowPlaying: "กำลังเล่น", ambName: "เสียงธรรมชาติ", ambSub: "สายน้ำ สายลม และนกร้อง", ambOn: "เสียงธรรมชาติ", uiOn: "เสียงคลิก",
    vol: "ระดับเสียง", playAmb: "เล่นเสียงธรรมชาติ", pauseAmb: "หยุดเสียงธรรมชาติ", soundNote: "สร้างเสียงสดในเบราว์เซอร์ เริ่มเล่นหลังแตะหรือกดปุ่มครั้งแรก",
    countTitle: "นับถอยหลังวันงาน", countDays: () => "วันก่อนเริ่มงาน", countNow: "งานกำลังจัดอยู่ตอนนี้", countAfter: "ขอบคุณที่มาร่วมงาน TJ-SIF 2026",
    quick: "ลิงก์ด่วน", featured: "โครงงานแนะนำ", topics: "หมวดโครงงาน", topicsNote: "แตะหมวดเพื่อแสดงเฉพาะหมวดนั้นบนแผนที่",
    askLede: "ไม่รู้จะเริ่มตรงไหน? ถาม AIDA ได้ทั้งภาษาไทย อังกฤษ และญี่ปุ่น", askOpen: "เปิด AIDA",
    heroTag: "128 โครงงาน สองประเทศ บนแผนที่เดียว", startMap: "สำรวจแผนที่", credits: "ภาพถ่ายจาก Pixabay (Pixabay Content License)",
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
    aidaClear: "チャット履歴を消去", aidaClearSure: "もう一度タップで消去", aidaSavedHere: "チャットはこの端末にだけ保存されます。",
    rights: "© 2026 Worawat Sirisawat（ワラワット・シリサワット）. All rights reserved. データ分析・バイブコーディング：Worawat Sirisawat",
    aquarium: "水族館", aqTitle: "研究アクアリウム", aqLede: "魚1匹が1つの研究です。ベタ（タイの国の水生動物）はタイの研究、錦鯉は日本の研究。色は分野を表し、似た研究どうしは一緒に泳ぎます。魚をタップすると紹介が開きます。",
    aqBetta: "ベタ：タイの研究（タイの国の水生動物）", aqKoi: "錦鯉：日本の研究（日本で愛される鯉）", aqBettaShort: "ベタ・タイ", aqKoiShort: "錦鯉・日本",
    aqSearch: "タイトル・番号・生徒・学校で魚を探す", aqFood: "えさをまく", aqList: "リスト表示", aqTank: "水槽表示",
    aqCount: (n) => `水槽の魚 ${n}匹`, aqMatch: (n) => `${n}匹見つかりました`, aqCard: "分野ごとに群れで泳ぐ128匹の研究の魚に会いに行こう。",
    home: "ホーム", statusDone: "完了", statusCount: (p, q) => `研究${p}件、ポスター${q}件`, internet: "インターネット",
    gsearch: "128件の研究をすべて検索", searchBtn: "検索", back: "戻る", forward: "進む",
    sound: "サウンド", nowPlaying: "再生中", ambName: "自然の音", ambSub: "水、そよ風、鳥のさえずり", ambOn: "自然の音", uiOn: "クリック音",
    vol: "音量", playAmb: "自然の音を再生", pauseAmb: "自然の音を停止", soundNote: "ブラウザ内でその場で生成。最初のタップかキー操作で鳴り始めます。",
    countTitle: "開催までのカウントダウン", countDays: () => "日後に開幕", countNow: "ただいま開催中", countAfter: "TJ-SIF 2026へのご来場ありがとうございました",
    quick: "クイックリンク", featured: "注目の研究", topics: "分野", topicsNote: "分野をタップするとマップにその分野だけ表示",
    askLede: "どこから見ればいいか迷ったら、AIDAに日本語・英語・タイ語で質問できます。", askOpen: "AIDAを開く",
    heroTag: "128の研究、ふたつの国、ひとつのマップ。", startMap: "マップを見る", credits: "写真：Pixabay（Pixabay Content License）",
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

// ---------- Frutiger Aero browser frame ----------
// Wraps the page's <main> in a Vista-style browser window with toolbar, tabs, gadgets and status bar.
export function frame(current, { bg = "water", crumb = "", wide = false } = {}) {
  mountIconDefs();
  if (wide) document.body.classList.add("wide");
  const main = document.querySelector("main");
  const desk = document.createElement("div"); desk.className = "desk";
  const crumbs = crumb ? ` <span aria-hidden="true">›</span> <b>${esc(crumb)}</b>` : "";
  const tab = (id, href, label, ic) => `<a class="tab t-${id}" href="${href}" ${current === id ? 'aria-current="page"' : ""}>${ic}<span class="tl">${esc(label)}</span></a>`;
  desk.innerHTML = `<a class="skip" href="#main">Skip to content</a>
  <div class="browser">
    <div class="titlebar"><img src="assets/img/tj_logo.png" alt=""><span class="ttl">${esc(document.title)}</span>
      <span class="winbtns" aria-hidden="true"><i><svg viewBox="0 0 10 10"><path d="M2 7h6" stroke="#23475f" stroke-width="2"/></svg></i><i><svg viewBox="0 0 10 10"><rect x="2" y="2" width="6" height="6" fill="none" stroke="#23475f" stroke-width="1.6"/></svg></i><i class="x"><svg viewBox="0 0 10 10"><path d="M2 2l6 6M8 2 2 8" stroke="#fff" stroke-width="2"/></svg></i></span></div>
    <div class="toolbar">
      <button class="roundbtn" type="button" data-nav="back" aria-label="${esc(t.back)}" data-tip="${esc(t.back)}">${icon("back")}</button>
      <button class="roundbtn sm" type="button" data-nav="fwd" aria-label="${esc(t.forward)}" data-tip="${esc(t.forward)}">${icon("fwd")}</button>
      <a class="roundbtn sm green" href="index.html" aria-label="${esc(t.home)}" data-tip="${esc(t.home)}">${icon("home", 18)}</a>
      <div class="address" aria-hidden="true">${icon("globe", 16)}<span>${esc(location.host || "tjsif-aida2026.pages.dev")}${crumbs}</span></div>
      <form class="gsearch" role="search" action="country.html"><input type="hidden" name="c" value="ALL">
        <label class="sr-only" for="gq">${esc(t.gsearch)}</label><input id="gq" name="q" type="search" placeholder="${esc(t.gsearch)}" enterkeyhint="search" autocomplete="off">
        <button type="submit" aria-label="${esc(t.searchBtn)}">${icon("search", 18)}</button></form>
      <div class="lang" role="group" aria-label="Language">${LANGS.map((l) => `<button type="button" data-l="${l}" aria-pressed="${l === lang}">${{ en: "EN", th: "ไทย", ja: "日本" }[l]}</button>`).join("")}</div>
    </div>
    <nav class="tabs" aria-label="Main">
      ${tab("home", "index.html", t.home, icon("home"))}${tab("map", "index.html#map", t.map, icon("map"))}
      ${tab("TH", "country.html?c=TH", t.thailand, FLAG.TH)}${tab("JP", "country.html?c=JP", t.japan, FLAG.JP)}
      ${tab("aquarium", "aquarium.html", t.aquarium, icon("fish"))}${tab("ask", "chat.html", "AIDA", icon("chat"))}
    </nav>
    <div class="viewport"><aside class="gadgets" aria-label="Gadgets"></aside></div>
    <div class="statusbar" role="contentinfo"><span>${icon("globe", 16)}${esc(t.statusDone)}</span><span class="mid" data-count></span>
      <span class="right"><span class="signal" aria-hidden="true"><i style="height:4px"></i><i style="height:7px"></i><i style="height:10px"></i><i style="height:12px"></i></span>${esc(t.internet)}</span></div>
  </div>`;
  document.body.prepend(desk);
  const vp = desk.querySelector(".viewport");
  main.id = "main"; vp.prepend(main);
  const foot = document.createElement("footer"); foot.className = "pagefoot";
  foot.innerHTML = `<span lang="en">${esc(T.en.footer)} ${esc(T.en.credits)} SDG icons © United Nations.</span><span lang="en">${esc(T.en.rights)}</span>`; // disclaimers always in English
  main.append(foot);
  document.body.insertAdjacentHTML("afterbegin", `<div class="desktop-bg" data-parallax="0.04" style="background-image:url('assets/img/bg/${bg === "hill" ? "hero-tree-hill-1280" : "water-sea-1280"}.webp')"></div>`);

  desk.querySelectorAll("[data-l]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.l)));
  const back = desk.querySelector('[data-nav="back"]'), fwd = desk.querySelector('[data-nav="fwd"]');
  if (history.length <= 1) back.disabled = true;
  back.addEventListener("click", () => history.back()); fwd.addEventListener("click", () => history.forward());
  gadgets(desk.querySelector(".gadgets"));
  loadData().then((d) => { desk.querySelector("[data-count]").textContent = t.statusCount(d.meta.total, d.meta.with_poster); });
  mountAmbient(document.body);
  return { main, vp };
}

function gadgets(el) {
  // 1. sound player
  const days = Math.ceil((Date.parse("2026-12-21T00:00:00+07:00") - Date.now()) / 864e5);
  const after = Date.now() > Date.parse("2026-12-24T00:00:00+07:00");
  const countBody = after ? `<div class="lbl">${esc(t.countAfter)}</div>`
    : days <= 0 ? `<div><div class="big" style="font-size:22px">${esc(t.countNow)}</div><div class="lbl">${esc(t.dates)}</div></div>`
    : `<div><span class="big">${days}</span> <span class="lbl">${esc(t.countDays(days))}</span><div class="lbl">${esc(t.dates)}</div></div>`;
  el.innerHTML = `
  <section class="pane gadget"><h2 class="pane-title">${icon("note")}${esc(t.sound)}</h2><div class="pane-body">
    <div class="np"><span class="disc">${icon("disc")}</span><div><small>${esc(t.nowPlaying)}</small><b>${esc(t.ambName)}</b><small>${esc(t.ambSub)}</small></div>
      <span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div>
    <div class="srow"><button class="roundbtn sm" type="button" data-amb aria-pressed="false"></button>
      <label><span class="sr-only">${esc(t.ambOn)} ${esc(t.vol)}</span><input type="range" min="0" max="1" step="0.05" data-ambvol></label></div>
    <div class="srow"><label><input type="checkbox" data-ui> ${esc(t.uiOn)}</label><input type="range" min="0" max="1" step="0.05" data-uivol aria-label="${esc(t.uiOn)} ${esc(t.vol)}"></div>
    <p class="gnote">${esc(t.soundNote)}</p></div></section>
  <section class="pane gadget"><h2 class="pane-title">${icon("sun")}${esc(t.countTitle)}</h2><div class="pane-body">
    <div class="count">${icon("sun")}${countBody}</div><div class="lbl" style="margin-top:6px;font-size:12.5px;color:var(--ink-soft)">${esc(t.venue)}</div><div class="count-pic" role="img" aria-label=""></div></div></section>
  <section class="pane gadget"><h2 class="pane-title">${icon("leaf")}${esc(t.quick)}</h2>
    <ul class="qlinks"><li><a href="index.html#map">${icon("map")}${esc(t.map)}</a></li><li><a href="country.html?c=TH">${FLAG.TH}${esc(t.exploreTH)}</a></li>
      <li><a href="country.html?c=JP">${FLAG.JP}${esc(t.exploreJP)}</a></li><li><a href="aquarium.html">${icon("fish")}${esc(t.aqTitle)}</a></li><li><a href="chat.html">${icon("chat")}${esc(t.ask)}</a></li></ul></section>`;
  const amb = el.querySelector("[data-amb]"), disc = el.querySelector(".disc"), eq = el.querySelector(".eq");
  const ambVol = el.querySelector("[data-ambvol]"), ui = el.querySelector("[data-ui]"), uiVol = el.querySelector("[data-uivol]");
  const paint = () => {
    const on = sound.ambientPlaying();
    amb.innerHTML = on ? `<svg class="ico" viewBox="0 0 32 32" aria-hidden="true"><rect x="9" y="8" width="5" height="16" rx="1" fill="#fff"/><rect x="18" y="8" width="5" height="16" rx="1" fill="#fff"/></svg>`
      : `<svg class="ico" viewBox="0 0 32 32" aria-hidden="true"><path d="M11 7l15 9-15 9z" fill="#fff"/></svg>`;
    amb.setAttribute("aria-pressed", on); amb.setAttribute("aria-label", on ? t.pauseAmb : t.playAmb); amb.dataset.tip = on ? t.pauseAmb : t.playAmb;
    const playing = sound.ambientPlaying(); disc.classList.toggle("on", playing); eq.classList.toggle("on", playing);
    ambVol.value = sound.prefs.ambVol; ui.checked = sound.prefs.ui; uiVol.value = sound.prefs.uiVol;
  };
  amb.addEventListener("click", () => sound.setAmbient(!sound.ambientPlaying()));
  ambVol.addEventListener("input", () => sound.setAmbVol(+ambVol.value));
  ui.addEventListener("change", () => sound.setUi(ui.checked));
  uiVol.addEventListener("input", () => sound.setUiVol(+uiVol.value));
  sound.onChange(paint); paint();
}
export { sound };
