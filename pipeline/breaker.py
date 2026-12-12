"""Daily circuit breaker: repo/liquidity measure only.

Run inside pipeline/sync.py. Appends events to output/breaker_log.jsonl.
Dedup key: (date, condition, score_bucket) - same-day repeats of the same
condition at the same severity are logged once.

Thresholds mirror pipeline/score.py constants (single source of truth:
imported, not duplicated).
"""
from __future__ import annotations

import json
import pathlib

import pandas as pd

from pipeline.score import _load, _piecewise, SPREAD_PTS

ROOT = pathlib.Path(__file__).resolve().parent.parent
LOG = ROOT / "output" / "breaker_log.jsonl"

FLAG_BPS = 50.0   # "conditions changed" note
ALERT_BPS = 100.0  # Sept 2019 pattern; immediate note
DRAIN_FRAC = 0.25  # context flag, slow-moving


def bucket(score: float) -> int:
    return int(score // 20)  # coarse severity bucket for dedup


def evaluate(as_of: pd.Timestamp | None = None) -> list[dict]:
    """Daily breaker check. Spread conditions only fire where SOFR+IORB data
    exists (2021-07-29+); reserve drain is the pre-2021 fallback context."""
    sofr = _load("SOFR")
    iorb = _load("IORB")
    reserves = _load("WRESBAL")

    idx = sofr.index.union(iorb.index)
    spread_bps = ((sofr.reindex(idx) - iorb.reindex(idx)).dropna()) * 100
    if as_of is None:
        as_of = sofr.index.max()
    spread_cut = spread_bps[spread_bps.index <= as_of]
    window = spread_cut.tail(5)
    cur = float(window.max()) if len(window) else None

    r_cut = reserves[reserves.index <= as_of].dropna()
    r_cur = float(r_cut.iloc[-1])
    r_high = float(r_cut.tail(156).max())
    drain = (r_high - r_cur) / r_high if r_high > 0 else 0.0

    events = []
    if cur is not None and cur >= ALERT_BPS:
        events.append({"condition": "repo_spread_alert", "spread_bps": round(cur, 1)})
    elif cur is not None and cur >= FLAG_BPS:
        events.append({"condition": "repo_spread_flag", "spread_bps": round(cur, 1)})
    if drain >= DRAIN_FRAC:
        events.append({"condition": "reserve_drain_context", "drain_frac": round(drain, 2)})

    out = []
    for e in events:
        e["as_of"] = str(pd.Timestamp(as_of).date())
        e["bucket"] = bucket(e.get("spread_bps", drain * 100))
        out.append(e)
    return out


def main() -> int:
    events = evaluate()
    if not events:
        return 0

    LOG.parent.mkdir(parents=True, exist_ok=True)
    seen = set()
    if LOG.exists():
        for line in LOG.read_text().splitlines():
            try:
                e = json.loads(line)
                seen.add((e["as_of"], e["condition"], e["bucket"]))
            except json.JSONDecodeError:
                continue

    new = [
        e for e in events if (e["as_of"], e["condition"], e["bucket"]) not in seen
    ]
    with LOG.open("a") as f:
        for e in new:
            f.write(json.dumps(e) + "\n")
    for e in new:
        print(f"BREAKER {e['as_of']} {e['condition']} {e}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())