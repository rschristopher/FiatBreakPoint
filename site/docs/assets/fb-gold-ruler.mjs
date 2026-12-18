/* Gold-as-measure interactive chart.
 *
 * Reads assets/data/gold_ruler.json. Every series is denominated in
 * ounces of gold -- the whole point of the page. The lens toggle
 * switches the denominator between the 5-year and 10-year trailing
 * moving averages of the gold price. Linear axis; the gold cycle is
 * part of the story, not noise to be log-compressed away.
 *
 *   Median home    MSPUS dollars / gold         -> oz
 *   Annual earnings AHE x 2080 dollars / gold   -> oz
 *   Coffee         CPI-coffee-anchored cup $ x 1000 / gold -> oz per 1000 cups
 *
 * Chart.js 4 is loaded by the page (cdn.jsdelivr.net/npm/chart.js@4).
 */
(async function () {
  const canvas = document.getElementById("fb-gold-ruler");
  if (!canvas || typeof Chart === "undefined") return;
  const controls = document.getElementById("fb-gold-controls");
  if (!controls) return;

  const res = await fetch(canvas.dataset.json);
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

  // metric -> series keys and presentation
  const METRICS = {
    home: {
      ma5: { label: "Median home", data: c.home_oz },
      ma10: { label: "Median home", data: c.home_oz10 },
      color: "#1f77b4",
      yTitle: "Ounces of gold per median home",
    },
    wage: {
      ma5: { label: "Annual earnings", data: c.wage_oz },
      ma10: { label: "Annual earnings", data: c.wage_oz10 },
      color: "#d62728",
      yTitle: "Ounces of gold per year of earnings",
    },
    coffee: {
      ma5: { label: "Coffee (per 1,000 cups)", data: c.coffee_oz },
      ma10: { label: "Coffee (per 1,000 cups)", data: c.coffee_oz10 },
      color: "#2ca02c",
      yTitle: "Ounces of gold per 1,000 cups",
    },
  };

  let metric = "home";
  let lens = "ma10"; // "ma5" | "ma10"

  const chart = new Chart(canvas, {
    type: "line",
    data: {
      labels: years,
      datasets: [
        {
          label: "Median home",
          data: c.home_oz10,
          borderColor: "#1f77b4",
          backgroundColor: "#1f77b4",
          borderWidth: 2.5,
          pointRadius: 0,
          tension: 0.15,
        },
        {
          label: "Gold 10Y MA ($/oz)",
          data: c.gold_ma10,
          borderColor: "#b8860b",
          backgroundColor: "#b8860b",
          borderWidth: 1.5,
          borderDash: [5, 4],
          pointRadius: 0,
          tension: 0.15,
          yAxisID: "yGold",
          hidden: true,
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
          labels: {
            color: tickColor,
            usePointStyle: true,
            boxWidth: 12,
            boxHeight: 8,
          },
        },
        tooltip: {
          callbacks: {
            label(item) {
              const v = item.parsed.y;
              if (v == null) return null;
              if (item.dataset.yAxisID === "yGold") {
                return ` Gold: $${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}/oz`;
              }
              const digits = metric === "coffee" ? 2 : 0;
              return ` ${Number(v).toLocaleString(undefined, { maximumFractionDigits: digits })} oz of gold`;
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
          title: { display: true, text: "Ounces of gold per median home", color: tickColor },
          ticks: { color: tickColor, maxTicksLimit: 8 },
          grid: { color: gridColor },
        },
        yGold: {
          type: "linear",
          display: false,
          position: "right",
          grid: { drawOnChartArea: false },
        },
      },
    },
  });

  function refresh() {
    const m = METRICS[metric];
    const ds0 = chart.data.datasets[0];
    const dsGold = chart.data.datasets[1];

    ds0.label = `${m[lens].label} in ${lens === "ma10" ? "10Y" : "5Y"}-MA gold`;
    ds0.data = m[lens].data;
    ds0.borderColor = m.color;
    ds0.backgroundColor = m.color;

    chart.options.scales.y.title.text = m.yTitle;

    // gold reference line follows the lens
    dsGold.data = lens === "ma10" ? c.gold_ma10 : c.gold_ma5;
    dsGold.label = lens === "ma10" ? "Gold 10Y MA ($/oz)" : "Gold 5Y MA ($/oz)";
    dsGold.yAxisID = "yGold";

    chart.update();
    updateButtons();
  }

  function makeButton(group, value, text, isActive) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.className = "fb-gr-btn" + (isActive ? " fb-gr-btn-active" : "");
    b.dataset.group = group;
    b.dataset.value = value;
    b.addEventListener("click", () => {
      if (group === "metric") metric = value;
      else if (group === "lens") lens = value;
      refresh();
    });
    return b;
  }

  function buildControls() {
    const mk = (group, opts, current) => {
      const row = document.createElement("div");
      row.className = "fb-gr-row";
      const lab = document.createElement("span");
      lab.className = "fb-gr-label";
      lab.textContent = opts.label;
      row.appendChild(lab);
      opts.values.forEach(([v, t]) =>
        row.appendChild(makeButton(group, v, t, v === current))
      );
      return row;
    };
    controls.appendChild(
      mk("metric", {
        label: "Measure",
        values: [
          ["home", "Median home"],
          ["wage", "Annual earnings"],
          ["coffee", "Coffee"],
        ],
      }, metric)
    );
    controls.appendChild(
      mk("lens", {
        label: "Gold lens",
        values: [
          ["ma10", "10Y moving avg"],
          ["ma5", "5Y moving avg"],
        ],
      }, lens)
    );
  }

  function updateButtons() {
    controls.querySelectorAll(".fb-gr-btn").forEach((b) => {
      const g = b.dataset.group;
      const v = b.dataset.value;
      const active =
        (g === "metric" && v === metric) || (g === "lens" && v === lens);
      b.classList.toggle("fb-gr-btn-active", active);
    });
  }

  function applyChrome() {
    chart.options.scales.x.ticks.color = tickColor();
    chart.options.scales.y.ticks.color = tickColor();
    chart.options.scales.y.title.color = tickColor();
    chart.options.scales.x.grid.color = gridColor();
    chart.options.scales.y.grid.color = gridColor();
    chart.options.plugins.legend.labels.color = tickColor();
    chart.update();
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