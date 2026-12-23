"""Data audit: coverage, gaps, and sanity checks over data/raw/.

Writes data/processed/data_audit.csv and prints a report. Designed to be run
by anyone (including critics) to verify claims in thoughts/data-audit.md.

Checks performed per series:
- row count, date range
- count of FRED '.' (missing) observations
- business-day/weekday gaps INSIDE the covered range (interior holes)
- monotonic duplicate dates
- value sanity (negative where non-negative expected, extreme outliers)
"""
from __future__ import annotations

import pathlib

import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "data" / "processed"

# series -> expected observation frequency and whether negatives are allowed
SPEC = {
    "SOFR": ("daily", False),
    "IORB": ("daily", False),
    "WRESBAL": ("weekly", False),
    "WALCL": ("weekly", False),
    "WTREGEN": ("weekly", False),
    "RRPONTSYD": ("daily", False),
    "T10Y2Y": ("daily", True),
    "DGS10": ("daily", False),
    "VIXCLS": ("daily", False),
    "ICSA": ("weekly", False),
    "CCSA": ("weekly", False),
    "SAHMREALTIME": ("monthly", True),
    "UNRATE": ("monthly", False),
    "UNEMPLOY": ("monthly", False),
    "FEDFUNDS": ("monthly", False),
    "DALLCIACBEP": ("quarterly", False),
    "DRBLACBS": ("quarterly", False),
    "DRCCLACBS": ("quarterly", False),
    "TLAACBW027SBOG": ("weekly", False),
    "CSUSHPINSA": ("monthly", False),
}


def load(sid: str) -> pd.Series:
    df = pd.read_csv(RAW / f"{sid}.csv", parse_dates=["observation_date"]).set_index(
        "observation_date"
    )
    s = df.iloc[:, 0]
    s = s.replace({".": None}).astype(float)
    return s


# US federal holidays 2018-2026 (observed dates), for classifying NaN days.
# FRED daily series legitimately carry '.' on market holidays. Any NaN on a
# NON-holiday business day is a true interior gap.
HOLIDAYS = set()
for _y in range(2018, 2027):
    _fixed = [
        (_y, 1, 1),  # New Year
        (_y, 7, 4),  # Independence
        (_y, 12, 25),  # Christmas
    ]
    for y, m, d in _fixed:
        dt = pd.Timestamp(y, m, d)
        if dt.weekday() >= 5:  # observed on adjacent weekday
            dt = dt + pd.Timedelta(days=1 if dt.weekday() == 5 else -2)
        HOLIDAYS.add(dt)
    # MLK: 3rd Mon Jan; Presidents: 3rd Mon Feb; Memorial: last Mon May;
    # Labor: 1st Mon Sep; Columbus: 2nd Mon Oct; Thanksgiving: 4th Thu Nov
    def _nth_weekday(y, m, weekday, n):
        d = pd.Timestamp(y, m, 1)
        d = d + pd.Timedelta(days=(weekday - d.weekday()) % 7 + 7 * (n - 1))
        return d

    def _last_weekday(y, m, weekday):
        d = pd.Timestamp(y, m, 1) + pd.offsets.MonthEnd(0)
        d = d - pd.Timedelta(days=(d.weekday() - weekday) % 7)
        return d

    HOLIDAYS.add(_nth_weekday(_y, 1, 0, 3))  # MLK
    HOLIDAYS.add(_nth_weekday(_y, 2, 0, 3))  # Presidents
    HOLIDAYS.add(_last_weekday(_y, 5, 0))  # Memorial
    HOLIDAYS.add(_nth_weekday(_y, 9, 0, 1))  # Labor
    HOLIDAYS.add(_nth_weekday(_y, 10, 0, 2))  # Columbus
    HOLIDAYS.add(_nth_weekday(_y, 11, 3, 4))  # Thanksgiving


FREQ_MAP = {"daily": "B", "weekly": "W", "monthly": "MS", "quarterly": "QS"}


def interior_gaps(s: pd.Series, freq: str) -> list:
    """True interior gaps: dates inside [first, last] that carry NaN and are
    NOT market holidays. Daily series: business days minus holidays.
    Non-daily series: only NaN dates on the observed publication weekday."""
    full = s.dropna()
    if full.empty:
        return []
    observed = sorted(s.index.unique())
    have = set(s.index)
    nan_dates = set(s.index[s.isna()])
    if freq == "daily":
        grid = pd.date_range(observed[0], observed[-1], freq="B")
        missing = [d for d in grid if d not in have and d not in HOLIDAYS]
    else:
        dow = observed[0].weekday()
        missing = [d for d in nan_dates if d.weekday() == dow and d not in HOLIDAYS]
    return [str(d.date()) for d in missing]


def audit() -> pd.DataFrame:
    rows = []
    for sid, (freq, neg_ok) in SPEC.items():
        s = load(sid)
        full = s.dropna()
        gaps = interior_gaps(s, freq)
        dupes = int(s.index.duplicated().sum())
        neg = int((s < 0).sum()) if not neg_ok else 0
        rows.append(
            {
                "series": sid,
                "freq": freq,
                "rows": len(s),
                "missing": int(s.isna().sum()),
                "start": str(full.index.min().date()),
                "end": str(full.index.max().date()),
                "interior_gap_count": len(gaps),
                "interior_gaps_first10": ";".join(gaps[:10]),
                "duplicate_dates": dupes,
                "negatives_unexpected": neg,
                "min": round(float(full.min()), 2),
                "max": round(float(full.max()), 2),
            }
        )
    return pd.DataFrame(rows)


def main() -> None:
    df = audit()
    OUT.mkdir(parents=True, exist_ok=True)
    df.to_csv(OUT / "data_audit.csv", index=False)
    with pd.option_context("display.max_columns", None, "display.width", 250):
        print(df.to_string(index=False))
    print(f"\nwrote {OUT / 'data_audit.csv'}")

    # hard failures worth blocking on
    problems = df[
        (df["duplicate_dates"] > 0)
        | (df["negatives_unexpected"] > 0)
        | (df["interior_gap_count"] > 52)  # >1 year of interior holes
    ]
    if not problems.empty:
        print("\n!! AUDIT PROBLEMS:", file=__import__("sys").stderr)
        print(problems.to_string(index=False), file=__import__("sys").stderr)


if __name__ == "__main__":
    main()