"""Generate the static publication site into site/.

Reads data/processed/scores_history.csv, fdic_aoci_quarterly.csv,
output/latest.json; writes site/index.html with the signature chart and a
prominent limitations section. Deterministic: same inputs -> same output
(except the build timestamp, which is the as_of date, not wall clock).
"""
from __future__ import annotations

import json
import pathlib
import shutil

import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"

BAND_COLORS = {
    "BENIGN": "#2f855a",
    "WATCH": "#b7791f",
    "ELEVATED": "#c05621",
    "BREAKPOINT CONDITIONS": "#c53030",
}


def main() -> None:
    hist = pd.read_csv(ROOT / "data" / "processed" / "scores_history.csv", parse_dates=["as_of"])
    fdic = pd.read_csv(ROOT / "data" / "processed" / "fdic_aoci_quarterly.csv")
    latest = json.loads((ROOT / "output" / "latest.json").read_text())

    SITE.mkdir(exist_ok=True)
    shutil.copy(ROOT / "output" / "fiat_breakpoint_stacked.png", SITE / "chart.png")

    band = latest["band"]
    color = BAND_COLORS.get(band, "#2d3748")

    fdic_rows = "\n".join(
        f"<tr><td>{r.quarter}</td><td>{r.n_banks:,}</td><td>{r.aoci_bn}</td>"
        f"<td>{r.htm_bn}</td><td>{r.unrealized_pct_eq}</td>"
        f"<td>{r.worst_bank_unrealized_pct_eq:,.0f}</td></tr>"
        for r in fdic.itertuples()
    )

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fiat Breakpoint Index</title>
<style>
  body {{ font-family: Georgia, 'Times New Roman', serif; margin: 0; color: #1a202c; background: #fff; }}
  .wrap {{ max-width: 960px; margin: 0 auto; padding: 2rem 1.25rem; }}
  h1 {{ font-size: 1.9rem; margin-bottom: 0.25rem; }}
  .sub {{ color: #4a5568; margin-bottom: 2rem; }}
  .score-card {{ border: 1px solid #e2e8f0; border-left: 8px solid {color}; padding: 1.25rem 1.5rem; margin-bottom: 2rem; }}
  .score-num {{ font-size: 3rem; font-weight: bold; color: {color}; }}
  .band {{ font-size: 1.1rem; letter-spacing: 0.08em; color: {color}; font-weight: bold; }}
  .vectors {{ display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 1rem; }}
  .vec {{ flex: 1; min-width: 180px; border: 1px solid #e2e8f0; padding: 0.75rem 1rem; }}
  .vec .name {{ font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; color: #4a5568; }}
  .vec .val {{ font-size: 1.6rem; font-weight: bold; }}
  img {{ max-width: 100%; height: auto; border: 1px solid #e2e8f0; }}
  table {{ border-collapse: collapse; width: 100%; font-size: 0.85rem; margin: 1rem 0; }}
  th, td {{ border: 1px solid #e2e8f0; padding: 0.35rem 0.6rem; text-align: right; }}
  th {{ background: #f7fafc; }}
  td:first-child, th:first-child {{ text-align: left; }}
  .limitations {{ background: #fffaf0; border: 1px solid #f6ad55; padding: 1.25rem 1.5rem; margin: 2rem 0; }}
  .limitations h2 {{ margin-top: 0; color: #975a16; }}
  .method {{ color: #4a5568; font-size: 0.9rem; }}
  footer {{ color: #718096; font-size: 0.8rem; margin-top: 3rem; border-top: 1px solid #e2e8f0; padding-top: 1rem; }}
</style>
</head>
<body>
<div class="wrap">
  <h1>Fiat Breakpoint Index</h1>
  <div class="sub">Measured conditions under which the Federal Reserve has been forced to intervene.
  Not a forecast. A measurement.</div>

  <div class="score-card">
    <span class="score-num">{latest['composite']}</span>
    <span class="band">{band}</span>
    <div class="method">as of {latest['as_of']} &middot; composite of three vectors, each 0&ndash;100,
    thresholds calibrated on historical forced-intervention episodes (2008, 2019, 2020, 2023).</div>
    <div class="vectors">
      <div class="vec"><div class="name">Repo / liquidity lockup</div><div class="val">{latest['v2_repo']}</div></div>
      <div class="vec"><div class="name">Banking / CRE wall</div><div class="val">{latest['v1_banking']}</div></div>
      <div class="vec"><div class="name">Employment trap door</div><div class="val">{latest['v3_employment']}</div></div>
    </div>
  </div>

  <img src="chart.png" alt="Stacked three-vector risk history with event markers">

  <h2>How to read this</h2>
  <p class="method">Each vector maps public data to a 0&ndash;100 risk score. The composite is a
  weighted average (repo 0.40, banking 0.30, employment 0.30). Bands:
  &lt;25 benign, 25&ndash;50 watch, 50&ndash;75 elevated, &ge;75 breakpoint conditions.
  The chart stacks the three vectors ranked by risk at each date; event markers show
  historical episodes and the Fed's actual response. A high score means conditions
  resembling those that forced intervention in the past are present &mdash; nothing more,
  and nothing less.</p>

  <div class="limitations">
    <h2>Limitations — read before drawing conclusions</h2>
    <ul class="method">
      <li><strong>Repo history is short.</strong> SOFR data begins April 2018; the SOFR&ndash;IORB
      spread begins July 2021. The September 2019 repo crisis is scored via a reserve-drain
      proxy, not the spread itself. The repo vector has ~5 years of primary-signal history,
      not 20.</li>
      <li><strong>Banking scores are conservative.</strong> The unrealized-loss component uses
      system aggregates from FDIC call reports (AFS + HTM vs. equity). It captures the
      system-wide picture but understates individual-bank stress: at the 2022Q4 peak, the
      system ratio was -16.2% while the worst single bank was thousands of percent negative.
      Idiosyncratic failures (SVB-style) can precede system-level deterioration.</li>
      <li><strong>No CRE price data.</strong> Office price indices and CMBS delinquency are
      proprietary. The CRE component proxies with construction-loan concentration and C&I
      delinquency.</li>
      <li><strong>Employment data is real-time vintage.</strong> The Sahm Rule is scored as
      first published, not as revised — we measure the information state at the time, which
      is the honest basis for a "forced to act now" measurement.</li>
      <li><strong>Composite can understate single-vector crises.</strong> In 2019 and 2020 the
      repo vector maxed while the composite read "watch" — correct, because the Fed's response
      was surgical rather than systemic. Vector readings matter as much as the composite.</li>
      <li><strong>Thresholds are calibrated, not proven.</strong> They are anchored on four
      historical episodes. Other episodes exist; the model can be — and may yet be — wrong.</li>
    </ul>
  </div>

  <h2>Banking sector: unrealized losses (FDIC call reports)</h2>
  <table>
    <tr><th>Quarter</th><th>Banks</th><th>AFS AOCI ($bn)</th><th>HTM ($bn)</th>
    <th>Combined / equity (%)</th><th>Worst bank (%)</th></tr>
    {fdic_rows}
  </table>
  <p class="method">Source: FDIC Report of Inspection and Status bulk data (official FOIA
  releases). Combined = AFS accumulated other comprehensive income + HTM securities
  unrealized surplus/deficit, summed across reporting banks, divided by total equity.</p>

  <footer>
    Fiat Breakpoint Index &middot; data as of {latest['as_of']} &middot;
    all inputs public and re-computable &middot; no forecasts, no remedies, no ideology.
  </footer>
</div>
</body>
</html>
"""
    (SITE / "index.html").write_text(html)
    print(f"wrote {SITE / 'index.html'}")


if __name__ == "__main__":
    main()