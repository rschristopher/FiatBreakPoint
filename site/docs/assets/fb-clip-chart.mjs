/* Two economies, nominal dollars, 1947-present.
 *
 * Bottom band: one year of US output (nominal GDP). Gold before July 1971,
 * green after. Stacked on it, same dollar axis: global OTC derivatives
 * notional, the paper economy in the article (face value of contracts on
 * future payments).
 *
 * BIS statistics begin in 1998. Before that date the chart draws only
 * output. The gap is a hole in the data, not a zero.
 *
 * Fills are painted here. Chart.js stack order was putting output on top
 * of the claim structure and leaking one color across every layer.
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
  const ink = () => (isDark() ? "rgba(226,232,240,0.88)" : "rgba(15,23,42,0.72)");
  const inkStrong = () => (isDark() ? "#0f172a" : "#f8fafc");

  const n = d.dates.length;
  const split1971 = d.dates.findIndex((x) => x >= "1971-07-01");
  const gdp = d.gdp_tn;
  const notional = d.bis_notional_tn;
  const yTop = gdp.map((g, i) => (g == null || notional[i] == null ? null : g + notional[i]));
  const peak = yTop.reduce((m, v) => (v == null ? m : Math.max(m, v)), 0);
  // Hard cap. Chart.js otherwise rounds a ~$985tn peak up to $1500 and
  // spends a third of the picture on empty headroom.
  const yMax = Math.max(100, Math.ceil((peak * 1.08) / 100) * 100);

  function fmtTn(v) {
    if (v == null) return "";
    const x = Number(v);
    const digits = x >= 100 ? 0 : 1;
    return `$${x.toLocaleString(undefined, { maximumFractionDigits: digits, minimumFractionDigits: digits })}tn`;
  }

  function wrapText(ctx, text, maxW) {
    const words = text.split(" ");
    const lines = [];
    let cur = "";
    for (const word of words) {
      const next = cur ? `${cur} ${word}` : word;
      if (cur && ctx.measureText(next).width > maxW) {
        lines.push(cur);
        cur = word;
      } else {
        cur = next;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function firstNotional() {
    for (let i = 0; i < n; i++) if (notional[i] != null) return i;
    return -1;
  }
  function lastNotional() {
    for (let i = n - 1; i >= 0; i--) if (notional[i] != null) return i;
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

      function band(i0, i1, y0at, y1at, color) {
        if (i1 < i0) return;
        ctx.beginPath();
        ctx.moveTo(px(i0), py(y1at(i0)));
        for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(px(i), py(y1at(i)));
        for (let i = i1; i >= i0; i--) ctx.lineTo(px(i), py(y0at(i)));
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

      const zero = () => 0;
      const topGdp = (i) => gdp[i];
      if (split1971 > 0) band(0, split1971, zero, topGdp, GOLD);
      if (split1971 >= 0) band(split1971, n - 1, zero, topGdp, GREEN);

      let run = null;
      for (let i = 0; i <= n; i++) {
        const on = i < n && yTop[i] != null;
        if (on && run == null) run = i;
        if (!on && run != null) {
          const end = i - 1;
          band(run, end, topGdp, (j) => yTop[j], paperFill());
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

      const placed = [];
      const shortEvent = {
        "Gold window closes": "Gold window",
        "Emergency QE": "QE",
      };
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
        const candidates = [ev.label];
        if (shortEvent[ev.label]) candidates.push(shortEvent[ev.label]);
        for (const text of candidates) {
          const w = ctx.measureText(text).width;
          const left = xp - w / 2;
          const right = xp + w / 2;
          if (left < chartArea.left - 6 || right > chartArea.right + 6) continue;
          const hit = placed.some((r) => !(right < r.left - 6 || left > r.right + 6));
          if (hit) continue;
          ctx.fillText(text, xp, chartArea.top - 3);
          placed.push({ left, right });
          break;
        }
      });

      const begin = firstNotional();
      if (begin > 8) {
        const lineA = "Notional statistics begin 1998.";
        const lineB = "The claims are older than the series.";
        const iNote = d.dates.findIndex((dt) => dt >= "1968-01-01");
        const xNote = x.getPixelForValue(d.dates[Math.max(0, iNote)]);
        const xRight = x.getPixelForValue(d.dates[begin]) - 12;
        ctx.fillStyle = ink();
        ctx.font = "12px sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        const yMid = y.getPixelForValue((y.max || 1000) * 0.55);
        const need = Math.max(ctx.measureText(lineA).width, ctx.measureText(lineB).width);
        if (xNote + need <= xRight) {
          ctx.fillText(lineA, xNote, yMid);
          ctx.fillText(lineB, xNote, yMid + 16);
        } else {
          const xLeft = chartArea.left + 8;
          const lines = wrapText(ctx, `${lineA} ${lineB}`, Math.max(40, xRight - xLeft));
          const lineH = 16;
          const y0 = yMid - ((lines.length - 1) * lineH) / 2;
          lines.forEach((line, i) => ctx.fillText(line, xLeft, y0 + i * lineH));
        }
      }

      const end = lastNotional();
      if (end > 0) {
        const yPaperTop = y.getPixelForValue(yTop[end]);
        const yBase = y.getPixelForValue(gdp[end]);
        const xp = Math.min(x.getPixelForValue(d.dates[end]) - 8, chartArea.right - 8);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        if (Math.abs(yBase - yPaperTop) > 28) {
          ctx.fillStyle = inkStrong();
          ctx.font = "bold 16px sans-serif";
          ctx.fillText(fmtTn(notional[end]), xp, (yPaperTop + yBase) / 2 - 8);
          ctx.font = "12px sans-serif";
          ctx.fillText("paper claims", xp, (yPaperTop + yBase) / 2 + 12);
        }
        // The output band is a few pixels on a trillion-dollar axis, so the
        // dollar label sits on its own chip just above the boundary.
        const outLabel = `output ${fmtTn(gdp[end])}`;
        ctx.font = "bold 12px sans-serif";
        const tw = ctx.measureText(outLabel).width;
        const padX = 6;
        const chipH = 18;
        const chipW = tw + padX * 2;
        const chipX = Math.max(chartArea.left + 4, xp - chipW);
        const chipY = yBase - chipH - 3;
        ctx.fillStyle = end >= split1971 ? GREEN : GOLD;
        ctx.beginPath();
        ctx.roundRect(chipX, chipY, chipW, chipH, 3);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(outLabel, chipX + chipW - padX, chipY + chipH / 2);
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
          label: "Annual output, gold-backed dollar",
          data: gdp.map((v, i) => (i <= split1971 ? v : null)),
          borderColor: GOLD,
          backgroundColor: GOLD,
          borderWidth: 2.5,
          pointRadius: 0,
          fill: false,
          spanGaps: false,
        },
        {
          label: "Annual output, fiat dollar",
          data: gdp.map((v, i) => (i >= split1971 ? v : null)),
          borderColor: GREEN,
          backgroundColor: GREEN,
          borderWidth: 2.5,
          pointRadius: 0,
          fill: false,
          spanGaps: false,
        },
        {
          label: "Paper claims: OTC derivatives notional",
          data: yTop,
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
              if (item.parsed.y == null) return null;
              if (item.datasetIndex === 0 || item.datasetIndex === 1) {
                const zone = i < split1971 ? "gold-backed dollar" : "fiat dollar";
                return ` Annual output (${zone}): ${fmtTn(gdp[i])} a year`;
              }
              if (notional[i] == null) return null;
              return ` Paper claims, face value: ${fmtTn(notional[i])}`;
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
          max: yMax,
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
