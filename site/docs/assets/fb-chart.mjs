/* Fiat Breakpoint vector chart — Chart.js stacked area, client-side.
 * Reads assets/data/chart_data.json (weekly points + event markers).
 * Three vectors stacked; composite line overlaid; breakpoint line at 75.
 */
(async function () {
  const el = document.getElementById("fb-chart");
  if (!el || typeof Chart === "undefined") return;

  const res = await fetch(el.dataset.json);
  const d = await res.json();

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
        ctx.strokeStyle = "rgba(0,0,0,0.35)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, chartArea.top);
        ctx.lineTo(x, chartArea.bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.font = "11px sans-serif";
        ctx.save();
        ctx.translate(x + 10, chartArea.top + 40);
        ctx.rotate(Math.PI / 2);
        ctx.fillText(ev.label, 0, 0);
        ctx.restore();
      });
      // breakpoint line at 75 (stacked composite axis)
      ctx.strokeStyle = "rgba(197,48,48,0.6)";
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      const y75 = scales.y.getPixelForValue(75);
      ctx.moveTo(chartArea.left, y75);
      ctx.lineTo(chartArea.right, y75);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    },
  };

  new Chart(el, {
    type: "line",
    data: {
      labels: d.dates,
      datasets: [
        {
          label: "Repo / liquidity lockup",
          data: d.repo,
          borderColor: "#2b6cb0",
          backgroundColor: "rgba(43,108,176,0.7)",
          fill: true,
          pointRadius: 0,
          borderWidth: 1,
        },
        {
          label: "Banking / CRE wall",
          data: d.banking,
          borderColor: "#c05621",
          backgroundColor: "rgba(192,86,33,0.7)",
          fill: true,
          pointRadius: 0,
          borderWidth: 1,
        },
        {
          label: "Employment trap door",
          data: d.employment,
          borderColor: "#6b46c1",
          backgroundColor: "rgba(107,70,193,0.7)",
          fill: true,
          pointRadius: 0,
          borderWidth: 1,
        },
        {
          label: "Composite",
          data: d.composite,
          borderColor: "#000",
          backgroundColor: "transparent",
          fill: false,
          pointRadius: 0,
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { position: "bottom" },
        tooltip: {
          callbacks: {
            title: (items) => items[0].label,
          },
        },
      },
      scales: {
        x: {
          ticks: { maxTicksLimit: 12, autoSkip: true },
        },
        y: {
          min: 0,
          max: 100,
          title: { display: true, text: "Vector risk score" },
        },
      },
    },
    plugins: [eventLines],
  });
})();