"""06 — Merge all pipeline outputs into web/data/projects.json.

Inputs: 01_abstracts.json, 02_papers.json, 03_posters_final.json, build_files.json,
05_layout.json and summaries/*.json. Only obvious typing slips in titles are
cleaned (leading "- " or "Title ", doubled "Development Development").
Usage: python 06_build_json.py <build_dir> <summaries_dir> <web_dir>
"""
import glob, json, os, re, sys
from datetime import date

B, S, W = sys.argv[1:4]
recs = json.load(open(f"{B}/01_abstracts.json"))
papers = json.load(open(f"{B}/02_papers.json"))["papers"]
posters_meta = json.load(open(f"{B}/03_posters_final.json"))
files = json.load(open(f"{W}/build_files.json"))
layout = json.load(open(f"{B}/05_layout.json"))
summ = {}
for f in glob.glob(f"{S}/*.json"):
    summ.update(json.load(open(f)))

SECTIONS = [
    {"id": "RAC", "en": "Robotics & Automatic Control", "th": "หุ่นยนต์และระบบควบคุมอัตโนมัติ", "ja": "ロボティクス・自動制御", "color": "#FF8A3D"},
    {"id": "AVI", "en": "AR/VR & Artificial Intelligence", "th": "AR/VR และปัญญาประดิษฐ์", "ja": "AR/VR・人工知能", "color": "#2F8CFF"},
    {"id": "SSE", "en": "Software & Smart Electronics", "th": "ซอฟต์แวร์และอิเล็กทรอนิกส์อัจฉริยะ", "ja": "ソフトウェア・スマートエレクトロニクス", "color": "#9B5CFF"},
    {"id": "IOT", "en": "Internet of Things & Applications", "th": "อินเทอร์เน็ตของสรรพสิ่งและการประยุกต์", "ja": "IoT・応用", "color": "#1FBF8F"},
    {"id": "RLT", "en": "Related Topics", "th": "หัวข้อที่เกี่ยวข้อง", "ja": "関連分野", "color": "#F2B705"},
]


def clean_title(t):
    t = re.sub(r"^\s*(-|Title)\s+", "", t)
    return re.sub(r"\b(\w+) \1\b", r"\1", t).strip()


out = []
missing_summary = []
for r in recs:
    c = r["code"]
    p = papers.get(c)
    pf = files["papers"].get(c)
    po = files["posters"].get(c)
    if c not in summ:
        missing_summary.append(c)
    out.append({
        "code": c, "section": r["prefix"], "title": clean_title(r["title"]),
        "students": r["students"], "advisors": r["advisors"], "affiliation": r["affiliation"],
        "emails": r["emails"], "country": r["country"],
        "abstract": r["abstract"], "keywords": r["keywords"],
        "summary": summ.get(c, {}),
        "book_page": r["pdf_page"] - 10,
        "paper": ({"url": pf, "pages": p["fullpaper_pages"], "abstract_only": p["fullpaper_pages"] <= 1}
                  if p and pf else None),
        "poster": ({**po, "registration": posters_meta["posters"][c]["registration"]} if po else None),
        "x": layout[c]["x"], "y": layout[c]["y"], "related": layout[c]["related"],
    })

data = {
    "meta": {"event": "Thailand-Japan Student ICT Fair 2026 (TJ-SIF 2026)",
             "dates": "21-23 December 2026", "venue": "Princess Chulabhorn Science High School Buriram",
             "total": len(out), "th": sum(o["country"] == "TH" for o in out),
             "jp": sum(o["country"] == "JP" for o in out),
             "with_poster": sum(bool(o["poster"]) for o in out),
             "with_paper": sum(bool(o["paper"]) for o in out),
             "built": date.today().isoformat()},
    "sections": SECTIONS, "projects": out,
}
os.makedirs(f"{W}/data", exist_ok=True)
json.dump(data, open(f"{W}/data/projects.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(json.dumps(data["meta"], indent=1)); print("missing summaries:", missing_summary)
