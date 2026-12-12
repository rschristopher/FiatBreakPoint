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

Weighted average: repo 0.40, banking 0.30, employment 0.30. Bands: <25
benign, 25-50 watch, 50-75 elevated, >=75 breakpoint conditions.

## Data

All inputs are public FRED series, FDIC RIS call reports, and NY Fed data.
Raw CSVs are committed with SHA256 manifests; every score is re-computable
from source. See the data audit and operations docs in the repository.

## What this is not

Not a forecast. Not a prediction of specific Fed actions or dates. A
measurement of conditions -- like a thermometer does not predict fever.
