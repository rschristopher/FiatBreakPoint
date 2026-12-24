// Lord Jesus Christ, Son of God, have mercy on me, a sinner
/* Gold-as-measure charts.
 *
 * Two kinds of chart, both driven by one control: the gold lens.
 *
 *   The ruler: gold price in $/oz -- spot plus the 5Y, 10Y, and 15Y
 *              trailing moving averages.
 *   The measures: one chart per measure (median home, annual earnings,
 *              cup of coffee), each carrying TWO things on two axes:
 *             - its price in dollars (left axis)
 *             - the same thing in ounces of gold, under every lens at
 *               once (right axis)
 *
 * Both axes are linear and both start at zero, so the dollar line and
 * the gold line can be compared by eye. A log axis on one and a linear
 * axis on the other would manufacture the contrast this page is about.
 *
 * On every chart the selected lens is drawn in full color and thick;
 * the other three stay visible but dimmed. The dollar line is not a
 * lens and is always drawn in full color. Default lens: 10Y MA.
 *
 * Chart.js 4 is loaded by the page (cdn.jsdelivr.net/npm/chart.js@4).
 */
(async function () {
  const canvasGold = document.getElementById("fb-gold-ruler");
  if (!canvasGold || typeof Chart === "undefined") return;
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
  const inkColor = () => (isDark() ? "#e8e8e8" : "#111");

  // gold lenses: the divisor, and the lines drawn on every chart
  const LENSES = {
    spot: { label: "Spot", color: "#8a8a8a", dashed: true },
    ma5: { label: "5Y MA", color: "#c9a227", dashed: false },
    ma10: { label: "10Y MA", color: "#b8860b", dashed: false },
    ma15: { label: "15Y MA", color: "#7a590b", dashed: false },
  };
  const LENS_KEYS = Object.keys(LENSES);
  let lens = "ma10";

  // the three measures: dollars, plus per-lens ounces. coffee_oz is
  // stored in milli-ounces; home and wage are already ounces.
  const MEASURES = {
    home: {
      label: "Median home",
      canvasId: "fb-gold-home",
      usd: c.home_usd,
      oz: (l) => c[`home_oz_${l}`],
      usdColor: "#1f77b4",
      fmtUsd: (v) => `$${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      fmtOz: (v) => `${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })} oz`,
      usdTick: (v) => `$${v}`,
      ozTick: (v) => `${v}`,
    },
    wage: {
      label: "Annual earnings",
      canvasId: "fb-gold-wage",
      usd: c.wage_usd,
      oz: (l) => c[`wage_oz_${l}`],
      usdColor: "#d62728",
      fmtUsd: (v) => `$${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      fmtOz: (v) => `${Number(v).toFixed(1)} oz`,
      usdTick: (v) => `$${v}`,
      ozTick: (v) => `${v}`,
    },
    coffee: {
      label: "Cup of coffee",
      canvasId: "fb-gold-coffee",
      usd: c.coffee_usd,
      oz: (l) => c[`coffee_oz_${l}`].map((v) => v / 1000),
      usdColor: "#2ca02c",
      fmtUsd: (v) => `$${Number(v).toFixed(2)}`,
      fmtOz: (v) => `${Number(v).toFixed(4)} oz`,
      usdTick: (v) => `$${Number(v).toFixed(2)}`,
      ozTick: (v) => `${Number(v).toFixed(4)}`,
    },
  };

  const charts = [];

  function lensDatasets(seriesFor) {
    return LENS_KEYS.map((key) => {
      const l = LENSES[key];
      return {
        label: l.label,
        data: seriesFor(key),
        borderColor: l.color,
        backgroundColor: l.color,
        borderWidth: 1.25,
        borderDash: l.dashed ? [4, 4] : [],
        pointRadius: 0,
        tension: 0.15,
        yAxisID: "yOz",
      };
    });
  }

  // index 0 of every lens dataset array is the lens line for that slot;
  // measure charts prepend the dollar line at index 0 of `datasets`, so
  // lens i lives at datasets[i + 1].
  function highlightLens(chart, lensOffset) {
    chart.data.datasets.forEach((ds, i) => {
      const key = LENS_KEYS[i - lensOffset];
      if (!key) return; // the dollar line: never dimmed
      const l = LENSES[key];
      const on = key === lens;
      ds.borderColor = on ? l.color : dimColor();
      ds.backgroundColor = on ? l.color : dimColor();
      ds.borderWidth = on ? 3 : 1.25;
    });
    chart.update();
  }

  function xScale() {
    return {
      ticks: { maxTicksLimit: 10, autoSkip: true, color: tickColor },
      grid: { color: gridColor },
    };
  }

  function titleOf(text) {
    return {
      display: !!text,
      text: text,
      color: () => inkColor(),
      font: { size: 14, weight: "bold" },
      padding: { top: 4, bottom: 10 },
    };
  }

  // --- the ruler: gold price in dollars per ounce ---
  const goldChart = new Chart(canvasGold, {
    type: "line",
    data: {
      labels: years,
      datasets: LENS_KEYS.map((key) => {
        const l = LENSES[key];
        return {
          label: `Gold ${l.label}`,
          data: c[`gold_${key}`],
          borderColor: l.color,
          backgroundColor: l.color,
          borderWidth: 1.25,
          borderDash: l.dashed ? [4, 4] : [],
          pointRadius: 0,
          tension: 0.15,
        };
      }),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        title: titleOf("Gold price ($ per ounce)"),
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
        x: xScale(),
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
  charts.push(goldChart);

  // --- one chart per measure: dollars on the left, gold ounces right ---
  const measureCharts = [];
  Object.values(MEASURES).forEach((m) => {
    const canvas = document.getElementById(m.canvasId);
    if (!canvas) return;

    const usdSeries = {
      label: "Price in dollars",
      data: m.usd,
      borderColor: m.usdColor,
      backgroundColor: m.usdColor,
      borderWidth: 2.5,
      pointRadius: 0,
      tension: 0.15,
      yAxisID: "yUsd",
    };

    const chart = new Chart(canvas, {
      type: "line",
      data: { labels: years, datasets: [usdSeries, ...lensDatasets((key) => m.oz(key))] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            display: true,
            position: "bottom",
            labels: {
              color: () => tickColor(),
              usePointStyle: true,
              boxWidth: 12,
              boxHeight: 8,
              font: { size: 11 },
            },
          },
          title: titleOf(`${m.label}: dollars vs ounces of gold`),
          tooltip: {
            callbacks: {
              label(item) {
                const v = item.parsed.y;
                if (v == null) return null;
                return item.datasetIndex === 0
                  ? ` Price in dollars: ${m.fmtUsd(v)}`
                  : ` ${item.dataset.label}: ${m.fmtOz(v)} of gold`;
              },
            },
          },
        },
        scales: {
          x: xScale(),
          yUsd: {
            type: "linear",
            position: "left",
            beginAtZero: true,
            title: { display: true, text: "Price in dollars", color: tickColor },
            ticks: { color: tickColor, maxTicksLimit: 7, callback: m.usdTick },
            grid: { color: gridColor },
          },
          yOz: {
            type: "linear",
            position: "right",
            beginAtZero: true,
            title: { display: true, text: "Ounces of gold", color: tickColor },
            ticks: { color: tickColor, maxTicksLimit: 7, callback: m.ozTick },
            grid: { drawOnChartArea: false },
          },
        },
      },
    });
    charts.push(chart);
    measureCharts.push({ chart, m });
  });

  function refresh() {
    highlightLens(goldChart, 0);
    measureCharts.forEach(({ chart }) => highlightLens(chart, 1));
    updateButtons();
  }

  function makeButton(key, text) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.className = "fb-gr-btn" + (key === lens ? " fb-gr-btn-active" : "");
    b.dataset.group = "lens";
    b.dataset.key = key;
    b.addEventListener("click", () => {
      lens = key;
      refresh();
    });
    return b;
  }

  function buildControls() {
    const row = document.createElement("div");
    row.className = "fb-gr-row";
    const lab = document.createElement("span");
    lab.className = "fb-gr-label";
    lab.textContent = "Priced in";
    row.appendChild(lab);
    Object.entries(LENSES).forEach(([key, l]) => row.appendChild(makeButton(key, l.label)));
    controls.appendChild(row);
  }

  function updateButtons() {
    controls.querySelectorAll(".fb-gr-btn").forEach((b) => {
      b.classList.toggle("fb-gr-btn-active", b.dataset.key === lens);
    });
  }

  function applyChrome() {
    charts.forEach((chart) => {
      chart.options.scales.x.ticks.color = tickColor();
      chart.options.scales.x.grid.color = gridColor();
      Object.values(chart.options.scales).forEach((sc) => {
        if (!sc.title) return;
        sc.ticks.color = tickColor();
        sc.title.color = tickColor();
        if (sc.grid.color !== undefined && sc.grid.drawOnChartArea !== false) {
          sc.grid.color = gridColor();
        }
      });
      if (chart.options.plugins.legend.display) {
        chart.options.plugins.legend.labels.color = tickColor();
      }
      chart.update();
    });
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