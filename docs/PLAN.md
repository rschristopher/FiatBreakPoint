# FiatBreakPoint — Project Plan

## Mission

Measure — with sober, defensible, publicly available data — the conditions under which
the Federal Reserve (and other central banks) will be **forced to intervene** in
monetary/financial systems. Not a prediction of what the Fed *might* do, but a
measurement of what it will be **forced** to do.

### Editorial principles

- **Sober and realistic.** No doom-mongering, no hype. Numbers first.
- **Defensible.** Every claim traces to a public, citable data source with methodology.
- **Dramatic in the facts, not in the tone.** The data describing these conditions is
  dramatic enough; let it speak.
- **No remedies, no ideology.** We describe conditions, not prescriptions. No
  "here's what to do about it" and no political framing.
- **Falsifiable.** Each indicator has explicit thresholds; the model can be wrong and
  we say so.

---

## Core product: the Fiat Breakpoint Index

A single headline number (0–100) plus three measure sub-indices, presented with
current readings and full historical context.

```
        FIAT BREAKPOINT INDEX: 62 / 100  — ELEVATED
        ┌─────────────────────────────────────────────┐
        │  stacked risk bands, current vs. history    │
        └─────────────────────────────────────────────┘
```

The three measures are **stack-ranked by risk at any given time**, with a historical
view showing when each measure peaked and what the Fed actually did in response
(baseline: 2008, 2019 repo crisis, 2020, 2023 SVB).

### Measure 1 — Banking Sector Insolvency
*aka CRE Debt Maturity Wall / Refinancing Wall / Unrealized Balance Sheet Losses*

Regional banks holding trillions in low-interest-era property loans; as rates rose,
unrealized losses and refinancing maturities compound into defaults.

Candidate indicators:
- Unrealized losses on AFS/HTM securities & CRE loans (FDIC call reports, Q4 2023 aggregate: ~$500B+ AOCI hit)
- CMBS delinquency rates by property type (Trepp, Moody's CRE analytics)
- Office/CRE vacancy and refi maturity schedule (CoStar, RCA)
- FDIC failure count and deposit outflow data
- Net unrealized losses as % of Tier 1+2 capital, aggregated by asset-size tier

### Measure 2 — Interbank Repo Market Lockup
*aka Repo Funding Squeeze / Liquidity Crunch*

The overnight plumbing where banks swap Treasuries for cash seizes when QT has drained
reserves too far (the September 2019 lesson).

Candidate indicators:
- SOFR vs. IORB spread (the single cleanest stress signal)
- ON RRP usage drain (NY Fed — QT progress meter)
- Reserve balances relative to estimated "adequate level" (Lagarde/Amado analyses)
- FIMA repo facility usage (foreign central bank stress)
- Bilateral repo volume, GC vs. special spreads, Treasury market volatility (MOVE index as context)

### Measure 3 — Employment Trap Door
*aka Sahm Rule Trigger / Non-Linear Unemployment Spike*

Unemployment behaves non-linearly: once it rises past a baseline threshold, the
recession is locked in via collapsed consumer demand.

Candidate indicators:
- Sahm Rule (3-month avg unemployment minus 12-month low; trigger at 0.50)
- Unemployment rate by education/cohort (prime-age, college-educated — the "last hired" signal)
- Initial jobless claims 4-week average (BLS)
- JOLTS quits/layoffs ratio, temp help (leading coincident signal)
- Yield curve (2s10s) as the forward-looking transmission channel to Fed reaction

---

## The "Forced to Intervene" framing

Each measure maps to a historically documented Fed reaction function:

| Measure | Historical precedent | Fed intervention |
|---|---|---|
| Banking insolvency | 2023 SVB/First Republic | BTFP facility, emergency lending |
| Repo lockup | Sept 2019 | Bill purchases restarted, $350B+ |
| Employment spike | Mar 2020 | Emergency rate cut to zero, QE |
| Sovereign funding stress | Sept/Oct 2019, March 2023 | QT pause / yield-suppression hints |

The index asks: *are the preconditions for a repeat present, and at what intensity?*

### No prediction — measurement that implies the answer

The model makes no forecasts of future Fed actions or dates. But because each measure's
thresholds are calibrated from historical breakpoint episodes, a current score is
necessarily a statement about proximity to a breaking point: **the current moment
scores where it scores, and that score shows where we stand relative to conditions
that have historically forced intervention.** In that sense the index "predicts"
not by forecasting, but by measuring — like a thermometer does not predict fever.

---

## Visualization (the signature view)

1. **Stacked risk chart** — the three measures stacked, current state on the right edge,
   full history to the left. Event markers (2008, 2019, 2020, 2023) shown with what
   the Fed did.
2. **Threshold lines** — each measure has explicit "watch," "elevated," "trigger" bands
   derived from historical episodes, not arbitrary cuts.
3. **Measure detail pages** — raw data, methodology, and the ranking logic for each.

Static generated charts first (reproducible via scripts in-repo); interactive dashboard
only if it earns its complexity.

---

## Data sources (all public, all citable)

| Source | Provides | Access |
|---|---|---|
| FRED (St. Louis Fed) | Rates, Sahm rule, claims, balance sheet | Free API |
| NY Fed | RRP usage, SOFR, reserve balances, repo | Free API/scraping |
| FDIC call reports / bank portal | CRE exposure, unrealized losses, capital | Bulk download |
| BLS | Unemployment, claims, JOLTS | Free API |
| Treasury | Debt issuance, TIC flows | Free API |
| FinCEN 314(b) / FFIEC | Regulatory context | Public |

Everything must be re-computable from source data. No black-box proprietary feeds in
the core index (proprietary data may *corroborate*, never *constitute*).

---

## Roadmap

### Phase 1 — Foundations (this repo)
- [ ] Data pipeline scripts (Python), one module per measure, cached raw data in-repo
- [ ] Define indicator thresholds from historical episodes (2007, 2019, 2020, 2023)
- [ ] Compute the three measure scores + stacked index, backtested against history
- [ ] Generated static charts (matplotlib or similar)
- [ ] Methodology doc per measure (`docs/methodology/`)

### Phase 2 — Publication
- [ ] Static site with the signature stacked chart, updated on data refresh
- [ ] Written "conditions report" each refresh cycle (monthly?)

### Phase 3 — Expansion (future, out of scope for now)
- Additional fiat breakpoint tooling:
  - Confidence in fiat money measures (velocity, gold/USD, dollar share of FX reserves, term premium)
  - Sovereign debt dynamics (fiscal dominance indicators)
  - Case studies: how systems have broken before (Weimar, Argentina, Zimbabwe, 2008, 2023 banking stress)
- Same editorial rules: sober, defensible, no ideology.

---

## Explicit non-goals

- No investment advice or trading signals
- No predictions of specific Fed actions or dates
- No political framing, no remedy prescriptions
- No proprietary data as core inputs
- No real-time/minute-level anything; monthly cadence is defensible and honest