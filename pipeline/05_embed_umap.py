"""05 — Semantic layout for the map.

Embedding: TF-IDF (1-2 grams) over title + abstract + keywords, reduced with
LSA (TruncatedSVD, 60 dims). A neural multilingual model was not used because
the model host (huggingface.co) is blocked in the build environment; all
abstracts are English, so TF-IDF/LSA is a fair, reproducible substitute.
UMAP (cosine) gives 2-D positions; they are normalised to [0,1] per country
so the web page can fit them inside each country's outline.
Related projects = top-4 cosine neighbours in LSA space.
Usage: python 05_embed_umap.py <01_abstracts.json> <out.json>
"""
import json, sys
import numpy as np
import umap
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import normalize

ABS, OUT = sys.argv[1:3]
recs = json.load(open(ABS))
docs = [f"{r['title']}. {r['title']}. {r['abstract']} {' '.join(r['keywords'])}" for r in recs]
X = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), min_df=2, sublinear_tf=True).fit_transform(docs)
Z = normalize(TruncatedSVD(60, random_state=42).fit_transform(X))
xy = umap.UMAP(n_neighbors=12, min_dist=0.25, metric="cosine", random_state=42).fit_transform(Z)

sim = cosine_similarity(Z)
out = {}
for country in ("TH", "JP"):
    idx = [i for i, r in enumerate(recs) if r["country"] == country]
    pts = xy[idx]
    lo, hi = pts.min(0), pts.max(0)
    for i, p in zip(idx, (pts - lo) / np.where(hi - lo == 0, 1, hi - lo)):
        out[recs[i]["code"]] = {"x": round(float(p[0]), 4), "y": round(float(p[1]), 4)}
for i, r in enumerate(recs):
    order = [j for j in np.argsort(-sim[i]) if j != i][:4]
    out[r["code"]]["related"] = [recs[j]["code"] for j in order]
json.dump(out, open(OUT, "w"), indent=1)
print(len(out), "positions")
