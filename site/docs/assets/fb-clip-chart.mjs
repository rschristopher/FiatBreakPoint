/* Two economies, 1959-present.
 *
 * Unit is one year of US nominal GDP, so the real economy is the band
 * from 0 to 1 for the whole history: gold before July 1971, green after.
 * The filled area above it is global OTC derivatives notional divided by
 * that same year's GDP. One paper layer, painted here -- Chart.js stack
 * order and fill targets were putting the real economy on top and leaking
 * one color across every series.
 *
 * Dollar levels are in the tooltip. A dollar axis cannot show this: the
 * paper layer is ~30x annual output, so 1971 GDP disappears and the
 * notional reads as a line with everything else scribbled on it.
 *
 * Reads assets/data/clip_series.json.
 */
(async function () {
  const el = document.getElementById("fb-clip-chart");
  if (!el || typeof Chart === "undefined") return;

  const res = await fetch(el.dataset.json);
  const d = await res.json();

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
  const paperFill = () => (isDark() ? "#c5d0dc" : "#4b5563");
  const paperLine = () => (isDark() ? "#f8fafc" : "#1e293b");
  const ink = () => (isDark() ? "rgba(226,232,240,0.85)" : "rgba(15,23,42,0.72)");
  const inkStrong = () => (isDark() ? "#0f172a" : "#f8fafc");

  const split1971 = d.dates.findIndex((x) => x >= "1971-07-01");
  const n = d.dates.length;

  // Height of the paper band, in years of output. Null before the first
  // BIS print (1998). The total is the published notional, not the sum of
  // rounded parts.
  const paperX = d.bis_notional_tn.map((v, i) => {
    const g = d.gdp_tn[i];
    if (v == null || g == null || g === 0) return null;
    return v / g;
  });
  const stackTop = paperX.map((v) => (v == null ? null : 1 + v));

  const ones = (pred) => d.gdp_tn.map((_, i) => (pred(i) ? 1 : null));

  function fmtTn(v) {
    if (v == null) return "";
    return `$${Number(v).toLocaleString(undefined, { maximumFractionDigits: 1 })}tn`;
  }

  function lastPaperIndex() {
    for (let i = n - 1; i >= 0; i--) if (paperX[i] != null) return i;
    return -1;
  }

  const paint = {
    id: "twoEconomies",
    beforeDatasetsDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      const x = scales.x;
      const y = scales.y;
      const px = (i) => x.getPixelForValue(d.dates[i]);
      const py = (v) => y.getPixelForValue(v);

      function band(i0, i1, yBottom, yTopAt, color) {
        if (i1 < i0) return;
        ctx.beginPath();
        ctx.moveTo(px(i0), py(yTopAt(i0)));
        for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(px(i), py(yTopAt(i)));
        for (let i = i1; i >= i0; i--) ctx.lineTo(px(i), py(yBottom));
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

      if (split1971 > 0) band(0, split1971, 0, () => 1, GOLD);
      if (split1971 >= 0 && split1971 < n) band(split1971, n - 1, 0, () => 1, GREEN);

      let run = null;
      for (let i = 0; i <= n; i++) {
        const on = i < n && paperX[i] != null;
        if (on && run == null) run = i;
        if (!on && run != null) {
          const end = i - 1;
          band(run, end, 1, (j) => 1 + paperX[j], paperFill());
          run = null;
        }
      }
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
        ctx.strokeStyle = isDark() ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(xp, chartArea.top);
        ctx.lineTo(xp, chartArea.bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = isDark() ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.75)";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(ev.label, xp, chartArea.top - 3);
      });

      // Zone tags sit just above the real-economy band.
      const yTag = y.getPixelForValue(1) - 8;
      ctx.font = "bold 11px sans-serif";
      ctx.textBaseline = "bottom";
      if (split1971 > 1) {
        const xGold = x.getPixelForValue(d.dates[Math.floor(split1971 / 2)]);
        ctx.fillStyle = isDark() ? "#f0d78c" : "#8a6504";
        ctx.textAlign = "center";
        ctx.fillText("gold-backed", xGold, yTag);
      }
      if (split1971 >= 0 && split1971 < n - 4) {
        const xFiat = x.getPixelForValue(d.dates[Math.min(n - 1, split1971 + 16)]);
        ctx.fillStyle = isDark() ? "#86efac" : "#166534";
        ctx.textAlign = "left";
        ctx.fillText("fiat", xFiat, yTag);
      }

      const end = lastPaperIndex();
      if (end > 0) {
        const multiple = paperX[end];
        const yTop = y.getPixelForValue(1 + multiple);
        const yBase = y.getPixelForValue(1);
        const yMid = (yTop + yBase) / 2;
        const xp = Math.min(x.getPixelForValue(d.dates[end]) - 8, chartArea.right - 8);
        ctx.fillStyle = inkStrong();
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.font = "bold 20px sans-serif";
        ctx.fillText(`${multiple.toFixed(0)}×`, xp, yMid - 8);
        ctx.font = "12px sans-serif";
        ctx.fillText("paper claims", xp, yMid + 12);

        // The pre-1998 area is empty on purpose. Say so, up in that space.
        const iNote = d.dates.findIndex((dt) => dt >= "1978-01-01");
        if (iNote > 0) {
          ctx.fillStyle = ink();
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.font = "12px sans-serif";
          const yNote = y.getPixelForValue(Math.max(8, (y.max || 40) * 0.45));
          ctx.fillText("OTC notional begins 1998", x.getPixelForValue(d.dates[iNote]), yNote);
        }
      }
      ctx.restore();
    },
  };

  const chart = new Chart(el, {
    type: "line",
    data: {
      labels: d.dates,
      datasets: [
        {
          label: "Real economy, gold-backed dollar",
          data: ones((i) => i <= split1971),
          borderColor: GOLD,
          backgroundColor: GOLD,
          borderWidth: 2,
          pointRadius: 0,
          fill: false,
          spanGaps: false,
        },
        {
          label: "Real economy, fiat dollar",
          data: ones((i) => i >= split1971),
          borderColor: GREEN,
          backgroundColor: GREEN,
          borderWidth: 2,
          pointRadius: 0,
          fill: false,
          spanGaps: false,
        },
        {
          label: "Paper claims: OTC derivatives notional",
          data: stackTop,
          borderColor: paperLine(),
          backgroundColor: paperFill(),
          borderWidth: 1.5,
          pointRadius: 0,
          fill: false,
          spanGaps: false,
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
              const gdp = d.gdp_tn[i];
              if (item.datasetIndex === 2) {
                const bis = d.bis_notional_tn[i];
                if (bis == null || paperX[i] == null) return null;
                return ` Paper claims: ${fmtTn(bis)} (${paperX[i].toFixed(1)}× annual output)`;
              }
              if (item.parsed.y == null) return null;
              const zone = i < split1971 ? "gold-backed dollar" : "fiat dollar";
              return ` Real economy, ${zone}: ${fmtTn(gdp)} a year (1×)`;
            },
            afterBody(items) {
              if (!items.length) return [];
              const i = items[0].dataIndex;
              if (d.bis_notional_tn[i] == null) return [];
              const parts = [
                ["interest-rate contracts", d.bis_ir_tn],
                ["foreign exchange", d.bis_fx_tn],
                ["credit derivatives", d.bis_credit_tn],
                ["equity-linked", d.bis_equity_tn],
                ["commodities", d.bis_commodity_tn],
                ["other", d.bis_other_tn],
              ];
              const lines = [];
              for (const [name, arr] of parts) {
                if (!arr || arr[i] == null) continue;
                lines.push(`    ${name}: ${fmtTn(arr[i])}`);
              }
              return lines;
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
          grace: "8%",
          title: {
            display: true,
            text: "Years of US output",
            color: tickColor,
          },
          ticks: {
            color: tickColor,
            maxTicksLimit: 6,
            callback: (v) => `${v}×`,
          },
          grid: { color: gridColor },
        },
      },
    },
    plugins: [paint],
  });

  function applyChrome() {
    const paper = chart.data.datasets[2];
    paper.borderColor = paperLine();
    paper.backgroundColor = paperFill();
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
