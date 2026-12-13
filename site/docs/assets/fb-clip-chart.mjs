/* Two economies, nominal dollars, 1947-present.
 *
 * Bottom band: one year of US output (nominal GDP). Gold before July 1971,
 * green after. Stacked on it, still in dollars:
 *   - debt owed by all sectors (FRED TCMDO), from 1945
 *   - corporate equities at market value (FRED BOGZ1LM893064105Q), from 1945
 *
 * Fills are painted here. Chart.js stack order was painting the real
 * economy on top of the paper layers.
 *
 * OTC derivatives notional is not drawn. That series starts in 1998 and
 * its face value flattens every dollar amount under it.
 *
 * Reads assets/data/clip_series.json.
 */
(async function () {
  const el = document.getElementById("fb-clip-chart");
  if (!el || typeof Chart === "undefined") return;

  const res = await fetch(el.dataset.json);
  const d = await res.json();
  if (!d.credit_tn || !d.equity_mkt_tn) return;

  function isDark() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    if (scheme === "slate") return true;
    if (scheme === "default") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  const GOLD = "#c8960c";
  const GREEN = "#17803d";
  const gridColor = () => (isDark() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)");
  const tickColor = () => (isDark() ? "#aaa" : "#333");
  const debtFill = () => (isDark() ? "#64748b" : "#1e3a5f");
  const equityFill = () => (isDark() ? "#7dd3fc" : "#0369a1");
  const debtLine = () => (isDark() ? "#e2e8f0" : "#0f172a");
  const equityLine = () => (isDark() ? "#f8fafc" : "#0c4a6e");
  const ink = () => (isDark() ? "rgba(226,232,240,0.88)" : "rgba(15,23,42,0.75)");

  const n = d.dates.length;
  const split1971 = d.dates.findIndex((x) => x >= "1971-07-01");
  const gdp = d.gdp_tn;
  const debt = d.credit_tn;
  const eq = d.equity_mkt_tn;
  const yDebt = gdp.map((g, i) => (g == null || debt[i] == null ? null : g + debt[i]));
  const yTop = yDebt.map((v, i) => (v == null || eq[i] == null ? null : v + eq[i]));

  function fmtTn(v) {
    if (v == null) return "";
    const n = Number(v);
    const digits = n >= 10 ? 0 : 1;
    return `$${n.toLocaleString(undefined, { maximumFractionDigits: digits, minimumFractionDigits: digits })}tn`;
  }

  const paint = {
    id: "twoEconomies",
    beforeDatasetsDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      const x = scales.x;
      const y = scales.y;
      const px = (i) => x.getPixelForValue(d.dates[i]);
      const py = (v) => y.getPixelForValue(v);

      function band(i0, i1, yOf, color) {
        if (i1 <= i0) return;
        ctx.beginPath();
        ctx.moveTo(px(i0), py(yOf(i0)[1]));
        for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(px(i), py(yOf(i)[1]));
        for (let i = i1; i >= i0; i--) ctx.lineTo(px(i), py(yOf(i)[0]));
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(
        chartArea.left,
        chartArea.top,
        chartArea.right - chartArea.left,
        chartArea.bottom - chartArea.top
      );
      ctx.clip();

      const real = (i) => [0, gdp[i]];
      const credit = (i) => [gdp[i], yDebt[i]];
      const shares = (i) => [yDebt[i], yTop[i]];
      if (split1971 > 0) band(0, split1971, real, GOLD);
      if (split1971 >= 0) band(split1971, n - 1, real, GREEN);
      band(0, n - 1, credit, debtFill());
      band(0, n - 1, shares, equityFill());
      ctx.restore();
    },
    afterDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      const x = scales.x;
      const y = scales.y;
      ctx.save();

      (d.events || []).forEach((ev) => {
        let drawIdx = d.dates.indexOf(ev.date);
        if (drawIdx < 0) {
          let best = -1;
          let bestDist = Infinity;
          for (let i = 0; i < n; i++) {
            const dist = Math.abs(new Date(d.dates[i]) - new Date(ev.date));
            if (dist < bestDist) {
              bestDist = dist;
              best = i;
            }
          }
          if (best < 0 || bestDist > 400 * 24 * 3600 * 1000) return;
          drawIdx = best;
        }
        const xp = x.getPixelForValue(d.dates[drawIdx]);
        if (xp < chartArea.left || xp > chartArea.right) return;
        ctx.strokeStyle = isDark() ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.28)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(xp, chartArea.top);
        ctx.lineTo(xp, chartArea.bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = isDark() ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.7)";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(ev.label, xp, chartArea.top - 3);
      });

      // Regime tags sit over the early, still-small stack.
      ctx.font = "bold 11px sans-serif";
      ctx.textBaseline = "bottom";
      if (split1971 > 2) {
        const mid = Math.floor(split1971 / 2);
        ctx.fillStyle = isDark() ? "#f0d78c" : "#8a6504";
        ctx.textAlign = "center";
        ctx.fillText("gold-backed", x.getPixelForValue(d.dates[mid]), y.getPixelForValue(yTop[mid]) - 6);
      }
      const fiatAt = Math.min(n - 1, split1971 + 12);
      if (split1971 > 0 && fiatAt > split1971) {
        ctx.fillStyle = isDark() ? "#86efac" : "#166534";
        ctx.textAlign = "left";
        ctx.fillText("fiat", x.getPixelForValue(d.dates[fiatAt]), y.getPixelForValue(yTop[fiatAt]) - 6);
      }

      const last = n - 1;
      const labels = [
        { y0: 0, y1: gdp[last], text: `real ${fmtTn(gdp[last])}`, fill: "#f8fafc" },
        { y0: gdp[last], y1: yDebt[last], text: `debt ${fmtTn(debt[last])}`, fill: isDark() ? "#0f172a" : "#f8fafc" },
        { y0: yDebt[last], y1: yTop[last], text: `equities ${fmtTn(eq[last])}`, fill: isDark() ? "#0f172a" : "#f8fafc" },
      ];
      const xp = Math.min(x.getPixelForValue(d.dates[last]) - 8, chartArea.right - 8);
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.font = "bold 13px sans-serif";
      labels.forEach((lab) => {
        const top = y.getPixelForValue(lab.y1);
        const bot = y.getPixelForValue(lab.y0);
        if (Math.abs(bot - top) < 18) return;
        ctx.fillStyle = lab.fill;
        ctx.fillText(lab.text, xp, (top + bot) / 2);
      });

      // Dollar level of the real economy while it is still small, so the
      // left of the chart is a number and not just a sliver.
      const early = d.dates.findIndex((dt) => dt >= "1959-01-01");
      if (early > 0) {
        ctx.fillStyle = ink();
        ctx.font = "12px sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        ctx.fillText(
          `1959 real economy ${fmtTn(gdp[early])}`,
          x.getPixelForValue(d.dates[early]) + 4,
          y.getPixelForValue(yTop[early]) - 18
        );
      }
      ctx.restore();
    },
  };

  const boundary = (label, data, color) => ({
    label,
    data,
    borderColor: color,
    backgroundColor: color,
    borderWidth: 1.5,
    pointRadius: 0,
    fill: false,
    spanGaps: false,
  });

  const chart = new Chart(el, {
    type: "line",
    data: {
      labels: d.dates,
      datasets: [
        boundary(
          "Real economy, gold-backed dollar",
          gdp.map((v, i) => (i <= split1971 ? v : null)),
          GOLD
        ),
        boundary(
          "Real economy, fiat dollar",
          gdp.map((v, i) => (i >= split1971 ? v : null)),
          GREEN
        ),
        {
          ...boundary("Debt owed, all sectors", yDebt, debtLine()),
          backgroundColor: debtFill(),
        },
        {
          ...boundary("Corporate equities, market value", yTop, equityLine()),
          backgroundColor: equityFill(),
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      aspectRatio: 1.45,
      animation: false,
      layout: { padding: { top: 18, right: 4 } },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: tickColor,
            usePointStyle: true,
            pointStyle: "rect",
            boxWidth: 12,
            boxHeight: 8,
          },
        },
        tooltip: {
          mode: "index",
          intersect: false,
          callbacks: {
            label(item) {
              const i = item.dataIndex;
              if (item.parsed.y == null) return null;
              if (item.datasetIndex === 0 || item.datasetIndex === 1) {
                const zone = i < split1971 ? "gold-backed dollar" : "fiat dollar";
                return ` Real economy (${zone}): ${fmtTn(gdp[i])} a year`;
              }
              if (item.datasetIndex === 2) return ` Debt owed: ${fmtTn(debt[i])}`;
              if (item.datasetIndex === 3) return ` Corporate equities: ${fmtTn(eq[i])}`;
              return null;
            },
          },
        },
      },
      scales: {
        x: {
          ticks: {
            maxTicksLimit: 8,
            autoSkip: true,
            color: tickColor,
            callback(value) {
              const label = this.getLabelForValue(value);
              return typeof label === "string" ? label.slice(0, 4) : label;
            },
          },
          grid: { color: gridColor },
        },
        y: {
          stacked: false,
          beginAtZero: true,
          grace: "6%",
          title: { display: true, text: "Trillions of dollars", color: tickColor },
          ticks: {
            color: tickColor,
            maxTicksLimit: 6,
            callback: (v) => `$${v}`,
          },
          grid: { color: gridColor },
        },
      },
    },
    plugins: [paint],
  });

  function applyChrome() {
    chart.data.datasets[2].borderColor = debtLine();
    chart.data.datasets[2].backgroundColor = debtFill();
    chart.data.datasets[3].borderColor = equityLine();
    chart.data.datasets[3].backgroundColor = equityFill();
    chart.options.scales.x.ticks.color = tickColor();
    chart.options.scales.y.ticks.color = tickColor();
    chart.options.scales.y.title.color = tickColor();
    chart.options.scales.x.grid.color = gridColor();
    chart.options.scales.y.grid.color = gridColor();
    chart.options.plugins.legend.labels.color = tickColor();
    chart.update();
  }

  new MutationObserver(applyChrome).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-md-color-scheme"],
  });
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyChrome);
  }
})();
