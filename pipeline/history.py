"""Compute the full historical score history and write to data/processed/.

Output: scores_history.csv with columns
    as_of, composite, band, v1_banking, v2_repo, v3_employment, top_measure

Cadence note (thoughts/data-cadence.md): daily repo score uses daily data; banking and
employment scores step with their publication cadence but are computed at daily
grain here so the stacked chart is continuous. Weekly publish = rows on Mondays.
"""
from __future__ import annotations

import pathlib

import pandas as pd

from pipeline.score import band, compute_index

OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / "processed"

# Banking (CRE concentration) and employment both exist from 1991. Repo does
# not: reserve balances begin 2002-12-18, and that measure is left blank
# until then rather than scored as zero.
START = pd.Timestamp("1991-01-01")


def build_history() -> pd.DataFrame:
    # daily grid over the union of available data, ending on the run date.
    # bdate_range stops at the last weekday, so a weekend run would otherwise
    # leave the newest row on Friday and the site would show a stale as_of.
    # The reading is computed when we run, so the last row is dated when we
    # ran even if no underlying series moved.
    run_date = pd.Timestamp.today().normalize()
    days = pd.bdate_range(START, run_date)
    if days[-1] != run_date:
        days = days.insert(len(days), run_date)
    # compute_index(d) scores against data published on or before d, so a
    # weekend run date carries the latest published readings forward.

    rows = []
    for i, d in enumerate(days):
        r = compute_index(d)
        vs = r["measures"]
        rows.append(
            {
                "as_of": d.date(),
                "composite": r["composite"],
                "band": band(r["composite"]),
                "v1_banking": vs["banking"]["score"],
                "v2_repo": vs["repo"]["score"],
                "v3_employment": vs["employment"]["score"],
                "top_measure": r["ranked"][0][0],
            }
        )
        if i % 500 == 0:
            print(f"  ...{d.date()} ({i}/{len(days)})")

    df = pd.DataFrame(rows)
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / "scores_history.csv"
    df.to_csv(out, index=False)
    print(f"wrote {out} ({len(df)} rows)")
    return df


if __name__ == "__main__":
    build_history()