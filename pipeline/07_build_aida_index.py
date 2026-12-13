"""Build web/data/aida.json: the compact project list the AIDA chat function searches.
Input: web/data/projects.json. One record per project, only the fields the answer needs."""
import json, os
W = os.path.join(os.path.dirname(__file__), "..", "web")
d = json.load(open(f"{W}/data/projects.json"))
sec = {s["id"]: s for s in d["sections"]}
out = []
for p in d["projects"]:
    out.append({
        "code": p["code"], "section": sec[p["section"]]["en"], "country": p["country"],
        "title": p["title"], "students": p["students"], "advisors": p["advisors"],
        "school": p["affiliation"], "keywords": p["keywords"],
        "summary": p["summary"], "abstract": p["abstract"],
        "has_poster": bool(p["poster"]), "has_paper": bool(p["paper"]),
    })
json.dump({"meta": d["meta"], "projects": out}, open(f"{W}/data/aida.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(out), "records,", os.path.getsize(f"{W}/data/aida.json") // 1024, "KB")
