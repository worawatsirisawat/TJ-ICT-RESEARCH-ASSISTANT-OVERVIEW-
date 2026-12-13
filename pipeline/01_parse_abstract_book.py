"""01 — Parse TJ-SIF 2026 Abstract Book into one record per project.

Codes come from the contents (in book order); each code is paired with the
n-th real abstract page (contents page numbers drift at section breaks).
Each page is read by font: bold = title, regular = authors/advisors,
italic = affiliation/email, then "Abstract:" body and "Keywords:".
Usage: python 01_parse_abstract_book.py <abstract_book.pdf> <out.json>
"""
import json, re, subprocess, sys
import pdfplumber

PDF, OUT = sys.argv[1], sys.argv[2]
SECTIONS = {
    "RAC": "Robotics & Automatic Control",
    "AVI": "AR/VR & Artificial Intelligence",
    "SSE": "Software and Smart Electronics",
    "IOT": "Internet of Things (IoT) & Applications",
    "RLT": "Related Topics",
}
NOISE = ("Thailand - Japan Student ICT Fair", "Seeding Innovations", "21 - 23 December 2026",
         "Thailand-Japan Student ICT Fair")


def codes_from_contents():
    txt = subprocess.run(["pdftotext", "-layout", "-f", "11", "-l", "21", PDF, "-"],
                         capture_output=True, text=True).stdout
    return [f"{a}-{int(b):02d}" for a, b in re.findall(r"^\s*([A-Z]{3})-(\d+)", txt, re.M)]


def kind(line):
    fonts = " ".join(c["fontname"] for c in line["chars"])
    if "Bold" in fonts and "Italic" not in fonts:
        return "bold"
    if "Italic" in fonts:
        return "italic"
    return "regular"


def split_names(s):
    s = re.sub(r"Advisors?\s*:", "", s, flags=re.I)
    parts = re.split(r",|\band\b|&", s)
    out = []
    for p in parts:
        p = re.sub(r"[\*†‡\d]+", "", p).strip(" .")
        if p:
            out.append(p)
    return out


JP = ("Japan", "KOSEN", "National Institute of Technology", "Tokai", "Gakuen", "Prefecture")
TH = ("Thailand", "Chulabhorn", "Bangkok", "KMUTT", "Mongkut")


def country_of(aff):
    jp, th = any(h in aff for h in JP), any(h in aff for h in TH)
    if "KOSEN KMUTT" in aff:  # KOSEN-model college located in Thailand
        return "TH"
    if jp and th:
        return "JOINT"
    return "JP" if jp else "TH" if th else "UNKNOWN"


def parse_page(page):
    lines = [l for l in page.extract_text_lines(return_chars=True)
             if l["text"].strip() and not any(n in l["text"] for n in NOISE)
             and not re.fullmatch(r"\s*\d{1,3}\s*", l["text"])]
    ai = next(i for i, l in enumerate(lines) if re.match(r"\s*Abstract\s*[:：]?", l["text"]))
    head, body = lines[:ai], lines[ai:]
    title, people, aff, emails = [], [], [], []
    for l in head:
        t, k = l["text"].strip(), kind(l)
        if "@" in t or t.lower().startswith("email"):
            emails += re.findall(r"[\w.\-+]+@[\w\-.]+\.\w+", t)
        elif k == "bold" and not people:
            title.append(t)
        elif k == "italic":
            aff.append(t)
        else:
            people.append(t)
    students, advisors = [], []
    for t in people:
        (advisors if re.match(r"Advisors?\s*:", t, re.I) else students).extend(split_names(t))
    text = "\n".join(l["text"] for l in body)
    text = re.sub(r"^\s*Abstract\s*[:：]?", "", text)
    kw = ""
    m = re.search(r"Keywords?\s*[:：]\s*(.*)", text, re.S | re.I)
    if m:
        kw, text = m.group(1), text[:m.start()]
    abstract = re.sub(r"\s*\n\s*", " ", text).strip()
    keywords = [x.strip(" .") for x in re.split(r"[;,]", re.sub(r"\s+", " ", kw)) if x.strip(" .")]
    affiliation = " ".join(aff).strip()
    return {"title": re.sub(r"\s+", " ", " ".join(title)).strip(), "students": students,
            "advisors": advisors, "affiliation": affiliation, "emails": emails,
            "abstract": abstract, "keywords": keywords, "country": country_of(affiliation)}


def main():
    codes = codes_from_contents()
    pdf = pdfplumber.open(PDF)
    pages = [i for i in range(22, 155)
             if re.search(r"Abstract\s*[:：]?", pdf.pages[i - 1].extract_text() or "")]
    assert len(codes) == len(pages) == 128, (len(codes), len(pages))
    recs = []
    for code, pn in zip(codes, pages):
        r = {"code": code, "prefix": code[:3], "section": SECTIONS[code[:3]], "pdf_page": pn}
        r.update(parse_page(pdf.pages[pn - 1]))
        recs.append(r)
    json.dump(recs, open(OUT, "w"), ensure_ascii=False, indent=1)
    print(len(recs), "records")


if __name__ == "__main__":
    main()
