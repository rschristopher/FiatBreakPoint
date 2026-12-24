"""Site integrity checks.

Run locally (make check) and in CI (.github/workflows/check.yml). These
exist because the site shipped broken more than once: empty pages,
infinite chart growth, dead anchors, stale asset hashes. Every check here
corresponds to a real failure that reached production.

Checks:
  1. Pipeline regenerates site content deterministically (no drift).
  2. Zensical builds with zero issues (catches dead anchors, bad md).
  3. Built HTML references only assets that exist in the build output.
  4. Chart JSON payloads are valid and contain the expected keys.
  5. All .mjs modules parse (node --check) and are referenced by pages.
  6. Generated pages carry the generated-file header (no hand edits lost).
  7. Every owned .md and .mjs carries the project watermark comment at the
     top and bottom (provenance: distinguishes our files from downloaded
     ones).
  8. The live site (optional, --live) serves non-empty HTML and assets.
  9. No banned euphemism vocabulary on any page (see context-poison.md).
"""
from __future__ import annotations

import json
import pathlib
import re
import subprocess
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
DOCS = ROOT / "site" / "docs"
PUBLIC = ROOT / "site" / "public"
ASSETS = DOCS / "assets"
DATA = ASSETS / "data"

FAILURES: list[str] = []


def fail(msg: str) -> None:
    FAILURES.append(msg)
    print(f"  FAIL: {msg}")


def ok(msg: str) -> None:
    print(f"  ok: {msg}")


# --- 1. deterministic regeneration -----------------------------------------

def check_deterministic() -> None:
    print("[1] pipeline regenerates identical content")
    before = {p: p.read_bytes() for p in DOCS.rglob("*.md")}
    # use the project venv when present (local dev), else the ambient python (CI)
    venv_py = ROOT / ".venv" / "bin" / "python"
    py = str(venv_py) if venv_py.exists() else sys.executable
    r = subprocess.run(
        [py, str(ROOT / "pipeline/site.py")],
        capture_output=True, text=True, cwd=ROOT,
    )
    if r.returncode != 0:
        fail(f"pipeline/site.py exited {r.returncode}: {r.stderr[-400:]}")
        return
    drifted = [p.name for p, b in before.items() if p.read_bytes() != b]
    if drifted:
        fail(f"regeneration changed committed content: {drifted}")
    else:
        ok("regeneration is deterministic")


# --- 2. zensical build -------------------------------------------------------

def check_build() -> None:
    print("[2] zensical build reports no issues")
    # prefer uvx (local dev); fall back to an installed zensical (CI)
    try:
        cmd = ["uvx", "zensical", "build", "--clean"]
        r = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT / "site")
        if r.returncode != 0 and "command not found" in (r.stderr or "").lower():
            raise FileNotFoundError("uvx")
    except FileNotFoundError:
        cmd = [sys.executable, "-m", "zensical", "build", "--clean"]
        r = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT / "site")
    out = r.stdout + r.stderr
    if r.returncode != 0:
        fail(f"zensical build exited {r.returncode}: {out[-400:]}")
    elif "No issues found" in out:
        ok("build clean")
    else:
        fail(f"zensical build reported issues:\n{out[-800:]}")


# --- 3. asset references resolve --------------------------------------------

def check_asset_refs() -> None:
    print("[3] built pages reference only existing assets")
    if not (PUBLIC / "index.html").exists():
        fail("site/public/index.html missing -- build did not run?")
        return
    missing = []
    for page in PUBLIC.rglob("*.html"):
        html = page.read_text()
        for m in re.finditer(r'(?:src|href)="((?:assets|\.\./assets|/assets)[^"?#]*)', html):
            ref = m.group(1).lstrip("/")
            # relative to the page's directory
            target = (page.parent / ref).resolve()
            if not target.exists():
                # also try relative to public root
                if not (PUBLIC / ref.lstrip("/")).exists():
                    missing.append(f"{page.relative_to(PUBLIC)} -> {ref}")
    if missing:
        fail(f"dangling asset references: {missing}")
    else:
        ok("all asset references resolve")


# --- 4. chart data payloads ---------------------------------------------------

REQUIRED_JSON = {
    "chart_data.json": ["dates", "repo", "banking", "employment", "composite", "events"],
    "clip_series.json": ["dates", "gdp_tn", "bis_notional_tn"],
    "latest.json": ["as_of", "composite", "band", "v1_banking", "v2_repo", "v3_employment"],
    "scores_history.json": None,
    "fdic_quarterly.json": None,
}


def check_json_payloads() -> None:
    print("[4] chart data payloads valid")
    for name, keys in REQUIRED_JSON.items():
        path = DATA / name
        if not path.exists():
            fail(f"{name} missing")
            continue
        try:
            payload = json.loads(path.read_text())
        except json.JSONDecodeError as e:
            fail(f"{name} is not valid JSON: {e}")
            continue
        if keys:
            missing = [k for k in keys if k not in payload]
            if missing:
                fail(f"{name} missing keys: {missing}")
                continue
        if name == "chart_data.json":
            n = len(payload["dates"])
            if n < 100:
                fail(f"chart_data.json has only {n} points -- expected weekly history")
            for ev in payload["events"]:
                if "date" not in ev or "label" not in ev:
                    fail(f"chart_data.json event missing date/label: {ev}")
        ok(f"{name} valid")


# --- 5. module scripts --------------------------------------------------------

def check_modules() -> None:
    print("[5] chart modules parse and are referenced")
    referenced = set()
    for page in PUBLIC.rglob("*.html"):
        for m in re.finditer(r'src="([^"]*\.mjs)', page.read_text()):
            referenced.add(m.group(1).split("/")[-1].split("?")[0])
    for mod in sorted(ASSETS.glob("*.mjs")):
        r = subprocess.run(["node", "--check", str(mod)], capture_output=True, text=True)
        if r.returncode != 0:
            fail(f"{mod.name} does not parse: {r.stderr[-300:]}")
        elif mod.name not in referenced:
            fail(f"{mod.name} exists but no page references it")
        else:
            ok(f"{mod.name} parses and is referenced")


# --- 6. generated header -------------------------------------------------------

def check_generated_headers() -> None:
    print("[6] generated pages carry their header")
    for rel in ["index.md", "data/index.md"]:
        path = DOCS / rel
        if not path.exists():
            fail(f"{rel} missing")
        elif "GENERATED by pipeline/site.py" not in path.read_text()[:200]:
            fail(f"{rel} lost its generated header (hand edit overwritten?)")
        else:
            ok(f"{rel} header present")


# --- 7. project watermark -----------------------------------------------------

# The watermark marks files we authored, distinguishing them from downloaded
# or generated-by-upstream content. It must open and close every owned .md
# and .mjs so provenance is machine-checkable.
WM_TEXT = "Lord Jesus Christ, Son of God, have mercy on me, a sinner"


def watermark_for(rel: str) -> str:
    """The watermark in the comment syntax valid for this file type.
    HTML comments are not legal inside ES modules, so .mjs files use a
    line comment carrying the same text."""
    if rel.endswith(".mjs"):
        return f"// {WM_TEXT}"
    return f"<!-- {WM_TEXT} -->"

# Files owned by the project: hand-authored content and chart modules.
# Generated pages (pipeline/site.py output) are checked too -- the watermark
# sits above the generated header so both survive regeneration.
WATERMARK_TARGETS = [
    "site/docs/index.md",
    "site/docs/data/index.md",
    "site/docs/central-bank-speak.md",
    "site/docs/glossary.md",
    "site/docs/fiat-economy/debt-becomes-money.md",
    "site/docs/fiat-economy/how-it-breaks.md",
    "site/docs/fiat-economy/index.md",
    "site/docs/real-economy/gold-as-measure.md",
    "site/docs/real-economy/index.md",
    "site/docs/tooling/index.md",
    "site/docs/assets/fb-chart.mjs",
    "site/docs/assets/fb-clip-chart.mjs",
    "site/docs/assets/fb-gold-ruler.mjs",
    "site/docs/assets/fb-measures.mjs",
]


def check_watermark() -> None:
    print("[7] owned files carry the project watermark")
    missing_head = []
    missing_tail = []
    for rel in WATERMARK_TARGETS:
        path = ROOT / rel
        if not path.exists():
            fail(f"{rel} missing")
            continue
        text = path.read_text()
        wm = watermark_for(rel)
        head = text.lstrip()
        tail = text.rstrip()
        if not head.startswith(wm):
            missing_head.append(rel)
        if not tail.endswith(wm):
            missing_tail.append(rel)
    for rel in missing_head:
        fail(f"{rel} is missing the watermark at the top")
    for rel in missing_tail:
        fail(f"{rel} is missing the watermark at the bottom")
    if not missing_head and not missing_tail:
        ok(f"{len(WATERMARK_TARGETS)} files watermarked")


def check_watermark_hidden() -> None:
    print("[7b] watermark sits only inside comment syntax")
    visible = []
    for mod in ASSETS.glob("*.mjs"):
        # in modules the prayer must live on // comment lines only
        for i, line in enumerate(mod.read_text().splitlines(), 1):
            if WM_TEXT in line and "//" not in line.split(WM_TEXT)[0]:
                visible.append(f"{mod.name}:{i}")
    for rel in WATERMARK_TARGETS:
        if not rel.endswith(".md"):
            continue
        path = ROOT / rel
        if not path.exists():
            continue
        # in markdown every occurrence must sit inside an HTML comment;
        # whether the built HTML keeps or drops the comment is fine either
        # way -- we never strip anything ourselves
        text = path.read_text()
        for i, line in enumerate(text.splitlines(), 1):
            if WM_TEXT in line:
                before, _, after = line.partition(WM_TEXT)
                if not ("<!--" in before and "-->" in after):
                    visible.append(f"{rel}:{i}")
    if visible:
        fail(f"watermark text outside comment syntax: {visible}")
    else:
        ok("watermark exists only inside comments (not visibly rendered)")


# --- 9. banned vocabulary -------------------------------------------------------

# Euphemism is the standing hazard (thoughts/context-poison.md). These phrases
# let the arrangement off the hook; a page containing one is not ready.
# Case-insensitive. An explicit allowlist exists for terms that are standard
# finance vocabulary in a specific context -- each entry must say why.
BANNED_PHRASES = [
    "paper economy",
    "paper claims",
    "wealth creation",
    "value creation",
    "market dislocation",
    "funding stress",
    "savings held in assets",
    "policy arrangement",
    "institutional choice",
    "paper loss",
    "paper market",
    "toxic paper",
    "paper wealth",
    "tier 2 paper",
]

# (phrase, file, reason) triples that are allowed despite matching a banned
# phrase. Each entry must say why the term is legitimate in that context.
BANNED_ALLOWLIST: list[tuple[str, str, str]] = []


def check_banned_vocabulary() -> None:
    print("[9] no banned euphemism vocabulary")
    hits: list[str] = []
    for path in sorted(DOCS.rglob("*.md")):
        rel = path.relative_to(ROOT).as_posix()
        text = path.read_text()
        low = text.lower()
        for phrase in BANNED_PHRASES:
            start = 0
            while True:
                i = low.find(phrase, start)
                if i == -1:
                    break
                line_no = text.count("\n", 0, i) + 1
                allowed = any(
                    p == phrase and f == rel for p, f, _ in BANNED_ALLOWLIST
                )
                if not allowed:
                    hits.append(f"{rel}:{line_no}: {phrase!r}")
                start = i + len(phrase)
    if hits:
        fail(f"banned vocabulary found:\n    " + "\n    ".join(hits))
    else:
        ok(f"{len(BANNED_PHRASES)} banned phrases checked across all pages")


# --- 8. live site (optional) ----------------------------------------------------

def _fetch(url: str, timeout: int = 20) -> bytes:
    """Fetch a URL, retrying once. GitHub Pages edge nodes occasionally
    serve a stale empty body right after a deploy; a second attempt
    against a different edge usually returns the real content."""
    last = b""
    for _ in range(2):
        try:
            with urllib.request.urlopen(url, timeout=timeout) as resp:
                last = resp.read()
            if last:
                return last
        except Exception:  # noqa: BLE001
            pass
    return last


def check_live(base: str = "https://fiatbreakpoint.com") -> None:
    print(f"[8] live site serves content ({base})")
    targets = [
        "/", "/index.html", "/fiat-economy/how-it-breaks/",
        "/assets/fb-chart.mjs", "/assets/fb-clip-chart.mjs",
        "/assets/data/chart_data.json", "/assets/data/clip_series.json",
    ]
    for t in targets:
        url = base + t
        body = _fetch(url)
        if len(body) == 0:
            fail(f"{url} returned an empty body (twice)")
        elif t.endswith(".json"):
            try:
                json.loads(body)
            except json.JSONDecodeError as e:
                fail(f"{url} is not valid JSON: {e}")
                continue
            ok(f"{t} {len(body)} bytes")
        elif t.endswith(".html") or t == "/":
            if b"<html" not in body[:500].lower():
                fail(f"{url} does not look like HTML")
            else:
                ok(f"{t} {len(body)} bytes")
        else:
            ok(f"{t} {len(body)} bytes")


def main() -> int:
    live = "--live" in sys.argv
    check_deterministic()
    check_build()
    check_asset_refs()
    check_json_payloads()
    check_modules()
    check_generated_headers()
    check_watermark()
    check_watermark_hidden()
    check_banned_vocabulary()
    if live:
        check_live()
    print()
    if FAILURES:
        print(f"{len(FAILURES)} check(s) FAILED")
        return 1
    print("all checks passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
