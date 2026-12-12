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
    # thin to weekly (Mondays) for a lighter client-side chart
    hist = hist.set_index("as_of").resample("W-MON").last().dropna().reset_index()

    payload = {
        "dates": [d.strftime("%Y-%m-%d") for d in hist["as_of"]],
        "repo": [round(float(x), 1) for x in hist["v2_repo"]],
        "banking": [round(float(x), 1) for x in hist["v1_banking"]],
        "employment": [round(float(x), 1) for x in hist["v3_employment"]],
        "composite": [round(float(x), 1) for x in hist["composite"]],
        "events": [
            {"date": "2008-09-15", "label": "Lehman"},
            {"date": "2019-09-17", "label": "Repo crisis"},
            {"date": "2020-03-16", "label": "Emergency cut"},
            {"date": "2023-03-10", "label": "SVB"},
        ],
    }
    (OUT / "chart_data.json").write_text(json.dumps(payload))
    print(f"wrote {OUT / 'chart_data.json'} ({len(payload['dates'])} weekly points)")


if __name__ == "__main__":
    main()