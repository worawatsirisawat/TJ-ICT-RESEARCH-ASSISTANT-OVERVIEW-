# AIDA chat: setup on Cloudflare Pages

Files
- web/chat.html, web/assets/js/chat.js: the chat page
- functions/api/chat.js: server function at /api/chat (holds the Typhoon key)
- functions/_lib/search.js, synonyms.js: project search (BM25, Thai/Japanese word widening)
- web/data/aida.json: built by pipeline/07_build_aida_index.py from web/data/projects.json

Cloudflare settings (Pages project > Settings)
1. KV: create a namespace (e.g. tjsif-aida) and bind it as AIDA_KV (Production and Preview).
2. Variables and secrets: add TYPHOON_API_KEY as an encrypted secret. Never put it in code or GitHub.
3. Optional plain variables: DAILY_PER_DEVICE=20, DAILY_PER_IP=300, DAILY_GLOBAL=1000,
   TYPHOON_MODEL=typhoon-v2.5-30b-a3b-instruct.
4. Redeploy after changing settings.

Limits
- 20 questions per browser per day (Bangkok time). Only answered questions count.
- 300 per network address per day (school WiFi shares one address) and 1,000 for the whole site.
- Typhoon free tier: 5 requests/second, 200/minute.

Local test
  wrangler pages dev web --kv AIDA_KV --binding TYPHOON_API_KEY=... 
