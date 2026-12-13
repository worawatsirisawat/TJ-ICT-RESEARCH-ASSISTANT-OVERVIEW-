# TJ-SIF 2026 Research Map & AIDA

Website for the Thailand–Japan Student ICT Fair 2026 (21–23 December 2026, Princess Chulabhorn Science High School Buriram).
It shows all 128 projects on a Thailand ⇄ Japan map, a poster gallery for each country, a page per project
(summary in EN/TH/JP, original abstract, full paper, poster), and AIDA, a chat assistant that answers from the abstracts.

Live site: https://tjsif-aida2026.pages.dev (planned school address: tjsif-aida2026.pcshsbr.ac.th)

## Folders
- `web/`: the static site (this is the Cloudflare Pages output folder)
  - `data/projects.json`: all project data used by the pages
  - `data/aida.json`: compact project list searched by AIDA
  - `files/posters`, `files/papers`: WebP posters and PDFs
- `functions/`: Cloudflare Pages Functions. `api/chat.js` is the AIDA endpoint and holds the Typhoon key as a secret.
- `pipeline/`: Python scripts that turn the Abstract Book, full papers and poster folders into `web/data` and `web/files`
  (run 01 → 07 in order).
- `docs/`: setup notes (`AIDA_SETUP.md`).

## Deploy (Cloudflare Pages, Git integration)
- Framework preset: None. Build command: empty. Build output directory: `web`. Root directory: `/`.
- Bindings: KV namespace as `AIDA_KV`. Secret `TYPHOON_API_KEY`. See `docs/AIDA_SETUP.md`.

## Local preview
    npx wrangler pages dev web --kv AIDA_KV --binding TYPHOON_API_KEY=...

Poster, abstract and paper content belongs to the authors and TJ-SIF 2026; published with the organiser's permission.
