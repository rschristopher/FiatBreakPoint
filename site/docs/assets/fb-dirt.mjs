/* One parcel. Each year has its own scale, so the layers of the stack
 * can be seen. The country charts are the same pile, measured for everyone.
 */
(async function () {
  const root = document.getElementById("fb-dirt");
  if (!root || typeof Chart === "undefined") return;

  const layers = [
    { key: "loan", label: "Loan", color: "#78716c" },
    { key: "bond", label: "Mortgage bond", color: "#57534e" },
    { key: "pledge", label: "Pledged again", color: "#44403c" },
    { key: "shares", label: "Company shares", color: "#1d4ed8" },
    { key: "pension", label: "Pension and stock loans", color: "#7c3aed" },
    { key: "contracts", label: "Contracts on the payments", color: "#b45309" },
  ];

  const years = [
    {
      title: "1971",
      land: 10000,
      coffee: "$0.15",
      claims: { loan: 25172 },
      note: "One local loan. Paid back over 30 years. No bundle. No pledge chain.",
    },
    {
      title: "2005",
      land: 100000,
      coffee: "$1.85",
      claims: { bond: 100000, pledge: 271000, shares: 1500000, pension: 2250000, contracts: 1000000 },
      note: "The same parcel, repriced. The stack is 51 times this land.",
    },
    {
      title: "2026",
      land: 500000,
      coffee: "$6.50 to $10",
      claims: { loan: 1140000, bond: 500000, pledge: 1350000, shares: 9000000, pension: 13500000, contracts: 5000000 },
      note: "The same parcel, in cheaper dollars. 3,049 times the 1971 land.",
    },
  ];

  function isDark() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    if (scheme === "slate") return true;
    if (scheme === "default") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  const tick = () => (isDark() ? "#aaa" : "#333");
  const grid = () => (isDark() ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)");
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  const legend = document.createElement("p");
  legend.style.cssText = "font-size:13px;margin:8px 0";
  legend.innerHTML =
    '<span style="color:#16a34a">■</span> The land ' +
    layers.map((layer) => '<span style="color:' + layer.color + '">■</span> ' + layer.label).join(" ");
  root.appendChild(legend);

  const charts = [];

  function panel(year) {
    const stack = layers.reduce((sum, layer) => sum + (year.claims[layer.key] || 0), 0);
    const h = document.createElement("p");
    h.style.cssText = "font-weight:600;margin:14px 0 2px";
    h.textContent = year.title + ". Land " + money.format(year.land) + ". Claims " + money.format(stack) + ". Coffee " + year.coffee + ".";
    root.appendChild(h);

    const wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;height:220px";
    const canvas = document.createElement("canvas");
    wrap.appendChild(canvas);
    root.appendChild(wrap);

    const cap = document.createElement("p");
    cap.style.cssText = "font-size:13px;margin:2px 0 0";
    cap.textContent = year.note;
    root.appendChild(cap);

    const datasets = [
      {
        label: "The land",
        data: [year.land, 0],
        backgroundColor: "#16a34a",
        stack: "land",
      },
      ...layers.map((layer) => ({
        label: layer.label,
        data: [0, year.claims[layer.key] || 0],
        backgroundColor: layer.color,
        stack: "claims",
      })),
    ];

    charts.push(
      new Chart(canvas, {
        type: "bar",
        data: { labels: ["The land", "Claims on it"], datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { stacked: true, ticks: { color: tick }, grid: { display: false } },
            y: {
              stacked: true,
              min: 0,
              ticks: {
                color: tick,
                font: { size: 10 },
                callback(v) {
                  if (v >= 1e6) return "$" + (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + "M";
                  if (v >= 1e3) return "$" + Math.round(v / 1e3) + "k";
                  return "$" + v;
                },
              },
              grid: { color: grid },
            },
          },
        },
      })
    );
  }

  panel(years[0]);
  panel(years[1]);

  const rescue = document.createElement("p");
  rescue.style.cssText = "margin:14px 0 0";
  rescue.textContent =
    "2008 and 2020. That stack froze. The Federal Reserve printed, bought the bonds, and saved the pledge market at full price, rather than let the claims burn. The same cup of coffee: $4.50.";
  root.appendChild(rescue);

  panel(years[2]);

  const close = document.createElement("p");
  close.style.cssText = "margin:12px 0 0";
  close.textContent =
    "The parcel did not become more land. The coffee did not become more coffee. The claims did. The country charts above are this pile, counted for everyone. The coffee is where the new dollars went.";
  root.appendChild(close);

  function applyTheme() {
    for (const chart of charts) {
      chart.options.scales.x.ticks.color = tick();
      chart.options.scales.y.ticks.color = tick();
      chart.options.scales.y.grid.color = grid();
      chart.update("none");
    }
  }
  new MutationObserver(applyTheme).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-md-color-scheme"],
  });
})();
