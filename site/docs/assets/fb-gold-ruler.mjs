/* Gold-as-measure interactive chart.
 *
 * Two panels, one story:
 *
 *   Top:    the ruler -- gold price in $/oz. Spot plus the 5Y, 10Y,
 *           and 15Y trailing moving averages. Toggle any combination.
 *   Bottom: the measures -- median home, annual earnings, coffee, each
 *           denominated in ounces of gold under the chosen lens.
 *
 * The bottom panel uses a log axis (the ounce ratios span an order of
 * magnitude); the top panel is linear dollars.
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

  // measures in ounces, per lens
  const MEASURES = {
    home: { label: "Median home (oz)", data: (lens) => c[`home_oz_${lens}`], color: "#1f77b4" },
    wage: { label: "Annual earnings (oz)", data: (lens) => c[`wage_oz_${lens}`], color: "#d62728" },
    coffee: { label: "Coffee, per 1,000 cups (oz)", data: (lens) => c[`coffee_oz_${lens}`], color: "#2ca02c" },
  };
  let measOn = { home: true, wage: true, coffee: true };
  // the lens the measure panel is divided by
  let lens = "ma10";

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
      datasets: Object.entries(MEASURES).map(([key, m]) => ({
        label: m.label,
        data: m.data(lens),
        borderColor: m.color,
        backgroundColor: m.color,
        borderWidth: key === "home" ? 2.5 : 2,
        pointRadius: 0,
        tension: 0.15,
        hidden: !measOn[key],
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
              const digits = item.datasetIndex === 2 ? 2 : 0;
              return ` ${item.dataset.label}: ${Number(v).toLocaleString(undefined, { maximumFractionDigits: digits })} oz`;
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
          type: "logarithmic",
          title: { display: true, text: "Ounces of gold (log scale)", color: tickColor },
          ticks: {
            color: tickColor,
            callback: (v) => {
              const allowed = [0.1, 0.5, 1, 5, 10, 50, 100, 500, 1000];
              return allowed.includes(v) ? String(v) : "";
            },
          },
          grid: { color: gridColor },
        },
      },
    },
  });

  function refresh() {
    // gold panel: visibility toggles
    Object.keys(LENSES).forEach((key, i) => {
      goldChart.setDatasetVisibility(i, goldOn[key]);
    });
    goldChart.update();

    // measure panel: redivide by the selected lens
    Object.entries(MEASURES).forEach(([key, m], i) => {
      measChart.data.datasets[i].data = m.data(lens);
      measChart.setDatasetVisibility(i, measOn[key]);
    });
    measChart.update();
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
    // gold lens row (applies to both panels)
    const lensRow = document.createElement("div");
    lensRow.className = "fb-gr-row";
    const lensLab = document.createElement("span");
    lensLab.className = "fb-gr-label";
    lensLab.textContent = "Measures in";
    lensRow.appendChild(lensLab);
    Object.entries(LENSES).forEach(([key, l]) => {
      lensRow.appendChild(
        makeButton(l.label, () => { lens = key; refresh(); }, lens === key, "lens")
      );
    });
    controls.appendChild(lensRow);

    // gold visibility row
    const goldRow = document.createElement("div");
    goldRow.className = "fb-gr-row";
    const goldLab = document.createElement("span");
    goldLab.className = "fb-gr-label";
    goldLab.textContent = "Gold lines";
    goldRow.appendChild(goldLab);
    Object.entries(LENSES).forEach(([key, l]) => {
      goldRow.appendChild(
        makeButton(l.label, () => { goldOn[key] = !goldOn[key]; refresh(); }, goldOn[key], `gold-${key}`)
      );
    });
    controls.appendChild(goldRow);

    // measure visibility row
    const measRow = document.createElement("div");
    measRow.className = "fb-gr-row";
    const measLab = document.createElement("span");
    measLab.className = "fb-gr-label";
    measLab.textContent = "Measures";
    measRow.appendChild(measLab);
    Object.entries(MEASURES).forEach(([key, m]) => {
      measRow.appendChild(
        makeButton(m.label.replace(" (oz)", ""), () => { measOn[key] = !measOn[key]; refresh(); }, measOn[key], `meas-${key}`)
      );
    });
    controls.appendChild(measRow);
  }

  function updateButtons() {
    controls.querySelectorAll(".fb-gr-btn").forEach((b) => {
      const g = b.dataset.group || "";
      let active;
      if (g === "lens") active = b.textContent.trim() === LENSES[lens].label;
      else if (g.startsWith("gold-")) active = goldOn[g.slice(5)];
      else if (g.startsWith("meas-")) active = measOn[g.slice(5)];
      else active = false;
      b.classList.toggle("fb-gr-btn-active", active);
    });
  }

  function applyChrome() {
    for (const ch of [goldChart, measChart]) {
      ch.options.scales.x.ticks.color = tickColor();
      ch.options.scales.y.ticks.color = tickColor();
      ch.options.scales.y.title.color = tickColor();
      ch.options.scales.x.grid.color = gridColor();
      ch.options.scales.y.grid.color = gridColor();
      ch.update();
    }
  }

  buildControls();
  updateButtons();

  new MutationObserver(applyChrome).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-md-color-scheme"],
  });
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyChrome);
  }
})();