"""Checks the app questions against the livret page text and lists answers to read.

Usage: python3 -I scripts/checkContent.py [--json out.json]
Checks: ids are unique, answers are not empty, page ranges exist, and every number and capitalized
word of a livret answer appears on the pages the question cites. A listed answer is a hint to read it.
"""

import glob
import json
import re
import sys
import unicodedata
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
PAGES_DIR = REPO / "docs" / "data_sources" / "livret_2026"
QA_GLOB = "src/data/knowledge/livret_2026/qa/*.json"
PERSONAL_FILE = REPO / "src/data/knowledge/vie_personnelle/vie_personnelle.json"
NUMBER = re.compile(r"\d[\d  .,]*\d|\d")
CAPITALIZED = re.compile(r"(?<![.!?«»:]\s)(?<!^)\b([A-ZÉÈÀÂÎÔÛ][\wéèêàâîôûçœ'-]{3,})")
SKIP_WORDS = {"france", "français", "française", "république", "etat"}


def fold(text: str) -> str:
    text = unicodedata.normalize("NFD", text.lower())
    text = "".join(c for c in text if unicodedata.category(c) != "Mn")
    return re.sub(r"[\s  ’'\-]+", " ", text)


def fold_number(token: str) -> str:
    return re.sub(r"[\s  ]", "", token).replace(",", ".").rstrip(".")


def load_pages() -> dict[int, str]:
    pages = {}
    for path in PAGES_DIR.glob("p-*.md"):
        pages[int(path.stem.split("-")[1])] = path.read_text(encoding="utf-8")
    return pages


def walk_questions(node, found):
    if isinstance(node, dict):
        if "id" in node and "question" in node:
            found.append(node)
        for value in node.values():
            walk_questions(value, found)
    elif isinstance(node, list):
        for value in node:
            walk_questions(value, found)


def numbers_of(text: str) -> set[str]:
    return {fold_number(m) for m in NUMBER.findall(text) if fold_number(m)}


def words_of(text: str) -> set[str]:
    words = {fold(m.group(1)).strip() for m in CAPITALIZED.finditer(text)}
    return {w for w in words if w not in SKIP_WORDS}


def check_question(q: dict, pages: dict[int, str]) -> dict:
    start, end = q.get("page_start"), q.get("page_end")
    if start is None or end is None or start > end:
        return {"problem": f"bad page range {start}-{end}"}
    missing_pages = [p for p in range(start, end + 1) if p not in pages]
    text = " ".join(pages.get(p, "") for p in range(start, end + 1))
    answer = q["explanation"]
    folded_text, number_text = fold(text), text
    page_numbers = numbers_of(number_text)
    missing = sorted(n for n in numbers_of(answer) if n not in page_numbers and n not in folded_text)
    missing += sorted(w for w in words_of(answer) if w not in folded_text)
    return {"missing": missing, "missing_pages": missing_pages}


def main() -> None:
    pages = load_pages()
    questions = []
    for path in sorted(glob.glob(str(REPO / QA_GLOB))):
        walk_questions(json.loads(Path(path).read_text(encoding="utf-8")), questions)
    personal = []
    walk_questions(json.loads(PERSONAL_FILE.read_text(encoding="utf-8")), personal)

    problems, flagged = [], []
    ids = [q["id"] for q in questions + personal]
    for dup in sorted({i for i in ids if ids.count(i) > 1}):
        problems.append((dup, "duplicate id"))
    for q in questions + personal:
        if not q.get("explanation", "").strip():
            problems.append((q["id"], "empty answer"))
    for q in questions:
        result = check_question(q, pages)
        if "problem" in result:
            problems.append((q["id"], result["problem"]))
        elif result["missing_pages"]:
            problems.append((q["id"], f"no text for pages {result['missing_pages']}"))
        elif result["missing"]:
            flagged.append({"id": q["id"], "question": q["question"], "missing": result["missing"]})

    print(f"{len(questions)} livret questions, {len(personal)} personal, {len(pages)} page files")
    print(f"{len(problems)} structural problems, {len(flagged)} livret answers with tokens not on the cited pages")
    for qid, message in problems:
        print(f"PROBLEM {qid}: {message}")
    if "--json" in sys.argv:
        Path(sys.argv[sys.argv.index("--json") + 1]).write_text(
            json.dumps({"problems": problems, "flagged": flagged}, ensure_ascii=False, indent=1), encoding="utf-8"
        )


if __name__ == "__main__":
    main()
