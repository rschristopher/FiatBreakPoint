/* Gold-as-measure interactive chart.
 *
 * Reads assets/data/gold_ruler.json. Three metrics, two lenses:
 *
 *   metric:  Median home (MSPUS) / Annual earnings (AHE x 2080) / Coffee (CPI)
 *   lens:    5Y trailing MA gold  |  spot gold
 *
 * Home and wages are priced in ounces of gold under the chosen lens.
 * Coffee is CPI-relative (1971 = 1); the gold panel is not drawn for
 * coffee because a CPI basket has no single dollar price to convert.
 * Log scale on by default: the 1980-2000 gold bear market spans a
 * factor of four on every series and a linear axis flattens the
 * 2010s structure.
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

  // metric -> { labelMA, labelSpot, maSeries, spotSeries, unit }
  const METRICS = {
    home: {
      label: "Median home",
      ma: { label: "Median home in 5Y-MA gold oz", data: c.home_oz },
      spot: { label: "Median home in spot gold oz", data: c.home_oz_spot },
      unit: "oz of gold",
    },
    wage: {
      label: "Annual earnings",
      ma: { label: "Annual earnings in 5Y-MA gold oz", data: c.wage_oz },
      spot: { label: "Annual earnings in spot gold oz", data: c.wage_oz_spot },
      unit: "oz of gold",
    },
    coffee: {
      label: "Coffee (CPI, 1971 = 1)",
      ma: null,
      spot: null,
      unit: "x 1971 CPI",
      data: c.coffee_rel,
    },
  };

  let metric = "home";
  let lens = "ma"; // "ma" | "spot"
  let logScale = true;

  const chart = new Chart(canvas, {
    type: "line",
    data: {
      labels: years,
      datasets: [
        {
          label: "Median home in 5Y-MA gold oz",
          data: c.home_oz,
          borderColor: "#1f77b4",
          backgroundColor: "#1f77b4",
          borderWidth: 2.5,
          pointRadius: 0,
          tension: 0.15,
        },
        {
          label: "Gold 5Y MA ($/oz)",
          data: c.gold_ma5,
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
              const m = METRICS[metric];
              const v = item.parsed.y;
              if (v == null) return null;
              if (item.dataset.yAxisID === "yGold") {
                return ` Gold: $${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}/oz`;
              }
              if (metric === "coffee") {
                return ` ${m.label}: ${v.toFixed(2)}x`;
              }
              return ` ${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })} oz of gold`;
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
          title: { display: true, text: "Ounces of gold", color: tickColor },
          ticks: {
            color: tickColor,
            callback: (v) => {
              const allowed = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
              return allowed.includes(v) ? String(v) : "";
            },
          },
          grid: { color: gridColor },
        },
        yGold: {
          type: "logarithmic",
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

    if (metric === "coffee") {
      ds0.label = m.label;
      ds0.data = m.data;
      ds0.borderColor = "#2ca02c";
      ds0.backgroundColor = "#2ca02c";
      chart.options.scales.y.title.text = "x 1971 CPI";
      chart.options.scales.y.type = "linear";
      chart.options.scales.y.ticks.callback = (v) => `${v}x`;
      chart.options.scales.y.min = 0;
    } else {
      const sel = m[lens];
      ds0.label = sel.label;
      ds0.data = sel.data;
      ds0.borderColor = metric === "home" ? "#1f77b4" : "#d62728";
      ds0.backgroundColor = ds0.borderColor;
      chart.options.scales.y.title.text = "Ounces of gold";
      chart.options.scales.y.type = logScale ? "logarithmic" : "linear";
      chart.options.scales.y.min = logScale ? undefined : 0;
      chart.options.scales.y.ticks.callback = (v) => {
        if (!logScale) return String(v);
        const allowed = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
        return allowed.includes(v) ? String(v) : "";
      };
    }

    // gold reference line follows the lens
    dsGold.data = lens === "spot" ? c.gold_spot : c.gold_ma5;
    dsGold.label = lens === "spot" ? "Gold spot ($/oz)" : "Gold 5Y MA ($/oz)";
    dsGold.yAxisID = "yGold";

    chart.update();
    updateButtons();
  }

  function makeButton(group, value, text, isActive) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.className =
      "fb-gr-btn" + (isActive ? " fb-gr-btn-active" : "");
    b.dataset.group = group;
    b.dataset.value = value;
    b.addEventListener("click", () => {
      if (group === "metric") metric = value;
      else if (group === "lens") lens = value;
      else if (group === "scale") logScale = value === "log";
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
          ["coffee", "Coffee (CPI)"],
        ],
      }, metric)
    );
    controls.appendChild(
      mk("lens", {
        label: "Gold lens",
        values: [
          ["ma", "5Y moving avg"],
          ["spot", "Spot"],
        ],
      }, lens)
    );
    controls.appendChild(
      mk("scale", {
        label: "Scale",
        values: [
          ["log", "Log"],
          ["lin", "Linear"],
        ],
      }, logScale ? "log" : "lin")
    );
  }

  function updateButtons() {
    controls.querySelectorAll(".fb-gr-btn").forEach((b) => {
      const g = b.dataset.group;
      const v = b.dataset.value;
      const active =
        (g === "metric" && v === metric) ||
        (g === "lens" && v === lens && metric !== "coffee") ||
        (g === "scale" && v === (logScale ? "log" : "lin") && metric !== "coffee");
      b.classList.toggle("fb-gr-btn-active", active);
      // lens/scale controls do not apply to coffee
      if (g !== "metric" && metric === "coffee") b.disabled = true;
      else b.disabled = false;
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