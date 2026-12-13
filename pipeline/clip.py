"""Two-economies chart data, nominal dollars.

Builds site/docs/assets/data/clip_series.json for the home-page chart and
the real-vs-paper pillar. The chart itself is drawn by
site/docs/assets/fb-clip-chart.mjs.

The picture, in nominal $tn, 1947-present:

  bottom band: one year of US output (nominal GDP). Gold before 1971-07,
               green after.
  next band:   debt owed by all sectors (FRED TCMDO). The credit stock.
               Quarterly from 1945.
  top band:    corporate equities at market value (FRED
               BOGZ1LM893064105Q). Public and closely held. From 1945.

OTC derivatives notional is still emitted for the essay. It is not a
chart layer: the BIS series starts in 1998, and its face value would
flatten the dollar scale. Credit and equity are the investments and
leverage that already existed.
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
WGC_URL = "https://fsapi.gold.org/api/goldprice/v13/chart/price"

START = "1959-01-01"  # M2 data begins here
BRETTON_WOODS_OZ = 35.0  # $35/oz legal price, 1959-1971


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


def fetch_gold() -> pd.Series:
    """Gold price USD/oz: $35 Bretton Woods until 1971, then WGC published.

    Cached under data/raw/gold_usd_oz.csv. The WGC endpoint returns
    [timestamp_ms, price] pairs; timestamps are milliseconds since epoch.
    """
    cache = RAW / "gold_usd_oz.csv"
    if not cache.exists():
        resp = requests.get(WGC_URL, headers={"User-Agent": "FiatBreakPoint research pipeline"}, timeout=60)
        resp.raise_for_status()
        data = resp.json()
        usd = data["chartData"]["USD"]
        rows = []
        for ts_ms, price in usd:
            dt = pd.Timestamp.fromtimestamp(ts_ms / 1000, tz="UTC")
            rows.append((dt.strftime("%Y-%m-%d"), float(price)))
        rows.sort()
        df = pd.DataFrame(rows, columns=["date", "price"])
        df.to_csv(cache, index=False)

    df = pd.read_csv(cache, parse_dates=["date"])
    wgc = df.set_index("date")["price"]

    # Splice: $35/oz before the first WGC print (1970), WGC after.
    full_idx = pd.date_range(START, wgc.index.max(), freq="QS")
    spliced = pd.Series(BRETTON_WOODS_OZ, index=full_idx, dtype=float)
    # overlay WGC (resampled to quarterly, forward-filled)
    wgc_q = wgc.reindex(wgc.index.union(full_idx)).sort_index()
    wgc_q = wgc_q[~wgc_q.index.duplicated()].reindex(full_idx).ffill()
    spliced = spliced.where(wgc_q.isna() | (spliced.index < wgc_q.first_valid_index()), wgc_q)
    # cleaner: use WGC wherever it exists, else $35
    spliced = wgc_q.copy()
    spliced[spliced.isna()] = BRETTON_WOODS_OZ
    return spliced


# BIS risk-category partition of the published world total. "Foreign
# exchange" excludes the "including gold" double-count; "Commodities" is
# the single commodities row, not the metal sub-rows. These six parts
# sum to "Total (all risk categories)".
BIS_RISKS = (
    ("Total (all risk categories)", "total"),
    ("Interest rate", "ir"),
    ("Foreign exchange", "fx"),
    ("Equity", "equity"),
    ("Credit Derivatives", "credit"),
    ("Commodities", "commodity"),
    ("Other derivatives", "other"),
)


def _load_bis_table() -> pd.DataFrame:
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
    return pd.read_csv(cache, low_memory=False)


def fetch_bis() -> pd.DataFrame:
    """BIS OTC outstanding notional by risk category, $tn, semi-annual.

    Filters match the published world total: all instruments, all
    counterparties, all currencies, all maturities, net-net basis.
    """
    df = _load_bis_table()
    mask = (
        (df["Measure"] == "Outstanding - notional amounts")
        & (df["Instrument"] == "Total (all instruments)")
        & (df["Counterparty sector"] == "Total (all counterparties)")
        & (df["Counterparty country"] == "All countries")
        & (df["Reporting country"] == "All countries")
        & (df["Currency leg 1"] == "Total (all currencies)")
        & (df["Currency leg 2"] == "Total (all currencies)")
        & (df["Maturity"] == "Total (all maturities)")
        & (df["Underlying risk sector"] == "Total (all sectors)")
        & (df["Execution method"] == "Total (all methods)")
        & (df["Basis"] == "Net - net")
    )
    sub = df.loc[mask]
    period_cols = [c for c in df.columns if len(c) == 7 and c[:4].isdigit() and "-" in c]
    frames = {}
    for label, key in BIS_RISKS:
        rows = sub[sub["Risk category"] == label]
        if len(rows) != 1:
            raise RuntimeError(f"Expected one BIS row for {label!r}, found {len(rows)}")
        row = rows.iloc[0]
        vals = {}
        for c in period_cols:
            v = row[c]
            if pd.notna(v) and v != "":
                year, half = c.split("-")
                month = "01" if half == "S1" else "07"
                vals[f"{year}-{month}-01"] = float(v) / 1e6  # $ millions -> $tn
        s = pd.Series(vals, dtype=float)
        s.index = pd.to_datetime(s.index)
        frames[key] = s.sort_index()
    out = pd.DataFrame(frames).sort_index()
    parts = ["ir", "fx", "equity", "credit", "commodity", "other"]
    resid = (out["total"] - out[parts].sum(axis=1)).abs()
    bad = resid[resid > 0.05]  # $50bn; the partition should match to rounding
    if len(bad):
        raise RuntimeError(f"BIS risk categories do not sum to the published total:\n{bad}")
    return out


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    gdp = fetch_fred("GDP")                    # $bn, quarterly, 1947-
    m2 = fetch_fred("M2SL")                    # $bn, monthly, 1959-
    fed_debt = fetch_fred("GFDEBTN")           # $mm, monthly, 1966-
    equity = fetch_fred("BOGZ1LM193064105Q")   # household equity, $mm, quarterly, 1987-
    credit = fetch_fred("TCMDO")               # all-sectors debt, $ millions, quarterly, 1945-
    equity_mkt = fetch_fred("BOGZ1LM893064105Q")  # all corporate equity, mkt value, $ millions, 1945-
    bis = fetch_bis()                          # $tn by risk category, semi-annual, 1998-
    gold = fetch_gold()                        # $/oz, quarterly, 1959-

    # 1947, not 1959: GDP, credit, and equity all exist. 1959 was only
    # the start of M2, which is not a layer on this chart.
    idx = pd.date_range(gdp.index.min(), gdp.index.max(), freq="QS")

    def align(s: pd.Series, fill_zero: bool = False) -> pd.Series:
        """Align to quarterly index. Forward-fill between prints; never
        backward-fill (a series starting later must be absent/0 before its
        first print, not backfilled from future values)."""
        r = s.reindex(s.index.union(idx)).sort_index()
        r = r[~r.index.duplicated()].reindex(idx)
        r = r.ffill()
        if fill_zero:
            r = r.fillna(0)
        return r

    gdp_q = align(gdp)                 # $bn
    m2_q = align(m2)                   # $bn
    debt_q = align(fed_debt, True)     # $mm, 0 before 1966
    eq_q = align(equity, True)         # $mm, 0 before 1987
    bis_q = {col: align(bis[col]) for col in bis.columns}  # $tn, NaN before 1998
    gold_q = align(gold)               # $/oz

    # All in nominal $tn (gold pricing removed: dividing by a falling gold
    # price inflated the paper layers in the 1980s-90s, distorting the story).
    gdp_tn = gdp_q / 1000              # $bn -> $tn
    m2_tn = m2_q / 1000                # $bn -> $tn
    debt_tn = debt_q / 1e6             # $mm -> $tn
    eq_tn = eq_q / 1e6                 # $mm -> $tn
    credit_tn = align(credit) / 1e6    # $ millions -> $tn
    eqm_tn = align(equity_mkt) / 1e6   # $ millions -> $tn

    def opt(s: pd.Series, nd: int) -> list:
        return [None if pd.isna(x) else round(float(x), nd) for x in s]

    # Household equity / GDP. Kept for the essay; not a chart layer.
    ratio = (eq_tn / gdp_tn).replace([float("inf")], None)

    payload = {
        "dates": [d.strftime("%Y-%m-%d") for d in idx],
        "gdp_tn": opt(gdp_tn, 3),
        "m2_tn": opt(m2_tn, 3),
        "fed_debt_tn": opt(debt_tn, 3),
        "equity_tn": opt(eq_tn, 2),
        "credit_tn": opt(credit_tn, 2),
        "equity_mkt_tn": opt(eqm_tn, 2),
        "bis_notional_tn": opt(bis_q["total"], 1),
        "bis_ir_tn": opt(bis_q["ir"], 1),
        "bis_fx_tn": opt(bis_q["fx"], 1),
        "bis_credit_tn": opt(bis_q["credit"], 1),
        "bis_equity_tn": opt(bis_q["equity"], 1),
        "bis_commodity_tn": opt(bis_q["commodity"], 1),
        "bis_other_tn": opt(bis_q["other"], 1),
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
            "credit": "All sectors; debt securities and loans; liability, quarterly, millions of dollars. FRED: TCMDO (Fed Z.1). Households, business, government, and the financial sector.",
            "equity_mkt": "All sectors; corporate equities; liability, market value, quarterly, millions of dollars. FRED: BOGZ1LM893064105Q (Fed Z.1). Listed and closely held corporate equity.",
            "notional": "OTC derivatives outstanding notional, global, semi-annual ($tn). BIS WS_OTC_DERIV2, all instruments, all counterparties, all currencies, all maturities, net-net. Forward-filled between semi-annual prints.",
            "notional_parts": "Same BIS total split by risk category: interest rate, foreign exchange (excluding the gold double-count), credit derivatives, equity-linked, commodities, other. The parts sum to bis_notional_tn.",
        },
    }
    (OUT / "clip_series.json").write_text(json.dumps(payload))
    print(f"wrote {OUT / 'clip_series.json'} ({len(idx)} quarters, {idx[0].date()}..{idx[-1].date()})")

    last = len(idx) - 1
    print(
        f"latest ($tn): GDP {payload['gdp_tn'][last]} | "
        f"M2 {payload['m2_tn'][last]} | debt {payload['fed_debt_tn'][last]} | "
        f"equity {payload['equity_tn'][last]} | credit {payload['credit_tn'][last]} | "
        f"equity mkt {payload['equity_mkt_tn'][last]} | "
        f"BIS notional {payload['bis_notional_tn'][last]}"
    )


if __name__ == "__main__":
    main()
