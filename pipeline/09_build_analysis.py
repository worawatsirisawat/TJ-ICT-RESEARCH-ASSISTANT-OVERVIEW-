"""Build web/data/analysis.json from the per-project analysis (pipeline/analysis/*.json).
The SDGs, reasons, 'helps' and 'good' lines are an AI-assisted reading of each abstract (written by Claude),
not the authors' own claims. Links and statistics below are computed from those notes."""
import glob, itertools, json, os
H = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(H, "..", "web")
A = {}
for f in sorted(glob.glob(f"{H}/analysis/*.json")): A.update(json.load(open(f)))
P = {p["code"]: p for p in json.load(open(f"{W}/data/projects.json"))["projects"]}
assert set(A) == set(P), (set(P) - set(A), set(A) - set(P))
for c, a in A.items():
    assert 1 <= len(a["sdg"]) <= 3 and len(a["why"]) == len(a["sdg"]), c
    assert a["role"] in {"sense", "analyse", "act", "app", "learn", "science"}, c

SDG = {
 1: ("No Poverty", "ขจัดความยากจน", "貧困をなくそう", "#E5243B"), 2: ("Zero Hunger", "ขจัดความหิวโหย", "飢餓をゼロに", "#DDA63A"),
 3: ("Good Health and Well-being", "สุขภาพและความเป็นอยู่ที่ดี", "すべての人に健康と福祉を", "#4C9F38"),
 4: ("Quality Education", "การศึกษาที่มีคุณภาพ", "質の高い教育をみんなに", "#C5192D"), 5: ("Gender Equality", "ความเท่าเทียมทางเพศ", "ジェンダー平等を実現しよう", "#FF3A21"),
 6: ("Clean Water and Sanitation", "น้ำสะอาดและการสุขาภิบาล", "安全な水とトイレを世界中に", "#26BDE2"),
 7: ("Affordable and Clean Energy", "พลังงานสะอาดที่ทุกคนเข้าถึงได้", "エネルギーをみんなに そしてクリーンに", "#FCC30B"),
 8: ("Decent Work and Economic Growth", "งานที่มีคุณค่าและการเติบโตทางเศรษฐกิจ", "働きがいも経済成長も", "#A21942"),
 9: ("Industry, Innovation and Infrastructure", "อุตสาหกรรม นวัตกรรม และโครงสร้างพื้นฐาน", "産業と技術革新の基盤をつくろう", "#FD6925"),
 10: ("Reduced Inequalities", "ลดความเหลื่อมล้ำ", "人や国の不平等をなくそう", "#DD1367"),
 11: ("Sustainable Cities and Communities", "เมืองและชุมชนที่ยั่งยืน", "住み続けられるまちづくりを", "#FD9D24"),
 12: ("Responsible Consumption and Production", "การผลิตและการบริโภคที่ยั่งยืน", "つくる責任 つかう責任", "#BF8B2E"),
 13: ("Climate Action", "การรับมือการเปลี่ยนแปลงสภาพภูมิอากาศ", "気候変動に具体的な対策を", "#3F7E44"),
 14: ("Life Below Water", "ทรัพยากรทางทะเล", "海の豊かさを守ろう", "#0A97D9"), 15: ("Life on Land", "ระบบนิเวศบนบก", "陸の豊かさも守ろう", "#56C02B"),
 16: ("Peace, Justice and Strong Institutions", "สังคมสงบสุขและยุติธรรม", "平和と公正をすべての人に", "#00689D"),
 17: ("Partnerships for the Goals", "ความร่วมมือเพื่อการพัฒนาที่ยั่งยืน", "パートナーシップで目標を達成しよう", "#19486A"),
}
COMP = {frozenset(x) for x in [("sense", "analyse"), ("sense", "app"), ("analyse", "app"), ("act", "analyse"), ("sense", "act"), ("learn", "app"), ("science", "analyse"), ("science", "sense"), ("learn", "analyse")]}

def score_same(a, b):
    sa, sb = A[a]["sdg"], A[b]["sdg"]; shared = set(sa) & set(sb)
    if not shared: return 0
    s = 2 * len(shared) + (2 if sa[0] == sb[0] else 0) + (1 if P[a]["country"] != P[b]["country"] else 0)
    s += 1.5 if b in P[a].get("related", []) or a in P[b].get("related", []) else 0
    return s
def score_works(a, b):
    shared = set(A[a]["sdg"]) & set(A[b]["sdg"])
    if not shared or frozenset((A[a]["role"], A[b]["role"])) not in COMP: return 0
    return 2 * len(shared) + (1.5 if P[a]["country"] != P[b]["country"] else 0) + (1 if A[a]["sdg"][0] == A[b]["sdg"][0] else 0)

out = {}
codes = sorted(A)
for c in codes:
    same = sorted((x for x in codes if x != c), key=lambda x: (-score_same(c, x), x))
    works = sorted((x for x in codes if x != c and x not in same[:3]), key=lambda x: (-score_works(c, x), x))
    out[c] = {**A[c], "same": [x for x in same[:3] if score_same(c, x) > 0], "works": [x for x in works[:3] if score_works(c, x) > 0]}

pairs = []
for a, b in itertools.combinations(codes, 2):
    if P[a]["country"] == P[b]["country"]: continue
    s = score_works(a, b)
    if s > 0: pairs.append((s, a, b))
pairs.sort(key=lambda x: (-x[0], x[1], x[2]))
collab, used = [], {}
for s, a, b in pairs:  # varied list: each project at most twice
    if used.get(a, 0) >= 2 or used.get(b, 0) >= 2: continue
    shared = sorted(set(A[a]["sdg"]) & set(A[b]["sdg"]), key=lambda g: (A[a]["sdg"] + [99]).index(g))
    th, jp = (a, b) if P[a]["country"] == "TH" else (b, a)
    collab.append({"th": th, "jp": jp, "sdg": shared, "roles": [A[th]["role"], A[jp]["role"]]}); used[a] = used.get(a, 0) + 1; used[b] = used.get(b, 0) + 1
    if len(collab) == 12: break

stats = {"sdg": {}, "primary": {}, "topic": {}, "role": {}}
for g in SDG:
    stats["sdg"][g] = {k: sum(1 for c in codes if g in A[c]["sdg"] and (k == "all" or P[c]["country"] == k)) for k in ("all", "TH", "JP")}
    stats["primary"][g] = sum(1 for c in codes if A[c]["sdg"][0] == g)
for sec in sorted({p["section"] for p in P.values()}):
    stats["topic"][sec] = {g: sum(1 for c in codes if P[c]["section"] == sec and g in A[c]["sdg"]) for g in SDG}
for r in ["sense", "analyse", "act", "app", "learn", "science"]:
    stats["role"][r] = {k: sum(1 for c in codes if A[c]["role"] == r and P[c]["country"] == k) for k in ("TH", "JP")}

data = {"note": "AI-assisted analysis of each abstract (SDGs, who it helps, strengths). Not the authors' own claims.",
        "sdgs": {g: {"en": v[0], "th": v[1], "ja": v[2], "color": v[3]} for g, v in SDG.items()},
        "projects": out, "collab": collab, "stats": stats}
json.dump(data, open(f"{W}/data/analysis.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("projects", len(out), "collab", len(collab), "KB", os.path.getsize(f"{W}/data/analysis.json") // 1024)
print("SDGs covered:", {g: v["all"] for g, v in stats["sdg"].items() if v["all"]})
print("top collab:", [(c["th"], c["jp"], c["sdg"]) for c in collab[:6]])
