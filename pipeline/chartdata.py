"""Emit score history + FDIC data as JSON for the interactive site chart.

The site renders the chart client-side (Chart.js) from these JSON files;
matplotlib is no longer the charting path for the website (it remains for
static report generation if ever needed).
"""
from __future__ import annotations

import json
import pathlib

import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "site" / "docs" / "assets" / "data"


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    hist = pd.read_csv(ROOT / "data" / "processed" / "scores_history.csv", parse_dates=["as_of"])
    # thin to weekly (Mondays) for a lighter client-side chart.
    # Do not drop rows where repo is blank: that series starts in Dec 2002.
    hist = hist.set_index("as_of").resample("W-MON").last()
    hist = hist.dropna(subset=["v1_banking", "v3_employment", "composite"]).reset_index()

    def num(x):
        if pd.isna(x):
            return None
        return round(float(x), 1)

    dates = [d.strftime("%Y-%m-%d") for d in hist["as_of"]]
    # Markers must land on a weekly point or the chart skips them.
    def snap(iso: str) -> str:
        target = pd.Timestamp(iso)
        idx = (hist["as_of"] - target).abs().idxmin()
        return hist.loc[idx, "as_of"].strftime("%Y-%m-%d")

    payload = {
        "dates": dates,
        "repo": [num(x) for x in hist["v2_repo"]],
        "banking": [num(x) for x in hist["v1_banking"]],
        "employment": [num(x) for x in hist["v3_employment"]],
        "composite": [num(x) for x in hist["composite"]],
        "events": [
            {
                "date": snap("2008-09-15"),
                "label": "Lehman",
                "note": "Banks, repo, and derivatives seized. The Fed cut rates and opened emergency lending facilities -- then balance-sheet purchases.",
            },
            {
                "date": snap("2019-09-17"),
                "label": "Repo crisis",
                "note": "Overnight funding locked at 10% against a 2% target. Banks and jobs were calm; the Fed injected cash and restarted balance-sheet growth anyway.",
            },
            {
                "date": snap("2020-03-16"),
                "label": "March 2020",
                "note": "The Treasury market seized. The Fed cut to zero and printed without a limit -- unlimited QE.",
            },
            {
                "date": snap("2023-03-10"),
                "label": "SVB",
                "note": "One bank failed on unrealized losses. The Fed opened a backstop for every bank, though the broad numbers barely moved.",
            },
        ],
    }
    (OUT / "chart_data.json").write_text(json.dumps(payload))
    print(f"wrote {OUT / 'chart_data.json'} ({len(payload['dates'])} weekly points)")


if __name__ == "__main__":
    main()