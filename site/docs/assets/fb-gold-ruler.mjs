// Lord Jesus Christ, Son of God, have mercy on me, a sinner
/* Gold-as-measure interactive chart.
 *
 * Layout: gold chart, then controls, then measures chart. Both charts
 * respond to the controls because the selected lens is the divisor for
 * both the gold lines and the ounce series.
 *
 *   Top:    the ruler -- gold price in $/oz. Spot plus the 5Y, 10Y,
 *           and 15Y trailing moving averages. The selected lens is
 *           highlighted; the others are dimmed.
 *   Bottom: ONE measure, two axes:
 *             - USD price (left axis, linear, actual dollars)
 *             - the same thing in ounces of gold under the selected
 *               lens (right axis, log, actual ounces)
 *           Both axes scale to the selected measure automatically.
 *
 * Chart.js 4 is loaded by the page (cdn.jsdelivr.net/npm/chart.js@4).
 */
(async function () {
  const canvasGold = document.getElementById("fb-gold-ruler");
  const canvasMeas = document.getElementById("fb-gold-measures");
  if (!canvasGold || !canvasMeas || typeof Chart === "undefined") return;
  const controls = document.getElementById("fb-gold-controls");
  if (!controls) return;

  const res = await fetch(canvasGold.dataset.json);
  const raw = await res.json();
  const c = raw.chart;
  const years = c.years;

  function isDark() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    if (scheme === "slate") return true;
    if (scheme === "default") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  const gridColor = () => (isDark() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)");
  const tickColor = () => (isDark() ? "#aaa" : "#333");
  const dimColor = () => (isDark() ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.18)");

  // gold lenses
  const LENSES = {
    spot: { label: "Spot", color: "#8a8a8a", dashed: true },
    ma5: { label: "5Y MA", color: "#c9a227", dashed: false },
    ma10: { label: "10Y MA", color: "#b8860b", dashed: false },
    ma15: { label: "15Y MA", color: "#7a590b", dashed: false },
  };
  let lens = "ma10";

  // measures: usd series + per-lens ounce series + display formatting
  const MEASURES = {
    home: {
      label: "Median home",
      usd: c.home_usd,
      oz: (l) => c[`home_oz_${l}`],
      fmtUsd: (v) => `$${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      fmtOz: (v) => `${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })} oz`,
      color: "#1f77b4",
    },
    wage: {
      label: "Annual earnings",
      usd: c.wage_usd,
      oz: (l) => c[`wage_oz_${l}`],
      fmtUsd: (v) => `$${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      fmtOz: (v) => `${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })} oz`,
      color: "#d62728",
    },
    coffee: {
      label: "Cup of coffee",
      usd: c.coffee_usd,
      oz: (l) => c[`coffee_oz_${l}`].map((v) => v / 1000),
      fmtUsd: (v) => `$${Number(v).toFixed(2)}`,
      fmtOz: (v) => `${(v * 1000).toFixed(3)} oz`,
      color: "#2ca02c",
    },
  };
  let measure = "home";

  const goldChart = new Chart(canvasGold, {
    type: "line",
    data: {
      labels: years,
      datasets: Object.entries(LENSES).map(([key, l]) => ({
        label: `Gold ${l.label} ($/oz)`,
        data: c[`gold_${key}`],
        borderColor: l.color,
        backgroundColor: l.color,
        borderWidth: key === "ma10" ? 3 : 1.5,
        borderDash: l.dashed ? [4, 4] : [],
        pointRadius: 0,
        tension: 0.15,
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label(item) {
              const v = item.parsed.y;
              if (v == null) return null;
              return ` ${item.dataset.label}: $${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}/oz`;
            },
          },
        },
      },
      scales: {
        x: {
          ticks: { maxTicksLimit: 10, autoSkip: true, color: tickColor },
          grid: { color: gridColor },
        },
        y: {
          type: "linear",
          beginAtZero: true,
          title: { display: true, text: "Gold price ($ per ounce)", color: tickColor },
          ticks: { color: tickColor, maxTicksLimit: 7, callback: (v) => `$${v}` },
          grid: { color: gridColor },
        },
      },
    },
  });

  // chart title reflects the current measure; the plugin reads the
  // module-level `measure` variable at draw time
  const titlePlugin = {
    id: "measureTitle",
    beforeDraw(chart) {
      const { ctx, chartArea } = chart;
      const m = MEASURES[measure];
      ctx.save();
      ctx.fillStyle = isDark() ? "#e8e8e8" : "#111";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(`${m.label}: dollars vs ounces of gold`, chartArea.left + (chartArea.right - chartArea.left) / 2, 4);
      ctx.restore();
    },
  };

  const measChart = new Chart(canvasMeas, {
    type: "line",
    plugins: [titlePlugin],
    data: {
      labels: years,
      datasets: [
        {
          label: "USD price",
          data: [],
          borderColor: "#1f77b4",
          backgroundColor: "#1f77b4",
          borderWidth: 2.5,
          pointRadius: 0,
          tension: 0.15,
          yAxisID: "yUsd",
        },
        {
          label: "Priced in gold",
          data: [],
          borderColor: "#b8860b",
          backgroundColor: "#b8860b",
          borderWidth: 2.5,
          borderDash: [6, 3],
          pointRadius: 0,
          tension: 0.15,
          yAxisID: "yOz",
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
          labels: { color: tickColor, usePointStyle: true, boxWidth: 12, boxHeight: 8 },
        },
        tooltip: {
          callbacks: {
            label(item) {
              const i = item.dataIndex;
              const m = MEASURES[measure];
              if (item.datasetIndex === 0) {
                const v = m.usd[i];
                return v == null ? null : ` ${m.label}: ${m.fmtUsd(v)}`;
              }
              const v = m.oz(lens)[i];
              return v == null ? null : ` ${m.fmtOz(v)} of gold`;
            },
          },
        },
      },
      layout: { padding: { top: 26 } },
      scales: {
        x: {
          ticks: { maxTicksLimit: 10, autoSkip: true, color: tickColor },
          grid: { color: gridColor },
        },
        yUsd: {
          type: "linear",
          position: "left",
          beginAtZero: true,
          title: { display: true, text: "Dollars", color: tickColor },
          ticks: {
            color: tickColor,
            maxTicksLimit: 7,
            callback: (v) => (measure === "coffee" ? `$${Number(v).toFixed(2)}` : `$${v}`),
          },
          grid: { color: gridColor },
        },
        yOz: {
          type: "logarithmic",
          position: "right",
          title: { display: true, text: "Ounces of gold", color: tickColor },
          ticks: {
            color: tickColor,
            callback: (v) => {
              const allowed =
                measure === "coffee"
                  ? [0.0001, 0.0002, 0.0005, 0.001, 0.002, 0.005, 0.01]
                  : [1, 5, 10, 50, 100, 500, 1000];
              return allowed.includes(v) ? String(v) : "";
            },
          },
          grid: { drawOnChartArea: false },
        },
      },
    },
  });

  function refreshGold() {
    // the selected lens is drawn in full color and thicker; the others
    // are dimmed so the chart visibly responds to the selection
    Object.entries(LENSES).forEach(([key, l], i) => {
      const ds = goldChart.data.datasets[i];
      const on = key === lens;
      ds.borderColor = on ? l.color : dimColor();
      ds.backgroundColor = on ? l.color : dimColor();
      ds.borderWidth = on ? 3 : 1.25;
    });
    goldChart.update();
  }

  function refreshMeasure() {
    const m = MEASURES[measure];
    measChart.data.datasets[0].data = m.usd;
    measChart.data.datasets[0].borderColor = m.color;
    measChart.data.datasets[0].backgroundColor = m.color;
    measChart.data.datasets[1].data = m.oz(lens);
    // axes scale to the selected measure automatically; just make sure
    // the log axis starts somewhere sensible for the data range
    const ozVals = m.oz(lens).filter((v) => v != null && v > 0);
    const lo = Math.min(...ozVals);
    const hi = Math.max(...ozVals);
    measChart.options.scales.yOz.min = lo / 2;
    measChart.options.scales.yOz.max = hi * 2;
    measChart.update();
  }

  function refresh() {
    refreshGold();
    refreshMeasure();
    updateButtons();
  }

  function makeButton(group, key, text, onClick, active) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.className = "fb-gr-btn" + (active ? " fb-gr-btn-active" : "");
    b.dataset.group = group;
    b.dataset.key = key;
    b.addEventListener("click", () => { onClick(key); refresh(); });
    return b;
  }

  function buildControls() {
    const addRow = (labelText, group, entries, isActive, onClick) => {
      const row = document.createElement("div");
      row.className = "fb-gr-row";
      const lab = document.createElement("span");
      lab.className = "fb-gr-label";
      lab.textContent = labelText;
      row.appendChild(lab);
      entries.forEach(([key, text]) =>
        row.appendChild(makeButton(group, key, text, () => onClick(key), isActive(key)))
      );
      controls.appendChild(row);
    };

    addRow(
      "Measure",
      "measure",
      Object.entries(MEASURES).map(([k, m]) => [k, m.label]),
      (k) => measure === k,
      (k) => { measure = k; }
    );
    addRow(
      "Priced in",
      "lens",
      Object.entries(LENSES).map(([k, l]) => [k, l.label]),
      (k) => lens === k,
      (k) => { lens = k; }
    );
  }

  function updateButtons() {
    controls.querySelectorAll(".fb-gr-btn").forEach((b) => {
      const g = b.dataset.group;
      const key = b.dataset.key;
      const active = (g === "measure" && key === measure) || (g === "lens" && key === lens);
      b.classList.toggle("fb-gr-btn-active", active);
    });
  }

  function applyChrome() {
    goldChart.options.scales.x.ticks.color = tickColor();
    goldChart.options.scales.y.ticks.color = tickColor();
    goldChart.options.scales.y.title.color = tickColor();
    goldChart.options.scales.x.grid.color = gridColor();
    goldChart.options.scales.y.grid.color = gridColor();
    goldChart.update();

    measChart.options.scales.x.ticks.color = tickColor();
    measChart.options.scales.yUsd.ticks.color = tickColor();
    measChart.options.scales.yUsd.title.color = tickColor();
    measChart.options.scales.yUsd.grid.color = gridColor();
    measChart.options.scales.yOz.ticks.color = tickColor();
    measChart.options.scales.yOz.title.color = tickColor();
    measChart.options.plugins.legend.labels.color = tickColor();
    measChart.update();
  }

  buildControls();
  refresh();

  new MutationObserver(applyChrome).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-md-color-scheme"],
  });
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyChrome);
  }
})();

// Lord Jesus Christ, Son of God, have mercy on me, a sinner
