# Makefile for FiatBreakPoint
# Zensical site lives in site/ (content in site/docs/, built output in site/public/)
# Data pipeline lives in pipeline/ with its own venv (.venv/)
#
# Default: sync (fetch data, rebuild scores, regenerate site content)
# Run `make serve` in a separate terminal for the dev server.

.DEFAULT_GOAL := sync

VENV := .venv/bin/python

.PHONY: help sync fetch audit scores chart site build serve kill restart weekly publish check

help:
	@echo "FiatBreakPoint targets:"
	@echo "  make            - full sync: fetch data + rebuild site content (default)"
	@echo "  make fetch      - fetch FRED raw data (pipeline/fred.py)"
	@echo "  make audit      - data quality audit (pipeline/audit.py)"
	@echo "  make scores     - rebuild score history (pipeline/history.py)"
	@echo "  make chart      - regenerate signature chart (pipeline/chart.py)"
	@echo "  make site       - regenerate site content markdown/assets (pipeline/site.py)"
	@echo "  make build      - build the Zensical site (site/public/)"
	@echo "  make serve      - dev server on localhost:7008"
	@echo "  make kill       - kill running zensical dev server"
	@echo "  make restart    - kill then restart dev server"
	@echo "  make weekly     - weekly publish: sync + publish (data, outputs, site)"
	@echo "  make publish    - commit+push processed data, outputs, and site content"
	@echo "  make check      - site integrity checks (determinism, build, assets, live site)"
	@echo ""
	@echo "Run 'make serve' (or 'make restart') in a separate window while editing."

sync: fetch audit scores chart site
	@echo "sync complete"

fetch:
	$(VENV) pipeline/fred.py

audit:
	$(VENV) pipeline/audit.py

scores:
	$(VENV) pipeline/history.py

chart:
	$(VENV) pipeline/chart.py

site:
	$(VENV) pipeline/site.py

build:
	cd site && uvx zensical build

serve:
	cd site && uvx zensical serve -a localhost:7008

kill:
	pkill -f 'zensical serve' || true

restart: kill serve

weekly: sync
	$(VENV) pipeline/publish.py

publish:
	git add data/processed output site/docs
	git diff --cached --quiet || git commit -m "weekly: refresh data, outputs, and site content"
	git push origin main

check:
	$(VENV) pipeline/check_site.py --live