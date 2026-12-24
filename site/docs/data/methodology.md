# Methodology

The Fiat Breakpoint Index scores three measures of forced-intervention
conditions, each 0-100, calibrated on historical episodes (2008, Sept 2019,
Mar 2020, Mar 2023).

## Measures

1. **Repo / liquidity lockup** -- SOFR-IORB spread (week max) + reserve drain
   vs. 3-year high. Daily frequency; the fastest transmission channel to
   forced intervention.
2. **Banking / CRE wall** -- C&I delinquency vs. 2-year low, business loan
   delinquency rate, CRE construction concentration trajectory, and system
   unrealized losses (AFS + HTM) vs. equity from FDIC call reports. Quarterly.
3. **Employment trap door** -- Sahm Rule + initial claims vs. 2-year low.
   Monthly/weekly.

## Composite

Noisy-OR trigger probability: `100 x (1 - prod(1 - w_i x s_i / 100))`, with
trigger weights repo 0.9, banking 0.7, employment 0.6 -- the probability
that each measure, read at 100, forces the Fed to act. The composite reads
high when ANY measure is in trigger territory, not just when the average is
high.

It is deliberately not an average. A financial system is like a submarine
hull: if one compartment floods -- the repo market in September 2019, the
banking sector in March 2023 -- the whole vessel sinks, even if the other
two compartments are bone dry. An average would dilute a flooding
compartment into one calm number among many and hide the leak. The
noisy-OR asks the question that actually matters: has any compartment
flooded? Bands: <25 benign, 25-50 watch, 50-75 elevated, >=75 breakpoint
conditions.

Backtest at episode onset: 2008 GFC 97.7 (breakpoint), Sept 2019 repo 86.7
(breakpoint), Mar 2020 59.7 (elevated; measures lagged, peaked 95+ by late
March), Mar 2023 SVB 43.2 (watch; banking maxed at 40 -- a measure-coverage
gap).

## Data

All inputs are public FRED series, FDIC RIS call reports, and NY Fed data.
Raw CSVs are committed with SHA256 manifests; every score is re-computable
from source. See the data audit and operations docs in the repository.

## What This Measures

The index measures the conditions under which the Federal Reserve has been
forced to intervene: a flooding repo market, a banking sector with unrealized
losses against equity, an employment trap door. Like a thermometer, it reports
the state of the system now, and the score rises and falls with the conditions
it reads.
