/* Two-economies stacked chart in GOLD, 1959-present.
 * Reads assets/data/clip_series.json (quarterly).
 *
 * Everything priced in fine ounces of gold (billions of oz) so the viewer
 * sees what the paper economy is really worth against the metal it claims
 * to stand behind.
 *
 * Stacked area (left axis, bn oz gold, linear):
 *   - Real economy: nominal GDP (GOLD color, distinct)
 *   - Paper money: M2 (blue-grey)
 *   - Government debt: federal public debt (amber-grey)
 *   - Private claims: household equity + mutual funds (red-grey)
 *   The three paper layers share a muted family; the real economy is gold.
 * Right axis (log, bn oz): BIS global OTC derivatives notional (purple dashed).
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

  // Real economy: gold. Paper layers: muted family (blue-grey, amber-grey,
  // red-grey) so they read as one burden pressing down on the gold layer.
  const GOLD = "#b8860b";          // dark goldenrod - the real economy
  const GOLD_FILL = "rgba(184,134,11,0.55)";
  const PAPER1 = "#64748b";        // slate - M2
  const PAPER1_FILL = "rgba(100,116,139,0.40)";
  const PAPER2 = "#a16207";        // dark amber - federal debt
  const PAPER2_FILL = "rgba(161,98,7,0.40)";
  const PAPER3 = "#9f1239";        // dark rose - equity claims
  const PAPER3_FILL = "rgba(159,18,57,0.40)";
  const NOTIONAL = "#7c3aed";      // purple - derivatives notional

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
      ctx.restore();
    },
  };

  const chart = new Chart(el, {
    type: "line",
    data: {
      labels: d.dates,
      datasets: [
        {
          label: "Real economy: GDP in gold (bn oz)",
          data: d.gdp_oz,
          borderColor: GOLD,
          backgroundColor: GOLD_FILL,
          fill: true,
          pointRadius: 0,
          borderWidth: 2,
          yAxisID: "y",
          order: 4,
        },
        {
          label: "Paper money: M2 in gold (bn oz)",
          data: d.m2_oz,
          borderColor: PAPER1,
          backgroundColor: PAPER1_FILL,
          fill: "-1",
          pointRadius: 0,
          borderWidth: 1.5,
          yAxisID: "y",
          order: 3,
        },
        {
          label: "Government debt in gold (bn oz)",
          data: d.fed_debt_oz,
          borderColor: PAPER2,
          backgroundColor: PAPER2_FILL,
          fill: "-1",
          pointRadius: 0,
          borderWidth: 1.5,
          yAxisID: "y",
          order: 2,
        },
        {
          label: "Private claims: equity & funds in gold (bn oz)",
          data: d.equity_oz,
          borderColor: PAPER3,
          backgroundColor: PAPER3_FILL,
          fill: "-1",
          pointRadius: 0,
          borderWidth: 1.5,
          yAxisID: "y",
          order: 1,
        },
        {
          label: "Global OTC derivatives notional in gold (bn oz, right axis)",
          data: d.bis_notional_oz,
          borderColor: NOTIONAL,
          backgroundColor: "transparent",
          borderDash: [6, 3],
          pointRadius: 0,
          borderWidth: 2,
          yAxisID: "y1",
          spanGaps: true,
          order: 0,
        },
      ],
    },
    options: {
      responsive: true,
      layout: { padding: { top: 18 } },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { position: "bottom", labels: { color: tickColor } },
        tooltip: { mode: "index", intersect: false },
      },
      scales: {
        x: { ticks: { maxTicksLimit: 12, autoSkip: true, color: tickColor }, grid: { color: gridColor } },
        y: {
          stacked: true,
          position: "left",
          title: { display: true, text: "Billions of gold ounces (stacked)", color: tickColor },
          ticks: { color: tickColor },
          grid: { color: gridColor },
        },
        y1: {
          type: "logarithmic",
          position: "right",
          title: { display: true, text: "Notional bn oz gold (log)", color: tickColor },
          ticks: { color: tickColor },
          grid: { drawOnChartArea: false },
        },
      },
    },
    plugins: [eventLines],
  });

  function applyTheme() {
    chart.options.scales.x.ticks.color = tickColor();
    chart.options.scales.y.ticks.color = tickColor();
    chart.options.scales.y.title.color = tickColor();
    chart.options.scales.y1.ticks.color = tickColor();
    chart.options.scales.y1.title.color = tickColor();
    chart.options.scales.x.grid.color = gridColor();
    chart.options.scales.y.grid.color = gridColor();
    chart.options.plugins.legend.labels.color = tickColor();
    chart.update("none");
  }
  const observer = new MutationObserver(applyTheme);
  observer.observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
  }
})();
