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
**five-year trailing moving average** of the gold price to strip out
short-term spikes. That smoothing is real but limited. It cannot
remove gold's own long cycles -- the 1980-2000 bear market is still
there, and it shapes everything below.

## The chart

<div style="max-width:760px;position:relative;height:480px">
<canvas id="fb-gold-ruler" data-json="../assets/data/gold_ruler.json?v=d41f9a"></canvas>
</div>

<div id="fb-gold-controls" class="fb-gold-controls"></div>

<script src="https://cdn.jsdelivr.net/npm/chart.js@4"></script>
<script type="module" src="../assets/fb-gold-ruler.mjs?v=d41f9a"></script>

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
</style>

*Every series on this page is priced in ounces of gold. Toggle the
measure (median home, annual earnings, coffee), the gold lens (5-year
moving average or spot), and the axis scale. The dashed gold line
(hidden right axis) is the denominator itself. Coffee is the CPI coffee
component scaled to a dollar cup price anchored at $0.25 in 1971, then
converted to gold like everything else -- shown per 1,000 cups because
a single cup is a fraction of an ounce squared away. Data: Census
`MSPUS`, BLS `AHETPI` x 2,080 hours, CPI `CUUR0000SEFV`, WGC gold.
Annual points, 1971-2026.*

## Housing: a sine wave, not a flat line

The median U.S. home price (Census, `MSPUS`) measured in 5-year-MA
gold ounces:

| Year | Gold 5Y MA | Median home | Home in gold oz |
|------|-----------:|------------:|----------------:|
| 1975 | $103 | $41,200 | 401 |
| 1980 | $275 | $66,400 | 241 |
| 1985 | $385 | $86,800 | 226 |
| 1990 | $399 | $121,500 | 305 |
| 2000 | $310 | $172,900 | 559 |
| 2005 | $363 | $243,600 | 670 |
| 2010 | $893 | $224,300 | 251 |
| 2015 | $1,390 | $302,500 | 218 |
| 2020 | $1,400 | $338,600 | 242 |
| 2025 | $2,313 | $412,300 | 178 |

The measure is **not flat**. It swings between roughly 170 and 670
ounces -- a factor of four. Two things are happening at once:

1. **Gold's own cycle.** The 20-year gold bear market (1980-2000) makes
   everything look expensive in gold. The post-2000 gold bull market
   makes everything look cheap. The 5-year MA reduces the noise but
   cannot remove a 20-year trend.

2. **Which tier absorbs the credit.** Housing is bought with 30-year
   mortgages -- Tier 2 paper. When credit expands into housing, home
   prices outrun gold. When credit is capped (rates, lending
   standards) and gold rises on monetary fear, the ratio compresses.
   The 2000 peak (~670 oz) and the 2025 trough (~178 oz) bracket the
   credit cycle.

A house is still a house. What moves is the ratio between the house
and the money -- and that ratio is the measurement.

## Wages: the one-way slide

Annual earnings (average hourly earnings, production and nonsupervisory,
times 2,080 hours) in the same gold ounces:

| Year | Earnings in gold oz |
|------|--------------------:|
| 1975 | 52 |
| 1980 | 43 |
| 1985 | 51 |
| 1990 | 70 |
| 2000 | 162 |
| 2005 | 180 |
| 2010 | 97 |
| 2015 | 75 |
| 2020 | 95 |
| 2025 | 91 |

This trace also swings -- it rides gold's cycle too. But compare the
two: wages peaked at 180 oz in 2005 and have not come close since,
while housing peaked near 670. **Labor captures a smaller and smaller
share of the asset re-rating.** In 1975 a year's work bought a quarter
of a median home. In 2025 it buys half. The improvement is real but it
came entirely through the asset channel -- the part of the economy
that prints the money.

## Coffee: the consumable that keeps its price

A cup of coffee anchored at $0.25 in 1971 (the CPI coffee component
measures the dollar path since), priced in the same gold ounces:

| Year | Cup price | 1,000 cups in gold oz |
|------|----------:|----------------------:|
| 1975 | $0.36 | 3.5 |
| 1990 | $0.86 | 2.2 |
| 2000 | $1.08 | 3.5 |
| 2010 | $1.44 | 1.6 |
| 2025 | $2.47 | 1.1 |

In dollars a cup costs about ten times what it cost in 1971. In gold
ounces per thousand cups, it costs *less than a third* of what it did.
The dollar price rose; the gold price rose more. That is the cleanest
statement of the page's claim on the consumable side: goods keep their
real price, the ruler shrinks, and anyone quoting only the dollar
number is quoting the ruler.

## What this measure is and is not

- **It is not a valuation baseline.** Gold is not "stable." A flat
  line would require a basket of many goods, and even that drifts.
  Gold is a *reference* that cannot be printed, which is the point.
- **The moving average is a filter, not a cure.** A 5-year MA removes
  weekly spikes. It does not remove the 1980-2000 bear market, and any
  chart built on it inherits that cycle.
- **Every series here is real and re-computable.** Gold: World Gold
  Council via the project's `gold_usd_oz.csv`. Home price: Census via
  FRED `MSPUS`. Wages: BLS via FRED `AHETPI`, deflated with `CPIAUCSL`.
  Coffee: CPI component `CUUR0000SEFV`.

The next step for this page is the interactive version: a toggle
between spot and smoothed gold, with the four lines -- home, wages,
coffee, and gold itself -- on one chart. Before that, the figures
above are the argument.