"""Builds src/data/knowledge/question_sources.json and the gap list from the match results.

Usage: python3 -I scripts/buildQuestionSources.py <community dir>
Reads candidates.json and match_results/ (reviewed verdicts) in the community dir. Writes the committed
question_sources.json (ids, source ids and counts only) and gaps.md in the community dir (source question text).
"""

import json
import sys
from collections import defaultdict
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
OUT = REPO / "src" / "data" / "knowledge" / "question_sources.json"
TIER_A_MIN = 3
TIER_B_MIN = 2
GUIDES = {"drice", "franceaccueil"}
TESTIMONY = {"connexion2026", "connexion2023", "demarches", "thelocal"}


def tier_of(count: int) -> str:
    if count >= TIER_A_MIN:
        return "A"
    return "B" if count >= TIER_B_MIN else "C"


def load_verdicts(community: Path) -> dict[int, dict]:
    verdicts = {}
    results = community / "match_results"
    for item in json.loads((results / "exact.json").read_text(encoding="utf-8")):
        verdicts[item["i"]] = {"verdict": "same", "ids": [item["id"]], "topic": ""}
    for path in sorted(results.glob("result_*.json")):
        for item in json.loads(path.read_text(encoding="utf-8")):
            verdicts[item["i"]] = item
    return verdicts


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("usage: python3 -I scripts/buildQuestionSources.py <community dir>")
    community = Path(sys.argv[1])
    candidates = json.loads((community / "candidates.json").read_text(encoding="utf-8"))
    verdicts = load_verdicts(community)
    missing = [i for i in range(len(candidates)) if i not in verdicts]
    if missing:
        sys.exit(f"no verdict for source questions {missing[:10]} ...")

    same, part = defaultdict(set), defaultdict(set)
    gaps = defaultdict(list)
    for i, row in enumerate(candidates):
        verdict = verdicts[i]
        target = same if verdict["verdict"] == "same" else part if verdict["verdict"] == "part" else None
        if target is None:
            gaps[verdict.get("topic") or "autre"].append((row["source"], row["text"]))
            continue
        origin = "guides" if row["source"] in GUIDES else row["source"]
        for qid in verdict["ids"]:
            target[qid].add(origin)

    sources = {}
    for qid in sorted(set(same) | set(part)):
        count = len(same.get(qid, ()))
        sources[qid] = {
            "sources": sorted(same.get(qid, ())),
            "testimony": len(same.get(qid, set()) & TESTIMONY),
            "partial": sorted(part.get(qid, set()) - same.get(qid, set())),
            "tier": tier_of(count) if count else "C" if part.get(qid) else "D",
        }
    OUT.write_text(json.dumps(sources, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    lines = ["# Source questions with no app question\n"]
    for topic, rows in sorted(gaps.items(), key=lambda kv: -len(kv[1])):
        lines.append(f"\n## {topic} ({len(rows)})\n")
        lines += [f"- [{src}] {text}" for src, text in rows]
    (community / "gaps.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    tiers = defaultdict(int)
    for entry in sources.values():
        tiers[entry["tier"]] += 1
    print(f"{len(candidates)} source questions: {sum(len(v) for v in gaps.values())} without an app question")
    print(f"{len(sources)} app questions named by a source; tiers {dict(sorted(tiers.items()))}")


if __name__ == "__main__":
    main()
