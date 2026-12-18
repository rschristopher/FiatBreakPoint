/* Gold-as-measure interactive chart.
 *
 * The page's claim is that the dollar is a shrinking ruler. This chart
 * shows the ruler itself: the gold price that converts everything, as
 * a line on a dollars-per-ounce axis. Toggle the lens between the
 * 10-year and 5-year trailing moving average, or spot.
 *
 * Below the ruler: a small readout converts each measure into "what
 * the ruler says" -- median home, annual earnings, coffee -- so the
 * ratio is visible without a second, confusing axis.
 *
 * Chart.js 4 is loaded by the page (cdn.jsdelivr.net/npm/chart.js@4).
 */
(async function () {
  const canvas = document.getElementById("fb-gold-ruler");
  if (!canvas || typeof Chart === "undefined") return;
  const controls = document.getElementById("fb-gold-controls");
  const readout = document.getElementById("fb-gold-readout");
  if (!controls || !readout) return;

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

  // The ruler: gold price in $/oz for each lens.
  const RULERS = {
    ma10: { label: "Gold, 10-year moving average", data: c.gold_ma10 },
    ma5: { label: "Gold, 5-year moving average", data: c.gold_ma5 },
    spot: { label: "Gold, spot", data: c.gold_spot },
  };

  // Measure -> the ounce series (per lens) and how to phrase the readout.
  const MEASURES = {
    home: {
      label: "Median home",
      ma10: c.home_oz10,
      ma5: c.home_oz,
      spot: c.home_oz_spot,
      phrase: (oz) => `${Math.round(oz).toLocaleString()} oz of gold`,
      usdKey: "home_usd",
    },
    wage: {
      label: "Annual earnings",
      ma10: c.wage_oz10,
      ma5: c.wage_oz,
      spot: c.wage_oz_spot,
      phrase: (oz) => `${Math.round(oz).toLocaleString()} oz of gold`,
      usdKey: "wage_usd",
    },
    coffee: {
      label: "Coffee (per 1,000 cups)",
      ma10: c.coffee_oz10,
      ma5: c.coffee_oz,
      spot: c.coffee_oz_spot,
      phrase: (oz) => `${oz.toFixed(2)} oz of gold`,
      usdKey: null,
    },
  };

  let lens = "ma10";
  let measure = "home";

  const GOLD = "#b8860b";

  const chart = new Chart(canvas, {
    type: "line",
    data: {
      labels: years,
      datasets: [
        {
          label: "Gold, 10-year moving average",
          data: c.gold_ma10,
          borderColor: GOLD,
          backgroundColor: GOLD,
          borderWidth: 3,
          pointRadius: 0,
          tension: 0.15,
          fill: false,
        },
      ],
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
              return ` ${RULERS[lens].label}: $${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}/oz`;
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
          ticks: { color: tickColor, maxTicksLimit: 8, callback: (v) => `$${v}` },
          grid: { color: gridColor },
        },
      },
    },
  });

  function updateReadout() {
    const m = MEASURES[measure];
    const ozSeries = m[lens];
    const idx = years.length - 1;
    const oz = ozSeries[idx];
    let html = `<strong>${m.label}</strong> is worth <strong>${m.phrase(oz)}</strong> at the current ${RULERS[lens].label.toLowerCase()} ($${Math.round(RULERS[lens].data[idx]).toLocaleString()}/oz).`;
    if (m.usdKey && c[m.usdKey]) {
      html += ` That is $${Math.round(c[m.usdKey][idx]).toLocaleString()} in today's dollars.`;
    }
    readout.innerHTML = html;
  }

  function refresh() {
    chart.data.datasets[0].data = RULERS[lens].data;
    chart.data.datasets[0].label = RULERS[lens].label;
    chart.update();
    updateReadout();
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
      if (group === "lens") lens = value;
      else if (group === "measure") measure = value;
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
      mk("lens", {
        label: "Gold lens",
        values: [
          ["ma10", "10Y moving avg"],
          ["ma5", "5Y moving avg"],
          ["spot", "Spot"],
        ],
      }, lens)
    );
    controls.appendChild(
      mk("measure", {
        label: "Readout",
        values: [
          ["home", "Median home"],
          ["wage", "Annual earnings"],
          ["coffee", "Coffee"],
        ],
      }, measure)
    );
  }

  function updateButtons() {
    controls.querySelectorAll(".fb-gr-btn").forEach((b) => {
      const g = b.dataset.group;
      const v = b.dataset.value;
      const active =
        (g === "lens" && v === lens) || (g === "measure" && v === measure);
      b.classList.toggle("fb-gr-btn-active", active);
    });
  }

  function applyChrome() {
    chart.options.scales.x.ticks.color = tickColor();
    chart.options.scales.y.ticks.color = tickColor();
    chart.options.scales.y.title.color = tickColor();
    chart.options.scales.x.grid.color = gridColor();
    chart.options.scales.y.grid.color = gridColor();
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