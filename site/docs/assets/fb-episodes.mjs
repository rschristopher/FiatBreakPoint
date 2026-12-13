/* Each crisis on its own, same 0-100 scale. */
(async function () {
  const root = document.getElementById("fb-episodes");
  if (!root || typeof Chart === "undefined") return;

  const WINDOWS = [
    {
      title: "The recession that ended with a cut that wasn't enough",
      subtitle: "1991\u201392: jobs broke, the Fed cut, and credit stayed frozen.",
      from: "1991-01-01",
      to: "1992-12-31",
      note: "Jobs broke. The Fed cut rates to restart lending.",
    },
    {
      title: "The stock bust that found its way into houses",
      subtitle: "2000\u201302: the dot-com bust showed up later, in jobs and banks.",
      from: "2000-01-01",
      to: "2002-11-30",
      note: "The stock bust showed up later, in jobs and banks. The Fed cut, and the new credit went into houses.",
    },
    {
      title: "When banks, jobs, and funding all broke at once",
      subtitle: "2007\u201309: the Fed bought the paper rather than let it burn.",
      from: "2007-01-01",
      to: "2009-12-31",
      note: "Banks, jobs, and funding all broke. The Fed bought the paper rather than let it burn.",
    },
    {
      title: "The night the funding market locked",
      subtitle: "Sept 2019: banks and jobs were calm. Funding was not. The Fed still had to step in.",
      from: "2019-01-01",
      to: "2019-12-31",
      note: "Funding locked. Banks and jobs were calm. The Fed still had to step in.",
    },
    {
      title: "The bond market seizure and the unlimited print",
      subtitle: "March 2020: the Fed printed without a limit. Jobs broke after.",
      from: "2020-01-01",
      to: "2021-06-30",
      note: "The bond market seized. The Fed printed without a limit. Jobs broke after.",
    },
    {
      title: "One bank failed, and the backstop opened anyway",
      subtitle: "March 2023 SVB: the broad numbers barely moved.",
      from: "2022-06-01",
      to: "2024-06-30",
      note: "One bank failed. The broad numbers barely moved. The Fed opened a backstop anyway.",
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

  /* Zoom the axis to the window's own action instead of a flat 0-100:
     pad the peak upward and the trough downward, always keeping the 75
     trigger line in view when the data comes near it. */
  function yScaleFor(series) {
    let lo = 100;
    let hi = 0;
    for (const vals of series) {
      for (const v of vals) {
        if (v == null) continue;
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
    }
    if (hi === 0) hi = 100;
    if (lo === 100) lo = 0;
    // Keep 75 in frame when the window approaches it.
    if (hi >= 50 && lo < 75) hi = Math.max(hi, 75);
    const pad = Math.max((hi - lo) * 0.12, 2);
    let min = Math.max(0, Math.floor((lo - pad) / 5) * 5);
    let max = Math.min(100, Math.ceil((hi + pad) / 5) * 5);
    if (max - min < 20) {
      const mid = (max + min) / 2;
      min = Math.max(0, Math.floor(mid - 10));
      max = Math.min(100, Math.ceil(mid + 10));
    }
    const span = max - min;
    const step = span <= 30 ? 5 : span <= 60 ? 10 : 25;
    return {
      min,
      max,
      ticks: { stepSize: step, color: tick(), font: { size: 10 } },
      grid: { color: grid() },
    };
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

    if (w.subtitle) {
      const sub = document.createElement("p");
      sub.style.cssText = "font-size:13px;margin:0 0 4px;color:#888";
      sub.textContent = w.subtitle;
      root.appendChild(sub);
    }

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
            y: yScaleFor([repo, banking, employment, comp]),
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
