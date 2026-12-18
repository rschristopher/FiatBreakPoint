# Gold as a measure

!!! danger "Draft / samples"
    This page is a work in progress. The figures below are sample
    computations from public data, not yet a settled pillar. Nothing
    here should be read as investment advice -- gold is itself an
    asset with its own 30-year bear market.

## The question

A dollar is a yardstick that keeps shrinking. Every price quoted in
dollars is measured against a ruler that changes length. To compare
prices across decades you need a ruler that does not stretch -- which
is the argument for measuring things in ounces of gold.

Gold has one problem: it is also volatile. The measure below uses a
**ten-year trailing moving average** of the gold price to strip out
short- and medium-term swings. A five-year average is offered as a
comparison. Neither smoothing can remove gold's own long cycles -- the
1980-2000 bear market is still there, and it shapes everything below.

## The chart

<div style="max-width:760px;position:relative;height:480px">
<canvas id="fb-gold-ruler" data-json="../assets/data/gold_ruler.json?v=1a6d3f"></canvas>
</div>

<div id="fb-gold-controls" class="fb-gold-controls"></div>
<div id="fb-gold-readout" class="fb-gold-readout"></div>

<script src="https://cdn.jsdelivr.net/npm/chart.js@4"></script>
<script type="module" src="../assets/fb-gold-ruler.mjs?v=1a6d3f"></script>

<style>
.fb-gold-controls { max-width: 760px; margin: 0.8rem 0 1.4rem; }
.fb-gold-controls .fb-gr-row {
  display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem;
  margin-bottom: 0.45rem;
}
.fb-gold-controls .fb-gr-label {
  font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.05em;
  opacity: 0.65; margin-right: 0.3rem; min-width: 5.5rem;
}
.fb-gold-controls .fb-gr-btn {
  font-size: 0.78rem; padding: 0.22rem 0.7rem; border-radius: 999px;
  border: 1px solid rgba(128,128,128,0.45); background: transparent;
  color: inherit; cursor: pointer;
}
.fb-gold-controls .fb-gr-btn:disabled { opacity: 0.35; cursor: default; }
.fb-gold-controls .fb-gr-btn-active {
  background: #b8860b; border-color: #b8860b; color: #fff;
}
.fb-gold-readout {
  max-width: 760px; margin: 0.2rem 0 1.4rem; font-size: 0.9rem;
}
</style>

*The line is the ruler itself: the gold price that converts everything,
in dollars per ounce. Toggle the lens (10-year moving average, 5-year,
or spot) and the readout below converts each measure -- median home,
annual earnings, coffee -- into ounces at that lens. Coffee is the CPI
coffee component scaled to a dollar cup price anchored at $0.25 in
1971, shown per 1,000 cups. Data: Census `MSPUS`, BLS `AHETPI` x 2,080
hours, CPI `CUUR0000SEFV`, WGC gold. Annual points, 1970-2026. In the
Bretton-Woods era gold was fixed at $35 by law, so the moving average
carries that fixed price; the early years measure against a peg, not a
market.*

## Housing: a sine wave, not a flat line

The median U.S. home price (Census, `MSPUS`) measured in 10-year-MA
gold ounces:

| Year | Gold 10Y MA | Median home | Home in gold oz |
|------|------------:|------------:|----------------:|
| 1971 | $43 | $25,500 | 595 |
| 1975 | $141 | $41,200 | 293 |
| 1980 | $189 | $66,400 | 351 |
| 1985 | $330 | $86,800 | 263 |
| 1990 | $392 | $121,500 | 310 |
| 1995 | $382 | $138,000 | 362 |
| 2000 | $337 | $172,900 | 513 |
| 2005 | $337 | $243,600 | 724 |
| 2010 | $628 | $224,300 | 357 |
| 2015 | $1,142 | $302,500 | 265 |
| 2020 | $1,395 | $338,600 | 243 |
| 2025 | $1,856 | $412,300 | 222 |

The measure is **not flat**. It swings between roughly 220 and 720
ounces -- a factor of three. (The 1971 point, 595 oz, sits at the edge
of the Bretton-Woods era, when gold was fixed at $35 by law; the
moving average carries that fixed price forward.) Two things are
happening at once:

1. **Gold's own cycle.** The 20-year gold bear market (1980-2000) makes
   everything look expensive in gold. The post-2000 gold bull market
   makes everything look cheap. A 10-year MA reduces the swings but
   cannot remove a 20-year trend.

2. **Which tier absorbs the credit.** Housing is bought with 30-year
   mortgages -- Tier 2 paper. When credit expands into housing, home
   prices outrun gold. When credit is capped (rates, lending
   standards) and gold rises on monetary fear, the ratio compresses.
   The 2005 peak (~720 oz) and the 2025 trough (~220 oz) bracket the
   credit cycle.

A house is still a house. What moves is the ratio between the house
and the money -- and that ratio is the measurement.

## Wages: the one-way slide

Annual earnings (average hourly earnings, production and nonsupervisory,
times 2,080 hours) in the same gold ounces:

| Year | Earnings in gold oz |
|------|--------------------:|
| 1971 | 71 |
| 1975 | 38 |
| 1980 | 62 |
| 1985 | 59 |
| 1990 | 71 |
| 1995 | 97 |
| 2000 | 149 |
| 2005 | 194 |
| 2010 | 138 |
| 2015 | 91 |
| 2020 | 95 |
| 2025 | 113 |

This trace also swings -- it rides gold's cycle too. But compare the
two: wages peaked at 194 oz in 2005 and have not come close since,
while housing peaked near 720. **Labor captures a smaller and smaller
share of the asset re-rating.** In 1971 a year's work bought an eighth
of a median home. In 2025 it buys half. The improvement is real but it
came entirely through the asset channel -- the part of the economy
that prints the money.

## Coffee: the consumable that keeps its price

A cup of coffee anchored at $0.25 in 1971 (the CPI coffee component
measures the dollar path since), priced in the same gold ounces:

| Year | Cup price | 1,000 cups in gold oz |
|------|----------:|----------------------:|
| 1971 | $0.25 | 5.9 |
| 1975 | $0.36 | 2.5 |
| 1980 | $0.55 | 2.9 |
| 1985 | $0.70 | 2.1 |
| 1990 | $0.86 | 2.2 |
| 2000 | $1.08 | 3.2 |
| 2005 | $1.24 | 3.7 |
| 2010 | $1.44 | 2.3 |
| 2020 | $1.90 | 1.4 |
| 2025 | $2.47 | 1.3 |

In dollars a cup costs about ten times what it cost in 1971. In gold
ounces per thousand cups it costs about *a fifth* of what it did. The
dollar price rose; the gold price rose far more. That is the cleanest
statement of the page's claim on the consumable side: goods keep their
real price, the ruler shrinks, and anyone quoting only the dollar
number is quoting the ruler.

## What this measure is and is not

- **It is not a valuation baseline.** Gold is not "stable." A flat
  line would require a basket of many goods, and even that drifts.
  Gold is a *reference* that cannot be printed, which is the point.
- **The moving average is a filter, not a cure.** A 10-year MA removes
  weekly and cyclical spikes. It does not remove the 1980-2000 bear
  market, and any chart built on it inherits that cycle.
- **Every series here is real and re-computable.** Gold: World Gold
  Council via the project's `gold_usd_oz.csv`. Home price: Census via
  FRED `MSPUS`. Wages: BLS via FRED `AHETPI`, deflated with `CPIAUCSL`.
  Coffee: CPI component `CUUR0000SEFV`.

The chart above is the argument: one toggle for the measure, one for
the lens, one axis, no log compression. What the 10-year lens shows is
that smoothing changes the shape of the swings but not their existence
-- the swings are the measurement.