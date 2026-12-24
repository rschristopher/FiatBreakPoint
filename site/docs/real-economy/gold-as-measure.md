<!-- Lord Jesus Christ, Son of God, have mercy on me, a sinner -->

# Gold as a Measure

## The Question

A dollar is a yardstick that keeps shrinking. Every price quoted in
dollars is measured against a ruler that changes length. To compare
prices across decades you need a ruler that does not stretch -- which
is the argument for measuring things in ounces of gold.

Gold has one problem: it is also volatile. The charts below lead with a
**five-year trailing moving average** of the gold price to strip out
short- and medium-term swings, and draw the other lenses alongside it so
the choice of ruler is visible. No smoothing can remove gold's own long
cycles -- the 1980-2000 bear market is still there, and it shapes
everything below.

## The Chart

*The ruler* -- gold price in dollars per ounce. The selected lens
(below) is drawn in full color; the others are dimmed.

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
contrast the page is about. Each measure chart also draws all four gold
lenses at once; "Priced in" picks which one is highlighted and the
other three stay visible but dimmed, so the choice is visible rather
than assumed. The default is the five-year moving average. Coffee is one
cup: the CPI coffee
component scaled to a dollar cup price anchored at $0.25 in 1971. Data:
Census `MSPUS`, BLS `AHETPI` x 2,080 hours, CPI `CUUR0000SEFV`, WGC
gold. Annual points, 1970-2026. In the Bretton-Woods era gold was fixed
at $35 by law, so the moving averages carry that fixed price; the early
years measure against a peg, not a market.*

## Housing in Gold

<div style="max-width:760px;position:relative;height:340px">
<canvas id="fb-gold-home"></canvas>
</div>

The measure is **not flat**. On the five-year lens it swings between
roughly 143 and 697 ounces -- a factor of nearly five. (The 1971 point,
666 oz, sits at the edge of the Bretton-Woods era, when gold was fixed
at $35 by law; the moving average carries that fixed price forward.)
Two things are happening at once:

1. **Gold's own cycle.** The 20-year gold bear market (1980-2000) makes
   everything look expensive in gold. The post-2000 gold bull market
   makes everything look cheap. A five-year average reduces the swings
   but cannot remove a 20-year trend.

2. **Credit moves the dollar price of the house.** A house is bought
   with a mortgage -- a claim on future income, denominated in dollars.
   When credit expands, home prices outrun gold and the ratio climbs.
   When gold rises against the dollar, the ratio compresses. The 2004
   peak (~697 oz) and the 2026 low (~143 oz) mark the ends of that
   swing.

A house is still a house. What moves is the ratio between the house
and the money -- and that ratio is the measurement.

## Wages in Gold

<div style="max-width:760px;position:relative;height:340px">
<canvas id="fb-gold-wage"></canvas>
</div>

(The 1971-1975 figures measure against the $35-43 peg and the years
just after; read them as edge cases, not trend points.)

Nominal paychecks rose nearly ninefold since 1971. The five-year gold
average rose about sixtyfold. A year's work bought **197 ounces**
of gold in 1971 and **28 ounces** today. The path was not one
direction: earnings in gold bottomed at 53 ounces in 1990, recovered
to 92 by 2005 while gold fell and credit expanded, then fell to 28 by
2026 as gold rose. The share of a median home a year's wages could
buy: about a quarter in the mid-1970s, about a sixth today.

## Coffee in Gold

A cup of coffee anchored at $0.25 in 1971 (the CPI coffee component
measures the dollar path since), priced in the same gold ounces:

<div style="max-width:760px;position:relative;height:340px">
<canvas id="fb-gold-coffee"></canvas>
</div>

In dollars a cup costs about ten times what it cost in 1971. In gold it
costs about a sixth of what it did. The dollar price rose; the dollar
fell against gold by far more. A price quoted in dollars mixes two
moving things -- the cup and the ruler -- into one number.

## What Gold Measures

- **Gold is a reference that cannot be printed.** Its supply is set by
  mining, so the ratio between a real good and gold moves only when one
  of the two moves. That is what makes it usable as a ruler.
- **Gold carries its own cycle.** The five-year moving average removes
  weekly and cyclical spikes, and the chart inherits whatever the
  underlying gold trend was doing. Read the swings against that.
- **Every series here is real and re-computable.** Gold: World Gold
  Council via the project's `gold_usd_oz.csv`. Home price: Census via
  FRED `MSPUS`. Wages: BLS via FRED `AHETPI` (nominal dollars; the
  gold denominator is the deflator). Coffee: CPI component
  `CUUR0000SEFV`.

What the five-year lens shows is that smoothing changes the shape of the
swings but not their existence -- the swings are the measurement. The
other lenses sit on the same axis, dimmed, so the reader can see how
much of the answer depends on which ruler was picked.

<!-- Lord Jesus Christ, Son of God, have mercy on me, a sinner -->
