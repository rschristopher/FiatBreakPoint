# FiatBreakPoint

Tracking the structural limits of the fiat monetary system.

**[Live site →](https://fiatbreakpoint.com/)**

The core idea: a **Fiat Breakpoint Index** — three stack-ranked measures from
public data showing the conditions under which the Fed will be *forced* to
intervene. Sober, defensible, no ideology, no remedies. Just the measurement.

1. **Banking Sector Insolvency** — the CRE debt maturity wall, unrealized
   balance-sheet losses, and regional bank stress.
2. **Interbank Repo Market Lockup** — the overnight funding squeeze that
   freezes the machinery funding the paper economy.
3. **Employment Trap Door** — the Sahm Rule trigger and the non-linear
   unemployment spike.

The full argument lives on the site: the two-economies thesis, the five
breakpoints where the USD structurally failed (1971, 2000, 2008, 2019, 2020),
and the terminal failures each one narrowly averted.

## Layout

- `pipeline/` — data pulls (FRED, FDIC, BIS), scoring, site generation
- `data/` — raw and processed inputs
- `site/` — Zensical static site (content in `site/docs/`, build in `site/public/`)
- `thoughts/` — working notes: site goal discipline, data audit, cadence, operations, references ledger

The site goal lives in `AGENTS.md`.

Weekly refresh: `make` (full sync) or `make weekly` (sync + publish).
