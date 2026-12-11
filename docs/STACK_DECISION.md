# Web Stack Decision

## Decision: Zensical (markdown-first, with app-heavy JS islands)

FiatBreakPoint will use **Zensical** — the same generator as lingua.avant.net
(`ora/`), which is the newer, more app-heavy evolution of the MkDocs Material
stack used by ischristtrue.com / bitcoinistrue.com.

Why Zensical over plain MkDocs Material for this site:
1. **App-heavy integration is the requirement.** FiatBreakPoint needs
   interactive tooling (balance sheet explorer, derivatives charts,
   breakpoint simulator) embedded in content pages. Zensical's pattern --
   markdown pages + `.mjs` modules + `overrides/` partials + custom
   stylesheets -- is proven on lingua.avant.net (rosary player, flashcards,
   audio) and fits exactly.
2. **Markdown stays the source of truth.** Essays/pillars are markdown
   (LLM-friendly); data pages are generated markdown from the pipeline.
3. **Sister-site coherence without fork.** Zensical is MkDocs-compatible;
   the material theme family keeps visual consistency across the three sites.
4. **Deterministic builds** via `uvx zensical build`, same as lingua.

## Architecture (mirroring lingua.avant.net/ora)

```
FiatBreakPoint/
  site-src/                  # zensical project (like ora/)
    zensical.toml            # nav, theme, site_url
    docs/                    # content (markdown + assets)
      index.md               # landing: the index score card + chart
      pillars/               # the 5 content pillars (markdown)
      essays/                # individual articles
      data/                  # GENERATED markdown (committed): FDIC table,
                             #   score history, methodology
      assets/                # chart PNGs, JSON data for JS islands
      tooling/               # .mjs modules for interactive pages
    overrides/               # theme partials (custom header/footer bits)
    site/                    # built output (gitignored; deploy target)
  pipeline/                  # data pipeline (existing) + site generation
  data/, output/             # pipeline artifacts (existing)
```

## The data → site flow

```
pipeline/*.py → data/processed/*.csv, output/*.png
      ↓
pipeline/site.py (rewritten for zensical)
      → site-src/docs/data/*.md   (generated tables, score card, chart refs)
      → site-src/docs/assets/*.png, *.json
      ↓
uvx zensical build → site-src/site/
```

- Generated data pages are committed (reproducible build from repo alone)
- Interactive tooling: vanilla-JS `.mjs` modules reading committed JSON
  (no framework, no node build step) -- the lingua pattern
- The existing hand-built `site/index.html` (current publication page) gets
  replaced by the zensical landing page once the scaffold exists

## When to reconsider

- If interactivity outgrows .mjs islands (stateful dashboard app), a separate
  vanilla-JS or Svelte app can live alongside -- not either/or.
- If the site outgrows static generation (comments, auth), revisit --
  different product.

## Reference implementation

lingua.avant.net `ora/` is the working template:
- `zensical.toml` (nav with tabs/sections, classic material variant)
- `docs/assets/*.mjs` (prayer player, flashcards -- app-heavy islands)
- `overrides/partials` (theme customization)
- `Makefile` (build/serve/deploy targets via uvx)