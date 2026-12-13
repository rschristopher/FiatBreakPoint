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

*Nominal trillions of dollars, 1947-present. Bottom band: the real
economy, one year of US output, in actual dollars. **Gold** while the
dollar was convertible, **green** after the gold window closes in 1971.
Stacked on that band, also in dollars: debt owed by all sectors, and
corporate equities at market value. Both series are published from the
1940s. Vertical markers: the gold window, Lehman, emergency QE.*

As of the latest print:

- The real economy produces **$33 trillion** a year. That is the bottom
  band. In 1959 it was about **$0.5 trillion**. The band gets taller
  because the dollar amounts got larger, not because the unit changed.
- Debt owed -- households, business, government, and the financial
  sector -- is **$121 trillion**. In 1959 it was **$0.7 trillion**.
  This is the leverage stock. It has been larger than one year of
  output since the mid-1960s, and the gap has widened in dollars every
  decade since.
- Corporate equities at market value, listed and closely held, are
  **$125 trillion**. In 1959 they were **$0.4 trillion**. This is the
  investment stock: ownership claims, priced in the market.
- Together the two claim layers are about **7.5x** one year of output.
  They are not one pile of wealth. Debt is what is owed. Equity is the
  residual claim on the same firms, plus claims on firms that also owe
  the debt. A loan and the bond issued to fund it can both sit in the
  debt band. That overlap is the leverage.

The early years look small because a nominal dollar chart has to fit
today's claims. The levels are still there: hover any year. The gold
stretch is the left-hand part of the bottom band, when the whole stack
was a few trillion dollars.

Global OTC derivatives notional is not on this chart. The BIS series
starts in 1998, and the latest face value is about **$952 trillion**.
Drawing it on this axis would flatten the real economy, the debt, and
the equities into a line. It is a further claim structure -- contracts
on future payments, not the investments and debts that already existed
-- and it is face value, not cash that would change hands.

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
- **The chart is debt and equity against one year of output.** It is
  not a census. It leaves out repo outstanding, rehypothecated
  collateral, exchange-traded derivatives, and the OTC notional
  discussed above. M2 is not a layer: deposits are the funding for
  debts already counted. Total financial assets of US households
  exceed $160tn (Fed Z.1). That is a different measurement.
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
- All-sectors debt securities and loans, liability: FRED series `TCMDO`
  (Fed Z.1, quarterly, millions of dollars). The debt band.
- Corporate equities, liability, market value, all sectors: FRED series
  `BOGZ1LM893064105Q` (Fed Z.1, quarterly, millions of dollars). Listed
  and closely held. The equity band.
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
