# Operations: sync, publish, daily circuit breaker

## Jobs

### 1. Daily sync — `pipeline/sync.py`

Deterministic chain: `fred.py` (fetch raw CSVs) → `audit.py` (data hygiene
 gate: interior gaps beyond holidays, duplicates, unexpected negatives —
 fails the sync on real problems) → `breaker.py` (daily repo circuit breaker)
→ `history.py` (recompute all scores) → `chart.py` (regenerate signature chart).
Recomputes the full history daily rather than incrementally, which keeps the
pipeline stateless and idempotent (~90s runtime; correctness over efficiency
at this scale).

Data quality gate: `audit.py` runs inside every sync and writes
`data/processed/data_audit.csv`. See `docs/DATA_AUDIT.md` for the current
audit state and provenance of every series.

- **When:** cron weekdays 10:00 ET (after NY Fed SOFR/RRP morning prints,
  safely after any overnight data release).
- **Failure handling:** non-zero exit codes (1 = fetch failure, 2 = scoring/chart
  failure). A fetch failure does NOT overwrite processed data — the pipeline
  fails fast before scoring.
- **No publishing on daily sync.** Outputs land in `output/` and
  `data/processed/` only.

```cron
0 10 * * 1-5  cd /path/to/FiatBreakPoint && .venv/bin/python pipeline/sync.py >> logs/sync.log 2>&1
```

### 2. Weekly publish — Monday

The published score is the **Monday row** of `scores_history.csv` (data through
prior Thursday: H.4.1 reserves/balance sheet + Thursday claims).

Deterministic checklist:
1. Confirm Monday sync succeeded (exit 0, log line "sync complete")
2. Read Monday row from `data/processed/scores_history.csv`
3. If `top_measure` or band changed vs. prior Monday → write conditions note
4. Commit + push `data/processed/` and `output/` with message
   `weekly: <composite> <band> (top: <measure>)`

```cron
0 12 * * 1  cd /path/to/FiatBreakPoint && .venv/bin/python pipeline/publish.py
```

`pipeline/publish.py` implements steps 2-4 mechanically (reads history, compares
to last published note in `output/latest.json`, commits if changed).

### 3. Daily circuit breaker — repo measure

The repo/liquidity measure is the only daily-frequency measure and the only one
allowed to break cadence. Defined thresholds (from `pipeline/score.py`,
calibrated on Sept 2019):

| Condition | Action |
|---|---|
| SOFR–IORB 5-day max ≥ 50 bps | FLAG: "conditions changed" note, out-of-band review |
| SOFR–IORB 5-day max ≥ 100 bps | ALERT: treat as Sept 2019-pattern; immediate note |
| Reserve drain ≥ 25% vs 3y high | context flag (slow-moving; not an alert by itself) |

The circuit breaker is **alerting, not re-scoring**: weekly index values never
change between publishes. A breaker event produces a separate note appended to
`output/latest.json` history, so the published score stays honest about its
cadence while the daily signal can still shout.

Implementation: `pipeline/breaker.py`, run inside the daily sync; appends to
`output/breaker_log.jsonl` (one JSON object per event, no duplicates — dedup
key = (date, condition, score bucket)).

## Determinism guarantees

- Same raw CSVs → byte-identical `scores_history.csv` (no randomness, no
  wall-clock inputs except `as_of` upper bound which only affects trailing days
  with no data anyway)
- All thresholds live in `pipeline/score.py` as literal constants; changing a
  threshold is a commit, never a runtime config
- Breaker conditions are derived from the same scoring functions, not separate
  logic

## Known non-determinism / gaps

- FRED revises some series (e.g., SAHMREALTIME is real-time-vintage; UNRATE
  gets seasonal revision). We accept revisions as part of the record — raw
  CSVs are committed so every score is reproducible from the exact data used.
- FDIC call-report ingestion (Measure 1 gap): when added, it will be a new
  module with its own fetch step in `sync.py`.