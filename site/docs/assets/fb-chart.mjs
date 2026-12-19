// Lord Jesus Christ, Son of God, have mercy on me, a sinner
/* Fiat Breakpoint main chart — Chart.js, client-side.
 * Reads assets/data/chart_data.json (weekly composite + event markers).
 *
 * Design: the composite score alone, small and simple. Event labels are
 * drawn ABOVE the chart area in staggered rows so they never overlap.
 * Threshold at 75 with a shaded trigger zone.
 */
(async function () {
  const el = document.getElementById("fb-chart");
  if (!el || typeof Chart === "undefined") return;

  const res = await fetch(el.dataset.json);
  const d = await res.json();

  function isDark() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    if (scheme === "slate") return true;
    if (scheme === "default") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  const COMPOSITE_COLOR = "#e5e5e5";
  const COMPOSITE_COLOR_LIGHT = "#404040";

  /* Event labels above the chart, staggered into rows. Labels whose
     x-positions would collide drop to the next row, so nothing overlaps. */
  const eventLines = {
    id: "eventLines",
    afterLayout(chart) {
      // reserve vertical space for the label rows above the plot area
      chart.chartArea = chart.chartArea || {};
    },
    afterDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      if (!chartArea) return;
      const labelFont = "11px sans-serif";
      ctx.save();
      ctx.font = `bold ${labelFont}`;

      // measure each label, compute pixel x, assign stagger rows
      const placed = [];
      d.events.forEach((ev) => {
        const idx = d.dates.indexOf(ev.date);
        if (idx < 0) return;
        const x = scales.x.getPixelForValue(idx);
        if (x < chartArea.left - 20 || x > chartArea.right + 20) return;
        const w = ctx.measureText(ev.label).width;
        let row = 0;
        // find the first row whose labels don't collide with this one
        for (;;) {
          const collision = placed.some(
            (p) => p.row === row && Math.abs(p.x - x) < (p.w + w) / 2 + 8
          );
          if (!collision) break;
          row++;
        }
        placed.push({ x, w, row, label: ev.label });
      });

      // draw vertical marker lines
      const lineColor = isDark() ? "rgba(255,255,255,0.30)" : "rgba(0,0,0,0.30)";
      d.events.forEach((ev) => {
        const idx = d.dates.indexOf(ev.date);
        if (idx < 0) return;
        const x = scales.x.getPixelForValue(idx);
        if (x < chartArea.left || x > chartArea.right) return;
        ctx.strokeStyle = lineColor;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, chartArea.top);
        ctx.lineTo(x, chartArea.bottom);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // draw staggered labels above the plot area
      const textColor = isDark() ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.8)";
      const rowH = 14;
      placed.forEach((p) => {
        const y = chartArea.top - 6 - p.row * rowH;
        ctx.fillStyle = textColor;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        // keep the label inside the canvas horizontally
        const half = p.w / 2;
        const cx = Math.min(Math.max(p.x, chartArea.left + half - 10), chartArea.right - half + 10);
        ctx.fillText(p.label, cx, y);
        // small tick from the label down to the marker line
        ctx.strokeStyle = lineColor;
        ctx.beginPath();
        ctx.moveTo(p.x, chartArea.top);
        ctx.lineTo(p.x, y + 2);
        ctx.stroke();
      });

      // trigger zone: shaded band above 75, dashed line at 75
      const y75 = scales.y.getPixelForValue(75);
      const y100 = scales.y.getPixelForValue(100);
      ctx.fillStyle = isDark() ? "rgba(234,179,8,0.10)" : "rgba(234,179,8,0.12)";
      ctx.fillRect(chartArea.left, y100, chartArea.right - chartArea.left, y75 - y100);
      ctx.strokeStyle = isDark() ? "rgba(234,179,8,0.9)" : "rgba(161,98,7,0.9)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(chartArea.left, y75);
      ctx.lineTo(chartArea.right, y75);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
      ctx.fillStyle = isDark() ? "rgba(234,179,8,0.95)" : "rgba(161,98,7,1)";
      ctx.font = `bold ${labelFont}`;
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
          label: "Composite",
          data: d.composite,
          borderColor: isDark() ? COMPOSITE_COLOR : COMPOSITE_COLOR_LIGHT,
          backgroundColor: isDark() ? "rgba(229,229,229,0.12)" : "rgba(64,64,64,0.10)",
          fill: true,
          pointRadius: 0,
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        // room above the plot for two rows of event labels
        padding: { top: 34 },
      },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: "index",
          intersect: false,
          callbacks: {
            title: (items) => items[0].label,
            label: (item) => `Composite: ${item.formattedValue}`,
          },
        },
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
    plugins: [eventLines],
  });

  function applyTheme() {
    chart.data.datasets[0].borderColor = isDark() ? COMPOSITE_COLOR : COMPOSITE_COLOR_LIGHT;
    chart.data.datasets[0].backgroundColor = isDark()
      ? "rgba(229,229,229,0.12)"
      : "rgba(64,64,64,0.10)";
    chart.options.scales.x.ticks.color = tickColor();
    chart.options.scales.y.ticks.color = tickColor();
    chart.options.scales.x.grid.color = gridColor();
    chart.options.scales.y.grid.color = gridColor();
    chart.update("none");
  }
  const observer = new MutationObserver(applyTheme);
  observer.observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
  }
})();

// Lord Jesus Christ, Son of God, have mercy on me, a sinner
