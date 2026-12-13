# AIDA chat: setup on Cloudflare Pages

Files
- web/chat.html, web/assets/js/chat.js: the chat page
- functions/api/chat.js: server function at /api/chat (holds the Typhoon key)
- functions/_lib/search.js, synonyms.js: project search (BM25, Thai/Japanese word widening)
- web/data/aida.json: built by pipeline/07_build_aida_index.py from web/data/projects.json

Cloudflare settings (Pages project > Settings)
1. KV: no longer needed (the AIDA_KV binding can stay; nothing writes to it).
2. Variables and secrets: add TYPHOON_API_KEY as an encrypted secret. Never put it in code or GitHub.
3. Optional plain variables: BURST_PER_MIN=120,
   TYPHOON_MODEL=typhoon-v2.5-30b-a3b-instruct.
4. Redeploy after changing settings.

Limits
- No daily limit. A per-minute burst guard (BURST_PER_MIN, default 120 per network address per server instance) stops floods.
- Daily KV counting was removed: the free KV plan allows only 1,000 writes a day, which a busy fair day would exceed.
- Typhoon free tier: 5 requests/second, 200/minute.
- Chat history is kept only in the visitor's browser (localStorage key tjsif-aida-chat-v1) and can be cleared from the page.

Local test
  wrangler pages dev web --kv AIDA_KV --binding TYPHOON_API_KEY=... 
