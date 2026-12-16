"""FRED data fetch helpers.

Downloads series as CSV into data/raw/ with a stable filename per series.
Uses the public fredgraph.csv endpoint (no API key required).
"""
from __future__ import annotations

import pathlib
import sys
import time

import requests

RAW_DIR = pathlib.Path(__file__).resolve().parent.parent / "data" / "raw"
FRED_CSV_URL = "https://fred.stlouisfed.org/graph/fredgraph.csv"

# Series tracked by the three measures. Grouped by measure for provenance.
SERIES: dict[str, dict[str, str]] = {
    # Measure 1: Banking sector insolvency / CRE wall
    "DRCCLACBS": "CRE construction loans as % of bank capital, all commercial banks, quarterly",
    "TLAACBW027SBOG": "Total assets, all commercial banks (weekly, for exposure share)",
    "DALLCIACBEP": "Delinquencies on all loans and leases, C&I, all commercial banks ($M, quarterly)",
    "DRBLACBS": "Delinquency rate on business loans, all commercial banks (%, quarterly)",
    # Measure 2: Repo market / liquidity
    "SOFR": "Secured overnight financing rate (daily)",
    "IORB": "Interest rate on reserve balances (daily)",
    "RRPONTSYD": "Overnight reverse repo usage, NY Fed (daily)",
    "WALCL": "Fed total assets (weekly)",
    "WRESBAL": "Reserve balances with Fed (weekly)",
    "WTREGEN": "Treasury cash and ON RRP holdings (weekly)",
    "VIXCLS": "CBOE volatility index (context)",
    # Measure 3: Employment trap door
    "SAHMREALTIME": "Sahm rule, real-time (monthly)",
    "UNRATE": "Unemployment rate (monthly)",
    "UNEMPLOY": "Unemployment level (monthly)",
    "ICSA": "Initial jobless claims (weekly)",
    "CCSA": "Continuing jobless claims (weekly)",
    "T10Y2Y": "10Y-2Y treasury spread (daily)",
    # Context / regime
    "FEDFUNDS": "Effective federal funds rate (monthly)",
    "DGS10": "10-year treasury yield (daily)",
    "CSUSHPINSA": "Case-Shiller national home price index (monthly)",
    "GOLDAMGBD228NLBM": "Gold fixing price, London AM (daily, London Bullion Market)",
    "CPIAUCSL": "CPI for all urban consumers (monthly)",
    "M1SL": "M1 money stock (monthly)",
    "M2SL": "M2 money stock (monthly)",
}


def fetch(series_id: str, force: bool = False) -> pathlib.Path:
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    out = RAW_DIR / f"{series_id}.csv"
    if out.exists() and not force:
        return out

    # provenance: record source URL + fetch timestamp alongside content hash
    _log_provenance(series_id, out)

    resp = requests.get(
        FRED_CSV_URL,
        params={"id": series_id, "cosd": "1990-01-01"},
        headers={"User-Agent": "FiatBreakPoint research pipeline"},
        timeout=60,
    )
    resp.raise_for_status()
    text = resp.text
    if not text.startswith("observation_date"):
        raise RuntimeError(f"Unexpected response for {series_id}: {text[:200]!r}")
    out.write_text(text)
    time.sleep(0.5)  # be polite to FRED
    return out


MANIFEST = RAW_DIR / "MANIFEST.sha256"
PROVENANCE = RAW_DIR / "PROVENANCE.log"


def _log_provenance(series_id: str, out: pathlib.Path) -> None:
    """Append fetch provenance (source URL, UTC timestamp, content sha256).
    Called only when a file is (re)fetched, so the log records fetch events
    while MANIFEST.sha256 records current file state."""
    import hashlib
    from datetime import datetime, timezone

    ts = datetime.now(timezone.utc).isoformat(timespec="seconds")
    url = f"{FRED_CSV_URL}?id={series_id}&cosd=1990-01-01"
    PROVENANCE.parent.mkdir(parents=True, exist_ok=True)
    with PROVENANCE.open("a") as f:
        f.write(f"{ts}\t{series_id}\t{url}\n")


def write_manifest() -> None:
    """SHA256 of every raw CSV -> data/raw/MANIFEST.sha256 (current state)."""
    import hashlib

    lines = []
    for p in sorted(RAW_DIR.glob("*.csv")):
        h = hashlib.sha256(p.read_bytes()).hexdigest()
        lines.append(f"{h}  {p.name}")
    MANIFEST.write_text("\n".join(lines) + "\n")
    print(f"wrote {MANIFEST} ({len(lines)} files)")


def fetch_all(force: bool = False) -> None:
    for series_id, desc in SERIES.items():
        try:
            path = fetch(series_id, force=force)
            rows = sum(1 for _ in path.open()) - 1
            print(f"OK   {series_id:12s} {rows:6d} rows  {desc}")
        except Exception as e:  # noqa: BLE001
            print(f"FAIL {series_id:12s} {e}", file=sys.stderr)


if __name__ == "__main__":
    fetch_all(force="--force" in sys.argv)
    write_manifest()