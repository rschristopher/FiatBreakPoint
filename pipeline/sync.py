"""Daily sync job. Fully deterministic pipeline:

    fred.py (fetch raw) -> history.py (scores) -> chart.py (signature chart)

Exit codes: 0 success, 1 fetch failure on any series, 2 scoring/chart failure.
Designed to run unattended via cron (see thoughts/operations.md).

Idempotent: re-running with unchanged raw data produces identical outputs
(except chart PNG bytes/timestamps; scores CSV is byte-stable given same inputs).
"""
from __future__ import annotations

import subprocess
import sys
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PY = sys.executable


def run(step: str, *args: str) -> int:
    print(f"=== {step} ===", flush=True)
    r = subprocess.run([PY, str(ROOT / "pipeline" / step), *args], cwd=ROOT)
    return r.returncode


def main() -> int:
    rc = run("fred.py")
    if rc != 0:
        print("FETCH FAILED", file=sys.stderr)
        return 1
    rc = run("audit.py")  # data hygiene gate; fails sync on real problems
    if rc != 0:
        print("AUDIT FAILED", file=sys.stderr)
        return 2
    rc = run("breaker.py")
    if rc != 0:
        print("BREAKER FAILED", file=sys.stderr)
        return 2
    rc = run("fdic.py", "build")  # rebuild FDIC AOCI aggregate from cached zips
    if rc != 0:
        print("FDIC BUILD FAILED", file=sys.stderr)
        return 2
    rc = run("history.py")
    if rc != 0:
        return 2
    rc = run("chart.py")
    if rc != 0:
        return 2
    rc = run("clip.py")  # two-economies chart data (GDP vs claims vs notional)
    if rc != 0:
        return 2
    rc = run("chartdata.py")  # weekly score points for the site chart
    if rc != 0:
        return 2
    rc = run("site.py")  # static site generation (published by publish.py)
    if rc != 0:
        return 2
    print("sync complete")
    return 0


if __name__ == "__main__":
    sys.exit(main())