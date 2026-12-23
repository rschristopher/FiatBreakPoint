"""Fiat Breakpoint Index — scoring for the three measures.

Design principles (see thoughts/data-cadence.md):

- Thresholds are calibrated from historical breakpoint episodes
  (2007-08 GFC, Sept 2019 repo crisis, Mar 2020, Mar 2023 SVB), NOT arbitrary cuts.
- Each measure maps to 0-100. 0 = benign conditions. 100 = conditions historically
  associated with forced Fed intervention.
- Measure 1 (banking) is structurally quarterly; Measure 3 (employment) monthly/weekly;
  Measure 2 (repo/liquidity) daily. The index refreshes weekly with a daily
  circuit-breaker check on the repo measure.
- This module scores conditions. It makes no forecasts.

CALIBRATION CAVEAT: threshold curves below are first-pass, anchored on published
episode magnitudes. The backtest (see compute_index output vs. 2008/2019/2020/2023)
shows the expected pattern - the plumbing/seizure episodes (2008, 2019) score high
via the repo measure; the idiosyncratic banking episode (SVB 2023) does NOT, because
system-level aggregate data did not show pre-SVB stress. Closing that gap requires
FDIC call-report ingestion (bank-level AOCI losses), the known Phase 1 gap.
"""
from __future__ import annotations

import pandas as pd


_SERIES_CACHE: dict[str, pd.Series] = {}


def _load(series_id: str) -> pd.Series:
    import pathlib

    cached = _SERIES_CACHE.get(series_id)
    if cached is not None:
        return cached
    raw = pathlib.Path(__file__).resolve().parent.parent / "data" / "raw"
    df = pd.read_csv(raw / f"{series_id}.csv", parse_dates=["observation_date"])
    df = df.set_index("observation_date")
    # FRED marks missing values with '.'
    s = df.iloc[:, 0].replace({".": None}).astype(float)
    _SERIES_CACHE[series_id] = s
    return s


def _piecewise(x: float, pts: list[tuple[float, float]]) -> float:
    """Linear interpolation through (x, score) points, clamped at ends."""
    if x <= pts[0][0]:
        return pts[0][1]
    if x >= pts[-1][0]:
        return pts[-1][1]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x0 <= x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return pts[-1][1]


# ---------------------------------------------------------------------------
# Measure 2: Repo market lockup / liquidity
# Daily. Primary signal: SOFR - IORB spread (bps). Calibrated on Sept 2019
# (SOFR spiked to 5.25% vs IORB 2.30%, i.e. ~+295 bps; week average ~+150 bps).
# Supporting: reserve balances vs trailing high (QT drain; Sept 2019 squeeze
# coincided with reserves falling ~$700B from peak).
# ---------------------------------------------------------------------------

# score(bps spread above IORB), week-max: normal is 0-5; Sept 2019 was ~+150-295
SPREAD_PTS = [(0, 0), (10, 0), (25, 20), (50, 50), (100, 80), (200, 100)]


def measure2_repo(as_of: pd.Timestamp | None = None) -> dict:
    """Repo/liquidity score.

    IMPORTANT data-coverage note: FRED's SOFR/IORB pair only starts 2021-07-29
    (IORB began with the 2021 rate regime). The Sept 2019 episode therefore
    cannot be scored on the spread; it is scored on the reserve-drain signal,
    which does fire correctly at 2019-09 (drain ~41% vs 3y high). For dates
    before SOFR coverage, the spread component is dropped and the drain
    component carries the score. Going forward (SOFR+IORB both live) the spread
    dominates at 0.7 weight; the drain is a slow context signal.
    """
    sofr = _load("SOFR")
    iorb = _load("IORB")
    reserves = _load("WRESBAL")

    if as_of is None:
        as_of = sofr.index.max()

    # spread component (only where both series exist)
    idx = sofr.index.union(iorb.index)
    spread = (sofr.reindex(idx) - iorb.reindex(idx)).dropna()  # in percent
    spread_bps = spread * 100
    spread_cut = spread_bps[spread_bps.index <= as_of]
    have_spread = len(spread_cut) > 0
    if have_spread:
        window = spread_cut.tail(5)  # 5 business days
        cur = float(window.max())  # worst of recent week, not a single print
        spread_score = _piecewise(cur, SPREAD_PTS)
    else:
        cur = float("nan")
        spread_score = None

    # reserve drain: current reserves vs trailing 3-year high.
    # WRESBAL begins 2002-12-18. Before that this measure does not exist;
    # return no score rather than a zero, so the chart omits the line and
    # the composite does not treat a missing series as benign.
    r_cut = reserves[reserves.index <= as_of].dropna()
    if r_cut.empty:
        return {
            "as_of": str(pd.Timestamp(as_of).date()),
            "spread_bps_max_5d": None,
            "spread_score": None,
            "reserves_bn": None,
            "reserves_3y_high_bn": None,
            "reserve_drain_frac": None,
            "drain_score": None,
            "score": None,
        }
    r_cur = float(r_cut.iloc[-1])
    r_high = float(r_cut.tail(156).max())
    drain_frac = (r_high - r_cur) / r_high if r_high > 0 else 0.0
    drain_score = _piecewise(drain_frac * 100, [(0, 0), (15, 20), (25, 50), (40, 100)])

    if have_spread:
        score = 0.7 * spread_score + 0.3 * drain_score
    else:
        score = drain_score

    return {
        "as_of": str(pd.Timestamp(as_of).date()),
        "spread_bps_max_5d": None if not have_spread else round(cur, 1),
        "spread_score": None if spread_score is None else round(spread_score, 1),
        "reserves_bn": round(r_cur / 1e6, 0),
        "reserves_3y_high_bn": round(r_high / 1e6, 0),
        "reserve_drain_frac": round(drain_frac, 2),
        "drain_score": round(drain_score, 1),
        "score": round(score, 1),
    }


# ---------------------------------------------------------------------------
# Measure 3: Employment trap door
# Sahm Rule is the calibrated trigger (0.50 threshold = every post-war recession).
# Supporting: initial claims 4-wk avg vs. its trailing 2-year low.
# ---------------------------------------------------------------------------

SAHM_PTS = [(-0.10, 0), (0.25, 10), (0.35, 30), (0.50, 100), (1.00, 100)]


def measure3_employment(as_of: pd.Timestamp | None = None) -> dict:
    sahm = _load("SAHMREALTIME")
    icsa = _load("ICSA")

    if as_of is None:
        as_of = sahm.index.max()
    sahm_cut = sahm[sahm.index <= as_of].dropna()
    cur_sahm = float(sahm_cut.iloc[-1])

    # claims: 4-week average vs trailing 2-year low (classic leading signal)
    icsa_cut = icsa[icsa.index <= as_of].dropna()
    claims_4wk = float(icsa_cut.tail(4).mean())
    claims_low_2y = float(icsa_cut.tail(104).min())
    # score: at/below 2y low -> 0; 1.5x the low -> 60; 2x -> 100
    ratio = claims_4wk / claims_low_2y if claims_low_2y > 0 else 0
    claims_score = _piecewise(ratio, [(1.0, 0), (1.25, 30), (1.5, 60), (2.0, 100)])

    # blend: Sahm dominates (it is the calibrated trigger), claims corroborates
    score = 0.7 * _piecewise(cur_sahm, SAHM_PTS) + 0.3 * claims_score

    return {
        "as_of": str(pd.Timestamp(as_of).date()),
        "sahm": round(cur_sahm, 2),
        "claims_4wk": round(claims_4wk),
        "claims_low_2y": round(claims_low_2y),
        "claims_ratio": round(ratio, 2),
        "score": round(score, 1),
    }


# ---------------------------------------------------------------------------
# Measure 1: Banking sector / CRE wall
# Structurally slow (quarterly). Calibrated on the 2008-09 delinquency cycle:
# C&I delinquent loans went from ~$14B (2007) to ~$54B (2009 peak), ~3.8x.
# Components:
#   a) C&I delinquency level vs. trailing 2-year low (the realized-harm signal)
#   b) CRE construction concentration vs. bank capital (the exposure signal;
#      DRCCLACBS is system-wide, so single-digit %s are normal - the signal is
#      the trajectory and level relative to its own history, plus rate stress)
# NOTE: FDIC unrealized-losses (AOCI) ingestion is a known gap; until wired,
# this score is a lower bound on true banking-sector risk.
# ---------------------------------------------------------------------------


_FDIC_AOCI_CACHE: pd.Series | None = None


def _load_fdic_aoci() -> pd.Series:
    """System unrealized losses (AFS AOCI + HTM surplus/deficit) as % of equity,
    quarterly (FDIC RIS call reports). Indexed by quarter-END date (e.g.
    2022Q4 -> 2022-12-31). Built by pipeline/fdic.py. HTM included because
    SVB's actual hole was HTM+AFS combined, invisible to AOCI alone."""
    import pathlib

    global _FDIC_AOCI_CACHE
    if _FDIC_AOCI_CACHE is not None:
        return _FDIC_AOCI_CACHE
    p = pathlib.Path(__file__).resolve().parent.parent / "data" / "processed" / "fdic_aoci_quarterly.csv"
    df = pd.read_csv(p)
    # 'quarter' like '2022Q4' -> quarter-end date
    def qend(q: str) -> pd.Timestamp:
        year, qq = q.split("Q")
        return pd.Timestamp(year=int(year), month=3 * int(qq), day=1) + pd.offsets.QuarterEnd(0)

    df["quarter_end"] = df["quarter"].map(qend)
    _FDIC_AOCI_CACHE = df.set_index("quarter_end")["unrealized_pct_eq"].sort_index()
    return _FDIC_AOCI_CACHE


def measure1_banking(as_of: pd.Timestamp | None = None) -> dict:
    delinq = _load("DALLCIACBEP")  # $M, quarterly
    biz_dr = _load("DRBLACBS")  # % rate, quarterly
    conc = _load("DRCCLACBS")  # CRE construction / capital, quarterly

    if as_of is None:
        as_of = delinq.index.max()

    # a) delinquency level vs trailing 2y low; GFC peak was ~3.8x its 2007 low
    d_cut = delinq[delinq.index <= as_of].dropna()
    cur_d = float(d_cut.iloc[-1])
    low_2y = float(d_cut.tail(8).min())
    d_ratio = cur_d / low_2y if low_2y > 0 else 1.0
    delinq_score = _piecewise(d_ratio, [(1.0, 0), (1.5, 35), (2.5, 70), (3.8, 100)])

    # b) business loan delinquency RATE: ~1% normal, 2%+ = stress, 3% = crisis
    r_cut = biz_dr[biz_dr.index <= as_of].dropna()
    cur_r = float(r_cut.iloc[-1])
    rate_score = _piecewise(cur_r, [(1.0, 0), (1.5, 25), (2.0, 60), (3.0, 100)])

    # c) CRE construction concentration vs capital: trajectory component
    c_cut = conc[conc.index <= as_of].dropna()
    cur_c = float(c_cut.iloc[-1])
    c_low = float(c_cut.tail(8).min())
    conc_score = _piecewise(cur_c - c_low, [(0.0, 0), (0.5, 30), (1.0, 70), (2.0, 100)])

    # d) Unrealized losses (AFS AOCI + HTM deficit) as % of equity, FDIC call
    # reports: the SVB-episode signal. HTM included - SVB's actual hole was
    # HTM+AFS combined, invisible to AOCI alone.
    # Calibration (FDIC RIS system aggregates, pipeline/fdic.py):
    #   2021Q4: -1.3% (benign regime)
    #   2022Q4: -16.2% (SVB-episode peak; individual banks far worse)
    #   2026Q3: -9.8% (current)
    # Bands: 0% = benign; -5% = watch; -10% = elevated; -16%+ = breakpoint
    # conditions (calibrated so the 2022Q4 system peak scores ~100).
    aoci_score = None
    cur_aoci = None
    try:
        aoci = _load_fdic_aoci()
        a_cut = aoci[aoci.index <= as_of].dropna()
        if len(a_cut):
            cur_aoci = float(a_cut.iloc[-1])
            # curve ascending in x: more negative -> higher score
            aoci_score = _piecewise(-cur_aoci, [(0, 0), (5, 30), (10, 65), (16, 100)])
    except FileNotFoundError:
        pass  # fdic aggregate not built; score without it (lower bound)

    if aoci_score is None:
        # renormalize remaining components
        score = (0.4 * delinq_score + 0.3 * rate_score + 0.3 * conc_score) / 1.0 * (1 / 0.7)
        score = min(100.0, score)
        weights_note = "aoci unavailable; components renormalized"
    else:
        score = 0.3 * delinq_score + 0.25 * rate_score + 0.2 * conc_score + 0.25 * aoci_score
        weights_note = "full"

    return {
        "as_of": str(pd.Timestamp(as_of).date()),
        "ci_delinq_bn": round(cur_d / 1000, 1),
        "ci_delinq_ratio_2y_low": round(d_ratio, 2),
        "business_delinq_rate_pct": round(cur_r, 2),
        "cre_construction_pct_capital": round(cur_c, 2),
        "unrealized_pct_eq": None if cur_aoci is None else round(cur_aoci, 1),
        "weights": weights_note,
        "score": round(score, 1),
    }


# ---------------------------------------------------------------------------
# Composite: noisy-OR trigger-probability index
# ---------------------------------------------------------------------------

# Each weight is the probability that the measure, read at 100, forces the
# Fed to act. The composite is P(any measure triggers):
#   composite = 100 * (1 - prod(1 - w_i * s_i / 100))
#
# Rationale: the Fed has been forced to act on SINGLE-measure crises twice
# (Sept 2019 repo lockup, Mar 2023 SVB). A weighted average structurally
# cannot capture that -- it dilutes a 95 into a 42. The noisy-OR answers
# "is ANY measure in trigger territory?" instead of "what's the average?"
#
# Weights calibrated on four episodes (see the breakpoint-episode calibration in thoughts/references.md):
#   repo 0.9  -- plumbing lock almost always forces action (2008, 2019)
#   banking 0.7 -- bank stress usually forces action (2008, 2023)
#   employment 0.6 -- employment collapse often forces action (2008, 2020)
#
# Backtest (episode onset -> composite):
#   2008-09-15 GFC:      repo=100 bank=73 emp=87 -> 97.7 BREAKPOINT (Fed: 0% + QE1)
#   2019-09-17 Repo:     repo=95  bank=10 emp=5  -> 86.7 BREAKPOINT (Fed: cut + repo ops)
#   2020-03-16 Emergency: repo=54 bank=15 emp=20 -> 59.7 ELEVATED  (Fed: 0% + unlimited QE)
#   2023-03-10 SVB:      repo=20  bank=40 emp=7  -> 43.2 WATCH     (Fed: BTFP)
#
# Known gaps: 2020 onset reads ELEVATED because measures lagged (peaks 95+
# by late March). 2023 SVB reads WATCH because banking maxed at 40 -- a
# measure-coverage gap, not a formula failure. The QT period (2017-2021)
# over-fires via the reserve-drain proxy; that is a repo-measure calibration
# issue, not a composite issue.

TRIGGER_P = {"repo": 0.9, "banking": 0.7, "employment": 0.6}


def peak_year(scores: pd.Series) -> int:
    return int(scores.idxmax().year)


def composite_score(measures: dict) -> float:
    """Noisy-OR: P(any measure triggers Fed action).

    composite = 100 * (1 - prod(1 - w_i * s_i / 100))
    """
    prob_not = 1.0
    for k, w in TRIGGER_P.items():
        raw = measures[k]["score"]
        if raw is None:
            continue  # series not yet published; do not treat the gap as a zero
        s = raw / 100.0
        prob_not *= 1.0 - w * s
    return round((1.0 - prob_not) * 100, 1)


def compute_index(as_of: pd.Timestamp | None = None) -> dict:
    v1 = measure1_banking(as_of)
    v2 = measure2_repo(as_of)
    v3 = measure3_employment(as_of)
    measures = {"repo": v2, "banking": v1, "employment": v3}
    composite = composite_score(measures)
    ranked = sorted(
        ((k, v) for k, v in measures.items() if v["score"] is not None),
        key=lambda kv: kv[1]["score"],
        reverse=True,
    )
    return {
        "as_of": str(pd.Timestamp(as_of).date()) if as_of else "latest",
        "composite": composite,
        "ranked": [(k, v["score"]) for k, v in ranked],
        "measures": measures,
    }


def band(score: float) -> str:
    if score < 25:
        return "BENIGN"
    if score < 50:
        return "WATCH"
    if score < 75:
        return "ELEVATED"
    return "BREAKPOINT CONDITIONS"


if __name__ == "__main__":
    import json

    result = compute_index()
    print(json.dumps(result, indent=2))
    print(f"\nBand: {band(result['composite'])}")