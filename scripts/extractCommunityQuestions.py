"""Extracts the questions of the DriceFocus guide to docs/data_sources/community/drice_questions.json.

Usage: python3 -I scripts/extractCommunityQuestions.py <guide.pdf> <output.json>. Needs pdftotext.
"""

import json
import re
import subprocess
import sys
from pathlib import Path

QUESTION = re.compile(r"^\s*Question\s+(Bonus\s+)?(\d+)\s*-\s*(.+?)\s*$")


def read_text(pdf: Path) -> list[str]:
    result = subprocess.run(
        ["pdftotext", "-layout", str(pdf), "-"], capture_output=True, text=True, check=True
    )
    return result.stdout.splitlines()


def extract(lines: list[str]) -> list[dict]:
    questions = []
    for line in lines:
        question = QUESTION.match(line)
        if question:
            bonus, number, text = question.groups()
            questions.append({"n": f"{'B' if bonus else ''}{number}", "question": text})
    return questions


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit("usage: python3 -I scripts/extractCommunityQuestions.py <guide.pdf> <output.json>")
    pdf, out = Path(sys.argv[1]), Path(sys.argv[2])
    if not pdf.is_file():
        sys.exit(f"guide not found: {pdf}")
    questions = extract(read_text(pdf))
    out.write_text(json.dumps(questions, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(questions)} questions -> {out}")


if __name__ == "__main__":
    main()
