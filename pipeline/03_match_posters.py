"""03 — Match poster PDFs (named by registration no. ProjectNN) to book codes.

Poster files use the registration number, not the book code, so each poster's
own text (pdftotext, or OCR of the header when the PDF is image-only) is
compared with titles + author surnames from 01 within the same section folder.
Multi-part posters (ProjectNN_Poster-2.pdf ...) are grouped as one poster.
Usage: python 03_match_posters.py <01_abstracts.json> <posters_dir> <out.json>
"""
import difflib, glob, json, os, re, subprocess, sys, tempfile

ABS, SRC, OUT = sys.argv[1:4]
FOLDER = {"Robotics": "RAC", "AR_VR": "AVI", "Software": "SSE", "Internet": "IOT", "Related": "RLT"}


def norm(s):
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", s.lower())).strip()


def text_of(pdf):
    t = subprocess.run(["pdftotext", "-l", "1", pdf, "-"], capture_output=True, text=True).stdout
    if len(t.split()) >= 15:
        return t, "text"
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["pdftoppm", "-r", "110", "-l", "1", "-png", pdf, f"{d}/p"], check=True)
        png = glob.glob(f"{d}/p*.png")[0]
        t = subprocess.run(["tesseract", png, "-", "--psm", "3"], capture_output=True, text=True).stdout
    return t, "ocr"


def score(txt, rec):
    head = norm(txt)[:900]
    title = norm(rec["title"])
    m = difflib.SequenceMatcher(None, head, title)
    blk = sum(b.size for b in m.get_matching_blocks() if b.size >= 4) / max(len(title), 1)
    people = rec["students"] + rec["advisors"]
    sur = [norm(p).split()[-1] for p in people if norm(p)]
    hits = sum(1 for s in sur if len(s) > 2 and re.search(rf"\b{re.escape(s)}\b", head))
    return round(blk + 0.3 * min(hits, 3), 3)


def main():
    recs = json.load(open(ABS))
    files = sorted(glob.glob(os.path.join(SRC, "*", "*.pdf")))
    groups = {}
    for f in files:
        name = os.path.basename(f)
        if "_Paper" in name:          # a paper placed in a poster folder, not a poster
            groups.setdefault(("PAPER", name), []).append(f); continue
        m = re.match(r"TJSIF2026_Project(\d+)_Poster(?:-(\d+))?\.pdf", name)
        key = f"P{int(m.group(1)):03d}" if m else os.path.splitext(name)[0]
        groups.setdefault(key, []).append(f)
    out, rows = {}, []
    for key, fs in groups.items():
        if isinstance(key, tuple):
            rows.append({"key": key[1], "status": "not a poster (paper file)", "files": fs}); continue
        fs.sort(key=lambda p: (len(p), p))
        folder = os.path.basename(os.path.dirname(fs[0]))
        prefix = next(v for k, v in FOLDER.items() if folder.startswith(k))
        txt, how = text_of(fs[0])
        pool = [r for r in recs if r["prefix"] == prefix]
        ranked = sorted(((score(txt, r), r["code"]) for r in pool), reverse=True)
        rows.append({"key": key, "folder": folder, "files": fs, "method": how,
                     "best": ranked[0], "second": ranked[1]})
    # one-to-one assignment, best first
    taken = set()
    for row in sorted((r for r in rows if "best" in r), key=lambda r: -r["best"][0]):
        s, code = row["best"]
        margin = s - row["second"][0]
        if code in taken:
            row["status"] = "conflict"; continue
        row["status"] = "ok" if s >= 0.55 and margin >= 0.15 else "review"
        row["code"] = code; taken.add(code)
        out.setdefault(code, {"poster_files": row["files"], "registration": row["key"],
                              "score": s, "margin": round(margin, 3), "method": row["method"],
                              "status": row["status"]})
    json.dump({"posters": out, "rows": rows}, open(OUT, "w"), ensure_ascii=False, indent=1)
    for r in sorted(rows, key=lambda r: r.get("status", "")):
        if r.get("status") != "ok":
            print(r.get("status"), r["key"], r.get("best"), r.get("second"), r.get("method"))
    print(sum(1 for r in rows if r.get("status") == "ok"), "ok of", len(rows))


if __name__ == "__main__":
    main()
