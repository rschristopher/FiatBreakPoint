"""Two-economies data: real output (nominal GDP) vs. paper claims.

Builds data/processed/clip_series.json for the home-page chart and the
real-vs-paper pillar. Two independent measures of the "paper economy"
(claims stacked on top of production), both public and re-computable:

  real    GDP, nominal, $bn (FRED: GDP, quarterly)
  claims  Household holdings of corporate equities and mutual fund
          shares, market value, $bn (FRED: BOGZ1LM193064105Q, Fed Z.1
          financial accounts, quarterly)
  notional BIS OTC derivatives outstanding notional amounts, global,
          $tn (BIS semi-annual survey, data.bis.org bulk dataset
          WS_OTC_DERIV2; reported by dealers worldwide, not US-only)

The chart plots the claims-to-real-output ratio: for every dollar of
annual real output, how many dollars of paper claims sit on top.
"""
from __future__ import annotations

import io
import json
import pathlib

import pandas as pd
import requests

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "site" / "docs" / "assets" / "data"

GDP_SID = "GDP"
CLAIMS_SID = "BOGZ1LM193064105Q"
FRED_CSV = "https://fred.stlouisfed.org/graph/fredgraph.csv"
BIS_URL = "https://data.bis.org/static/bulk/WS_OTC_DERIV2_csv_col.zip"


def fetch_fred(sid: str) -> pd.Series:
    """Fetch a FRED series via fredgraph.csv, cache under data/raw/."""
    path = RAW / f"{sid}.csv"
    if not path.exists():
        resp = requests.get(
            FRED_CSV,
            params={"id": sid, "cosd": "2006-01-01"},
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
    """BIS OTC derivatives, outstanding notional, all reporting dealers.

    Semi-annual, global ($ millions in the bulk file). Downloads the
    BIS bulk zip (gitignored under data/fdic_raw-style rules? no --
    cached under data/raw/bis/, excluded from the manifest since it is
    a third-party archive, but the extracted values are committed).
    """
    cache = RAW / "bis_otc_deriv.csv"
    if not cache.exists():
        import zipfile

        RAW.mkdir(parents=True, exist_ok=True)
        zip_path = RAW / "WS_OTC_DERIV2_csv_col.zip"
        if not zip_path.exists():
            resp = requests.get(BIS_URL, headers={"User-Agent": "FiatBreakPoint research pipeline"}, timeout=300)
            resp.raise_for_status()
            zip_path.write_bytes(resp.content)
        with zipfile.ZipFile(zip_path) as z:
            with z.open("WS_OTC_DERIV2_csv_col.csv") as f:
                cache.write_bytes(f.read())
        zip_path.unlink()  # don't keep the ~1.3MB archive; the CSV is kept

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
            # map 1998-S1 -> 1998-01-01, 1998-S2 -> 1998-07-01
            month = "01" if half == "S1" else "07"
            vals[f"{year}-{month}-01"] = float(v) / 1e6  # $mm -> $tn
    s = pd.Series(vals, dtype=float)
    s.index = pd.to_datetime(s.index)
    return s.sort_index()


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    gdp = fetch_fred(GDP_SID)          # quarterly, $bn
    claims = fetch_fred(CLAIMS_SID)    # quarterly, $mm
    bis = fetch_bis_notional()         # semi-annual, $tn

    idx = pd.date_range("2006-01-01", gdp.index.max(), freq="QS")

    def align(s: pd.Series, ffill: bool = True) -> pd.Series:
        r = s.reindex(s.index.union(idx)).sort_index()
        r = r[~r.index.duplicated()].reindex(idx)
        return r.ffill() if ffill else r

    gdp_q = align(gdp)
    claims_q = align(claims) / 1000.0  # $mm -> $bn
    bis_q = align(bis)                 # $tn, semi-annual -> ffilled

    ratio = claims_q / gdp_q

    payload = {
        "dates": [d.strftime("%Y-%m-%d") for d in idx],
        "gdp_tn": [round(float(x) / 1000, 3) for x in gdp_q],
        "claims_tn": [round(float(x) / 1000, 2) for x in claims_q],
        "bis_notional_tn": [None if pd.isna(x) else round(float(x), 1) for x in bis_q],
        "ratio": [round(float(x), 3) for x in ratio],
        "sources": {
            "real": "Nominal GDP, quarterly ($bn). FRED: GDP.",
            "claims": "Household holdings of corporate equities and mutual fund shares, market value, quarterly ($bn). Fed Z.1 Financial Accounts L.193 (FRED: BOGZ1LM193064105Q).",
            "notional": "OTC derivatives outstanding notional, global, semi-annual ($tn). BIS Triennial/semi-annual survey, bulk dataset WS_OTC_DERIV2 (data.bis.org). Dealer-reported worldwide; forward-filled between semi-annual prints.",
        },
    }
    (OUT / "clip_series.json").write_text(json.dumps(payload))
    print(f"wrote {OUT / 'clip_series.json'} ({len(idx)} quarters)")
    last = len(idx) - 1
    print(
        f"latest: GDP ${payload['gdp_tn'][last]}tn, claims ${payload['claims_tn'][last]}tn, "
        f"BIS notional {payload['bis_notional_tn'][last]}tn, ratio {payload['ratio'][last]}"
    )


if __name__ == "__main__":
    main()
