# Data Source Update Cadence

Defines what updates when, and therefore what the index refresh cadence can honestly be.
A score is only as fresh as its slowest required input — so we track two clocks:

1. **Signal refresh** (daily): fast-moving plumbing indicators (repo market)
2. **Score refresh** (weekly): the full index, after weekly data lands

## Cadence by series

| Series | Measure | Frequency | Lag | Notes |
|---|---|---|---|---|
| SOFR | 2 | **Daily** (business days) | ~8:00 AM ET next day | NY Fed, reliable |
| IORB | 2 | Daily (rate-change days only) | immediate | Steps when Fed moves |
| RRPONTSYD (ON RRP) | 2 | Daily | ~3:30 PM ET next day | NY Fed, very reliable |
| T10Y2Y, DGS10 | 2,3 | Daily | ~6 PM ET | Treasury H.15 |
| VIXCLS | ctx | Daily | ~5:30 PM ET | CBOE |
| ICSA (initial claims) | 3 | **Weekly** | Thursday 8:30 ET | BLS |
| CCSA (continuing claims) | 3 | Weekly | Thursday 8:30 ET | BLS, 1-week extra lag |
| WALCL (Fed balance sheet) | 2 | **Weekly** | Thursday 4:15 PM ET | H.4.1 |
| WRESBAL (reserves) | 2 | Weekly | Thursday 4:15 PM ET | H.4.1 |
| WTREGEN | 2 | Weekly | Thursday 4:15 PM ET | H.4.1 |
| SAHMREALTIME | 3 | **Monthly** | ~first Friday | Recalculated from BLS release |
| UNRATE, UNEMPLOY | 3 | Monthly | ~first Friday | BLS employment situation |
| FEDFUNDS | ctx | Monthly | ~first business day | |
| CSUSHPINSA | 1 | Monthly | ~last business day of Q+2mo | Case-Shiller, ~2-3 month lag |
| DRTSCILM | 1 | Quarterly | ~1-2 months | Senior Loan Officer-type aggregation |
| DRCCLACBS | 1 | **Quarterly** | 2-3 months | FDIC call reports |
| *FDIC AOCI/unrealized losses* (future) | 1 | Quarterly | ~45 days after quarter end | Call report ingestion, not yet wired |

## Implied refresh schedule

- **Repo/liquidity measure (2):** fully daily. SOFR–IORB spread and RRP drain update
  every business day. This is the real-time tripwire.
- **Employment measure (3):** weekly (claims), monthly (Sahm, unemployment). Weekly
  claims are the fast signal; Sahm updates monthly.
- **Banking measure (1):** quarterly at best. This measure is structurally slow —
  call reports lag 45+ days, Case-Shiller ~3 months. Its score moves in steps,
  not smoothly.

## Decision: weekly score refresh, daily signal check

**The published index refreshes weekly**, on the week after H.4.1 lands (Fed balance
sheet, reserves) and claims — i.e., refresh on **Mondays**, using data through the
prior Thursday. This is honest: a weekly index built partly on weekly and monthly data
shouldn't pretend to update daily.

**Exception:** the repo/liquidity sub-signal (SOFR–IORB spread, RRP level) is checked
**daily** and flagged out-of-band when it breaches thresholds (the Sept 2019 pattern:
SOFR spikes 50+ bps above IORB within days, not weeks). Daily breaches trigger a
"conditions changed" note even between weekly refreshes.

This matches the reality of forced intervention: the banking and labor measures move
on monthly/quarterly timescales, but the plumbing can seize in 48 hours — so the
architecture is weekly cadence with a daily circuit breaker on the repo measure.

## Refresh runbook (once automated)

1. Monday: run `pipeline/fred.py --force` to pull updated series
2. Run scoring → regenerate charts
3. If SOFR–IORB or RRP daily breach flags exist for the past week, include a note
4. Publish/commit refreshed outputs