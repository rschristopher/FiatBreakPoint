/* The 29x, on one dollar of output. Latest BIS notional / GDP, by contract.
 * This is the ratio on the two-economies chart, not a house.
 */
(async function () {
  const root = document.getElementById("fb-one-dollar");
  if (!root || typeof Chart === "undefined") return;

  const res = await fetch(root.dataset.json);
  const d = await res.json();
  let i = d.dates.length - 1;
  while (i >= 0 && d.bis_notional_tn[i] == null) i--;
  if (i < 0) return;

  const gdp = d.gdp_tn[i];
  const parts = [
    { label: "Interest rate", key: "bis_ir_tn", color: "#1e293b" },
    { label: "Foreign exchange", key: "bis_fx_tn", color: "#334155" },
    { label: "Equity-linked", key: "bis_equity_tn", color: "#475569" },
    { label: "Credit derivatives", key: "bis_credit_tn", color: "#64748b" },
    { label: "Commodities", key: "bis_commodity_tn", color: "#94a3b8" },
    { label: "Other", key: "bis_other_tn", color: "#cbd5e1" },
  ].map((p) => ({ ...p, per: d[p.key][i] / gdp }));
  const total = d.bis_notional_tn[i] / gdp;

  function isDark() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    if (scheme === "slate") return true;
    if (scheme === "default") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  const tick = () => (isDark() ? "#aaa" : "#333");
  const grid = () => (isDark() ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)");
  const money = (x) => "$" + x.toFixed(x >= 10 ? 0 : 1);

  const headline = document.createElement("p");
  headline.style.cssText = "font-size:1.05rem;font-weight:600;margin:8px 0";
  headline.textContent =
    "$1 of output. $" + total.toFixed(0) + " of contract face value. " + d.dates[i].slice(0, 7) + ".";
  root.appendChild(headline);

  const wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;height:280px";
  const canvas = document.createElement("canvas");
  wrap.appendChild(canvas);
  root.appendChild(wrap);

  const datasets = [
    {
      label: "One year of output $1",
      data: [1, 0],
      backgroundColor: "#16a34a",
      stack: "out",
    },
    ...parts.map((p) => ({
      label: p.label + " " + money(p.per),
      data: [0, Math.round(p.per * 100) / 100],
      backgroundColor: p.color,
      stack: "paper",
    })),
  ];

  const chart = new Chart(canvas, {
    type: "bar",
    data: { labels: ["Output", "Contract face value"], datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: tick, boxWidth: 12, font: { size: 11 } },
        },
      },
      scales: {
        x: { stacked: true, ticks: { color: tick }, grid: { display: false } },
        y: {
          stacked: true,
          min: 0,
          title: { display: true, text: "Dollars per $1 of output", color: tick, font: { size: 11 } },
          ticks: { color: tick },
          grid: { color: grid },
        },
      },
    },
  });

  function applyTheme() {
    chart.options.plugins.legend.labels.color = tick();
    chart.options.scales.x.ticks.color = tick();
    chart.options.scales.y.ticks.color = tick();
    chart.options.scales.y.title.color = tick();
    chart.options.scales.y.grid.color = grid();
    chart.update("none");
  }
  new MutationObserver(applyTheme).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-md-color-scheme"],
  });
})();
