# Data Audit & Provenance

Purpose: adversarial-critic grade documentation of every input series — what it
is, its official source, coverage, gaps, known data problems, and how the
pipeline handles them. Every claim here is checkable against `data/raw/`.

Reproduce the audit: `.venv/bin/python pipeline/audit.py` (regenerates
`data/processed/data_audit.csv` and prints this file's tables).

---

## Series inventory

| FRED ID | Measure | Official source | Frequency | Coverage in repo | Known issues |
|---|---|---|---|---|---|
| SOFR | 2 | NY Fed / FRED | Daily, business days | **2018-04-03+** (first FRED publication) | **Gap: no pre-Apr-2018 data.** SOFR itself only began Apr 2018 (replaced-ish LIBOR era). Cannot reconstruct 2008 or 2019 SOFR from FRED. |
| IORB | 2 | NY Fed / FRED | Daily | **2021-07-29+** | **Gap: no pre-Jul-2021 data.** IORB is a post-2021 instrument (IORB/IORR regime). Sept 2019 repo crisis is therefore NOT scoreable on the spread; reserve drain fallback used (documented in score.py). |
| WRESBAL | 2 | Fed H.4.1 | Weekly (Thu) | 2003-01+ | Units: millions of $. Missing values on holidays. |
| WALCL | ctx | Fed H.4.1 | Weekly (Thu) | 1917-01+ | Not used in scoring yet (QT context only). |
| WTREGEN | ctx | Fed H.4.1 | Weekly (Thu) | 2015-01+ | Not used in scoring yet. |
| RRPONTSYD | ctx | NY Fed | Daily | 2003-01+ | Removed from measure-2 scoring 2026-12 (ON RRP went to ~$0 in 2022, making drain-fraction meaningless as a live signal). Retained as context. |
| T10Y2Y | ctx | Treasury/Fed | Daily | 1976-06+ | Not used in scoring yet (transmission context). |
| DGS10 | ctx | Treasury | Daily | 1962-01+ | Context. |
| VIXCLS | ctx | CBOE | Daily | 1990-01+ | Context. |
| ICSA | 3 | DOL/BLS | Weekly (Thu) | 1967-02+ | Used: 4wk avg vs 2y low. |
| CCSA | ctx | DOL | Weekly (Thu) | 1967-02+ | Context. |
| SAHMREALTIME | 3 | Sahm/NY Fed calc on FRED | Monthly | 1990-01+ | **Real-time vintage series**: values as first published, subject to BLS revisions. This is deliberate — we score conditions as known at the time, not hindsight. |
| UNRATE | ctx | BLS | Monthly | 1948-01+ | Seasonally adjusted; revised annually. |
| UNEMPLOY | ctx | BLS | Monthly | 1948-01+ | Level, not rate. |
| FEDFUNDS | ctx | Fed | Monthly | 1954-01+ | Context/regime. |
| DALLCIACBEP | 1 | FDIC call reports | Quarterly | 1991-01+ | $ millions. Delinquent C&I loans; the 2009 peak (~$54B) is the calibration anchor. |
| DRBLACBS | 1 | FDIC call reports | Quarterly | 1991-01+ | % delinquency rate, business loans. |
| DRCCLACBS | 1 | FDIC call reports | Quarterly | 1991-01+ | CRE construction loans as % of bank capital. System-wide values are single-digit %; the 300%+ "concentration" figures in press refer to individual banks, NOT this series. |
| TLAACBW027SBOG | ctx | FDIC | Weekly | 1990-01+ | Total bank assets; not yet used. |
| CSUSHPINSA | 1 | S&P/Case-Shiller | Monthly | 1987-01+ | ~2-3 month publication lag; not yet used in scoring (CRE-specific indices are proprietary). |

## Explicit gaps called out

1. **No repo-market data before 2018** (SOFR) and **no spread before 2021** (IORB).
   The Sept 2019 episode is scored via reserve drain only. This is a real
   limitation: the repo measure's primary signal has ~5 years of history, not 20.
   *Planned fix:* NY Fed data (datalibrary) or FRBNY repo publications for
   legacy repo rates; not yet implemented.

2. **Bank-level data: PARTIALLY CLOSED (2026-12-11).** Measure 1 now includes
   system AOCI/equity from FDIC RIS call-report bulk files (CT1AOCI, all
   reporting banks per quarter, 2016Q1-2026Q4; 43 quarters in
   `data/processed/fdic_aoci_quarterly.csv`). The SVB episode now registers:
   banking measure rises from ~21 to ~38 at 2022Q4-2023Q1. Still open: the
   per-bank worst-case distribution and HTM-security losses (SVB's HTM+AFS
   combined exceeded equity; CT1AOCI captures AFS only). Source: FDIC FOIA
   bulk downloads (ris1603-ris2312, ris2403-ris2609 zips, ~900MB; cached in
   `data/fdic_raw/`, gitignored — re-fetchable via `pipeline/fdic.py fetch`).

3. **No CRE-specific price/delinquency series** in public data (office price
   index, CMBS delinquency are proprietary RCA/Trepp/Moody's). Measure 1's CRE
   component is construction-loan concentration + C&I delinquency proxies.
   FDIC RIS CT1AOCI ingestion (2026-12-11) partially closes the bank-level
   gap — see FDIC RIS ingestion notes below.

4. **SAHMREALTIME real-time vs revised**: the scoring uses the real-time vintage.
   A critic may point out revised Sahm values differ; the answer is that we
   score the information state at the time, which is the honest basis for a
   "forced to act now" measurement.

## Audit results (regenerate with `pipeline/audit.py`)

Latest run: **all 20 series pass** — zero true interior gaps (all NaN days are
US market holidays, verified against a holiday calendar), zero duplicate dates,
zero unexpected negatives, no series with >1 year of interior holes.
Machine-readable output: `data/processed/data_audit.csv`.

The audit distinguishes *missing* (FRED '.' markers, all on holidays for daily
series) from *absent* (series simply not published before its start date — the
SOFR 2018 / IORB 2021 coverage gaps above). Absent data is never filled.

## FDIC RIS ingestion notes (added 2026-12-11)

- Source: official FDIC FOIA RIS bulk CSVs (`fdic.gov/foia/ris-data-bulk-download`),
  FTS{Q}.CSV files, field CT1AOCI (AFS unrealized losses, $000s) and EQ (equity).
- Cert IDs in RIS files are 5-digit padded strings (SVB = '24735', not FDIC
  cert 2473) — joins must account for this.
- Aggregation: sum(CT1AOCI)/sum(EQ) across all reporting banks with positive
  equity per quarter; also tracks worst single-bank ratio per quarter.
- System AOCI/equity: -0.1% to -4.2% (2016-2021) → **-15.9% (2022Q4, SVB peak)**
  → -5.9% (2026Q3). These are the calibration anchors for the measure-1 AOCI
  component.
- Zips are large (~900MB total) and gitignored; the *processed* aggregate
  (43 rows) is committed. Provenance: zip SHA256 recorded below.

## Data hygiene rules

- Raw CSVs are committed unmodified (byte-for-byte from FRED's fredgraph.csv
  endpoint) — provenance is the file itself, in git history. Series SHA256
  hashes are recorded in `data/raw/MANIFEST.sha256` (regenerated on every
  sync); any content drift is visible in git diff. `data/raw/PROVENANCE.log`
  records each fetch event (UTC timestamp, series, exact source URL) for
  files fetched after this mechanism was introduced (2026-12-11); the initial
  backfill's provenance is the initial commit itself.
- FRED missing values appear as `.`; the pipeline converts to NaN and never
  imputes. **No series is ever interpolated or backfilled silently.**
- Every score run is reproducible: `sync.py` from a clean checkout regenerates
  identical `scores_history.csv` given the same raw files (no wall-clock inputs
  to scoring logic; the `as_of` upper bound only affects trailing days).
- Series revisions by FRED are accepted as part of the record; git history
  preserves both vintages, so any score can be reproduced from the data as of
  the date it was published.3f1f213e1a68fe66ae8df5097754c8745525a5f7c296d7785b530b8f0a9e4f09  data/fdic_raw/ris1603-ris2312-csv.zip
0ef1b560098b59fdc2b0d438617199f272eae95f49f68044fcb64d130dbb256f  data/fdic_raw/ris2403-ris2609-csv.zip
