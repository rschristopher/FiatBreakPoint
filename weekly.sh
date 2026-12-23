#!/usr/bin/env bash
# Weekly update pipeline for FiatBreakPoint.
#
# Runs the full deterministic chain locally:
#   fetch -> audit -> breaker -> fdic build -> scores -> chart -> publish snapshot
#   -> site content -> zensical build -> commit + push (if material change)
#
# Ordering note: publish.py runs BEFORE site.py because site.py stamps the
# score/date from output/latest.json, which publish.py writes. Running site.py
# first would stamp the page with the previous run's date.
#
# Intended to be run manually each week, or later wired to cron/scheduler
# (see thoughts/operations.md). No cron is installed by this script.
#
# Usage:
#   ./weekly.sh            # full run, publish if changed
#   ./weekly.sh --no-push  # run everything but skip git push (dry run)
#   ./weekly.sh --skip-build  # skip zensical build (data only)

set -euo pipefail
cd "$(dirname "$0")"

VENV=.venv/bin/python
PUSH=1
BUILD=1
for arg in "$@"; do
  case "$arg" in
    --no-push) PUSH=0 ;;
    --skip-build) BUILD=0 ;;
    *) echo "unknown arg: $arg" >&2; exit 2 ;;
  esac
done

log() { printf '\n=== %s ===\n' "$1"; }

log "fetch FRED data"
$VENV pipeline/fred.py

log "data audit"
$VENV pipeline/audit.py

log "repo circuit breaker"
$VENV pipeline/breaker.py

log "FDIC aggregate build"
$VENV pipeline/fdic.py build

log "score history"
$VENV pipeline/history.py

log "signature chart"
$VENV pipeline/chart.py

log "publish snapshot"  # updates output/latest.json, which site.py stamps into the page
$VENV pipeline/publish.py

log "site content generation"
$VENV pipeline/site.py

if [ "$BUILD" = "1" ]; then
  log "zensical build"
  (cd site && uvx zensical build)
fi

log "publish site content"
$VENV pipeline/publish.py

if [ "$PUSH" = "0" ]; then
  echo "NOTE: --no-push set; commit made locally but not pushed."
fi

echo
echo "weekly pipeline complete."