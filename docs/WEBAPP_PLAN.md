# FiatBreakPoint Web App — Vision & Plan

## Relationship to sister sites

- **bitcoinistrue.com** / **ischristtrue.com** — the moral/philosophical frame
- **FiatBreakPoint** — the *data* frame. Pure, sober, empirical analysis of fiat:
  how it works, how it breaks, its inherent instability.

The sites link to each other where it makes sense — especially where a moral
argument is made (the immorality of the system is a *conclusion from data*, not
an assumption). But FiatBreakPoint stands alone: **no Bitcoin framing, no
theology, no ideology.** The data carries the argument. Where we do make a
moral claim, it is labeled as a moral claim and linked outward — never smuggled
in as analysis.

## The core narrative

Two economies exist:

**The real economy** — productive assets, goods and services, capital, labor,
land. What a society actually has and can consume. Measurable, finite, real.

**The paper economy** — derivatives, rehypothecation chains, synthetic
instruments, paper claims on paper claims. An order of magnitude larger than
the real economy (derivatives notional estimates run $10^14–10^15 vs global GDP
~$10^14), entirely dependent on the real economy, and built on leverage and
trust that evaporate precisely when the real economy is stressed.

The fiat system is the bridge that lets the paper economy grow without bound
while pretending to be anchored to anything. The Cantillon effect (named in the
project README) is the mechanism: new money enters at specific points in the
credit structure, distorting relative prices and allocating resources by
proximity to the spigot rather than by productivity.

**The thesis:** the paper economy is not a mirror of the real economy — it is a
leveraged claim on it, and the leverage is why breaks are periodic, severe, and
systematic rather than accidental.

## Content pillars (essays / articles)

Each pillar is a set of articles + tooling, all data-driven:

### 1. How fiat works (the machinery)
- What money is; what "fiat" actually means (legal tender, no commodity anchor)
- The Fed's balance sheet and how money is created (H.4.1 walkthrough)
- The Cantillon effect: who gets new money first, and why it matters
- Inflation vs. money supply vs. asset prices: why the transmission is distorted
- Interest rates as the price of time, set by committee

### <tooling> Fed balance sheet explorer; money creation vs. CPI tracker

### 2. How it breaks (the episodes)
- The mechanics of each breakpoint: 2008, Sept 2019 repo, Mar 2020, 2023 banking
- Case studies: what actually happened, quarter by quarter, from the data
- The pattern: why breaks recur (moral hazard, the Fed put, the same actors)
- The three measures of this index, explained as narrative

### 3. The real economy vs. the paper economy (the scale argument)
- What "real" means: productive assets, goods, services, capital
- The paper economy sized: derivatives notional, rehypothecation chains,
  synthetic instruments, vs. global GDP and real asset stocks
- Rehypothecation explained: the same collateral pledged multiple times
- Why 10x leverage on a real base is inherently unstable (the math of margin
  calls and fire sales)
- The dependence asymmetry: paper can't exist without real, but real doesn't
  need paper — yet the system is structured so real is held hostage to paper

### 4. The instability is structural (the thesis)
- Why fiat systems break periodically: the debt-growth imperative
- The moral argument (labeled as such): who bears the cost of each bailou
  t — Cantillon's insight, made modern
- Historical precedent: Weimar, Zimbabwe, Argentina, the dollar/gold end
- What "breaking" actually looks like (not collapse, but the forced
  interventions this index measures)

### 5. Confidence in fiat (future expansion)
- Velocity, gold/USD, dollar share of FX reserves, term premium
- Case studies on how confidence breaks

## Tooling & models (beyond the index)

- **Fed balance sheet explorer** — interactive H.4.1, money creation over time
- **Money vs. prices** — M2 vs CPI vs asset prices, transmission lags
- **Derivatives notional vs GDP** — the scale argument, made visual
- **Rehypothecation chain visualizer** — how one collateral becomes many claims
- **The measures, individually** — each as a standalone interactive deep-dive
- **Cantillon visualizer** — who gets new money first (sector-level credit data)
- **Breakpoint simulator** — "what would it take to hit 100 on each measure"
  (explicitly framed as conditions, not predictions)

## Technical shape

- Static-site first (consistent with current pipeline): generated HTML + charts,
  no backend. Essays as markdown → rendered. Tooling as embedded JS charts or
  separate pages.
- Shared design system across the three sites (sister-site coherence) without
  shared content framing.
- The index stays the spine: every essay/tool links back to the data.

## Editorial rules (inherited, extended)

- Sober, defensible, dramatic in the facts not the tone
- No ideology smuggled in; moral claims labeled and linked outward
- Every number traces to a public source; every model is re-computable
- The paper-vs-real scale claims must be sourced (BIS, FDIC, FIA notional data)
  — these are the most attackable numbers, so they get the most rigorous sourcing

## Roadmap

### Phase A — foundation (now)
- [x] Index + data pipeline + publication site
- [ ] Content architecture: pillar pages, URL scheme, nav
- [ ] First 2-3 essays (start with "How fiat works" pillar — the machinery)
- [ ] Sourcing pass on the paper-economy scale numbers

### Phase B — tooling
- [ ] Fed balance sheet explorer
- [ ] Money vs prices tracker
- [ ] Derivatives notional vs GDP visual

### Phase C — expansion
- [ ] Confidence-in-fiat measures
- [ ] Case-study library
- [ ] Cross-site linking infrastructure

## Open questions

- Where do the moral arguments live exactly? (Proposal: a dedicated, clearly
  labeled section, linked from data-driven essays, not embedded in them.)
- Derivatives notional sourcing: BIS semi-annual OTC derivatives stats are the
  canonical public source; needs verification of current figures.
- Rehypothecation has limited public data (it's opaque by design); the
  visualizer may need to be illustrative rather than empirical — labeled as
  such.