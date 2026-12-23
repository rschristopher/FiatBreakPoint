"""Weekly publish job (Monday).

Deterministic steps (thoughts/operations.md):
1. Read the Monday row (or most recent business day row) from scores_history.csv
2. Compare against output/latest.json
3. If composite band or top_measure changed (or first run), write conditions note
4. Commit + push data/processed/ and output/ with a deterministic message

Exit codes: 0 success (including "nothing changed"), 1 missing inputs.
"""
from __future__ import annotations

import json
import pathlib
import subprocess
import sys

import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parent.parent
HISTORY = ROOT / "data" / "processed" / "scores_history.csv"
LATEST = ROOT / "output" / "latest.json"

sys.path.insert(0, str(ROOT))
from pipeline.score import band  # noqa: E402


def current_row() -> pd.Series:
    df = pd.read_csv(HISTORY, parse_dates=["as_of"]).set_index("as_of").sort_index()
    return df.iloc[-1]


def main() -> int:
    if not HISTORY.exists():
        print("no scores history; run sync first", file=sys.stderr)
        return 1

    row = current_row()
    snapshot = {
        "as_of": str(row.name.date()),
        "composite": float(row["composite"]),
        "band": str(row["band"]),
        "top_measure": str(row["top_measure"]),
        "v1_banking": float(row["v1_banking"]),
        "v2_repo": float(row["v2_repo"]),
        "v3_employment": float(row["v3_employment"]),
    }

    prev = {}
    if LATEST.exists():
        prev = json.loads(LATEST.read_text())

    changed = (
        not prev
        or prev.get("band") != snapshot["band"]
        or prev.get("top_measure") != snapshot["top_measure"]
    )

    LATEST.parent.mkdir(parents=True, exist_ok=True)
    LATEST.write_text(json.dumps(snapshot, indent=2) + "\n")
    print(json.dumps(snapshot, indent=2))

    if not changed:
        print("no material change since last publish; committing snapshot only")

    # commit + push
    subprocess.run(["git", "add", "data/processed", "output", "site"], cwd=ROOT, check=True)
    diff = subprocess.run(
        ["git", "diff", "--cached", "--quiet"], cwd=ROOT
    ).returncode
    if diff == 0:
        print("nothing to commit")
        return 0
    msg = f"weekly: {snapshot['composite']} {snapshot['band']} (top: {snapshot['top_measure']})"
    subprocess.run(["git", "commit", "-m", msg], cwd=ROOT, check=True)
    subprocess.run(["git", "push", "origin", "main"], cwd=ROOT, check=True)
    print("published:", msg)
    return 0


if __name__ == "__main__":
    sys.exit(main())