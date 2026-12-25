<!-- Lord Jesus Christ, Son of God, have mercy on me, a sinner -->

# Logo Options

Working page for choosing the site mark. Temporary — it comes out once a
direction is settled.

The mark is a price chart on a dark tile, split by a vertical line at two
thirds across. Left of the line, a green trend climbing. Right of it, red,
falling. The line is the breakpoint.

Shown on a light swatch and a dark swatch, at 96px, and at the sizes it
will actually appear: 32px in the header and 16px in a browser tab.

<style>
  .fb-logo-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    margin: 1.2rem 0 2rem;
  }
  .fb-logo-card {
    border: 1px solid rgba(128, 128, 128, 0.35);
    border-radius: 8px;
    padding: 0.9rem;
    min-width: 260px;
    flex: 1 1 260px;
  }
  .fb-logo-card h3 {
    margin-top: 0;
    font-size: 0.95rem;
  }
  .fb-logo-card p {
    font-size: 0.78rem;
    opacity: 0.8;
    margin-bottom: 0.7rem;
  }
  .fb-swatch {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.7rem;
    border-radius: 6px;
    margin-bottom: 0.5rem;
  }
  .fb-light {
    background: #ffffff;
    color: #16191f;
    border: 1px solid rgba(0, 0, 0, 0.12);
  }
  .fb-dark {
    background: #16191f;
    color: #ffffff;
    border: 1px solid rgba(255, 255, 255, 0.12);
  }
  .fb-swatch img {
    flex: none;
  }
  .fb-sizes {
    display: flex;
    align-items: flex-end;
    gap: 0.75rem;
    font-size: 0.7rem;
    opacity: 0.8;
  }
  .fb-sizes figure {
    margin: 0;
    text-align: center;
  }
  .fb-sizes figcaption {
    margin-top: 0.25rem;
  }
</style>

## The Breakpoint Line

## 1. Lines Only

A green trend climbing to the line, a red trend falling after it. The
breakpoint is the vertical rule between them.

<div class="fb-logo-grid">
  <div class="fb-logo-card">
    <h3>1. Lines only</h3>
    <p>The cleanest reading. Two trend lines, one dividing rule.</p>
    <div class="fb-swatch fb-light">
      <img src="assets/logo-g.svg" width="96" height="96" alt="green trend rising to a vertical line, red falling after it" />
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <img src="assets/logo-g.svg" width="96" height="96" alt="green trend rising to a vertical line, red falling after it" />
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <img src="assets/logo-g.svg" width="32" height="32" alt="" />
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <img src="assets/logo-g.svg" width="16" height="16" alt="" />
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>

  <div class="fb-logo-card">
    <h3>2. With candles</h3>
    <p>Small candles mark each point on both trends, so the mark reads as
    a price series rather than as two lines.</p>
    <div class="fb-swatch fb-light">
      <img src="assets/logo-h.svg" width="96" height="96" alt="candles along a green trend and a red trend, split by a vertical line" />
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <img src="assets/logo-h.svg" width="96" height="96" alt="candles along a green trend and a red trend, split by a vertical line" />
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <img src="assets/logo-h.svg" width="32" height="32" alt="" />
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <img src="assets/logo-h.svg" width="16" height="16" alt="" />
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>

  <div class="fb-logo-card">
    <h3>3. Dim candles</h3>
    <p>The candles recede behind the trend lines on both sides -- dim green
    before the breakpoint, dim red after it. The lines carry the eye and
    the line divides them.</p>
    <div class="fb-swatch fb-light">
      <img src="assets/logo-i.svg" width="96" height="96" alt="dim candles behind a green trend and a red trend, split by a vertical line" />
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <img src="assets/logo-i.svg" width="96" height="96" alt="dim candles behind a green trend and a red trend, split by a vertical line" />
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <img src="assets/logo-i.svg" width="32" height="32" alt="" />
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <img src="assets/logo-i.svg" width="16" height="16" alt="" />
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>
</div>

## The Selected Tile

The dark tile on its own, kept from the previous round.

<div class="fb-logo-grid">
  <div class="fb-logo-card">
    <h3>4. Dark tile</h3>
    <p>A green run and a red candle on a dark rounded tile.</p>
    <div class="fb-swatch fb-light">
      <img src="assets/logo-dark-tile.svg" width="96" height="96" alt="the dark tile mark" />
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <img src="assets/logo-dark-tile.svg" width="96" height="96" alt="the dark tile mark" />
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <img src="assets/logo-dark-tile.svg" width="32" height="32" alt="" />
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <img src="assets/logo-dark-tile.svg" width="16" height="16" alt="" />
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>
</div>

## Notes

The dividing rule sits at two thirds of the square, so the green run has
more room than the fall. It is dashed rather than solid, which keeps it
reading as a marker rather than as another data series.

<!-- Lord Jesus Christ, Son of God, have mercy on me, a sinner -->