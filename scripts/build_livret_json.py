"""Build the livret 2026 chapter and section JSON from the clean pages.

Run from the repository root; edit the pages, never the generated JSON."""

import json
import re
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path

PAGES_DIR = Path("docs/data_sources/livret_2026")
OUTPUT = Path("src/data/knowledge/livret_2026/structure.json")
JSON_INDENT = 4  # tabWidth in .prettierrc, so the output passes prettier --check

# First printed page of each part, from the booklet's table of contents.
PARTS = [
    (3, "avant_propos", "Avant-propos"),
    (5, "partie_1", "Partie 1 - Principes et valeurs de la République"),
    (15, "partie_2", "Partie 2 - Système institutionnel et politique"),
    (24, "partie_3", "Partie 3 - Droits et devoirs des citoyens"),
    (37, "partie_4", "Partie 4 - Histoire, géographie et culture"),
    (61, "partie_5", "Partie 5 - Vivre dans la société française"),
    (77, "annexes", "Annexes"),
]

# "III. LA VIE FAMILIALE" restarts its lettering at A on page 74; relabel to C-F.
RELABEL = {
    (74, "A. Les droits des enfants"): "C. Les droits des enfants",
    (74, "B. Les obligations parentales"): "D. Les obligations parentales",
    (75, "C. L'éducation"): "E. L'éducation",
    (76, "D. Le numérique et les enfants"): "F. Le numérique et les enfants",
}

# Counts fixed when the clean pages were checked against the page images.
EXPECTED_SECTIONS = 167
EXPECTED_WITH_BODY = 151

# History periods are margin labels; each becomes a sub-section of its heading.
PERIOD_LEVEL = 4
SLUG_MAX_CHARS = 40
# Dropped from slugs so ids stay short; Q&A files refer to sections by id.
SLUG_STOPWORDS = {"a", "au", "d", "de", "des", "du", "en", "et", "l", "la", "le", "les"}

HEADING = re.compile(r"^(#{2,5})\s+(.*?)\s*(<!--.*-->)?\s*$")
PERIOD = re.compile(r"^> \[période\]\s+(.*?)\s*(<!--.*-->)?\s*$")
COMMENT = re.compile(r"\s*<!--.*?-->")
PAGE_FILE = re.compile(r"p-(\d+)\.md$")
LABELS = [
    (re.compile(r"^([IVX]+)\.\s"), lambda m: m.group(1)),
    (re.compile(r"^([A-Z])\.\s"), lambda m: m.group(1)),
    (re.compile(r"^(\d+)\.\s"), lambda m: m.group(1)),
    (re.compile(r"^Art\.\s+(\d+)(?:er)?$"), lambda m: f"art_{int(m.group(1)):02d}"),
]


@dataclass
class Section:
    chapter_id: str
    level: int
    title: str
    printed_title: str | None
    page_start: int
    page_end: int
    lines: list[str] = field(default_factory=list)
    id: str = ""
    parent_id: str | None = None


def slugify(text: str) -> str:
    """Return an ASCII snake_case slug without stopwords, cut at a word boundary."""
    ascii_text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    words = re.split(r"[^a-z0-9]+", ascii_text.lower())
    slug = "_".join(w for w in words if w and w not in SLUG_STOPWORDS)
    if len(slug) > SLUG_MAX_CHARS:
        slug = slug[:SLUG_MAX_CHARS].rsplit("_", 1)[0]
    return slug


def label_of(title: str) -> str:
    """Return the id part for a heading: its printed label, else a slug."""
    for pattern, label in LABELS:
        match = pattern.match(title)
        if match:
            return label(match)
    return slugify(title)


def chapter_of(page: int) -> str:
    """Return the id of the part a printed page belongs to."""
    return [part_id for first, part_id, _ in PARTS if first <= page][-1]


def read_sections(pages_dir: Path) -> list[Section]:
    """Split the clean pages into sections at headings and period labels."""
    sections: list[Section] = []
    paths = sorted(
        pages_dir.glob("p-*.md"), key=lambda p: int(PAGE_FILE.search(p.name).group(1))
    )
    for path in paths:
        page = int(PAGE_FILE.search(path.name).group(1))
        for line in path.read_text(encoding="utf-8").splitlines():
            if line.startswith("<!-- page"):
                continue
            heading = HEADING.match(line)
            period = PERIOD.match(line)
            if heading:
                printed = heading.group(2)
                title = RELABEL.get((page, printed), printed)
                sections.append(
                    Section(
                        chapter_of(page),
                        len(heading.group(1)),
                        title,
                        printed if title != printed else None,
                        page,
                        page,
                    )
                )
            elif period:
                # A label repeated at the top of a page continues the same period.
                if sections[-1].title != period.group(1):
                    sections.append(
                        Section(
                            chapter_of(page),
                            PERIOD_LEVEL,
                            period.group(1),
                            None,
                            page,
                            page,
                        )
                    )
            elif sections:
                if line.strip():
                    sections[-1].page_end = page
                sections[-1].lines.append(COMMENT.sub("", line))
            elif line.strip():
                raise SystemExit(f"{path}: text before the first heading: {line!r}")
    return sections


def assign_ids(sections: list[Section]) -> None:
    """Set parent_id from heading levels and id from the labels on that path."""
    stack: list[Section] = []
    seen: set[str] = set()
    for section in sections:
        while stack and (
            stack[-1].level >= section.level
            or stack[-1].chapter_id != section.chapter_id
        ):
            stack.pop()
        parent = stack[-1] if stack else None
        section.parent_id = parent.id if parent else None
        section.id = (
            f"{parent.id if parent else section.chapter_id}.{label_of(section.title)}"
        )
        if section.id in seen:
            raise SystemExit(
                f"duplicate section id {section.id!r} (page {section.page_start})"
            )
        seen.add(section.id)
        stack.append(section)


def chapter_rows(sections: list[Section]) -> list[dict]:
    """Return one row per part, with the page range its sections cover."""
    rows = []
    for order, (_, part_id, title) in enumerate(PARTS, start=1):
        own = [s for s in sections if s.chapter_id == part_id]
        rows.append(
            {
                "id": part_id,
                "title": title,
                "sort_order": order,
                "page_start": min(s.page_start for s in own),
                "page_end": max(s.page_end for s in own),
            }
        )
    return rows


def section_rows(sections: list[Section]) -> list[dict]:
    """Return one row per section; grouping headings get a null body."""
    rows = []
    for order, s in enumerate(sections, start=1):
        body = "\n".join(s.lines).strip()
        rows.append(
            {
                "id": s.id,
                "chapter_id": s.chapter_id,
                "parent_id": s.parent_id,
                "level": s.level,
                "title": s.title,
                "printed_title": s.printed_title,
                "body": body or None,
                "page_start": s.page_start,
                "page_end": s.page_end,
                "sort_order": order,
            }
        )
    return rows


def check_counts(rows: list[dict]) -> None:
    """Stop if the section counts differ from the checked transcription."""
    with_body = sum(1 for r in rows if r["body"])
    if (len(rows), with_body) != (EXPECTED_SECTIONS, EXPECTED_WITH_BODY):
        raise SystemExit(
            f"got {len(rows)} sections ({with_body} with text), expected "
            f"{EXPECTED_SECTIONS} ({EXPECTED_WITH_BODY} with text)"
        )


def main() -> None:
    sections = read_sections(PAGES_DIR)
    assign_ids(sections)
    rows = section_rows(sections)
    check_counts(rows)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    data = {
        "source": str(PAGES_DIR),
        "chapters": chapter_rows(sections),
        "sections": rows,
    }
    OUTPUT.write_text(
        json.dumps(data, ensure_ascii=False, indent=JSON_INDENT) + "\n",
        encoding="utf-8",
    )
    print(f"wrote {OUTPUT}: {len(data['chapters'])} chapters, {len(rows)} sections")


if __name__ == "__main__":
    main()
