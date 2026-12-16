"""Signature chart: stacked three-measure risk history with event markers.

Reads data/processed/scores_history.csv and writes:
    output/fiat_breakpoint_stacked.png
"""
from __future__ import annotations

import pathlib

import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "output"

EVENTS = [
    ("2008-09-15", "Lehman"),
    ("2019-09-17", "Repo crisis"),
    ("2020-03-16", "Emergency cut"),
    ("2023-03-10", "SVB"),
]

COLORS = {"v2_repo": "#2b6cb0", "v1_banking": "#c05621", "v3_employment": "#6b46c1"}
LABELS = {"v2_repo": "Repo/liquidity lockup", "v1_banking": "Banking/CRE wall", "v3_employment": "Employment trap door"}


def main() -> None:
    df = pd.read_csv(ROOT / "data" / "processed" / "scores_history.csv", parse_dates=["as_of"])
    df = df.set_index("as_of").sort_index()
    # Repo is blank before reserve balances exist. A stack has no "missing"
    # band; zero here means no band, not a reading of calm conditions.
    df["v2_repo"] = df["v2_repo"].fillna(0)

    fig, (ax, ax2) = plt.subplots(
        2,
        1,
        figsize=(13, 7.5),
        sharex=True,
        gridspec_kw={"height_ratios": [3, 1], "hspace": 0.08},
    )

    # --- top panel: stack-ranked area of the three measures ---
    # Stack in ranked order per day so the chart shows "stack ranked by risk"
    cols = ["v2_repo", "v1_banking", "v3_employment"]
    stacked = df[cols].values
    order = np.argsort(-stacked, axis=1)  # rank per row
    # Per row, take the column ranked i-th. NOTE: values[:, order[:, i]] would
    # be 2-axis fancy indexing -> a (rows, rows) grid per series (~88M elements
    # x3, OOM). Index per-row instead.
    rows = np.arange(len(stacked))
    ax.stackplot(
        df.index,
        *[stacked[rows, order[:, i]] for i in range(3)],
        colors=[COLORS[c] for c in cols],
        alpha=0.85,
        labels=[LABELS[c] for c in cols],
    )

    ax.set_ylabel("Measure risk score")
    ax.set_ylim(0, 100)
    ax.set_yticks([0, 25, 50, 75, 100])
    ax.set_yticklabels(["0 benign", "25", "50", "75", "100 breakpoint"])
    ax.axhline(75, color="crimson", lw=1, ls="--", alpha=0.6)
    ax.text(df.index[1], 76, "breakpoint-conditions line", fontsize=8, color="crimson")
    ax.legend(loc="upper left", fontsize=9, framealpha=0.9)
    ax.set_title(
        "Fiat Breakpoint: three measures of forced Fed intervention",
        fontsize=14,
        fontweight="bold",
        loc="left",
    )

    for date, label in EVENTS:
        ax.axvline(pd.Timestamp(date), color="black", lw=0.8, alpha=0.5)
        ax.annotate(
            label,
            xy=(pd.Timestamp(date), 100),
            fontsize=8,
            rotation=90,
            va="top",
            ha="right",
        )

    # --- bottom panel: composite line ---
    ax2.plot(df.index, df["composite"], color="black", lw=1.2)
    ax2.set_ylabel("Composite")
    ax2.set_ylim(0, 100)
    for date, label in EVENTS:
        ax2.axvline(pd.Timestamp(date), color="black", lw=0.8, alpha=0.5)

    ax2.xaxis.set_major_locator(mdates.YearLocator(2))
    ax2.xaxis.set_major_formatter(mdates.DateFormatter("%Y"))

    fig.suptitle(
        "",
    )
    note = (
        "Scores 0-100, calibrated on historical forced-intervention episodes (2008, 2019, 2020). "
        "Banking measure is a lower bound until FDIC bank-level data is ingested. "
        "Measurement of conditions, not a forecast."
    )
    fig.text(0.01, 0.005, note, fontsize=7.5, color="gray")

    OUT.mkdir(exist_ok=True)
    fig.savefig(OUT / "fiat_breakpoint_stacked.png", dpi=150, bbox_inches="tight")
    print(f"wrote {OUT / 'fiat_breakpoint_stacked.png'}")


if __name__ == "__main__":
    main()