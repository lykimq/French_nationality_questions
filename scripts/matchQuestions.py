"""Finds the app question closest to each question of the community guide and of the web pages.

Usage: python3 -I scripts/matchQuestions.py <community dir> <output.json>. The community dir holds
drice_questions.json and web_questions.json (both from scripts/extractCommunityQuestions.py and the web step).
Scores are cosine similarity of idf-weighted word vectors; they only suggest candidates, the verdicts are read by a person or an agent.
"""

import glob
import json
import math
import re
import sqlite3
import sys
import unicodedata
from collections import Counter
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
QA_GLOBS = [
    "src/data/knowledge/livret_2026/qa/*.json",
    "src/data/knowledge/vie_personnelle/vie_personnelle.json",
]
STOP_WORDS = set(
    "le la les un une des de du d l qu que quel quelle quels quelles est sont ce cette ces et ou en au aux dans "
    "pour par sur vous votre vos avez avec il elle ils se sa son ses leur y a t ne pas plus pouvez citer "
    "connaissez savez si on nous mon ma mes je j tu te vit etre ete fait faire peut peuvent".split()
)
AUTO_BAND = 0.8
REVIEW_BAND = 0.5


def normalize(text: str) -> list[str]:
    text = unicodedata.normalize("NFD", text.lower())
    text = "".join(c for c in text if unicodedata.category(c) != "Mn")
    words = re.findall(r"[a-z0-9]+", text)
    return [w for w in words if w not in STOP_WORDS]


def app_questions() -> list[dict]:
    found = []

    def walk(node):
        if isinstance(node, dict):
            if "id" in node and "question" in node:
                found.append({"id": node["id"], "question": node["question"]})
            for value in node.values():
                walk(value)
        elif isinstance(node, list):
            for value in node:
                walk(value)

    for pattern in QA_GLOBS:
        for path in sorted(glob.glob(str(REPO / pattern))):
            walk(json.loads(Path(path).read_text(encoding="utf-8")))
    return found


def build_idf(documents: list[list[str]]) -> dict[str, float]:
    counts = Counter(w for doc in documents for w in set(doc))
    return {w: math.log((1 + len(documents)) / (1 + n)) + 1 for w, n in counts.items()}


def vector(words: list[str], idf: dict[str, float]) -> dict[str, float]:
    weights = {w: c * idf.get(w, math.log(1 + len(idf)) + 1) for w, c in Counter(words).items()}
    norm = math.sqrt(sum(v * v for v in weights.values())) or 1.0
    return {w: v / norm for w, v in weights.items()}


def cosine(a: dict[str, float], b: dict[str, float]) -> float:
    if len(a) > len(b):
        a, b = b, a
    return sum(v * b.get(w, 0.0) for w, v in a.items())


def source_questions(community: Path) -> list[dict]:
    rows = [
        {"source": "drice", "text": q["question"]}
        for q in json.loads((community / "drice_questions.json").read_text(encoding="utf-8"))
    ]
    web = json.loads((community / "web_questions.json").read_text(encoding="utf-8"))
    for source in web["sources"]:
        rows += [{"source": source["id"], "text": q} for q in source["questions"]]
    return rows


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit("usage: python3 -I scripts/matchQuestions.py <community dir> <output.json>")
    community, out = Path(sys.argv[1]), Path(sys.argv[2])
    app = app_questions()
    app_words = [normalize(q["question"]) for q in app]
    idf = build_idf(app_words)
    app_vectors = [vector(w, idf) for w in app_words]

    results = []
    for row in source_questions(community):
        vec = vector(normalize(row["text"]), idf)
        scored = sorted(
            ((cosine(vec, av), q["id"], q["question"]) for av, q in zip(app_vectors, app)), reverse=True
        )[:3]
        best = scored[0][0]
        band = "auto" if best >= AUTO_BAND else "review" if best >= REVIEW_BAND else "none"
        results.append({**row, "band": band, "candidates": [
            {"score": round(s, 3), "id": i, "question": t} for s, i, t in scored]})
    out.write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding="utf-8")
    counts = Counter(r["band"] for r in results)
    print(f"{len(app)} app questions, {len(results)} source questions: {dict(counts)} -> {out}")


if __name__ == "__main__":
    main()
