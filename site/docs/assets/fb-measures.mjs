// Lord Jesus Christ, Son of God, have mercy on me, a sinner
/* The three measures — Chart.js, client-side.
 * Reads assets/data/chart_data.json. Three selectable lines on a shared
 * 0-100 axis; the Chart.js legend toggles each on and off.
 */
(async function () {
  const el = document.getElementById("fb-measures-chart");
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

  const line75 = {
    id: "line75",
    afterDraw(chart) {
      const y = chart.scales.y.getPixelForValue(75);
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      ctx.save();
      ctx.strokeStyle = isDark() ? "rgba(234,179,8,0.85)" : "rgba(161,98,7,0.85)";
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(chartArea.left, y);
      ctx.lineTo(chartArea.right, y);
      ctx.stroke();
      ctx.restore();
    },
  };

  const chart = new Chart(el, {
    type: "line",
    data: {
      labels: d.dates,
      datasets: [
        {
          label: "Repo / liquidity lockup",
          data: d.repo,
          borderColor: "#3b82c4",
          backgroundColor: "rgba(59,130,196,0.18)",
          fill: true,
          spanGaps: false,
          pointRadius: 0,
          borderWidth: 1.5,
        },
        {
          label: "Banking / CRE wall",
          data: d.banking,
          borderColor: "#d97706",
          backgroundColor: "rgba(217,119,6,0.18)",
          fill: true,
          pointRadius: 0,
          borderWidth: 1.5,
        },
        {
          label: "Employment trap door",
          data: d.employment,
          borderColor: "#8b5cf6",
          backgroundColor: "rgba(139,92,246,0.18)",
          fill: true,
          pointRadius: 0,
          borderWidth: 1.5,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: tickColor, boxWidth: 14 },
        },
        tooltip: { mode: "index", intersect: false },
      },
      scales: {
        x: {
          ticks: { maxTicksLimit: 10, autoSkip: true, color: tickColor },
          grid: { color: gridColor },
        },
        y: {
          min: 0,
          max: 100,
          ticks: { stepSize: 25, color: tickColor },
          grid: { color: gridColor },
        },
      },
    },
    plugins: [line75],
  });

  function applyTheme() {
    chart.options.scales.x.ticks.color = tickColor();
    chart.options.scales.y.ticks.color = tickColor();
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

// Lord Jesus Christ, Son of God, have mercy on me, a sinner
