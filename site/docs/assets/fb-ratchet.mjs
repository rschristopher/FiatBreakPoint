/* Claims per dollar of annual output. Two panels, two scales.
 * Debt claims and derivative notional are not the same object, and notional
 * is an order of magnitude larger. One axis would hide the debt series.
 * Neither series is a one-way ratchet. The caption on the page says so.
 */
(async function () {
  const root = document.getElementById("fb-ratchet");
  if (!root || typeof Chart === "undefined") return;

  const res = await fetch(root.dataset.json);
  const d = await res.json();

  function isDark() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    if (scheme === "slate") return true;
    if (scheme === "default") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  const tick = () => (isDark() ? "#aaa" : "#333");
  const grid = () => (isDark() ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)");
  const ink = () => (isDark() ? "#e5e5e5" : "#1e293b");

  function pairs(key) {
    const dates = [];
    const vals = [];
    d.dates.forEach((dt, i) => {
      const g = d.gdp_tn[i];
      const v = d[key][i];
      if (g && v != null && v > 0) {
        dates.push(dt);
        vals.push(Math.round((v / g) * 100) / 100);
      }
    });
    return { dates, vals };
  }

  function snap(dates, iso) {
    const t = Date.parse(iso);
    let best = 0;
    let bestAbs = Infinity;
    dates.forEach((dt, i) => {
      const a = Math.abs(Date.parse(dt) - t);
      if (a < bestAbs) {
        bestAbs = a;
        best = i;
      }
    });
    return best;
  }

  function markers(dates, events) {
    return {
      id: "markers",
      afterDraw(chart) {
        const { ctx, chartArea, scales } = chart;
        if (!chartArea) return;
        ctx.save();
        for (const ev of events) {
          const x = scales.x.getPixelForValue(snap(dates, ev.date));
          if (x < chartArea.left || x > chartArea.right) continue;
          ctx.strokeStyle = isDark() ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.4)";
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(x, chartArea.top);
          ctx.lineTo(x, chartArea.bottom);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = isDark() ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.75)";
          ctx.font = "11px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          ctx.fillText(ev.label, x, chartArea.top - 2);
        }
        ctx.restore();
      },
    };
  }

  function panel(title, series, events) {
    const h = document.createElement("p");
    h.style.cssText = "font-weight:600;margin:12px 0 2px";
    h.textContent = title;
    root.appendChild(h);
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;height:200px";
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-label", title);
    wrap.appendChild(canvas);
    root.appendChild(wrap);
    return new Chart(canvas, {
      type: "line",
      data: {
        labels: series.dates,
        datasets: [
          {
            data: series.vals,
            borderColor: ink(),
            backgroundColor: isDark() ? "rgba(229,229,229,0.12)" : "rgba(30,41,59,0.08)",
            fill: true,
            pointRadius: 0,
            borderWidth: 1.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 16 } },
        animation: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            ticks: { maxTicksLimit: 6, color: tick(), font: { size: 10 } },
            grid: { color: grid() },
          },
          y: {
            min: 0,
            title: {
              display: true,
              text: "Per dollar of a year of making things",
              color: tick(),
              font: { size: 11 },
            },
            ticks: { color: tick(), font: { size: 10 } },
            grid: { color: grid() },
          },
        },
      },
      plugins: [markers(series.dates, events)],
    });
  }

  const debt = pairs("credit_tn");
  const notion = pairs("bis_notional_tn");
  const charts = [
    panel("Loans and bonds", debt, [
      { date: "1971-08-15", label: "1971" },
      { date: "2008-09-15", label: "2008" },
      { date: "2020-03-16", label: "2020" },
    ]),
    panel("Betting contracts", notion, [
      { date: "2008-09-15", label: "2008" },
      { date: "2020-03-16", label: "2020" },
    ]),
  ];

  function applyTheme() {
    for (const chart of charts) {
      const ds = chart.data.datasets[0];
      ds.borderColor = ink();
      ds.backgroundColor = isDark() ? "rgba(229,229,229,0.12)" : "rgba(30,41,59,0.08)";
      chart.options.scales.x.ticks.color = tick();
      chart.options.scales.y.ticks.color = tick();
      chart.options.scales.y.title.color = tick();
      chart.options.scales.x.grid.color = grid();
      chart.options.scales.y.grid.color = grid();
      chart.update("none");
    }
  }
  new MutationObserver(applyTheme).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-md-color-scheme"],
  });
})();
