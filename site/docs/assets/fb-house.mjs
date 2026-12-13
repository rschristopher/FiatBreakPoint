/* One house, and every paper claim that names it.
 * An illustration with the assumptions stated under the chart.
 * Not a measured house, and not the $69tn system total.
 *
 * The mortgage is sold into an MBS. That does not increase it, so it is
 * counted once. Repo reuses that same security. The swap and the CDS are
 * new contracts. Only the mortgage can be paid from the house.
 */
(async function () {
  const root = document.getElementById("fb-house");
  if (!root || typeof Chart === "undefined") return;

  const HOUSE = 100000;
  const LTV = 0.8;
  const HAIRCUT = 0.02;
  const REUSES = 3;
  const SLICE = 0.05;
  const CDS_TIMES = 20;

  const mortgage = HOUSE * LTV;
  const repos = [];
  let pledged = mortgage;
  for (let i = 0; i < REUSES; i++) {
    pledged = Math.round(pledged * (1 - HAIRCUT));
    repos.push(pledged);
  }
  const swap = mortgage;
  const slice = mortgage * SLICE;
  const cds = slice * CDS_TIMES;

  const layers = [
    { label: "Mortgage, sold as MBS", value: mortgage, color: "#78716c" },
    { label: "Pledged in repo", value: repos[0], color: "#57534e" },
    { label: "Repledged", value: repos[1], color: "#44403c" },
    { label: "Repledged again", value: repos[2], color: "#292524" },
    { label: "Rate swap", value: swap, color: "#1d4ed8" },
    { label: "CDS, the 5% slice sold 20 times", value: cds, color: "#7c3aed" },
  ];
  const total = layers.reduce((sum, layer) => sum + layer.value, 0);

  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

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
  headline.textContent =
    "One house, " +
    money.format(HOUSE) +
    ". Claims that name it: " +
    money.format(total) +
    ". It cannot be worth that.";
  root.appendChild(headline);

  const wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;height:300px";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "One house against the claims that name it");
  wrap.appendChild(canvas);
  root.appendChild(wrap);

  const note = document.createElement("p");
  note.style.cssText = "font-size:13px;margin:6px 0 0";
  note.textContent =
    "Illustration, not a measured house. Loan is 80% of the house. Selling it into an MBS does not increase it, so that " +
    money.format(mortgage) +
    " is counted once. Repo haircut 2%, reused 3 times. One rate swap at the mortgage balance. The referenced slice is 5% of the mortgage (" +
    money.format(slice) +
    "), and that risk is sold 20 times. Only the mortgage can be paid from the house. This is not $69 trillion. That figure is the whole credit-derivatives market.";
  root.appendChild(note);

  const houseBar = {
    label: "The house " + money.format(HOUSE),
    data: [HOUSE / 1000, 0],
    backgroundColor: "#16a34a",
    stack: "house",
  };
  const claimSets = layers.map((layer) => ({
    label: layer.label + " " + money.format(layer.value),
    data: [0, layer.value / 1000],
    backgroundColor: layer.color,
    stack: "claims",
  }));

  const chart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: ["The house", "Claims on it"],
      datasets: [houseBar, ...claimSets],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: tick, boxWidth: 12, font: { size: 11 } },
        },
        tooltip: {
          callbacks: {
            label(item) {
              const dollars = item.parsed.y * 1000;
              if (!dollars) return null;
              return item.dataset.label;
            },
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          ticks: { color: tick, font: { size: 12 } },
          grid: { display: false },
        },
        y: {
          stacked: true,
          min: 0,
          title: { display: true, text: "Thousands of dollars", color: tick, font: { size: 11 } },
          ticks: { color: tick, font: { size: 10 } },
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
