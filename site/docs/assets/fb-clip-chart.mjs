/* Two-economies chart: real output vs. paper claims, 1959-present.
 * Reads assets/data/clip_series.json (quarterly, nominal $tn).
 *
 * Left axis ($tn, linear, shared by everything):
 *   - Real economy: nominal GDP. TWO ZONES: pre-1971 gold-backed dollar
 *     (gold color), post-1971 fiat (green). Implemented as two datasets
 *     split at 1971 (nulls outside the zone), flat fills -- no gradients:
 *     a chart-wide gradient leaks across layers and renders the whole
 *     stack one color.
 *   - Paper layers stacked on top in a white/grey family (M2, federal
 *     debt, household equity claims) -- one burden, muted colors.
 *   - Derivatives notional (BIS, $950tn+) is NOT stacked: it would
 *     dwarf the stack and destroy the 1959-2000 view. It shares the
 *     same single linear axis as a dashed line, no second y-axis.
 * Vertical event markers (gold window, Lehman, emergency QE).
 */
(async function () {
  const el = document.getElementById("fb-clip-chart");
  if (!el || typeof Chart === "undefined") return;

  const res = await fetch(el.dataset.json);
  const d = await res.json();

  function isDark() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    if (scheme === "slate") return true;
    if (scheme === "default") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  const gridColor = () => (isDark() ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)");
  const tickColor = () => (isDark() ? "#aaa" : "#333");

  const GOLD = "#b8860b";
  const GOLD_FILL = "rgba(184,134,11,0.55)";
  const GREEN = "#16a34a";
  const GREEN_FILL = "rgba(22,163,74,0.45)";
  const PAPER1 = "#94a3b8";        // light slate - M2
  const PAPER1_FILL = "rgba(148,163,184,0.35)";
  const PAPER2 = "#cbd5e1";        // lighter slate - federal debt
  const PAPER2_FILL = "rgba(203,213,225,0.40)";
  const PAPER3 = "#e2e8f0";        // near-white - equity claims
  const PAPER3_FILL = "rgba(226,232,240,0.45)";
  const NOTIONAL = "#6b7280";      // grey - derivatives notional (dashed)

  // Split GDP at 1971 into two datasets so each zone gets its own flat
  // fill color. Nulls keep each segment inside its zone. The gold
  // segment starts the stack at zero (fill:"origin"); the fiat segment
  // stacks on the previous dataset (fill:"-1") so the two GDP zones
  // never double-count.
  const split1971 = d.dates.findIndex((x) => x >= "1971-07-01");
  const gdpGold = d.gdp_tn.map((v, i) => (i < split1971 ? v : null));
  const gdpFiat = d.gdp_tn.map((v, i) => (i >= split1971 ? v : null));

  const eventLines = {
    id: "clipEventLines",
    afterDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      ctx.save();
      (d.events || []).forEach((ev) => {
        let drawIdx = d.dates.indexOf(ev.date);
        if (drawIdx < 0) {
          let best = -1, bestDist = Infinity;
          for (let i = 0; i < d.dates.length; i++) {
            const dist = Math.abs(new Date(d.dates[i]) - new Date(ev.date));
            if (dist < bestDist) { bestDist = dist; best = i; }
          }
          if (best < 0 || bestDist > 400 * 24 * 3600 * 1000) return;
          drawIdx = best;
        }
        const x = scales.x.getPixelForValue(drawIdx);
        if (x < chartArea.left || x > chartArea.right) return;
        ctx.strokeStyle = isDark() ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, chartArea.top);
        ctx.lineTo(x, chartArea.bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = isDark() ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.7)";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(ev.label, x, chartArea.top - 4);
      });
      // zone labels: "gold-backed" left of 1971, "fiat" right
      if (split1971 > 0) {
        const x1971 = scales.x.getPixelForValue(split1971);
        ctx.font = "bold 10px sans-serif";
        ctx.textBaseline = "top";
        ctx.fillStyle = isDark() ? "rgba(184,134,11,0.9)" : "rgba(146,64,14,0.9)";
        ctx.textAlign = "right";
        ctx.fillText("gold-backed $", x1971 - 6, chartArea.top + 4);
        ctx.fillStyle = isDark() ? "rgba(22,163,74,0.9)" : "rgba(21,128,61,0.9)";
        ctx.textAlign = "left";
        ctx.fillText("fiat $", x1971 + 6, chartArea.top + 4);
      }
      ctx.restore();
    },
  };

  new Chart(el, {
    type: "line",
    data: {
      labels: d.dates,
      datasets: [
        {
          label: "Real economy: GDP, gold-backed $ ($tn/yr)",
          data: gdpGold,
          borderColor: GOLD,
          backgroundColor: GOLD_FILL,
          fill: "origin",
          pointRadius: 0,
          borderWidth: 2,
          yAxisID: "y",
          order: 6,
        },
        {
          label: "Real economy: GDP, fiat $ ($tn/yr)",
          data: gdpFiat,
          borderColor: GREEN,
          backgroundColor: GREEN_FILL,
          fill: "-1",
          pointRadius: 0,
          borderWidth: 2,
          yAxisID: "y",
          order: 6,
        },
        {
          label: "Paper money: M2 ($tn)",
          data: d.m2_tn,
          borderColor: PAPER1,
          backgroundColor: PAPER1_FILL,
          fill: "-1",
          pointRadius: 0,
          borderWidth: 1.5,
          yAxisID: "y",
          order: 5,
        },
        {
          label: "Government debt ($tn)",
          data: d.fed_debt_tn,
          borderColor: PAPER2,
          backgroundColor: PAPER2_FILL,
          fill: "-1",
          pointRadius: 0,
          borderWidth: 1.5,
          yAxisID: "y",
          order: 4,
        },
        {
          label: "Private claims: equity & funds ($tn)",
          data: d.equity_tn,
          borderColor: PAPER3,
          backgroundColor: PAPER3_FILL,
          fill: "-1",
          pointRadius: 0,
          borderWidth: 1.5,
          yAxisID: "y",
          order: 3,
        },
        {
          label: "Global OTC derivatives notional ($tn, dashed line)",
          data: d.bis_notional_tn,
          borderColor: NOTIONAL,
          backgroundColor: "transparent",
          borderDash: [6, 3],
          pointRadius: 0,
          borderWidth: 2,
          yAxisID: "y",
          spanGaps: true,
          order: 2,
        },
      ],
    },
    options: {
      responsive: true,
      layout: { padding: { top: 18 } },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { position: "bottom", labels: { color: tickColor } },
        tooltip: {
          mode: "index",
          intersect: false,
          callbacks: {
            label: (item) =>
              item.parsed.y == null
                ? null
                : ` ${item.dataset.label}: $${item.parsed.y.toLocaleString()}tn`,
          },
        },
      },
      scales: {
        x: { ticks: { maxTicksLimit: 12, autoSkip: true, color: tickColor }, grid: { color: gridColor } },
        // One linear axis for everything, no second scale. Max is set
        // just above the derivatives notional (~$950tn) so the dashed
        // line fits without a log axis. Stacked totals (~$160tn today)
        // occupy the lower fifth of the plot; that compression is the
        // point -- the claim structure towers over the real economy.
        y: {
          stacked: true,
          beginAtZero: true,
          max: 1000,
          title: { display: true, text: "$ trillions", color: tickColor },
          ticks: { color: tickColor },
          grid: { color: gridColor },
        },
      },
    },
    plugins: [eventLines],
  });

  const observer = new MutationObserver(() => {
    // colors are fixed per dataset; only chrome needs a theme pass
    const chart = Chart.getChart(el);
    if (!chart) return;
    chart.options.scales.x.ticks.color = tickColor();
    chart.options.scales.y.ticks.color = tickColor();
    chart.options.scales.y.title.color = tickColor();
    chart.options.scales.x.grid.color = gridColor();
    chart.options.scales.y.grid.color = gridColor();
    chart.options.plugins.legend.labels.color = tickColor();
    chart.update("none");
  });
  observer.observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      const chart = Chart.getChart(el);
      if (chart) chart.update("none"); // re-render with current theme colors
    });
  }
})();