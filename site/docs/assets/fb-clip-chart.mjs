/* Two economies, nominal dollars, from 1998.
 *
 * The window opens when the BIS series of OTC derivatives notional
 * begins. Bottom band: one year of US output. Stacked on it, same
 * dollar axis: that notional split by BIS risk category. The parts
 * sum to the published total. Equity-linked means derivatives on
 * share prices, not the market value of firms.
 *
 * Fills are painted here. Chart.js stack order was putting output on
 * top of the claim structure and leaking one color across every layer.
 *
 * Reads assets/data/clip_series.json.
 */
(async function () {
  const el = document.getElementById("fb-clip-chart");
  if (!el || typeof Chart === "undefined") return;

  // Chart.js with responsive:true sizes the canvas to its container.
  // If the container can be sized BY the canvas, that is a feedback
  // loop and the chart grows forever. Pin the canvas: absolute inside
  // a fixed-height, position:relative wrapper, so the wrapper's size
  // never depends on the canvas.
  const wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;height:460px;width:100%";
  el.parentNode.insertBefore(wrap, el);
  wrap.appendChild(el);
  el.style.position = "absolute";
  el.style.inset = "0";
  el.style.height = "100%";
  el.style.width = "100%";
  el.removeAttribute("height");

  const res = await fetch(el.dataset.json);
  const raw = await res.json();

  const start = raw.dates.findIndex((_, i) => raw.bis_notional_tn[i] != null);
  if (start < 0) return;
  const dates = raw.dates.slice(start);
  const gdp = raw.gdp_tn.slice(start);
  const notional = raw.bis_notional_tn.slice(start);
  const events = (raw.events || []).filter((ev) => ev.date >= dates[0]);

  function isDark() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    if (scheme === "slate") return true;
    if (scheme === "default") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  const GREEN = "#17803d";
  const gridColor = () => (isDark() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)");
  const tickColor = () => (isDark() ? "#aaa" : "#333");

  // BIS order, bottom to top. One family of mid-to-dark greys.
  // Light mode can sit darker on the white page. Dark mode stays in the
  // same range, only lifted enough to clear the slate background.
  // Ink is chosen per fill.
  const layers = [
    { key: "bis_ir_tn", label: "Interest rate", light: "#2f2f2f", dark: "#555555" },
    { key: "bis_fx_tn", label: "Foreign exchange", light: "#484848", dark: "#686868" },
    { key: "bis_equity_tn", label: "Equity-linked", light: "#5a5a5a", dark: "#767676" },
    { key: "bis_credit_tn", label: "Credit derivatives", light: "#6c6c6c", dark: "#848484" },
    { key: "bis_commodity_tn", label: "Commodities", light: "#7e7e7e", dark: "#909090" },
    { key: "bis_other_tn", label: "Other", light: "#909090", dark: "#9a9a9a" },
  ];
  const fillOf = (layer) => (isDark() ? layer.dark : layer.light);

  function relLum(hex) {
    const n = parseInt(hex.slice(1), 16);
    const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const r = lin(((n >> 16) & 255) / 255);
    const g = lin(((n >> 8) & 255) / 255);
    const b = lin((n & 255) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function inkFor(layer) {
    const L = relLum(fillOf(layer));
    const dark = "#0f172a";
    const light = "#f8fafc";
    const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    return contrast(L, relLum(dark)) >= contrast(L, relLum(light)) ? dark : light;
  }

  const n = dates.length;
  const parts = layers.map((layer) => raw[layer.key].slice(start).map((v) => (v == null ? 0 : v)));
  const y0 = layers.map(() => new Array(n));
  const y1 = layers.map(() => new Array(n));
  for (let i = 0; i < n; i++) {
    let y = gdp[i] == null ? 0 : gdp[i];
    for (let k = 0; k < layers.length; k++) {
      y0[k][i] = y;
      y += parts[k][i];
      y1[k][i] = y;
    }
  }
  const yTop = gdp.map((g, i) => (g == null ? null : g + notional[i]));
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

  const paint = {
    id: "twoEconomies",
    beforeDatasetsDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      const x = scales.x;
      const y = scales.y;
      const px = (i) => x.getPixelForValue(dates[i]);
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

      band(0, n - 1, () => 0, (i) => gdp[i], GREEN);
      for (let k = 0; k < layers.length; k++) {
        let run = null;
        for (let i = 0; i <= n; i++) {
          const on = i < n && parts[k][i] > 0 && gdp[i] != null;
          if (on && run == null) run = i;
          if (!on && run != null) {
            const end = i - 1;
            band(run, end, (j) => y0[k][j], (j) => y1[k][j], fillOf(layers[k]));
            run = null;
          }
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
      const shortEvent = { "Emergency QE": "QE" };
      events.forEach((ev) => {
        let drawIdx = dates.indexOf(ev.date);
        if (drawIdx < 0) {
          let best = -1;
          let bestDist = Infinity;
          for (let i = 0; i < n; i++) {
            const dist = Math.abs(new Date(dates[i]) - new Date(ev.date));
            if (dist < bestDist) {
              bestDist = dist;
              best = i;
            }
          }
          if (best < 0 || bestDist > 400 * 24 * 3600 * 1000) return;
          drawIdx = best;
        }
        const xp = x.getPixelForValue(dates[drawIdx]);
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

      const end = n - 1;
      if (end > 0 && yTop[end] != null) {
        const xp = Math.min(x.getPixelForValue(dates[end]) - 8, chartArea.right - 8);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        for (let k = 0; k < layers.length; k++) {
          ctx.fillStyle = inkFor(layers[k]);
          const topPx = y.getPixelForValue(y1[k][end]);
          const botPx = y.getPixelForValue(y0[k][end]);
          const height = Math.abs(botPx - topPx);
          if (height < 22) continue;
          const mid = (topPx + botPx) / 2;
          if (height >= 36) {
            ctx.font = "bold 15px sans-serif";
            ctx.fillText(fmtTn(parts[k][end]), xp, mid - 8);
            ctx.font = "12px sans-serif";
            ctx.fillText(layers[k].label.toLowerCase(), xp, mid + 10);
          } else {
            ctx.font = "12px sans-serif";
            ctx.fillText(layers[k].label.toLowerCase(), xp, mid);
          }
        }

        const yBase = y.getPixelForValue(gdp[end]);
        const outLabel = `output ${fmtTn(gdp[end])}`;
        ctx.font = "bold 12px sans-serif";
        const tw = ctx.measureText(outLabel).width;
        const padX = 6;
        const chipH = 18;
        const chipW = tw + padX * 2;
        const chipX = Math.max(chartArea.left + 4, xp - chipW);
        const chipY = yBase - chipH - 3;
        ctx.fillStyle = GREEN;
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
      labels: dates,
      datasets: [
        {
          label: "Annual output",
          data: gdp,
          borderColor: GREEN,
          backgroundColor: GREEN,
          borderWidth: 2.5,
          pointRadius: 0,
          fill: false,
          spanGaps: false,
        },
        ...layers.map((layer, k) => ({
          label: layer.label,
          data: parts[k],
          borderColor: fillOf(layer),
          backgroundColor: fillOf(layer),
          borderWidth: 0,
          pointRadius: 0,
          fill: false,
          spanGaps: false,
        })),
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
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
              if (item.datasetIndex === 0) {
                return ` Annual output: ${fmtTn(gdp[i])} a year`;
              }
              const k = item.datasetIndex - 1;
              return ` ${layers[k].label}: ${fmtTn(parts[k][i])}`;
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
    layers.forEach((layer, k) => {
      const ds = chart.data.datasets[k + 1];
      ds.borderColor = fillOf(layer);
      ds.backgroundColor = fillOf(layer);
    });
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
