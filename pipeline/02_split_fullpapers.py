"""02 — Split the 5 full-paper volumes into one PDF per project.

A paper starts on a page containing "Abstract:". Each start page is matched to a
project in the same section by comparing the page's opening text with the
abstract titles + author names from 01. Segment = start page .. next start - 1.
Usage: python 02_split_fullpapers.py <01_abstracts.json> <fullpaper_dir> <out_dir> <out.json>
"""
import difflib, glob, json, os, re, sys
import pdfplumber
from pypdf import PdfReader, PdfWriter

ABS, SRC, OUTDIR, OUTJSON = sys.argv[1:5]
VOL = {"1-": "RAC", "2-": "AVI", "3-": "SSE", "4-": "IOT", "5-": "RLT"}
NOISE = ("Thailand", "Seeding Innovations", "21 - 23 December")


def norm(s):
    return re.sub(r"[^a-z0-9 ]", " ", s.lower())


def score(page_head, rec):
    head = norm(page_head)
    t = difflib.SequenceMatcher(None, head[:len(rec["title"]) + 40], norm(rec["title"])).ratio()
    people = rec["students"] + rec["advisors"]
    hits = sum(1 for p in people if norm(p.split()[-1]) and norm(p.split()[-1]).strip() in head)
    return t + 0.25 * hits


def main():
    recs = json.load(open(ABS))
    os.makedirs(OUTDIR, exist_ok=True)
    result, report = {}, []
    for f in sorted(glob.glob(os.path.join(SRC, "*.pdf"))):
        prefix = VOL[os.path.basename(f)[:2]]
        pool = [r for r in recs if r["prefix"] == prefix]
        pdf = pdfplumber.open(f)
        starts = []
        for i, p in enumerate(pdf.pages):
            t = p.extract_text() or ""
            if re.search(r"Abstract\s*[:：]", t):
                head = " ".join(l for l in t.splitlines() if not any(n in l for n in NOISE))
                head = head[:re.search(r"Abstract\s*[:：]", head).start()] if re.search(r"Abstract\s*[:：]", head) else head
                starts.append((i, head))
        # greedy best match, highest scores first, one-to-one
        cand = sorted(((score(h, r), i, r["code"]) for i, h in starts for r in pool), reverse=True)
        used_p, used_c, match = set(), set(), {}
        for s, i, c in cand:
            if s < 0.45 or i in used_p or c in used_c:
                continue
            match[i] = (c, round(s, 2)); used_p.add(i); used_c.add(c)
        order = sorted(i for i, _ in starts)
        reader = PdfReader(f)
        for n, i in enumerate(order):
            end = (order[n + 1] if n + 1 < len(order) else len(reader.pages)) - 1
            if i not in match:
                report.append(f"{prefix}: start page {i+1} unmatched")
                continue
            code, s = match[i]
            w = PdfWriter()
            for k in range(i, end + 1):
                w.add_page(reader.pages[k])
            out = os.path.join(OUTDIR, f"{code}.pdf")
            w.write(out)
            result[code] = {"fullpaper_pages": end - i + 1, "match_score": s,
                            "volume_pages": [i + 1, end + 1]}
        for r in pool:
            if r["code"] not in used_c:
                report.append(f"{r['code']}: no full paper found")
    json.dump({"papers": result, "report": report}, open(OUTJSON, "w"), ensure_ascii=False, indent=1)
    print(len(result), "papers written"); print("\n".join(report))


if __name__ == "__main__":
    main()
