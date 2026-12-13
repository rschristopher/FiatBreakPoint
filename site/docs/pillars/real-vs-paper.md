# The real economy vs. the paper economy

Two economies share one flag. One produces things. The other produces
claims on things. This page measures the gap between them, with public
data, and then walks through the mechanics of how the gap is created,
who it transfers wealth to, and how it eventually forces the
central bank's hand.

## The chart

<canvas id="fb-clip-chart" data-json="/assets/data/clip_series.json" height="460"></canvas>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4"></script>
<script type="module" src="/assets/fb-clip-chart.mjs"></script>

*One year of US output is the bottom band, 1959-present. The unit is
that year of output, so the real economy is always height 1: **gold**
while the dollar was convertible, **green** after the gold window
closes in 1971. The filled area stacked on that band is the paper
claim structure: global OTC derivatives notional divided by the same
year's GDP. Latest print: the band on top is **29x** the band on the
bottom ($952tn of contracts on $33tn of annual output). About
four-fifths of the notional is interest-rate contracts; most of the
rest is foreign exchange. BIS statistics begin in 1998, which is why
the area above the band is empty before then. Vertical markers: the
gold window, Lehman, emergency QE.*

As of the latest print:

- The real economy produces **$33 trillion** a year. On this chart that
  is the entire bottom band.
- The paper layer on top of it is global OTC derivatives notional,
  **$952 trillion**, **29x** annual US output. At the first print, in
  1998, it was 8x. It peaked near 46x in 2011.
- Of that notional, about **$749tn** is interest-rate contracts and
  about **$171tn** is foreign exchange. Credit, equity-linked, and
  commodity contracts together are about **$31tn** -- roughly one more
  year of output, sitting inside the same claim structure.
- M2 ($23tn), federal debt ($39tn), and household equity and fund
  claims ($64tn) are **not on the chart**. Added up they are about
  **3.8x** annual output, but they are not one pile and they are not
  repo chains. Money, a government liability, and the market price of
  real firms overlap. Stacking them under a derivatives line was the
  picture that could not be read.

The real band does not grow on this chart. It is always one year of
output. What changes is how many years of output the claim structure
stands on. A dollar axis cannot show that: $33tn under $952tn is a
rounding error, and the gold-backed years disappear entirely. The
often-cited "about 10x" was roughly true of US output in the late
1990s (8x in 1998, 9x in 2000), and it is still the right order of
magnitude against *world* output. Against US output today the multiple
is 29x. This chart uses US output because the 1971 break is a dollar
event.

Repo chains -- the same collateral pledged again -- are not a layer
here. There is no public series, comparable across decades, for how
many times the same Treasury is reused. The notional is the part of
that claim structure that is actually measured. It is face value, not
the cash that would change hands if the contracts closed.

## What "paper economy" means, precisely

A derivative is a contract about a future payment. A swap is a contract
about a future payment stream. A futures contract is a contract about a
future price. None of these produce anything. They are claims -- on
firms, on governments, on each other, on the future income of people
who will be working decades from now.

Notional amounts are the face value of those payment streams. They are
not net exposures; the BIS is explicit that gross market values (the
amount that would actually change hands on default) are one to two
orders of magnitude smaller. That is precisely the point: the notional
pile is a **claim structure**, not a stock of wealth. It grows with
leverage and network density, not with production. It can expand
without limit as long as counterparties keep agreeing that the claims
are good.

The equity figure is different in kind: those are ownership claims on
real firms, priced at market value. But market value itself is a
discounted stream of *expected future claims on future production*.
When discount rates fall -- when the central bank suppresses the price
of money -- the same production is re-priced higher. The paper layer
inflates without a single additional good or service being produced.

## How the gap is created

The mechanism is the same in every episode, and it is visible in the
data:

1. **The rate is held below the risk.** The central bank sets (or
   guides) the short rate below what private risk-taking would demand.
   The gap between the two is a subsidy on borrowing and a tax on
   saving.
2. **The subsidy is capitalized.** Cheap money does not just lower
   borrowing costs; it raises the price of every asset whose value is
   a discounted stream of future payments. Lower rates mean higher
   asset prices. The paper economy re-prices upward.
3. **The re-pricing enables more leverage.** Higher asset prices mean
   more collateral. More collateral means more borrowing. More
   borrowing means more claims stacked on the same production. This is
   the loop that turns a rate policy into a claims explosion.
4. **The claims are sold to each other.** Banks lend against the
   collateral; pension funds buy the yield; insurers warehouse the
   duration; households buy the funds. Every layer is a claim on a
   layer. The notional pile grows because each contract creates a
   counterparty claim, and the counterparty hedges with another
   contract.

None of this is a conspiracy. It is the arithmetic of a system where
the price of money is administered, and where every participant rationally
prices assets off the administered price.

## Who pays

The gap between the real and paper economies is not free. It is a
transfer, and the data shows where it runs:

- **Savers pay borrowers.** Every dollar of suppressed rates moves
  income from people who must save (because the state pension is
  insolvent, because healthcare is unaffordable, because the safety net
  has holes) to people who borrow (because collateral is cheap and the
  debt is someone else's problem). The transfer is silent: it shows up
  as "low yields," not as a line item.
- **Cash holders pay asset holders.** Inflation is the mechanism: the
  currency in which debts are denominated is the currency whose supply
  expands to service them. Wage growth trails asset growth for two
  decades; the gap is the transfer.
- **The unconnected pay for the connected.** Access to the cheapest
  funding is not equal. Large dealers, hedge funds, and asset owners
  borrow at near-policy rates and buy assets whose prices the policy
  supports. Everyone else pays the market price for the same assets.
  The Cantillon effect, measured.

The central banking class does not "extract" wealth in the sense of
stealing it. It administers the price at which wealth is transferred,
and it collects the seigniorage -- the spread between the cost of
creating money and the yield it earns -- as institutional overhead.
The extraction is structural, not personal. That makes it harder to
fight and harder to prove in any individual case, which is exactly why
this site measures conditions instead of accusing individuals.

## How the gap forces the breakpoint

The paper economy is only as good as the confidence that the claims
will be honored. Confidence is a function of the discount rate: if the
market believes the administered rate will hold, the claims are worth
what they are marked at. If it believes the rate will rise -- or that
the currency will be debased to service the claims -- the marks break.

When marks break, collateral values fall, margin calls fire, and
leveraged positions unwind into a market that cannot absorb them. This
is the repo lockup of September 2019. This is the AOCI hole that made
SVB sellable for $1. This is the 2008 chain: notional contracts
referring to each other until a single default propagates through the
whole claim structure.

The central bank's response is never discretionary in the sense of
"choosing between options." It has one option: become the buyer of
last resort for the claims, at a price that stops the unwind. That is
what QE is. It is not policy; it is the arithmetic of the gap meeting
reality. The [breakpoint measures](../index.md) on the home page track
the conditions under which this meeting becomes unavoidable.

## What the data does not show

Honesty requires the negatives:

- **Notional is not exposure.** The $952tn figure is face value of
  payment streams, not net risk. Gross market values are far smaller.
  The figure measures the size of the claim structure, not the size of
  the hole if it all unwinds at once.
- **The chart is one comparison, not a census of paper.** It is OTC
  derivatives notional over one year of US GDP. It leaves out repo
  outstanding, rehypothecated collateral, and exchange-traded
  derivatives. M2, federal debt, and household equity are discussed
  above and left off the picture: they overlap, and equity is a claim
  on real firms. Total financial assets of US households exceed $160tn
  (Fed Z.1). That is a different measurement.
- **GDP is not welfare.** Nominal output includes financial services,
  which are partly claim-processing. Real output -- goods, services,
  infrastructure -- is smaller still. The real economy is smaller than
  the green line suggests.
- **The ratio is not a crash predictor.** Claims can grow for decades
  without breaking. The breakpoint is not the ratio; it is the ratio
  meeting a liquidity event, a rate shock, or a confidence loss. The
  [measures](../index.md) track the meeting, not the ratio.

## Sources

All figures re-computable from public data:

- Nominal GDP: FRED series `GDP` (BEA, quarterly, $bn).
- M2 money stock: FRED series `M2SL` (Fed, monthly, $bn).
- Federal public debt: FRED series `GFDEBTN` (Treasury, monthly, $mm).
- Household corporate equity and mutual fund shares, market value: Fed
  Z.1 Financial Accounts, table L.193, line 105 (FRED series
  `BOGZ1LM193064105Q`, quarterly, $mm).
- Global OTC derivatives notional, outstanding, all dealers: BIS
  semi-annual OTC derivatives statistics, bulk dataset `WS_OTC_DERIV2`
  (data.bis.org), "Total (all instruments), all risk categories, all
  counterparties, all countries," $mm, semi-annual, forward-filled
  between prints.

*No forecasts. No remedies. No ideology. The numbers are the argument.*
