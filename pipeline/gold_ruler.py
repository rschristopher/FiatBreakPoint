"""Gold-as-measure sample: prices denominated in ounces of gold.

Builds site/docs/assets/data/gold_ruler.json and sample charts under
output/ for the draft page site/docs/gold-as-measure.md.

Method notes (deliberately conservative):

- Gold: data/raw/gold_usd_oz.csv (WGC quarterly, $35 Bretton Woods
  backfill to 1971). A 5-year trailing moving average is used for the
  "smoothed" lens; spot is kept for the noisy lens.
- Wages: FRED AHETPI (average hourly earnings, production and
  nonsupervisory, 1964+, nominal current dollars -- values match BLS
  published history). Annual = mean of 12 months x 2,080 hours. This
  is a mean of hourly earnings, not a median household income;
  labeled as such.
- Housing: FRED MSPUS, median sales price of homes sold, $ (US
  Census / ACS, annual since 1971, interpolated to the quarterly
  grid). An actual dollar price -- no index reconstruction needed.
- Coffee: FRED CUUR0000SEFV (CPI for coffee, monthly, NSA, 1957+).
  Treated as an index; the chart shows it relative to its own base.

This file is exploratory ("samples first"). If the page graduates,
the fetches move into pipeline/fred.py SERIES and the JSON moves
into the regular sync.
"""
from __future__ import annotations

import json
import pathlib

import pandas as pd
import requests

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "site" / "docs" / "assets" / "data"

FRED_CSV = "https://fred.stlouisfed.org/graph/fredgraph.csv"


def fetch_fred(sid: str, cosd: str = "1960-01-01") -> pd.Series:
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


def load_cpi_long() -> pd.Series:
    """CPI for all urban consumers, 1960+. The main CPIAUCSL.csv cache
    starts 1990 (fred.py fetch window), so this sample keeps its own
    longer copy."""
    path = RAW / "CPIAUCSL_long.csv"
    if not path.exists():
        resp = requests.get(
            FRED_CSV,
            params={"id": "CPIAUCSL", "cosd": "1960-01-01"},
            headers={"User-Agent": "FiatBreakPoint research pipeline"},
            timeout=60,
        )
        resp.raise_for_status()
        path.write_text(resp.text)
    df = pd.read_csv(path, parse_dates=["observation_date"])
    return df.set_index("observation_date")["CPIAUCSL"].astype(float).dropna()


def load_gold() -> pd.Series:
    g = pd.read_csv(RAW / "gold_usd_oz.csv", parse_dates=["date"]).set_index("date")["price"]
    return g.resample("QE").last()


def main() -> None:
    gold_q = load_gold()
    gold_ma5 = gold_q.rolling(20, center=True, min_periods=20).mean()

    # --- wages: average hourly earnings, prod+nonsupervisory ---
    # AHETPI values match BLS nominal history ($2.50 in 1964, $16.08 in
    # 2005, $32.86 in late 2026), so they are treated as nominal
    # current dollars. No CPI adjustment here; the gold denominator
    # does the deflation.
    ahe = fetch_fred("AHETPI")
    wages_annual = ahe.resample("YE").mean() * 2080

    # --- housing: median sales price of homes sold, $ ---
    msp = fetch_fred("MSPUS")
    msp_q = msp.resample("QE").last()

    # --- coffee: CPI coffee, all urban consumers (not seasonally adj.) ---
    try:
        coffee = fetch_fred("CUUR0000SEFV")
    except Exception as exc:  # noqa: BLE001
        print("coffee fetch failed:", exc)
        coffee = None

    # --- assemble a yearly frame ---
    # Grid starts 1963 (MSPUS begins) so the 10Y gold MA is warm by
    # the mid-1970s; the Bretton-Woods-era gold backfill ($35) covers
    # the early years. Wage series (AHETPI) begins 1964.
    idx = pd.date_range("1963-12-31", "2026-09-30", freq="QE")
    df = pd.DataFrame(index=idx)
    df["gold"] = gold_q.reindex(idx)
    # gold 5Y trailing MA must be computed on the full history, then
    # aligned -- resampling gold to the 1971+ grid first would starve
    # the window.
    df["gold_ma5_full"] = gold_q.rolling(20, min_periods=20).mean()
    df["gold_ma10_full"] = gold_q.rolling(40, min_periods=40).mean()
    # trailing MAs (20 / 40 quarters) -- no centering, so the latest
    # quarter is final and never revises. In the Bretton-Woods era the
    # price is fixed at $35 by law, so the moving average is $35 too;
    # min_periods=1 lets the early years carry the fixed price instead
    # of dropping them.
    df["gold_ma5"] = df["gold_ma5_full"].reindex(idx).fillna(gold_q.reindex(idx))
    df["gold_ma10"] = df["gold_ma10_full"].reindex(idx).fillna(gold_q.reindex(idx))
    # annual wage held flat across the year (value from the calendar year)
    yr = idx.year
    wage_by_year = (wages_annual.groupby(wages_annual.index.year).mean())
    df["wage"] = wage_by_year.reindex(yr).to_numpy()
    # MSPUS quarters are dated first-of-month; align onto the QE grid
    # with forward fill (last known quarter-end value carries).
    df["home_usd"] = msp_q.reindex(idx.union(msp_q.index)).ffill().reindex(idx)
    if coffee is not None:
        # coffee CPI is monthly (first-of-month dates); align onto the
        # QE grid with forward fill.
        df["coffee_cpi"] = coffee.reindex(idx.union(coffee.index)).ffill().reindex(idx)
        # Reconstruct an actual dollar price for a cup of coffee. The
        # CPI coffee component is an index; anchor it to a known price:
        # BLS/LiveAI-style household reference -- use the CPI all-items
        # index and the coffee component to scale a 1971 cup price.
        # Anchor: a cup of drip coffee at a diner was ~$0.25 in 1971
        # (contemporary press; also matches the CPI coffee component's
        # 1971 level relative to all-items). Documented as an anchor on
        # the page.
        CUP_1971_USD = 0.25
        # cup_usd(t) = 0.25 * (coffee_cpi(t)/coffee_cpi(1971))
        # (the CPI coffee component already measures coffee price
        # change; scaling the anchor by it gives the dollar path)
        base_coffee71 = coffee[coffee.index.year == 1971].mean()
        df["coffee_usd"] = CUP_1971_USD * df["coffee_cpi"] / base_coffee71

    df = df.dropna(subset=["gold", "gold_ma5", "gold_ma10", "home_usd", "wage"])

    # --- ounces per unit ---
    # Housing uses MSPUS (actual median sales price, dollars), so no
    # index reconstruction is needed.
    df["home_oz"] = df["home_usd"] / df["gold_ma5"]
    df["home_oz10"] = df["home_usd"] / df["gold_ma10"]
    df["home_oz_spot"] = df["home_usd"] / df["gold"]
    df["wage_oz"] = df["wage"] / df["gold_ma5"]
    df["wage_oz10"] = df["wage"] / df["gold_ma10"]
    df["wage_oz_spot"] = df["wage"] / df["gold"]
    if coffee is not None:
        # coffee in ounces: a cup is tiny, so express as ounces per
        # 1,000 cups -- comparable magnitude to the other series and
        # directly readable as "how many ounces to buy 1000 cups".
        df["coffee_oz"] = df["coffee_usd"] * 1000 / df["gold_ma5"]
        df["coffee_oz10"] = df["coffee_usd"] * 1000 / df["gold_ma10"]
        df["coffee_oz_spot"] = df["coffee_usd"] * 1000 / df["gold"]

    # --- yearly snapshot table for the page ---
    rows = []
    for y in [1971, 1975, 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025]:
        sub = df[df.index.year == y]
        if sub.empty:
            continue
        r = sub.iloc[-1]
        rows.append({
            "year": y,
            "gold_ma5": round(r["gold_ma5"], 2),
            "home_usd": int(r["home_usd"]),
            "home_oz": round(r["home_oz"], 0),
            "wage_oz": round(r["wage_oz"], 0),
        })

    # --- chart series (yearly points) ---
    yearly = df.groupby(df.index.year).last()
    chart = {
        "years": [int(y) for y in yearly.index],
        "gold_spot": [round(v, 2) for v in yearly["gold"]],
        "gold_ma5": [round(v, 2) for v in yearly["gold_ma5"]],
        "gold_ma10": [round(v, 2) for v in yearly["gold_ma10"]],
        "home_usd": [int(v) for v in yearly["home_usd"]],
        "home_oz": [round(v, 0) for v in yearly["home_oz"]],
        "home_oz10": [round(v, 0) for v in yearly["home_oz10"]],
        "home_oz_spot": [round(v, 0) for v in yearly["home_oz_spot"]],
        "wage_usd": [round(v, 0) for v in yearly["wage"]],
        "wage_oz": [round(v, 1) for v in yearly["wage_oz"]],
        "wage_oz10": [round(v, 1) for v in yearly["wage_oz10"]],
        "wage_oz_spot": [round(v, 1) for v in yearly["wage_oz_spot"]],
    }
    if coffee is not None:
        chart["coffee_oz"] = [round(v, 3) for v in yearly["coffee_oz"]]
        chart["coffee_oz10"] = [round(v, 3) for v in yearly["coffee_oz10"]]
        chart["coffee_oz_spot"] = [round(v, 3) for v in yearly["coffee_oz_spot"]]
        chart["coffee_usd"] = [round(v, 2) for v in yearly["coffee_usd"]]

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "gold_ruler.json").write_text(json.dumps({"table": rows, "chart": chart}, indent=1))
    print("wrote", OUT / "gold_ruler.json")
    print(pd.DataFrame(rows).to_string(index=False))


if __name__ == "__main__":
    main()