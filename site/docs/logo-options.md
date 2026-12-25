<!-- Lord Jesus Christ, Son of God, have mercy on me, a sinner -->

# Logo Options

Working page for choosing the site mark. Temporary — it comes out once a
direction is settled.

Every mark below is drawn as an inline SVG with **no background fill**, so
it takes the page behind it. The same file works in light and dark mode
without a second logo: the strokes are drawn in `currentColor`, which the
browser sets to the theme's text colour. Each mark is shown here on both a
light and a dark swatch so the difference is visible rather than assumed.

Marks are shown at three sizes: 96px for judging the shape, 32px for the
header, and 16px for a browser tab. If a mark only works at 96px it is not
a logo.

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
    min-width: 250px;
    flex: 1 1 250px;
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
  .fb-swatch svg {
    flex: none;
  }
  .fb-sizes {
    display: flex;
    align-items: flex-end;
    gap: 0.75rem;
    font-size: 0.7rem;
    opacity: 0.75;
  }
  .fb-sizes figure {
    margin: 0;
    text-align: center;
  }
  .fb-sizes figcaption {
    margin-top: 0.25rem;
  }
</style>

## The Breakpoint

A level run that gives way at a marked point. The most literal reading of
the site's name.

<div class="fb-logo-grid">
  <div class="fb-logo-card">
    <h3>1. Square break</h3>
    <p>A right angle. The corner reads as a threshold that gives way.</p>
    <div class="fb-swatch fb-light">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square">
        <path d="M8 40 H52 V88" />
      </svg>
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square">
        <path d="M8 40 H52 V88" />
      </svg>
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <svg width="32" height="32" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square"><path d="M8 40 H52 V88" /></svg>
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <svg width="16" height="16" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="square"><path d="M8 40 H52 V88" /></svg>
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>

  <div class="fb-logo-card">
    <h3>2. Diagonal break</h3>
    <p>The run falls away on a slope rather than a corner. Reads as a
    decline.</p>
    <div class="fb-swatch fb-light">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square">
        <path d="M8 34 H48 L84 86" />
      </svg>
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square">
        <path d="M8 34 H48 L84 86" />
      </svg>
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <svg width="32" height="32" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square"><path d="M8 34 H48 L84 86" /></svg>
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <svg width="16" height="16" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="square"><path d="M8 34 H48 L84 86" /></svg>
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>

  <div class="fb-logo-card">
    <h3>3. Marked breakpoint</h3>
    <p>A dot sits on the level run at the point where it breaks. Names the
    breakpoint rather than only drawing it.</p>
    <div class="fb-swatch fb-light">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square">
        <path d="M8 40 H88" />
        <circle cx="52" cy="40" r="9" fill="currentColor" stroke="none" />
      </svg>
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square">
        <path d="M8 40 H88" />
        <circle cx="52" cy="40" r="9" fill="currentColor" stroke="none" />
      </svg>
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <svg width="32" height="32" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square"><path d="M8 40 H88" /><circle cx="52" cy="40" r="11" fill="currentColor" stroke="none" /></svg>
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <svg width="16" height="16" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="square"><path d="M8 40 H88" /><circle cx="52" cy="40" r="14" fill="currentColor" stroke="none" /></svg>
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>
</div>

## The Two Tiers

The claim tier above the producing tier. The asymmetry is the message.

<div class="fb-logo-grid">
  <div class="fb-logo-card">
    <h3>4. Heavy over light</h3>
    <p>A thick bar stacked on a thin one. The size difference carries the
    hierarchy.</p>
    <div class="fb-swatch fb-light">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
        <rect x="10" y="24" width="76" height="20" fill="currentColor" />
        <rect x="10" y="58" width="76" height="7" fill="currentColor" />
      </svg>
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
        <rect x="10" y="24" width="76" height="20" fill="currentColor" />
        <rect x="10" y="58" width="76" height="7" fill="currentColor" />
      </svg>
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <svg width="32" height="32" viewBox="0 0 96 96" fill="none"><rect x="10" y="24" width="76" height="22" fill="currentColor" /><rect x="10" y="58" width="76" height="8" fill="currentColor" /></svg>
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <svg width="16" height="16" viewBox="0 0 96 96" fill="none"><rect x="8" y="24" width="80" height="26" fill="currentColor" /><rect x="8" y="58" width="80" height="10" fill="currentColor" /></svg>
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>

  <div class="fb-logo-card">
    <h3>5. Offset tiers</h3>
    <p>The upper tier overhangs the lower one. The overhang is the claim
    resting on what produces.</p>
    <div class="fb-swatch fb-light">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
        <rect x="24" y="26" width="62" height="18" fill="currentColor" />
        <rect x="10" y="58" width="52" height="10" fill="currentColor" />
      </svg>
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
        <rect x="24" y="26" width="62" height="18" fill="currentColor" />
        <rect x="10" y="58" width="52" height="10" fill="currentColor" />
      </svg>
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <svg width="32" height="32" viewBox="0 0 96 96" fill="none"><rect x="24" y="24" width="64" height="22" fill="currentColor" /><rect x="8" y="58" width="54" height="12" fill="currentColor" /></svg>
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <svg width="16" height="16" viewBox="0 0 96 96" fill="none"><rect x="22" y="22" width="68" height="26" fill="currentColor" /><rect x="6" y="58" width="56" height="14" fill="currentColor" /></svg>
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>
</div>

## The Shrinking Ruler

A graduated rule whose marks shorten along its length: the dollar as a
yardstick that changes length.

<div class="fb-logo-grid">
  <div class="fb-logo-card">
    <h3>6. Ticks that shorten</h3>
    <p>A rule with graduated ticks descending to the right.</p>
    <div class="fb-swatch fb-light">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="square">
        <path d="M8 24 H88" />
        <path d="M16 24 V56" />
        <path d="M34 24 V50" />
        <path d="M52 24 V42" />
        <path d="M70 24 V32" />
        <path d="M88 24 V22" />
      </svg>
      <span>light</span>
    </div>
    <div class="fb-swatch fb-dark">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="square">
        <path d="M8 24 H88" />
        <path d="M16 24 V56" />
        <path d="M34 24 V50" />
        <path d="M52 24 V42" />
        <path d="M70 24 V32" />
        <path d="M88 24 V22" />
      </svg>
      <span>dark</span>
    </div>
    <div class="fb-sizes fb-light">
      <figure>
        <svg width="32" height="32" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="square"><path d="M8 24 H88" /><path d="M16 24 V58" /><path d="M40 24 V46" /><path d="M64 24 V34" /><path d="M88 24 V26" /></svg>
        <figcaption>32</figcaption>
      </figure>
      <figure>
        <svg width="16" height="16" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="square"><path d="M8 24 H88" /><path d="M16 24 V60" /><path d="M52 24 V44" /><path d="M88 24 V30" /></svg>
        <figcaption>16</figcaption>
      </figure>
    </div>
  </div>
</div>

## Notes On Both Modes

These marks use `stroke="currentColor"` and `fill="currentColor"` with no
background, so they inherit the theme's text colour and work on any
surface. That is why one file serves light and dark.

Zensical's palette supports `primary` and `accent` colours per scheme but
has no per-scheme logo, so a second dark-mode file is not the mechanism the
theme offers. A mark that inherits `currentColor` is.

<!-- Lord Jesus Christ, Son of God, have mercy on me, a sinner -->