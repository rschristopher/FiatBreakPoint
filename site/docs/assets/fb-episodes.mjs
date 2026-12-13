/* Episode strips for the three measures. Same 0-100 scale, separate windows,
 * so a breakpoint is a shape instead of a spike on a 35-year axis.
 * Reads the same chart_data.json as the long chart. Repo stays blank where
 * the series does not exist; it is not drawn as zero.
 */
(async function () {
  const root = document.getElementById("fb-episodes");
  if (!root || typeof Chart === "undefined") return;

  const WINDOWS = [
    {
      title: "1991 recession",
      from: "1991-01-01",
      to: "1992-12-31",
      note: "Jobs were bad. The blue line does not exist yet.",
    },
    {
      title: "2001 recession",
      from: "2000-01-01",
      to: "2002-11-30",
      note: "Quiet at the stock-market peak. The spike is the recession after it. The blue line does not exist in this window.",
    },
    {
      title: "2008",
      from: "2007-01-01",
      to: "2009-12-31",
      note: "All three high. The blue line was already high before Lehman. That line is a stand-in, not the later funding rate.",
    },
    {
      title: "2019 repo",
      from: "2019-01-01",
      to: "2019-12-31",
      note: "Only the blue line. Banks and jobs stayed calm.",
    },
    {
      title: "2020",
      from: "2020-01-01",
      to: "2021-06-30",
      note: "March was not the worst print. Jobs caught up after the break.",
    },
    {
      title: "2023 SVB",
      from: "2022-06-01",
      to: "2024-06-30",
      note: "Banks rose, and stayed far below 2008. The broad numbers missed the one bank.",
    },
  ];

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
  const composite = () => (isDark() ? "#e5e5e5" : "#404040");

  const legend = document.createElement("p");
  legend.style.cssText = "font-size:13px;margin:0 0 8px";
  legend.innerHTML =
    '<span style="color:#3b82c4">■</span> Funding ' +
    '<span style="color:#d97706">■</span> Banks ' +
    '<span style="color:#8b5cf6">■</span> Jobs ' +
    '<span style="color:#737373">– –</span> Combined ' +
    '<span style="color:#a16207">– –</span> 75';
  root.appendChild(legend);

  function highs(vals) {
    let best = null;
    for (const v of vals) if (v != null && (best == null || v > best)) best = v;
    return best;
  }
  function fmt(v) {
    return v == null ? "not scored" : String(v);
  }

  const charts = [];
  const line75 = {
    id: "line75",
    afterDraw(chart) {
      const y = chart.scales.y.getPixelForValue(75);
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      ctx.save();
      ctx.strokeStyle = isDark() ? "rgba(234,179,8,0.85)" : "rgba(161,98,7,0.85)";
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(chartArea.left, y);
      ctx.lineTo(chartArea.right, y);
      ctx.stroke();
      ctx.restore();
    },
  };

  for (const w of WINDOWS) {
    const idx = [];
    d.dates.forEach((dt, i) => {
      if (dt >= w.from && dt <= w.to) idx.push(i);
    });
    if (!idx.length) continue;

    const labels = idx.map((i) => d.dates[i]);
    const repo = idx.map((i) => d.repo[i]);
    const banking = idx.map((i) => d.banking[i]);
    const employment = idx.map((i) => d.employment[i]);
    const comp = idx.map((i) => d.composite[i]);

    const h = document.createElement("h3");
    h.textContent = w.title;
    h.style.margin = "14px 0 2px";
    root.appendChild(h);

    const wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;height:150px";
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-label", w.title);
    wrap.appendChild(canvas);
    root.appendChild(wrap);

    const cap = document.createElement("p");
    cap.style.cssText = "font-size:13px;margin:2px 0 0";
    cap.textContent =
      w.note +
      " Highs in this window: jobs " +
      fmt(highs(employment)) +
      ", banks " +
      fmt(highs(banking)) +
      ", funding " +
      fmt(highs(repo)) +
      ", combined " +
      fmt(highs(comp)) +
      ".";
    root.appendChild(cap);

    const datasets = [];
    if (repo.some((v) => v != null)) {
      datasets.push({
        label: "Repo",
        data: repo,
        borderColor: "#3b82c4",
        backgroundColor: "rgba(59,130,196,0.18)",
        fill: true,
        spanGaps: false,
        pointRadius: 0,
        borderWidth: 1.5,
      });
    }
    datasets.push(
      {
        label: "Banking",
        data: banking,
        borderColor: "#d97706",
        backgroundColor: "rgba(217,119,6,0.18)",
        fill: true,
        pointRadius: 0,
        borderWidth: 1.5,
      },
      {
        label: "Employment",
        data: employment,
        borderColor: "#8b5cf6",
        backgroundColor: "rgba(139,92,246,0.18)",
        fill: true,
        pointRadius: 0,
        borderWidth: 1.5,
      },
      {
        label: "Composite",
        data: comp,
        borderColor: composite(),
        borderDash: [5, 3],
        pointRadius: 0,
        borderWidth: 1.5,
        fill: false,
      }
    );

    charts.push(
      new Chart(canvas, {
        type: "line",
        data: { labels, datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          plugins: { legend: { display: false }, tooltip: { mode: "index", intersect: false } },
          scales: {
            x: {
              ticks: { maxTicksLimit: 4, color: tick(), font: { size: 10 } },
              grid: { color: grid() },
            },
            y: {
              min: 0,
              max: 100,
              ticks: { stepSize: 25, color: tick(), font: { size: 10 } },
              grid: { color: grid() },
            },
          },
        },
        plugins: [line75],
      })
    );
  }

  function applyTheme() {
    for (const chart of charts) {
      const compSet = chart.data.datasets.find((ds) => ds.label === "Composite");
      if (compSet) compSet.borderColor = composite();
      chart.options.scales.x.ticks.color = tick();
      chart.options.scales.y.ticks.color = tick();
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
