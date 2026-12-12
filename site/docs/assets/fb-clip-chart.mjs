/* Two-economies stacked chart: real output vs. paper claims, 1959-present.
 * Reads assets/data/clip_series.json (quarterly, nominal $tn).
 *
 * Stacked area (left axis, $tn, linear):
 *   - Real economy: nominal GDP. TWO ZONES: pre-1971 gold-backed dollar
 *     (gold color), post-1971 fiat (green). One dataset, segmented color.
 *   - Paper layers stacked on top in a white/grey family (M2, federal
 *     debt, household equity claims) -- one burden, muted colors.
 * Right axis (log, $tn): BIS global OTC derivatives notional (dashed).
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

  // Real economy: gold pre-1971 (gold-backed), green post-1971 (fiat).
  // Implemented as a hard-stop horizontal canvas gradient on the GDP
  // dataset -- deterministic; per-point scriptable colors are resolved
  // once at dataset level by Chart.js and cannot vary by index.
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

  // Find the 1971 index for the zone split
  const idx1971 = d.dates.findIndex((x) => x >= "1971-07-01");

  // Build the two-zone gradient for the GDP dataset (border + fill).
  function zoneGradient(chart, before, after) {
    const { ctx, chartArea, scales } = chart;
    if (!chartArea || idx1971 < 0) return before;
    const x0 = chartArea.left;
    const x1 = chartArea.right;
    const xSplit = scales.x.getPixelForValue(idx1971);
    const stop = Math.min(0.9999, Math.max(0.0001, (xSplit - x0) / (x1 - x0)));
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, before);
    g.addColorStop(stop, before);
    g.addColorStop(stop, after);
    g.addColorStop(1, after);
    return g;
  }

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
      if (idx1971 > 0) {
        const x1971 = scales.x.getPixelForValue(idx1971);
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

  const chart = new Chart(el, {
    type: "line",
    data: {
      labels: d.dates,
      datasets: [
        {
          label: "Real economy: GDP ($tn/yr)",
          data: d.gdp_tn,
          // gradient assigned after chart creation (needs chartArea)
          borderColor: GOLD,
          backgroundColor: GOLD_FILL,
          fill: true,
          pointRadius: 0,
          borderWidth: 2,
          yAxisID: "y",
          order: 4,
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
          order: 3,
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
          order: 2,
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
          order: 1,
        },
        {
          label: "Global OTC derivatives notional ($tn, right axis)",
          data: d.bis_notional_tn,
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
          title: { display: true, text: "$ trillions (stacked)", color: tickColor },
          ticks: { color: tickColor },
          grid: { color: gridColor },
        },
        y1: {
          type: "logarithmic",
          position: "right",
          title: { display: true, text: "Notional $tn (log)", color: tickColor },
          ticks: { color: tickColor },
          grid: { drawOnChartArea: false },
        },
      },
    },
    plugins: [eventLines],
  });

  // apply the two-zone gradient once chartArea exists
  function applyZoneColors() {
    const gdp = chart.data.datasets[0];
    gdp.borderColor = zoneGradient(chart, GOLD, GREEN);
    gdp.backgroundColor = zoneGradient(chart, GOLD_FILL, GREEN_FILL);
  }
  applyZoneColors();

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
    applyZoneColors();
  }
  const observer = new MutationObserver(applyTheme);
  observer.observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
  }
})();
