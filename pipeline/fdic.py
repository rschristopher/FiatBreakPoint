"""FDIC RIS (Report of Inspection and Status / call report) ingestion.

Builds quarterly system-level banking-sector aggregates from FDIC bulk CSVs:
  - CT1AOCI: accumulated other comprehensive income (unrealized AFS losses), $000s
  - EQ: total equity capital, $000s
  - AOCI as % of equity: the SVB-episode signal (system AOCI/EQ hit ~-40% in
    2023Q1 per FDIC data; individual banks far worse)

Source files (official FDIC FOIA bulk downloads):
  https://www.fdic.gov/foia/ris-data-bulk-download
    ris8403-ris8912-csv.zip ... ris2403-ris2609-csv.zip
  Each zip contains per-quarter dirs with STRU{Q}.CSV (structure: CERT, NAME,
  ACTIVE) and FTS{Q}.CSV (financial items incl. CT1AOCI, EQ, ASSET).

Note on certs: RIS uses 5-digit cert strings (e.g. '24735' = SVB), NOT the
4-digit FDIC cert (2473). Join on CERT within the same quarter file set.

Outputs: data/processed/fdic_aoci_quarterly.csv
  columns: quarter, n_banks, aoci_bn, htm_bn, eq_bn, aoci_pct_eq, htm_pct_eq,
           unrealized_pct_eq (combined), worst_bank_unrealized_pct_eq

Field notes (call report schedule CT/VS):
  CT1AOCI  = accumulated other comprehensive income (AFS unrealized), $000s
  CT1HTMSU = HTM securities unrealized surplus(+)/deficit(-), $000s
  The SVB-episode signal is AOCI+HTM combined vs equity: SVB's HTM hole was
  the story, and CT1AOCI alone misses it.

Usage:
  python pipeline/fdic.py fetch   # download zips to data/fdic_raw/ (large!)
  python pipeline/fdic.py build   # parse zips -> processed CSV
"""
from __future__ import annotations

import csv
import io
import pathlib
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "fdic_raw"
OUT = ROOT / "data" / "processed" / "fdic_aoci_quarterly.csv"

BASE = "https://www.fdic.gov/foia/ris/risdata/csv"
ZIPS = [
    "ris8403-ris8912-csv.zip",
    "ris9003-ris9712-csv.zip",
    "ris9803-ris0512-csv.zip",
    "ris1603-ris2312-csv.zip",
    "ris2403-ris2609-csv.zip",
]


def fetch() -> None:
    import requests

    RAW.mkdir(parents=True, exist_ok=True)
    for name in ZIPS:
        dest = RAW / name
        if dest.exists():
            print(f"OK   {name} (cached)")
            continue
        url = f"{BASE}/{name}"
        print(f"GET  {url}")
        with requests.get(url, stream=True, timeout=600) as r:
            r.raise_for_status()
            tmp = dest.with_suffix(".part")
            with tmp.open("wb") as f:
                for chunk in r.iter_content(1 << 20):
                    f.write(chunk)
            tmp.rename(dest)
        print(f"     -> {dest.stat().st_size / 1e6:.0f} MB")


def _read_member(z: zipfile.ZipFile, quarter_dir: str, filename: str) -> io.TextIOWrapper:
    member = f"{quarter_dir}/{filename}"
    return io.TextIOWrapper(z.open(member), newline="")


def build() -> None:
    rows = []
    for zname in ZIPS:
        zpath = RAW / zname
        if not zpath.exists():
            print(f"SKIP {zname} (not downloaded; run: fdic.py fetch)", file=sys.stderr)
            continue
        with zipfile.ZipFile(zpath) as z:
            members = z.namelist()
            # layout: ris2403/FTS2403.CSV (one level)
            qdirs = sorted({m.split("/")[0] for m in members if m.count("/") == 1})
            for qdir in qdirs:
                q = qdir.replace("ris", "")  # e.g. '2403' -> YYQQ
                fts_name = f"FTS{q}.CSV"
                fts_member = next((m for m in members if m == f"{qdir}/{fts_name}"), None)
                if not fts_member:
                    continue

                with _read_member(z, qdir, fts_name) as f:
                    r = csv.reader(f)
                    hdr = next(r)
                    idx = {n: i for i, n in enumerate(hdr)}
                    if "CT1AOCI" not in idx or "CERT" not in idx:
                        continue
                    i_aoci, i_cert = idx["CT1AOCI"], idx["CERT"]
                    i_htm = idx.get("CT1HTMSU")
                    i_eq = idx.get("EQ")

                    def num(row, i):
                        if i is None:
                            return 0.0
                        v = row[i]
                        return float(v.replace(",", "")) if v else 0.0

                    n = 0
                    aoci = 0.0
                    htm = 0.0
                    eq = 0.0
                    worst = None  # (combined ratio, cert)
                    for row in r:
                        try:
                            a = num(row, i_aoci)
                            h = num(row, i_htm)
                            e = num(row, i_eq)
                        except ValueError:
                            continue
                        if e <= 0:
                            continue
                        n += 1
                        aoci += a
                        htm += h
                        eq += e
                        ratio = (a + h) / e
                        if worst is None or ratio < worst[0]:
                            worst = (ratio, row[i_cert])

                if n == 0:
                    continue
                # quarter code 'YYMM' where MM in {03,06,09,12} -> Q1..Q4
                mm = int(q[2:])
                qnum = {3: 1, 6: 2, 9: 3, 12: 4}[mm]
                rows.append(
                    {
                        "quarter": f"20{q[:2]}Q{qnum}",
                        "qsort": f"{q[:2]}{q[2:]}",
                        "n_banks": n,
                        "aoci_bn": round(aoci / 1e6, 1),  # $000s -> $bn
                        "htm_bn": round(htm / 1e6, 1),
                        "eq_bn": round(eq / 1e6, 1),
                        "aoci_pct_eq": round(100 * aoci / eq, 1),
                        "htm_pct_eq": round(100 * htm / eq, 1),
                        "unrealized_pct_eq": round(100 * (aoci + htm) / eq, 1),
                        "worst_bank_unrealized_pct_eq": round(100 * worst[0], 1),
                        "worst_bank_cert": worst[1],
                    }
                )
                print(f"  {rows[-1]['quarter']}: {n} banks, AOCI/EQ {rows[-1]['aoci_pct_eq']}%, "
                      f"combined {rows[-1]['unrealized_pct_eq']}%")

    rows.sort(key=lambda r: r["qsort"])
    OUT.parent.mkdir(parents=True, exist_ok=True)
    fields = [
        "quarter", "n_banks", "aoci_bn", "htm_bn", "eq_bn",
        "aoci_pct_eq", "htm_pct_eq", "unrealized_pct_eq",
        "worst_bank_unrealized_pct_eq", "worst_bank_cert",
    ]
    with OUT.open("w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)
    print(f"wrote {OUT} ({len(rows)} quarters)")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "fetch":
        fetch()
    else:
        build()