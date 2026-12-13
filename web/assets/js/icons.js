// Original glossy icon set (Vista-era style, drawn for this site). One shared <defs> block, small inline SVGs.
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <linearGradient id="ig-blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe6ff"/><stop offset=".5" stop-color="#1aa3ec"/><stop offset="1" stop-color="#0068b8"/></linearGradient>
  <linearGradient id="ig-green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9f59a"/><stop offset=".5" stop-color="#4fbf4a"/><stop offset="1" stop-color="#1f8a3a"/></linearGradient>
  <linearGradient id="ig-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6b0"/><stop offset=".55" stop-color="#ffc21a"/><stop offset="1" stop-color="#f08a00"/></linearGradient>
  <linearGradient id="ig-white" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe6f6"/></linearGradient>
  <linearGradient id="ig-orange" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd7a0"/><stop offset=".55" stop-color="#ff8f2e"/><stop offset="1" stop-color="#d8600e"/></linearGradient>
  <linearGradient id="ig-shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="ig-globe" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#bff3ff"/><stop offset=".45" stop-color="#22a6ee"/><stop offset="1" stop-color="#0a4f9c"/></radialGradient>
  <radialGradient id="ig-disc" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".2" stop-color="#e8f2fa"/><stop offset=".55" stop-color="#bcd7ee"/><stop offset=".8" stop-color="#e9f7ff"/><stop offset="1" stop-color="#9ec3e2"/></radialGradient>
</defs></svg>`;

const P = {
  home: `<path d="M16 4 3 15h4v12h7v-8h4v8h7V15h4z" fill="url(#ig-orange)" stroke="#a9480a" stroke-width="1" stroke-linejoin="round"/><path d="M16 6 6 14.5h3v-1L16 8l7 5.5v1h3z" fill="url(#ig-shine)" opacity=".7"/>`,
  globe: `<circle cx="16" cy="16" r="13" fill="url(#ig-globe)" stroke="#0a4f9c"/><path d="M9 9c3 1 4 4 2 6s1 5 3 6-1 4-3 4M20 5c-1 3 2 4 4 4s3 3 1 5 0 5 2 6" fill="none" stroke="#7fe08a" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="13" cy="9" rx="8" ry="4" fill="url(#ig-shine)" opacity=".75"/>`,
  map: `<path d="M4 7l8-3 8 3 8-3v21l-8 3-8-3-8 3z" fill="url(#ig-white)" stroke="#5a8fbf" stroke-linejoin="round"/><path d="M12 4v21M20 7v21" stroke="#9cc0dd"/><path d="M16 9c-3 0-5 2-5 5 0 4 5 9 5 9s5-5 5-9c0-3-2-5-5-5z" fill="#e8343f" stroke="#a3121b"/><circle cx="16" cy="14" r="2" fill="#fff"/>`,
  chat: `<path d="M5 6h22a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H14l-6 5v-5H5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z" fill="url(#ig-green)" stroke="#1f7a33" stroke-linejoin="round"/><circle cx="10" cy="14.5" r="1.8" fill="#fff"/><circle cx="16" cy="14.5" r="1.8" fill="#fff"/><circle cx="22" cy="14.5" r="1.8" fill="#fff"/><path d="M5 7h22a2 2 0 0 1 2 2v3H3V9a2 2 0 0 1 2-2z" fill="url(#ig-shine)" opacity=".6"/>`,
  search: `<circle cx="13" cy="13" r="8" fill="url(#ig-white)" stroke="#2a6fb0" stroke-width="2.4"/><path d="M19 19l8 8" stroke="#2a6fb0" stroke-width="4" stroke-linecap="round"/><ellipse cx="11" cy="10" rx="4" ry="2.4" fill="#fff"/>`,
  back: `<path d="M20 7 11 16l9 9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  fwd: `<path d="M12 7l9 9-9 9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  sun: `<g stroke="#f5a300" stroke-width="2.4" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M16 2.5v4" transform="rotate(${a} 16 16)"/>`).join("")}</g><circle cx="16" cy="16" r="8" fill="url(#ig-sun)" stroke="#e08a00"/><ellipse cx="14" cy="12.5" rx="4.5" ry="2.6" fill="#fff" opacity=".7"/>`,
  leaf: `<path d="M27 4C13 4 5 11 5 21c0 3 1 5 2 7 2-6 7-11 13-14-5 4-9 8-11 14 12 2 20-8 18-24z" fill="url(#ig-green)" stroke="#1f7a33" stroke-linejoin="round"/><path d="M24 6c-8 1-14 5-16 11" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7" stroke-linecap="round"/>`,
  star: `<path d="M16 3l3.9 8 8.6 1.2-6.3 6 1.6 8.6L16 22.7 8.2 26.8 9.8 18.2 3.5 12.2 12.1 11z" fill="url(#ig-sun)" stroke="#c97a00" stroke-linejoin="round"/><path d="M16 6l2.7 5.6H13.3z" fill="#fff" opacity=".7"/>`,
  photo: `<rect x="3" y="7" width="26" height="19" rx="3" fill="url(#ig-blue)" stroke="#0a5aa6"/><path d="M11 7l2-3h6l2 3" fill="url(#ig-blue)" stroke="#0a5aa6" stroke-linejoin="round"/><circle cx="16" cy="16.5" r="6" fill="#dff4ff" stroke="#0a5aa6"/><circle cx="16" cy="16.5" r="3.4" fill="#0a5aa6"/><circle cx="14.6" cy="15.2" r="1.1" fill="#fff"/><rect x="4" y="8" width="24" height="5" rx="2" fill="url(#ig-shine)" opacity=".5"/>`,
  note: `<path d="M12 6l14-3v18" fill="none" stroke="#1a7fd4" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="9" cy="24" rx="5" ry="4" fill="url(#ig-blue)" stroke="#0a5aa6"/><ellipse cx="22" cy="21" rx="5" ry="4" fill="url(#ig-blue)" stroke="#0a5aa6"/><path d="M12 6v18" stroke="#1a7fd4" stroke-width="2.6"/>`,
  disc: `<circle cx="16" cy="16" r="13.5" fill="url(#ig-disc)" stroke="#86a9c8"/><circle cx="16" cy="16" r="4.5" fill="#fff" stroke="#86a9c8"/><circle cx="16" cy="16" r="1.6" fill="#86a9c8"/><path d="M7 9a12 12 0 0 1 9-5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M22 26a12 12 0 0 0 5-7" stroke="#c6f3ff" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  speaker: `<path d="M4 12h5l7-6v20l-7-6H4z" fill="url(#ig-white)" stroke="#3b6f9c" stroke-linejoin="round"/><path d="M20 11a7 7 0 0 1 0 10M23 8a11 11 0 0 1 0 16" fill="none" stroke="#1a8fe0" stroke-width="2.4" stroke-linecap="round"/>`,
  mute: `<path d="M4 12h5l7-6v20l-7-6H4z" fill="url(#ig-white)" stroke="#3b6f9c" stroke-linejoin="round"/><path d="M20 12l7 8M27 12l-7 8" stroke="#d9343f" stroke-width="2.6" stroke-linecap="round"/>`,
  link: `<path d="M13 19l6-6" stroke="#0a5aa6" stroke-width="2.4" stroke-linecap="round"/><path d="M15 9l3-3a5 5 0 0 1 7 7l-3 3M17 23l-3 3a5 5 0 0 1-7-7l3-3" fill="none" stroke="url(#ig-blue)" stroke-width="4" stroke-linecap="round"/>`,
  poster: `<rect x="6" y="3" width="20" height="26" rx="2" fill="url(#ig-white)" stroke="#5a8fbf"/><rect x="9" y="6" width="14" height="9" rx="1" fill="url(#ig-blue)"/><path d="M9 18h14M9 21h14M9 24h9" stroke="#9cc0dd" stroke-width="1.8" stroke-linecap="round"/><path d="M10 13l3-3 3 2 3-3 4 4" fill="none" stroke="#bff3ff" stroke-width="1.4"/>`,
  fish: `<path d="M3 16c4-6 10-8 15-8 5 0 8 3 9 8-1 5-4 8-9 8-5 0-11-2-15-8z" fill="url(#ig-orange)" stroke="#b5520a" stroke-linejoin="round"/><path d="M3 16 0 10v12z" fill="url(#ig-orange)" stroke="#b5520a" stroke-linejoin="round"/><path d="M14 9c2 4 2 10 0 14" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/><circle cx="22" cy="14" r="1.8" fill="#06223b"/><path d="M8 13c4-3 9-4 14-3" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7" stroke-linecap="round"/><circle cx="29" cy="7" r="2" fill="#bff3ff" stroke="#5fb8e0"/><circle cx="27" cy="3" r="1.2" fill="#bff3ff" stroke="#5fb8e0"/>`,
  rss: `<rect x="3" y="3" width="26" height="26" rx="6" fill="url(#ig-orange)" stroke="#b5520a"/><circle cx="10" cy="22" r="2.6" fill="#fff"/><path d="M8 14a10 10 0 0 1 10 10M8 8a16 16 0 0 1 16 16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="4" y="4" width="24" height="10" rx="5" fill="url(#ig-shine)" opacity=".45"/>`,
};

export function icon(name, size = 20, cls = "ico") {
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true" focusable="false">${P[name] || ""}</svg>`;
}
export function mountIconDefs() {
  if (!document.getElementById("ig-blue")) document.body.insertAdjacentHTML("afterbegin", DEFS);
}
