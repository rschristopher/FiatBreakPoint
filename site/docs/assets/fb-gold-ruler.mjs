// Lord Jesus Christ, Son of God, have mercy on me, a sinner
/* Gold-as-measure charts.
 *
 * Two kinds of chart, both driven by one control: the gold lens.
 *
 *   The ruler: gold price in $/oz -- spot plus the 5Y, 10Y, and 15Y
 *              trailing moving averages.
 *   The measures: one chart per measure (median home, annual earnings,
 *              cup of coffee), each priced in gold under every lens at
 *              once.
 *
 * On every chart the selected lens is drawn in full color and thick;
 * the other three stay visible but dimmed, so switching the lens shows
 * what the choice changes. Default lens: 10Y moving average.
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

  // gold lenses: the divisor, and the lines drawn on every chart
  const LENSES = {
    spot: { label: "Spot", color: "#8a8a8a", dashed: true },
    ma5: { label: "5Y MA", color: "#c9a227", dashed: false },
    ma10: { label: "10Y MA", color: "#b8860b", dashed: false },
    ma15: { label: "15Y MA", color: "#7a590b", dashed: false },
  };
  let lens = "ma10";

  // the three measures. coffee_oz is stored in milli-ounces; the rest
  // are already ounces.
  const MEASURES = {
    home: {
      label: "Median home",
      canvasId: "fb-gold-home",
      oz: (l) => c[`home_oz_${l}`],
      fmt: (v) => `${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })} oz`,
      tick: (v) => `${v}`,
      axis: "Ounces of gold",
    },
    wage: {
      label: "Annual earnings",
      canvasId: "fb-gold-wage",
      oz: (l) => c[`wage_oz_${l}`],
      fmt: (v) => `${Number(v).toFixed(1)} oz`,
      tick: (v) => `${v}`,
      axis: "Ounces of gold",
    },
    coffee: {
      label: "Cup of coffee",
      canvasId: "fb-gold-coffee",
      oz: (l) => c[`coffee_oz_${l}`].map((v) => v / 1000),
      fmt: (v) => `${Number(v).toFixed(4)} oz`,
      tick: (v) => `${Number(v).toFixed(4)}`,
      axis: "Ounces of gold",
    },
  };

  // every chart draws all four lenses; highlightLens() picks which one
  // is drawn in full color.
  const charts = [];

  function lensDatasets(seriesFor) {
    return Object.entries(LENSES).map(([key, l]) => ({
      label: l.label,
      data: seriesFor(key),
      borderColor: l.color,
      backgroundColor: l.color,
      borderWidth: 1.25,
      borderDash: l.dashed ? [4, 4] : [],
      pointRadius: 0,
      tension: 0.15,
    }));
  }

  function highlightLens(chart) {
    chart.data.datasets.forEach((ds, i) => {
      const key = Object.keys(LENSES)[i];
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

  function baseOptions(titleText) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        title: titleText
          ? {
              display: true,
              text: titleText,
              color: () => (isDark() ? "#e8e8e8" : "#111"),
              font: { size: 14, weight: "bold" },
              padding: { top: 4, bottom: 10 },
            }
          : { display: false },
        tooltip: { callbacks: { label: () => null } },
      },
      scales: { x: xScale(), y: {} },
    };
  }

  // --- the ruler: gold price in dollars per ounce ---
  const goldChart = new Chart(canvasGold, {
    type: "line",
    data: {
      labels: years,
      datasets: lensDatasets((key) => c[`gold_${key}`]),
    },
    options: (() => {
      const o = baseOptions("Gold price ($ per ounce)");
      o.plugins.tooltip.callbacks.label = (item) => {
        const v = item.parsed.y;
        if (v == null) return null;
        return ` ${item.dataset.label}: $${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}/oz`;
      };
      o.scales.y = {
        type: "linear",
        beginAtZero: true,
        title: { display: true, text: "Gold price ($ per ounce)", color: tickColor },
        ticks: { color: tickColor, maxTicksLimit: 7, callback: (v) => `$${v}` },
        grid: { color: gridColor },
      };
      return o;
    })(),
  });
  charts.push(goldChart);

  // --- one chart per measure, priced in gold under every lens ---
  const measureCharts = [];
  Object.values(MEASURES).forEach((m) => {
    const canvas = document.getElementById(m.canvasId);
    if (!canvas) return;
    const chart = new Chart(canvas, {
      type: "line",
      data: {
        labels: years,
        datasets: lensDatasets((key) => m.oz(key)),
      },
      options: (() => {
        const o = baseOptions(`${m.label}, priced in gold`);
        o.plugins.tooltip.callbacks.label = (item) => {
          const v = item.parsed.y;
          if (v == null) return null;
          return ` ${item.dataset.label}: ${m.fmt(v)}`;
        };
        o.scales.y = {
          type: "linear",
          beginAtZero: true,
          title: { display: true, text: m.axis, color: tickColor },
          ticks: { color: tickColor, maxTicksLimit: 7, callback: m.tick },
          grid: { color: gridColor },
        };
        return o;
      })(),
    });
    charts.push(chart);
    measureCharts.push({ chart, m });
  });

  function refresh() {
    charts.forEach(highlightLens);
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
      chart.options.scales.y.ticks.color = tickColor();
      chart.options.scales.y.title.color = tickColor();
      chart.options.scales.y.grid.color = gridColor();
      if (chart.options.plugins.title.display) {
        chart.options.plugins.title.color = () => (isDark() ? "#e8e8e8" : "#111");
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