/* Gold-as-measure interactive chart.
 *
 * Two panels, one story:
 *
 *   Top:    the ruler -- gold price in $/oz. Spot plus the 5Y, 10Y,
 *           and 15Y trailing moving averages. Toggle any combination.
 *   Bottom: ONE measure at a time, two axes, both starting at 100 on
 *           the left (first plotted year):
 *             - USD price (left axis, linear)
 *             - the same thing priced in ounces of gold under the
 *               selected lens (right axis, log)
 *           USD climbs; gold-ounces falls or swings. The divergence
 *           between the two lines is the debasement.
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

  // gold lenses: key -> {label, color, dashed}
  const LENSES = {
    spot: { label: "Spot", color: "#8a8a8a", dashed: true },
    ma5: { label: "5Y MA", color: "#c9a227", dashed: false },
    ma10: { label: "10Y MA", color: "#b8860b", dashed: false },
    ma15: { label: "15Y MA", color: "#7a590b", dashed: false },
  };
  let goldOn = { spot: true, ma5: true, ma10: true, ma15: true };
  let lens = "ma10";

  // measures: usd series + per-lens ounce series + scaling for the
  // ounce axis (coffee is per 1,000 cups)
  const MEASURES = {
    home: {
      label: "Median home",
      usd: c.home_usd,
      oz: (l) => c[`home_oz_${l}`],
      scale: 1,
      color: "#1f77b4",
    },
    wage: {
      label: "Annual earnings",
      usd: c.wage_usd,
      oz: (l) => c[`wage_oz_${l}`],
      scale: 1,
      color: "#d62728",
    },
    coffee: {
      label: "Coffee (per 1,000 cups)",
      usd: c.coffee_usd.map((v) => v * 1000),
      oz: (l) => c[`coffee_oz_${l}`],
      scale: 1,
      color: "#2ca02c",
    },
  };
  let measure = "home";

  // --- helpers: rebase a series to 100 at its first non-null point ---
  function rebase(series) {
    const first = series.find((v) => v != null && v > 0);
    if (first == null) return series.map(() => null);
    return series.map((v) => (v == null || v <= 0 ? null : (v / first) * 100));
  }

  // first year where BOTH the usd and the chosen oz series exist
  function firstCommonIndex(m) {
    for (let i = 0; i < years.length; i++) {
      if (m.usd[i] != null && m.oz(lens)[i] != null && m.usd[i] > 0 && m.oz(lens)[i] > 0) {
        return i;
      }
    }
    return 0;
  }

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
        hidden: !goldOn[key],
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

  const measChart = new Chart(canvasMeas, {
    type: "line",
    data: {
      labels: years,
      datasets: [
        {
          label: "USD price (indexed, start = 100)",
          data: [],
          borderColor: "#1f77b4",
          backgroundColor: "#1f77b4",
          borderWidth: 2.5,
          pointRadius: 0,
          tension: 0.15,
          yAxisID: "yUsd",
        },
        {
          label: "Priced in gold (indexed, start = 100)",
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
                if (v == null) return null;
                return ` ${m.label}: $${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
              }
              const v = m.oz(lens)[i];
              if (v == null) return null;
              const digits = measure === "coffee" ? 2 : 0;
              return ` ${v.toLocaleString(undefined, { maximumFractionDigits: digits })} oz of gold`;
            },
          },
        },
      },
      scales: {
        x: {
          ticks: { maxTicksLimit: 10, autoSkip: true, color: tickColor },
          grid: { color: gridColor },
        },
        yUsd: {
          type: "linear",
          position: "left",
          title: { display: true, text: "USD price (indexed, start = 100)", color: tickColor },
          ticks: { color: tickColor, maxTicksLimit: 7 },
          grid: { color: gridColor },
        },
        yOz: {
          type: "logarithmic",
          position: "right",
          title: { display: true, text: "Ounces of gold (indexed, start = 100)", color: tickColor },
          ticks: {
            color: tickColor,
            callback: (v) => {
              const allowed = [10, 20, 50, 100, 200, 500, 1000, 2000];
              return allowed.includes(v) ? String(v) : "";
            },
          },
          grid: { drawOnChartArea: false },
        },
      },
    },
  });

  function refreshMeasurePanel() {
    const m = MEASURES[measure];
    const start = firstCommonIndex(m);
    const usdIndexed = rebase(m.usd.slice(start));
    const ozIndexed = rebase(m.oz(lens).slice(start));
    measChart.data.labels = years.slice(start);
    measChart.data.datasets[0].data = usdIndexed;
    measChart.data.datasets[0].borderColor = m.color;
    measChart.data.datasets[0].backgroundColor = m.color;
    measChart.data.datasets[1].data = ozIndexed;
    measChart.update();
  }

  function refresh() {
    Object.keys(LENSES).forEach((key, i) => {
      goldChart.setDatasetVisibility(i, goldOn[key]);
    });
    goldChart.update();
    refreshMeasurePanel();
    updateButtons();
  }

  function makeButton(label, onClick, isActive, group) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.className = "fb-gr-btn" + (isActive ? " fb-gr-btn-active" : "");
    if (group) b.dataset.group = group;
    b.addEventListener("click", onClick);
    return b;
  }

  function buildControls() {
    // store the display key on each button so updateButtons() never
    // has to reverse-engineer it from the label
    const mkBtn = (group, key, text, onClick, active) => {
      const b = makeButton(text, onClick, active, group);
      b.dataset.key = key;
      return b;
    };
    const addRow = (labelText, group, entries, isActive, onClick) => {
      const row = document.createElement("div");
      row.className = "fb-gr-row";
      const lab = document.createElement("span");
      lab.className = "fb-gr-label";
      lab.textContent = labelText;
      row.appendChild(lab);
      entries.forEach(([key, text]) => row.appendChild(mkBtn(group, key, text, () => { onClick(key); refresh(); }, isActive(key))));
      controls.appendChild(row);
    };

    addRow("Measure", "measure", Object.entries(MEASURES).map(([k, m]) => [k, m.label.replace(" (per 1,000 cups)", "")]), (k) => measure === k, (k) => { measure = k; });
    addRow("Priced in", "lens", Object.entries(LENSES).map(([k, l]) => [k, l.label]), (k) => lens === k, (k) => { lens = k; });
    addRow("Gold lines", "gold", Object.entries(LENSES).map(([k, l]) => [k, l.label]), (k) => goldOn[k], (k) => { goldOn[k] = !goldOn[k]; });
  }

  function updateButtons() {
    controls.querySelectorAll(".fb-gr-btn").forEach((b) => {
      const g = b.dataset.group || "";
      const key = b.dataset.key;
      let active = false;
      if (g === "measure") active = key === measure;
      else if (g === "lens") active = key === lens;
      else if (g === "gold") active = goldOn[key];
      b.classList.toggle("fb-gr-btn-active", active);
    });
  }

  function applyChrome() {
    for (const ch of [goldChart, measChart]) {
      ch.options.scales.x.ticks.color = tickColor();
      ch.options.scales.y.ticks.color = tickColor();
      ch.options.scales.x.grid.color = gridColor();
      ch.update();
    }
    measChart.options.scales.yUsd.title.color = tickColor();
    measChart.options.scales.yUsd.ticks.color = tickColor();
    measChart.options.scales.yUsd.grid.color = gridColor();
    measChart.options.scales.yOz.title.color = tickColor();
    measChart.options.scales.yOz.ticks.color = tickColor();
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