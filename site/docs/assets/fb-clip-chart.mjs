/* Two-economies chart: real output vs. paper claims.
 * Reads assets/data/clip_series.json (quarterly, 2006-present).
 *
 * Left axis ($tn, log): nominal GDP (real economy) and household
 * corporate-equity/mutual-fund holdings (paper claims).
 * Right axis ($tn, log): BIS global OTC derivatives notional.
 * Annotation: claims-to-GDP ratio.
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

  const chart = new Chart(el, {
    type: "line",
    data: {
      labels: d.dates,
      datasets: [
        {
          label: "Real economy: nominal GDP ($tn/yr)",
          data: d.gdp_tn,
          borderColor: "#16a34a",
          backgroundColor: "rgba(22,163,74,0.15)",
          fill: false,
          pointRadius: 0,
          borderWidth: 2,
          yAxisID: "y",
        },
        {
          label: "Paper claims: household equity & fund holdings ($tn)",
          data: d.claims_tn,
          borderColor: "#dc2626",
          backgroundColor: "rgba(220,38,38,0.15)",
          fill: "-1",
          pointRadius: 0,
          borderWidth: 2,
          yAxisID: "y",
        },
        {
          label: "Global OTC derivatives notional ($tn, BIS, semi-annual)",
          data: d.bis_notional_tn,
          borderColor: "#7c3aed",
          backgroundColor: "transparent",
          borderDash: [6, 3],
          pointRadius: 0,
          borderWidth: 2,
          yAxisID: "y1",
          spanGaps: true,
        },
      ],
    },
    options: {
      responsive: true,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { position: "bottom", labels: { color: tickColor } },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              if (ctx.dataset.yAxisID === "y1") {
                return ` ${ctx.dataset.label}: ${ctx.parsed.y}tn`;
              }
              return ` ${ctx.dataset.label}: ${ctx.parsed.y}tn`;
            },
          },
        },
      },
      scales: {
        x: { ticks: { maxTicksLimit: 10, autoSkip: true, color: tickColor }, grid: { color: gridColor } },
        y: {
          type: "logarithmic",
          position: "left",
          title: { display: true, text: "$ trillions (log scale)", color: tickColor },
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
