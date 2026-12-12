"""Two-economies chart data: real output vs. paper claims, in gold ounces.

Builds site/docs/assets/data/clip_series.json for the home-page chart and
the real-vs-paper pillar.

Everything is priced in FINE OUNCES OF GOLD so the viewer sees what the
paper economy is really worth against the metal it claims to stand behind.

Stacked layers (bottom to top, gold oz, billions):
  1. Real economy: nominal GDP (FRED: GDP, quarterly, from 1947)
  2. Paper money: M2 money stock (FRED: M2SL, monthly, from 1959)
  3. Government debt: federal public debt (FRED: GFDEBTN, monthly, from 1966)
  4. Private claims: household corporate equity + mutual fund shares,
     market value (FRED: BOGZ1LM193064105Q, quarterly, from 1987)

Right axis (log, gold oz):
  5. Global OTC derivatives notional (BIS WS_OTC_DERIV2, semi-annual, 1998)

Gold price series (USD/oz):
  - 1959-1971: $35/oz, the Bretton Woods legal price (SmithsonianAgreement
    era; fixed by the US Treasury, a matter of public record).
  - 1970-present: World Gold Council published price (fsapi.gold.org),
    annual-to-daily depending on era.

The chart starts 1959 (M2 data begins). A vertical marker at 1971 notes
the Nixon gold-window closure. The visual story: the real economy (gold)
is a thin layer; the paper stack on top of it is enormous; the derivative
notional (right axis) is orders of magnitude above everything.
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


def fetch_bis_notional() -> pd.Series:
    """BIS OTC derivatives, outstanding notional, all dealers, $tn."""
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
    gold = fetch_gold()                        # $/oz, quarterly, 1959-

    idx = pd.date_range(START, gdp.index.max(), freq="QS")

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
    bis_q = align(bis)                 # $tn, NaN before 1998
    gold_q = align(gold)               # $/oz

    # Convert everything to gold ounces (billions of oz).
    # value[$] / price[$/oz] = oz. $bn * 1e9 / ($/oz) = oz; /1e9 = bn oz.
    def to_gold_bn(usd_bn: pd.Series) -> pd.Series:
        return usd_bn / gold_q  # $bn / ($/oz) = bn oz

    gdp_oz = to_gold_bn(gdp_q)
    m2_oz = to_gold_bn(m2_q)
    debt_oz = to_gold_bn(debt_q / 1000)   # $mm -> $bn -> oz
    eq_oz = to_gold_bn(eq_q / 1000)       # $mm -> $bn -> oz
    bis_oz = to_gold_bn(bis_q * 1000)     # $tn -> $bn -> oz

    # Claims-to-GDP ratio in gold (same as in dollars -- gold cancels).
    ratio = (eq_oz / gdp_oz).replace([float("inf")], None)

    payload = {
        "dates": [d.strftime("%Y-%m-%d") for d in idx],
        "gdp_oz": [round(float(x), 1) for x in gdp_oz],
        "m2_oz": [round(float(x), 1) for x in m2_oz],
        "fed_debt_oz": [round(float(x), 1) for x in debt_oz],
        "equity_oz": [round(float(x), 1) for x in eq_oz],
        "bis_notional_oz": [None if pd.isna(x) else round(float(x), 0) for x in bis_oz],
        "gold_usd_oz": [round(float(x), 1) for x in gold_q],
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
            "gold": "Gold price USD/oz. 1959-1971: $35 Bretton Woods legal price. 1970-present: World Gold Council published price (fsapi.gold.org).",
        },
    }
    (OUT / "clip_series.json").write_text(json.dumps(payload))
    print(f"wrote {OUT / 'clip_series.json'} ({len(idx)} quarters, {idx[0].date()}..{idx[-1].date()})")

    last = len(idx) - 1
    print(
        f"latest (gold oz, billions): GDP {payload['gdp_oz'][last]:,.0f} | "
        f"M2 {payload['m2_oz'][last]:,.0f} | debt {payload['fed_debt_oz'][last]:,.0f} | "
        f"equity {payload['equity_oz'][last]:,.0f} | BIS notional {payload['bis_notional_oz'][last]:,.0f} | "
        f"gold ${payload['gold_usd_oz'][last]:,.0f}/oz"
    )


if __name__ == "__main__":
    main()
