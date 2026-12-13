/* Fiat Breakpoint measure chart — Chart.js, client-side.
 * Reads assets/data/chart_data.json (weekly points + event markers).
 *
 * Design: the three measures as separate lines on a shared 0-100 axis
 * (each measure is independently 0-100; stacking them was misleading).
 * Composite drawn as a dashed black/white line that adapts to the active
 * theme. Breakpoint threshold at 75. Event markers as vertical lines.
 */
(async function () {
  const el = document.getElementById("fb-chart");
  if (!el || typeof Chart === "undefined") return;

  const res = await fetch(el.dataset.json);
  const d = await res.json();

  // theme-aware colors
  function css(name, fallback) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  }
  function isDark() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    if (scheme === "slate") return true;
    if (scheme === "default") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  // fixed colors that read on both light and dark backgrounds
  const COMPOSITE_COLOR = "#e5e5e5"; // light gray: visible on dark, distinct on light
  const COMPOSITE_COLOR_LIGHT = "#404040"; // dark gray for light mode

  const eventLines = {
    id: "eventLines",
    afterDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      ctx.save();
      d.events.forEach((ev) => {
        const idx = d.dates.indexOf(ev.date);
        if (idx < 0) return;
        const x = scales.x.getPixelForValue(idx);
        if (x < chartArea.left || x > chartArea.right) return;
        ctx.strokeStyle = isDark() ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, chartArea.top);
        ctx.lineTo(x, chartArea.bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        // label above the chart area, horizontal
        ctx.fillStyle = isDark() ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.75)";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(ev.label, x, chartArea.top - 4);
      });
      // warning zone: yellow line at 75, shaded band above it
      // "Fed likely to act" - not deterministic; the Fed's own judgment decides,
      // but historically this is where they have been forced to respond.
      const y75 = scales.y.getPixelForValue(75);
      const y100 = scales.y.getPixelForValue(100);
      ctx.fillStyle = isDark() ? "rgba(234,179,8,0.10)" : "rgba(234,179,8,0.12)";
      ctx.fillRect(chartArea.left, y100, chartArea.right - chartArea.left, y75 - y100);
      // yellow line at 75
      ctx.strokeStyle = isDark() ? "rgba(234,179,8,0.9)" : "rgba(161,98,7,0.9)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(chartArea.left, y75);
      ctx.lineTo(chartArea.right, y75);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
      // label just above the 75 line, left side
      ctx.fillStyle = isDark() ? "rgba(234,179,8,0.95)" : "rgba(161,98,7,1)";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText("75: Fed likely to act", chartArea.left + 6, y75 - 4);
      ctx.restore();
    },
  };

  const gridColor = () => (isDark() ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)");
  const tickColor = () => (isDark() ? "#aaa" : "#333");

  const chart = new Chart(el, {
    type: "line",
    data: {
      labels: d.dates,
      datasets: [
        {
          label: "Repo / liquidity lockup",
          data: d.repo,
          borderColor: "#3b82c4",
          backgroundColor: "rgba(59,130,196,0.25)",
          fill: true,
          spanGaps: false,
          pointRadius: 0,
          borderWidth: 1.5,
        },
        {
          label: "Banking / CRE wall",
          data: d.banking,
          borderColor: "#d97706",
          backgroundColor: "rgba(217,119,6,0.25)",
          fill: true,
          pointRadius: 0,
          borderWidth: 1.5,
        },
        {
          label: "Employment trap door",
          data: d.employment,
          borderColor: "#8b5cf6",
          backgroundColor: "rgba(139,92,246,0.25)",
          fill: true,
          pointRadius: 0,
          borderWidth: 1.5,
        },
        {
          label: "Composite",
          data: d.composite,
          borderColor: isDark() ? COMPOSITE_COLOR : COMPOSITE_COLOR_LIGHT,
          backgroundColor: "transparent",
          borderDash: [6, 3],
          pointRadius: 0,
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      layout: {
        padding: { top: 18 }, // room for event labels above the chart area
      },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: tickColor },
        },
        tooltip: { mode: "index", intersect: false },
      },
      scales: {
        x: {
          ticks: { maxTicksLimit: 12, autoSkip: true, color: tickColor },
          grid: { color: gridColor },
        },
        y: {
          min: 0,
          max: 100,
          title: { display: true, text: "Measure risk score (0-100)", color: tickColor },
          ticks: { color: tickColor },
          grid: { color: gridColor },
        },
      },
    },
    plugins: [eventLines],
  });

  // re-render colors when theme toggles
  function applyTheme() {
    chart.data.datasets[3].borderColor = isDark() ? COMPOSITE_COLOR : COMPOSITE_COLOR_LIGHT;
    chart.options.scales.x.ticks.color = tickColor();
    chart.options.scales.y.ticks.color = tickColor();
    chart.options.scales.y.title.color = tickColor();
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