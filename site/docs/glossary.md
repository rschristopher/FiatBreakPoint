<!-- Lord Jesus Christ, Son of God, have mercy on me, a sinner -->

# Glossary

Plain-language definitions of the terms used across this site, from
**fiat** to **SOFR**. Entries link into the longer discussions where the
term does real work; this page exists so you can read everything else
without a finance dictionary open. Terms are grouped by the part of the
system they describe.

## Money and its measure

**Fiat money**
Money that is not redeemable for anything physical -- no gold, no
commodity, no promise. Its value rests on the credibility of the issuing
authority and the tax obligation denominated in it. The US dollar has
been pure fiat since 1971, when the last convertibility link (to gold at
$35/oz) was severed. See the [gold case study](pillars/how-it-breaks.md).

**Currency / M1**
The money in circulation that you can spend directly: cash plus demand
deposits. M1 is the narrowest official count.

**Money stock / M2**
M1 plus savings deposits, small time deposits, and money-market funds --
the broader measure of how much money exists. M2 growth is the site's
proxy for how much the payment base has expanded; see the
[Plot of Dirt](pillars/how-it-breaks.md).

**Inflation / CPI**
A rise in the prices of a fixed basket of goods and services, measured
over time. The Consumer Price Index is the most widely quoted basket.
Two distortions matter for reading it: food and energy are excluded from
"core" inflation, and quality adjustments move prices one way. Both are
covered in [translating central-bank speak](central-bank-speak.md).

**Velocity of money**
How fast money changes hands -- nominal GDP divided by the money stock.
It is a residual, not an observation: a number computed from the other
two, not measured.

## The claim structure

**Claims**
Financial obligations -- loans, bonds, deposits, derivatives. Every
claim is one party's asset and another's liability. The site's framing:
the economy runs on two layers, the real economy (goods, services,
labor) and the fiat economy (claims on the real economy). When claims
outgrow what the real economy can settle, the gap is what breaks.

**Rehypothecation**
A broker's right to pledge or re-lend *your* securities as collateral
for its own funding. The same collateral can secure several obligations
at once, so a chain of them can propagate a single failure -- the
mechanism that turned Bear Stearns into a systemic event. It is standard
practice, disclosed in margin agreements most holders never read. See
[translating central-bank speak](central-bank-speak.md).

**Collateral**
An asset pledged to secure a loan. "High-quality collateral" is
euphemism-adjacent: after the 2008-2020 regulations, the canonical
answer became "government bonds," which doubles capital rules as a
demand-creation device for sovereign debt.

**Counterparty**
The party on the other side of a contract. When a counterparty fails,
the loss lands on whoever held the other side of the bet.

**Systemic risk**
The risk that one institution's failure propagates through the web of
claims linking institutions. Legitimate when propagation is real --
and in an interlocked claim structure it usually is. "Market functioning"
as a justification never names whose positions were protected; see the
[2008 case study](pillars/how-it-breaks.md).

## Plumbing: the repo market and reserves

**Repo (repurchase agreement)**
An overnight loan collateralized by securities: one party sells a bond
and agrees to buy it back tomorrow at a slightly higher price. Repo is
how the shadow banking system funds itself day to day. When the repo
market *locks* -- lenders demand far more compensation or stop lending
entirely -- the claim structure loses its circulatory system. See the
[2019 case study](pillars/how-it-breaks.md).

**SOFR (Secured Overnight Financing Rate)**
The benchmark interest rate for overnight repo lending, published daily
by the New York Fed. The site's fastest-moving indicator: the SOFR rate
minus the IORB rate, at its weekly maximum, is the repo measure.

**IORB (Interest on Reserve Balances)**
The interest the Fed pays banks on their reserve deposits. It is the
floor of the funding rate stack: when SOFR trades far above IORB, banks
prefer hoarding reserves over lending -- a sign the plumbing is failing.
In September 2019 the spread hit **295bps** (SOFR 5.25% vs IORB 2.30%).

**Reserves**
The deposits banks hold at the Federal Reserve. They settle interbank
obligations and cannot be spent by households. Reserves are created when
the Fed buys assets and drained when it sells or lets assets run off.

**Balance sheet (the Fed's)**
The list of assets the Fed holds, against the liabilities (reserves and
currency) it created to buy them. "Expansion" means the asset side has
grown; the growth is payment creation. The Fed's balance sheet has never
completed a full round trip through a business cycle -- see the
[case studies](pillars/how-it-breaks.md).

**QE (quantitative easing)**
The Fed creates reserves to buy government bonds and mortgage-backed
securities. Technically a portfolio operation; arithmetically, the
reserves used to pay for the bonds did not exist before the purchase.

**QT (quantitative tightening)**
The Fed lets assets run off, draining reserves. The reverse of QE --
except that when QT caused the September 2019 repo lockup, it stopped.
The reverse of a bailout has never been tested at scale.

**Reverse repo (RRP)**
Money-market funds' overnight deposits at the Fed, used as a parking
spot for cash. Part of the funding stack the repo measure watches.

**Primary dealer**
The large banks that trade directly with the Fed -- intermediaries
between the central bank and the rest of the market. Fed operations,
including emergency ones, flow through them. "Liquidity provision"
describes the form; it does not describe the direction of the flow.

## Bank balance sheets

**CRE (commercial real estate)**
Offices, apartments, retail, and industrial property as a class -- and,
in bank regulation, a concentration risk: banks cannot legally lend too
much of their capital to any one sector, so CRE construction lending is
tracked as a share of capital.

**C&I (commercial and industrial) loans**
Business loans for operations and payrolls. Their delinquency rate is
the realized-harm signal in the banking measure: by the time C&I
delinquencies rise, the stress is already in the real economy.

**Construction concentration**
CRE construction lending as a percentage of a bank's capital, a
system-wide measure from FDIC data. The signal is the trajectory and
level relative to its own history, not the absolute percentage.

**AFS / HTM (available-for-sale / held-to-maturity)**
The two accounting buckets for a bank's securities. AFS securities are
marked to market through equity; HTM securities are carried at cost,
even when their market value has collapsed -- which is why SVB's real
hole was invisible until it was sold. The banking measure sums both.

**AOCI / unrealized losses**
Accumulated other comprehensive income: paper gains and losses on AFS
securities flowing through bank equity. "Unrealized" only until someone
has to sell. The 2022 system peak was **-16.2% of equity**.

**Equity**
A bank's own capital: assets minus liabilities. The cushion that absorbs
losses before depositors are at risk. When unrealized losses approach
equity, the cushion is gone.

**Deposit run**
The classic bank failure: depositors demanding money faster than the
bank's assets can be sold. SVB in March 2023 ran ~$42bn out of a single
account in one day. Runs are faster now -- transfers settle instantly --
and the response (the BTFP) was a repo facility by another name.

**FDIC / call reports**
The Federal Deposit Insurance Corporation insures deposits and collects
quarterly reports (call reports) from every insured bank. The site's
banking data comes from these public filings; system aggregates
understate individual-bank stress. See the [banking data page](data/index.md).

## Labor and the real economy

**Sahm Rule**
A recession trigger: when the three-month average unemployment rate
rises 0.50 percentage points above its trailing 12-month low, a
recession has begun. It has fired in every post-war US recession, which
is why it anchors the employment measure.

**Initial jobless claims**
Weekly filings for unemployment insurance -- the fastest hard read on
labor demand. The measure compares the 4-week average against its
trailing 2-year low.

**Trap door**
The site's name for the employment measure. Employment collapses are
slow to arrive but slow to leave, and once the unemployment rate has
risen, no rate cut brings it back down quickly. Employment is why the
Fed acts late -- and why acting late is the crisis.

## Scoring terms

**Measure**
One of the three 0-100 scores: repo/liquidity, banking/CRE, employment.
0 = benign conditions; 100 = conditions historically associated with
forced Fed intervention.

**Composite**
The single headline number. It is a noisy-OR trigger probability, not an
average: a financial system is like a submarine hull -- if one
compartment floods, the whole vessel sinks. The composite reads high
when ANY measure is in trigger territory. Full formula and rationale in
the [methodology](data/methodology.md).

**Breakpoint**
The conditions under which the Fed has historically been forced to
intervene: a single measure in trigger territory. The site measures
conditions; it does not forecast dates or actions -- a thermometer does
not predict fever.

<!-- Lord Jesus Christ, Son of God, have mercy on me, a sinner -->
