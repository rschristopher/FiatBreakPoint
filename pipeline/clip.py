"""Two-economies chart data: real output vs. paper claims, 1959-present.

Builds site/docs/assets/data/clip_series.json for the home-page chart and
the real-vs-paper pillar.

Stacked layers (bottom to top, $tn):
  1. Real economy: nominal GDP (FRED: GDP, quarterly, from 1947)
  2. Paper money: M2 money stock (FRED: M2SL, monthly, from 1959)
  3. Government debt: federal public debt (FRED: GFDEBTN, monthly, from 1966)
  4. Private claims: household corporate equity + mutual fund shares,
     market value (FRED: BOGZ1LM193064105Q, quarterly, from 1987)

Right axis (log, $tn):
  5. Global OTC derivatives notional (BIS WS_OTC_DERIV2, semi-annual, from 1998)

The chart starts 1959 (when M2 data begins). A vertical marker at 1971
notes the Nixon gold-window closure. The visual story: GDP grows slowly
and steadily; the paper layers grow faster; the derivative notional
(right axis) is orders of magnitude above everything.
"""
from __future__ import annotations

import json
import pathlib
import zipfile

import pandas as pd
import requests

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "site" / "docs" / "assets" / "data"

FRED_CSV = "https://fred.stlouisfed.org/graph/fredgraph.csv"
BIS_URL = "https://data.bis.org/static/bulk/WS_OTC_DERIV2_csv_col.zip"

START = "1959-01-01"  # M2 data begins here


def fetch_fred(sid: str, cosd: str = "1945-01-01") -> pd.Series:
    """Fetch a FRED series via fredgraph.csv, cache under data/raw/."""
    path = RAW / f"{sid}.csv"
    if not path.exists():
        resp = requests.get(
            FRED_CSV,
            params={"id": sid, "cosd": cosd},
            headers={"User-Agent": "FiatBreakPoint research pipeline"},
            timeout=60,
        )
        resp.raise_for_status()
        if not resp.text.startswith("observation_date"):
            raise RuntimeError(f"Unexpected response for {sid}: {resp.text[:200]!r}")
        path.write_text(resp.text)
    df = pd.read_csv(path, parse_dates=["observation_date"])
    return df.set_index("observation_date")[sid].astype(float).dropna()


def fetch_bis_notional() -> pd.Series:
    """BIS OTC derivatives, outstanding notional, all dealers, $tn.

    Semi-annual, global. Downloads the BIS bulk zip, caches the extracted
    CSV under data/raw/.
    """
    cache = RAW / "bis_otc_deriv.csv"
    if not cache.exists():
        RAW.mkdir(parents=True, exist_ok=True)
        zip_path = RAW / "WS_OTC_DERIV2_csv_col.zip"
        if not zip_path.exists():
            resp = requests.get(BIS_URL, headers={"User-Agent": "FiatBreakPoint research pipeline"}, timeout=300)
            resp.raise_for_status()
            zip_path.write_bytes(resp.content)
        with zipfile.ZipFile(zip_path) as z:
            with z.open("WS_OTC_DERIV2_csv_col.csv") as f:
                cache.write_bytes(f.read())
        zip_path.unlink()

    df = pd.read_csv(cache, low_memory=False)
    df = df[
        (df["Measure"] == "Outstanding - notional amounts")
        & (df["Instrument"] == "Total (all instruments)")
        & (df["Risk category"] == "Total (all risk categories)")
        & (df["Counterparty sector"] == "Total (all counterparties)")
        & (df["Counterparty country"] == "All countries")
    ]
    period_cols = [c for c in df.columns if len(c) == 7 and c[:4].isdigit() and "-" in c]
    row = df.iloc[0]
    vals = {}
    for c in period_cols:
        v = row[c]
        if pd.notna(v) and v != "":
            year, half = c.split("-")
            month = "01" if half == "S1" else "07"
            vals[f"{year}-{month}-01"] = float(v) / 1e6  # $mm -> $tn
    s = pd.Series(vals, dtype=float)
    s.index = pd.to_datetime(s.index)
    return s.sort_index()


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    gdp = fetch_fred("GDP")                    # $bn, quarterly, 1947-
    m2 = fetch_fred("M2SL")                    # $bn, monthly, 1959-
    fed_debt = fetch_fred("GFDEBTN")           # $mm, monthly, 1966-
    equity = fetch_fred("BOGZ1LM193064105Q")   # $mm, quarterly, 1987-
    bis = fetch_bis_notional()                 # $tn, semi-annual, 1998-

    idx = pd.date_range(START, gdp.index.max(), freq="QS")

    def align(s: pd.Series) -> pd.Series:
        r = s.reindex(s.index.union(idx)).sort_index()
        r = r[~r.index.duplicated()].reindex(idx)
        return r.ffill()

    # NOTE: never ffill BACKWARD. A series that starts after the chart start
    # (fed debt 1966, equity 1987, BIS 1998) must be 0/absent before its first
    # print, not backfilled from future values. ffill only extends the last
    # known value FORWARD between prints (BIS semi-annual).
    gdp_q = align(gdp).bfill() / 1000      # $bn -> $tn (GDP starts 1947)
    m2_q = align(m2).bfill() / 1000        # $bn -> $tn (M2 starts 1959)
    debt_q = align(fed_debt).fillna(0) / 1e6   # $mm -> $tn
    eq_q = align(equity).fillna(0) / 1e6       # $mm -> $tn
    bis_q = align(bis)                           # already $tn, NaN before 1998

    # For stacking: equity is NaN before 1987. Fill with 0 so the stack
    # doesn't break; the chart will show the layer appearing in 1987.
    eq_q = eq_q.fillna(0)

    # Claims-to-GDP ratio (household equity only, for the article text)
    ratio = (eq_q / gdp_q).replace([float("inf")], None)

    payload = {
        "dates": [d.strftime("%Y-%m-%d") for d in idx],
        "gdp_tn": [round(float(x), 3) for x in gdp_q],
        "m2_tn": [round(float(x), 3) for x in m2_q],
        "fed_debt_tn": [round(float(x), 3) for x in debt_q],
        "equity_tn": [round(float(x), 2) for x in eq_q],
        "bis_notional_tn": [None if pd.isna(x) else round(float(x), 1) for x in bis_q],
        "ratio": [None if pd.isna(x) else round(float(x), 3) for x in ratio],
        "events": [
            {"date": "1971-08-15", "label": "Gold window closes"},
            {"date": "2008-09-15", "label": "Lehman"},
            {"date": "2020-03-16", "label": "Emergency QE"},
        ],
        "sources": {
            "gdp": "Nominal GDP, quarterly ($bn). FRED: GDP (BEA).",
            "m2": "M2 money stock, monthly ($bn). FRED: M2SL (Fed).",
            "fed_debt": "Federal public debt, monthly ($mm). FRED: GFDEBTN (Treasury).",
            "equity": "Household holdings of corporate equities and mutual fund shares, market value, quarterly ($mm). Fed Z.1 Financial Accounts L.193 (FRED: BOGZ1LM193064105Q).",
            "notional": "OTC derivatives outstanding notional, global, semi-annual ($tn). BIS semi-annual OTC derivatives statistics, bulk dataset WS_OTC_DERIV2 (data.bis.org). Forward-filled between semi-annual prints.",
        },
    }
    (OUT / "clip_series.json").write_text(json.dumps(payload))
    print(f"wrote {OUT / 'clip_series.json'} ({len(idx)} quarters, {idx[0].date()}..{idx[-1].date()})")

    # Summary
    last = len(idx) - 1
    print(
        f"latest: GDP ${payload['gdp_tn'][last]}tn, M2 ${payload['m2_tn'][last]}tn, "
        f"debt ${payload['fed_debt_tn'][last]}tn, equity ${payload['equity_tn'][last]}tn, "
        f"BIS ${payload['bis_notional_tn'][last]}tn"
    )


if __name__ == "__main__":
    main()
