/* One parcel and one cup. The numbers are the example: claims on the
 * parcel, and the price of the same coffee, from 1971 to 2026.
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

  function money(n) {
    if (n >= 1e6) return "$" + (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.?0+$/, "") + " million";
    if (n >= 1000) return "$" + Math.round(n).toLocaleString("en-US");
    return "$" + n.toFixed(2);
  }

  function labeledBars(title, labels, values, color, format) {
    const h = document.createElement("p");
    h.style.cssText = "font-weight:600;margin:16px 0 4px";
    h.textContent = title;
    root.appendChild(h);
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;height:240px";
    const canvas = document.createElement("canvas");
    wrap.appendChild(canvas);
    root.appendChild(wrap);
    return new Chart(canvas, {
      type: "bar",
      data: {
        labels,
        datasets: [{ data: values, backgroundColor: color, borderWidth: 0 }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        layout: { padding: { top: 28 } },
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: tick }, grid: { display: false } },
          y: { display: false, min: 0, grace: "15%" },
        },
      },
      plugins: [
        {
          id: "barLabels",
          afterDatasetsDraw(chart) {
            const { ctx } = chart;
            const meta = chart.getDatasetMeta(0);
            ctx.save();
            ctx.fillStyle = isDark() ? "#eee" : "#111";
            ctx.font = "12px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";
            meta.data.forEach((bar, i) => {
              ctx.fillText(format(values[i]), bar.x, bar.y - 4);
            });
            ctx.restore();
          },
        },
      ],
    });
  }

  const claimsChart = labeledBars(
    "Claims on the same parcel",
    ["1971", "2005", "2026"],
    [25172, 5340000, 30490000],
    "#334155",
    money
  );
  const coffeeChart = labeledBars(
    "The same cup of coffee",
    ["1971", "2005", "2020", "2026"],
    [0.15, 1.85, 4.5, 8],
    "#b45309",
    (n) => (n === 8 ? "$6.50–$10" : "$" + n.toFixed(2))
  );

  const stack = document.createElement("div");
  stack.style.cssText = "font-size:14px;margin-top:12px";
  stack.innerHTML = [
    "<p style=\"margin:8px 0\"><strong>1971.</strong> $10,000 parcel. One local mortgage, $25,172 paid back over 30 years. No bundle. No pledge chain. Coffee $0.15.</p>",
    "<p style=\"margin:8px 0\"><strong>2005.</strong> Same parcel, $100,000. Mortgage bond $100,000. Pledged three times, $271,000. Company shares $1.5 million. Pension and stock loans $2.25 million. Contracts on the payments $1 million. Stack $5.34 million, 53 times the land. Coffee $1.85.</p>",
    "<p style=\"margin:8px 0\"><strong>2008 and 2020.</strong> The stack freezes. The Federal Reserve prints, buys the bonds, and saves the pledge market at full price. The claims do not burn. Coffee $4.50.</p>",
    "<p style=\"margin:8px 0\"><strong>2026.</strong> Same parcel, $500,000 in cheaper dollars. Loans $1.14 million. Mortgage bond $500,000. Pledge chain $1.35 million. Company shares $9 million. Pension and stock loans $13.5 million. Contracts $5 million. Stack $30.49 million, 3,049 times the 1971 land. Coffee $6.50 to $10.</p>",
  ].join("");
  root.appendChild(stack);

  function applyTheme() {
    for (const chart of [claimsChart, coffeeChart]) chart.update("none");
  }
  new MutationObserver(applyTheme).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-md-color-scheme"],
  });
})();
