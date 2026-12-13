"""04 — Make web-ready files.

Posters: each PDF page -> WebP thumbnail (600 px wide) + full image (2400 px wide,
for pinch-zoom) + compressed PDF for download. Full papers: compressed PDF.
Usage: python 04_convert_files.py <03_posters_final.json> <papers_dir> <web_files_dir>
"""
import glob, json, os, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

POSTERS, PAPERS, OUT = sys.argv[1:4]
Image.MAX_IMAGE_PIXELS = None


def gs_compress(src, dst):
    r = subprocess.run(["gs", "-q", "-dNOPAUSE", "-dBATCH", "-sDEVICE=pdfwrite", "-dPDFSETTINGS=/ebook",
                        "-dCompatibilityLevel=1.5", f"-sOutputFile={dst}", src], capture_output=True)
    # keep the original when compression fails or makes the file bigger
    if r.returncode != 0 or not os.path.exists(dst) or os.path.getsize(dst) >= os.path.getsize(src):
        shutil.copyfile(src, dst)


def poster(item):
    code, files = item
    pages = []
    with tempfile.TemporaryDirectory() as d:
        for n, f in enumerate(files, 1):
            subprocess.run(["pdftoppm", "-r", "150", "-l", "1", "-png", f, f"{d}/{n}"], check=True)
            png = sorted(glob.glob(f"{d}/{n}-*.png"))[0]
            im = Image.open(png).convert("RGB")
            for size, tag, q in ((2400, "full", 82), (600, "thumb", 76)):
                w = min(size, im.width)
                im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(
                    f"{OUT}/posters/{code}-{n}-{tag}.webp", "WEBP", quality=q, method=5)
            pages.append({"thumb": f"files/posters/{code}-{n}-thumb.webp",
                          "full": f"files/posters/{code}-{n}-full.webp",
                          "w": im.width, "h": im.height})
    if len(files) == 1:
        gs_compress(files[0], f"{OUT}/posters/{code}.pdf")
        pdf = [f"files/posters/{code}.pdf"]
    else:
        pdf = []
        for n, f in enumerate(files, 1):
            gs_compress(f, f"{OUT}/posters/{code}-{n}.pdf"); pdf.append(f"files/posters/{code}-{n}.pdf")
    return code, {"images": pages, "pdf": pdf}


def paper(src):
    code = os.path.splitext(os.path.basename(src))[0]
    gs_compress(src, f"{OUT}/papers/{code}.pdf")
    return code, f"files/papers/{code}.pdf"


def main():
    os.makedirs(f"{OUT}/posters", exist_ok=True); os.makedirs(f"{OUT}/papers", exist_ok=True)
    pm = json.load(open(POSTERS))["posters"]
    with ThreadPoolExecutor(6) as ex:
        posters = dict(ex.map(poster, [(c, v["files"]) for c, v in pm.items()]))
        papers = dict(ex.map(paper, sorted(glob.glob(f"{PAPERS}/*.pdf"))))
    json.dump({"posters": posters, "papers": papers}, open(f"{OUT}/../build_files.json", "w"), indent=1)
    print(len(posters), "posters,", len(papers), "papers")


if __name__ == "__main__":
    main()
