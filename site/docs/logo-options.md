<!-- Lord Jesus Christ, Son of God, have mercy on me, a sinner -->

# Logo Options

Working page for choosing the site mark. Temporary — it comes out once a
direction is settled.

The mark is a candlestick chart: a run of green candles that holds, then a
single red candle that breaks it. The color carries the meaning, so these
are rendered as fixed-color SVG assets rather than line drawings that
inherit the text color. Green stays green and red stays red in both light
and dark mode.

Each is shown on a light swatch and a dark swatch, at 96px, and at the sizes
it will actually appear: 32px in the header and 16px in a browser tab.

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
    image-rendering: auto;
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

## Green Run, Red Break

Five green candles hold a level. The sixth is red and large: the break.

<div class="fb-logo-grid">
  <div class="fb-logo-card">
    <h3>1. Three up, one break</h3>
    <p>The fewest candles that still read as a chart at 16px.</p>
    <div class="fb-swatch fb-light">
      <img src="assets/logo-a.svg" width="96" height="96" alt="three green candles then one red" />
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <img src="assets/logo-a.svg" width="96" height="96" alt="three green candles then one red" />
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <img src="assets/logo-a.svg" width="32" height="32" alt="" />
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <img src="assets/logo-a.svg" width="16" height="16" alt="" />
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>

  <div class="fb-logo-card">
    <h3>2. Level run, then collapse</h3>
    <p>The green candles hold a flat level; the red one cuts through it.
    The break is a fall, not just a red bar.</p>
    <div class="fb-swatch fb-light">
      <img src="assets/logo-b.svg" width="96" height="96" alt="level green candles then a red collapse" />
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <img src="assets/logo-b.svg" width="96" height="96" alt="level green candles then a red collapse" />
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <img src="assets/logo-b.svg" width="32" height="32" alt="" />
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <img src="assets/logo-b.svg" width="16" height="16" alt="" />
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>

  <div class="fb-logo-card">
    <h3>3. Stacked run, one break</h3>
    <p>A longer green run so the single red candle is outnumbered. The
    break stands out because everything before it was calm.</p>
    <div class="fb-swatch fb-light">
      <img src="assets/logo-c.svg" width="96" height="96" alt="a long green run then one red candle" />
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <img src="assets/logo-c.svg" width="96" height="96" alt="a long green run then one red candle" />
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <img src="assets/logo-c.svg" width="32" height="32" alt="" />
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <img src="assets/logo-c.svg" width="16" height="16" alt="" />
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>
</div>

## A Longer Run, A Violent Break, A Through Line

More candles before the break, a wider gap into it, and a trend line that
runs through the green run and stops at the break.

<div class="fb-logo-grid">
  <div class="fb-logo-card">
    <h3>4. Run, line, and gap</h3>
    <p>A dashed trend line climbs with the greens and ends where the red
candle opens a gap below it. The empty space between the last green and
the top of the red is the break.</p>
    <div class="fb-swatch fb-light">
      <img src="assets/logo-d.svg" width="96" height="96" alt="rising run, trend line, and a red candle gapping down" />
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <img src="assets/logo-d.svg" width="96" height="96" alt="rising run, trend line, and a red candle gapping down" />
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <img src="assets/logo-d.svg" width="32" height="32" alt="" />
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <img src="assets/logo-d.svg" width="16" height="16" alt="" />
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>
</div>

## App Icon Variants

The same mark on a rounded tile, which is how it would appear as an app
icon or a favicon with presence.

<div class="fb-logo-grid">
  <div class="fb-logo-card">
    <h3>5. Dark tile</h3>
    <p>Brighter green and red so both read against the dark tile.</p>
    <div class="fb-swatch fb-light">
      <img src="assets/logo-e.svg" width="96" height="96" alt="app icon on a dark tile" />
      <span>on light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <img src="assets/logo-e.svg" width="96" height="96" alt="app icon on a dark tile" />
      <span>on dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <img src="assets/logo-e.svg" width="32" height="32" alt="" />
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <img src="assets/logo-e.svg" width="16" height="16" alt="" />
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>

  <div class="fb-logo-card">
    <h3>6. Light tile</h3>
    <p>The mark on white with a hairline border, so it holds its edge on a
    white page.</p>
    <div class="fb-swatch fb-light">
      <img src="assets/logo-f.svg" width="96" height="96" alt="app icon on a light tile" />
      <span>on light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <img src="assets/logo-f.svg" width="96" height="96" alt="app icon on a light tile" />
      <span>on dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <img src="assets/logo-f.svg" width="32" height="32" alt="" />
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <img src="assets/logo-f.svg" width="16" height="16" alt="" />
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>
</div>

## Notes

The candles are drawn with wicks and bodies, the way a chart draws them, so
the mark reads as a price series rather than as bars. The first three and
the fourth are transparent throughout and sit on any surface; the tile
variants carry their own background.

<!-- Lord Jesus Christ, Son of God, have mercy on me, a sinner -->