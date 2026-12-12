/* Two-economies stacked chart: real output vs. paper claims, 1959-present.
 * Reads assets/data/clip_series.json (quarterly).
 *
 * Stacked area (left axis, $tn, linear):
 *   - Real economy: nominal GDP (green)
 *   - Paper money: M2 (blue)
 *   - Government debt: federal public debt (amber)
 *   - Private claims: household equity + mutual funds (red)
 * Right axis (log, $tn): BIS global OTC derivatives notional (purple dashed).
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

  // Event marker plugin
  const eventLines = {
    id: "clipEventLines",
    afterDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      ctx.save();
      (d.events || []).forEach((ev) => {
        const idx = d.dates.indexOf(ev.date);
        if (idx < 0) {
          // find nearest date
          let best = -1, bestDist = Infinity;
          for (let i = 0; i < d.dates.length; i++) {
            const dist = Math.abs(new Date(d.dates[i]) - new Date(ev.date));
            if (dist < bestDist) { bestDist = dist; best = i; }
          }
          if (best < 0 || bestDist > 400 * 24 * 3600 * 1000) return;
          var drawIdx = best;
        } else {
          var drawIdx = idx;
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
          label: "Real economy: nominal GDP ($tn/yr)",
          data: d.gdp_tn,
          borderColor: "#16a34a",
          backgroundColor: "rgba(22,163,74,0.35)",
          fill: true,
          pointRadius: 0,
          borderWidth: 1.5,
          yAxisID: "y",
          order: 4,
        },
        {
          label: "Paper money: M2 ($tn)",
          data: d.m2_tn,
          borderColor: "#2563eb",
          backgroundColor: "rgba(37,99,235,0.30)",
          fill: "-1",
          pointRadius: 0,
          borderWidth: 1.5,
          yAxisID: "y",
          order: 3,
        },
        {
          label: "Government debt: federal public ($tn)",
          data: d.fed_debt_tn,
          borderColor: "#d97706",
          backgroundColor: "rgba(217,119,6,0.30)",
          fill: "-1",
          pointRadius: 0,
          borderWidth: 1.5,
          yAxisID: "y",
          order: 2,
        },
        {
          label: "Private claims: household equity & funds ($tn)",
          data: d.equity_tn,
          borderColor: "#dc2626",
          backgroundColor: "rgba(220,38,38,0.30)",
          fill: "-1",
          pointRadius: 0,
          borderWidth: 1.5,
          yAxisID: "y",
          order: 1,
        },
        {
          label: "Global OTC derivatives notional ($tn, BIS, right axis)",
          data: d.bis_notional_tn,
          borderColor: "#7c3aed",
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
