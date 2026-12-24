<!-- Lord Jesus Christ, Son of God, have mercy on me, a sinner -->

# Gold as a Measure

Gold and silver were money for most of recorded history. A house bought
in 1971 and a house bought in 1921 are the same kind of thing: shelter,
priced in the money of the day. What changed between those years is not
the house. It is the ruler.

This page measures the real economy -- shelter, a year's labor, a cup of
coffee -- in ounces of gold across five decades, and sets each against
its dollar price. Over the span the dollar line ends far above where it
started and the gold line ends far below, on all three. Neither line is
flat, and both dip along the way. What the pair shows is a gap of one to
two orders of magnitude between the two rulers over a working lifetime.

Gold is the reference here because it cannot be printed. Its supply is
set by mining, so a ratio between a real good and gold moves only when
one of the two moves. A dollar price that climbs while the gold price of
the same thing falls is measuring the dollar, not the thing.

## Gold Standard

*Gold price in dollars per ounce, 1970-2026. The selected lens is drawn
in full color; the others are dimmed.*

<div style="max-width:760px;position:relative;height:340px">
<canvas id="fb-gold-ruler" data-json="../../assets/data/gold_ruler.json?v=e91c73"></canvas>
</div>

<div id="fb-gold-controls" class="fb-gold-controls"></div>

<script src="https://cdn.jsdelivr.net/npm/chart.js@4"></script>
<script type="module" src="../../assets/fb-gold-ruler.mjs?v=432efe"></script>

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

*Each measure chart carries two lines: its price in dollars on the left
axis, and the same thing in ounces of gold on the right. Both axes are
linear and start at zero, so the two can be compared by eye -- a log
axis on one and a linear axis on the other would manufacture the very
contrast the page is about.*

## Housing Prices

<div style="max-width:760px;position:relative;height:340px">
<canvas id="fb-gold-home"></canvas>
</div>

The median U.S. home rose from **$25,500 to $412,300** since 1971 --
sixteen times more dollars for the same shelter. In gold it went the
other way: **666 ounces in 1971, 178 today**, because the dollars needed
to buy it multiplied faster than the dollars did.

A house is bought with a mortgage, and a mortgage is a claim on future
income denominated in dollars. When credit expands, home prices outrun
gold and the ratio climbs; when the dollar weakens against gold, the
ratio compresses. That is the whole mechanism, and it is why the gold
line is a measure of the money rather than of the house. A house is
still a house. What moves is the ratio between the house and the money.

## Wage Earnings

<div style="max-width:760px;position:relative;height:340px">
<canvas id="fb-gold-wage"></canvas>
</div>

Nominal paychecks rose nearly **ninefold** since 1971. The gold price
rose **sixtyfold**. A year's work bought **197 ounces** of gold in 1971
and **28 ounces** today.

This is the same ratio a wage earner lives inside. The paycheck grew in
dollars while the dollars shrank against the thing being priced, so the
labor sold for less than it did a generation ago even as the number on
the check climbed. The share of a median home a year's wages could buy
fell from about a quarter in the mid-1970s to about a sixth today.

## Coffee Prices

<div style="max-width:760px;position:relative;height:340px">
<canvas id="fb-gold-coffee"></canvas>
</div>

A cup of coffee anchored at **$0.25 in 1971** now costs **$2.47** --
about ten times the dollars. In gold it costs about **a sixth** of what
it did: the dollar fell against gold by far more than the cup's dollar
price rose.

A price quoted in dollars mixes two moving things -- the cup and the
ruler -- into one number. Separating them is the entire purpose of
measuring in gold.

## What Gold Measures

- **Gold is a reference that cannot be printed.** Its supply is set by
  mining, so the ratio between a real good and gold moves only when one
  of the two moves. That is what makes it usable as a ruler.
- **The lens is a choice, and it is shown.** The charts draw all four
  gold lenses at once and highlight the one selected -- spot, or the
  five-, ten-, or fifteen-year moving average. The default is the
  **five-year** average, which tracks the dollar most closely. A longer
  average lags a rising gold price, so it puts more gold in the
  denominator and reads the real goods as cheaper. The reader can see
  how much of the answer depends on the ruler picked.
- **Every series is real and re-computable.** Gold: World Gold Council
  via the project's `gold_usd_oz.csv`. Home price: Census via FRED
  `MSPUS`. Wages: BLS via FRED `AHETPI` (nominal dollars; the gold
  denominator is the deflator). Coffee: CPI component
  `CUUR0000SEFV`. Annual points, 1970-2026. Coffee is one cup: the CPI
  coffee component scaled to a dollar cup price anchored at $0.25 in
  1971. In the Bretton-Woods era gold was fixed at $35 by law, so the
  moving averages carry that fixed price forward; the earliest years
  measure against a peg rather than a market.

<!-- Lord Jesus Christ, Son of God, have mercy on me, a sinner -->
