/* One parcel, followed from 1971. Claims are counted in 1971 parcels so
 * the first year is visible and the later years show the multiplication.
 * The cup is counted in 1971 cups, on its own chart, so a 50-fold rise
 * in the price of coffee is not crushed by the claims.
 */
(async function () {
  const root = document.getElementById("fb-dirt");
  if (!root || typeof Chart === "undefined") return;

  function isDark() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    if (scheme === "slate") return true;
    if (scheme === "default") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  const tick = () => (isDark() ? "#aaa" : "#333");
  const grid = () => (isDark() ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)");

  const layers = [
    { label: "Loan", color: "#78716c", y1971: 2.5, y2005: 0, y2026: 114 },
    { label: "Mortgage bond", color: "#a8a29e", y2005: 10, y2026: 50 },
    { label: "Pledged again", color: "#57534e", y2005: 27, y2026: 135 },
    { label: "Company shares", color: "#1d4ed8", y2005: 150, y2026: 900 },
    { label: "Retirement loans", color: "#7c3aed", y2005: 225, y2026: 1350 },
    { label: "Contracts", color: "#b45309", y2005: 100, y2026: 500 },
  ];

  function frame(title) {
    const h = document.createElement("p");
    h.style.cssText = "font-weight:600;margin:14px 0 4px";
    h.textContent = title;
    root.appendChild(h);
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;height:260px";
    const canvas = document.createElement("canvas");
    wrap.appendChild(canvas);
    root.appendChild(wrap);
    return canvas;
  }

  const claimsCanvas = frame("Claims on one parcel, in 1971 parcels");
  const coffeeCanvas = frame("The same cup, in 1971 cups");

  const claimsChart = new Chart(claimsCanvas, {
    type: "bar",
    data: {
      labels: ["1971", "2005", "2026"],
      datasets: [
        ...layers.map((layer) => ({
          label: layer.label,
          data: [layer.y1971 || 0, layer.y2005, layer.y2026],
          backgroundColor: layer.color,
          stack: "s",
        })),
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: { position: "bottom", labels: { color: tick, boxWidth: 12, font: { size: 11 } } },
        tooltip: {
          callbacks: {
            label(item) {
              if (!item.parsed.y) return null;
              return item.dataset.label + ": " + item.parsed.y + "×";
            },
          },
        },
      },
      scales: {
        x: { stacked: true, ticks: { color: tick }, grid: { display: false } },
        y: {
          stacked: true,
          min: 0,
          title: { display: true, text: "Times the 1971 parcel", color: tick, font: { size: 11 } },
          ticks: { color: tick },
          grid: { color: grid },
        },
      },
    },
    plugins: [
      {
        id: "totals",
        afterDatasetsDraw(chart) {
          const totals = ["2.5×", "512×", "3,049×"];
          const { ctx } = chart;
          ctx.save();
          ctx.fillStyle = isDark() ? "#eee" : "#111";
          ctx.font = "12px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          chart.data.labels.forEach((_, i) => {
            let top = null;
            chart.data.datasets.forEach((_, d) => {
              const bar = chart.getDatasetMeta(d).data[i];
              if (bar && (top === null || bar.y < top)) top = bar.y;
            });
            if (top !== null) ctx.fillText(totals[i], chart.getDatasetMeta(0).data[i].x, top - 4);
          });
          ctx.restore();
        },
      },
    ],
  });

  const coffeeChart = new Chart(coffeeCanvas, {
    type: "bar",
    data: {
      labels: ["1971", "2005", "2020", "2026"],
      datasets: [
        {
          label: "Coffee",
          data: [1, 12, 30, 50],
          backgroundColor: "#b45309",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label(item) {
              const prices = ["$0.15", "$1.85", "$4.50", "$6.50 to $10"];
              return prices[item.dataIndex] + "  (" + item.parsed.y + "×)";
            },
          },
        },
      },
      scales: {
        x: { ticks: { color: tick }, grid: { display: false } },
        y: {
          min: 0,
          title: { display: true, text: "Times the 1971 cup", color: tick, font: { size: 11 } },
          ticks: { color: tick },
          grid: { color: grid },
        },
      },
    },
  });

  const note = document.createElement("p");
  note.style.cssText = "font-size:14px;margin:12px 0 0";
  note.textContent =
    "In 2008 and 2020 the stack froze. It was bought and saved, not allowed to fail. That is why a larger stack could be written on the same dirt, and why the cup costs more dollars.";
  root.appendChild(note);

  function applyTheme() {
    for (const chart of [claimsChart, coffeeChart]) {
      chart.options.scales.x.ticks.color = tick();
      chart.options.scales.y.ticks.color = tick();
      chart.options.scales.y.title.color = tick();
      chart.options.scales.y.grid.color = grid();
      if (chart.options.plugins.legend) chart.options.plugins.legend.labels.color = tick();
      chart.update("none");
    }
  }
  new MutationObserver(applyTheme).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-md-color-scheme"],
  });
})();
