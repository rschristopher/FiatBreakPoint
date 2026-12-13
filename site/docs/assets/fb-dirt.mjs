/* Picture, not a measurement. One parcel, the claims stacked on it, and
 * the price of the same cup of coffee. Numbers are the illustration
 * specified for this section, not a series from the charts above.
 */
(async function () {
  const root = document.getElementById("fb-dirt");
  if (!root || typeof Chart === "undefined") return;

  const years = ["1971", "2005", "2026"];
  const land = [10000, 100000, 500000];
  const claims = [25172, 5340000, 30490000];
  const coffee = [
    { year: "1971", price: "$0.15" },
    { year: "2005", price: "$1.85" },
    { year: "2008 and 2020", price: "$4.50" },
    { year: "2026", price: "$6.50 to $10" },
  ];

  function isDark() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    if (scheme === "slate") return true;
    if (scheme === "default") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  const tick = () => (isDark() ? "#aaa" : "#333");
  const grid = () => (isDark() ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)");

  const headline = document.createElement("p");
  headline.style.cssText = "font-size:1.05rem;font-weight:600;margin:8px 0";
  headline.textContent = "Same parcel. Claims on it: $25,172, then $5.3 million, then $30.5 million.";
  root.appendChild(headline);

  const wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;height:280px";
  const canvas = document.createElement("canvas");
  wrap.appendChild(canvas);
  root.appendChild(wrap);

  const coffeeLine = document.createElement("p");
  coffeeLine.style.cssText = "font-size:14px;margin:8px 0 0";
  coffeeLine.textContent =
    "Same cup of coffee: " + coffee.map((c) => c.year + " " + c.price).join(". ") + ".";
  root.appendChild(coffeeLine);

  const note = document.createElement("p");
  note.style.cssText = "font-size:13px;margin:6px 0 0";
  note.textContent =
    "In 2008 and 2020 the stack froze. The Federal Reserve printed, bought the bonds, and saved the pledge market at full price, rather than let the paper burn. The dirt did not become more dirt. The coffee did not become more coffee.";
  root.appendChild(note);

  const chart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: years,
      datasets: [
        {
          label: "The land",
          data: land.map((n) => n / 1e6),
          backgroundColor: "#16a34a",
        },
        {
          label: "Paper claims on it",
          data: claims.map((n) => n / 1e6),
          backgroundColor: "#334155",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: { position: "bottom", labels: { color: tick, boxWidth: 12 } },
        tooltip: {
          callbacks: {
            label(item) {
              const dollars = item.parsed.y * 1e6;
              return item.dataset.label + " $" + Math.round(dollars).toLocaleString("en-US");
            },
          },
        },
      },
      scales: {
        x: { ticks: { color: tick }, grid: { display: false } },
        y: {
          min: 0,
          title: { display: true, text: "Millions of dollars", color: tick, font: { size: 11 } },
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
