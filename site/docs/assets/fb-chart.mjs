/* Fiat Breakpoint main chart — Chart.js, client-side.
 * Reads assets/data/chart_data.json (weekly composite + event markers).
 *
 * Design: the composite score alone on a 0-100 axis, with numbered event
 * markers (vertical dashed lines) whose labels live in a legend below the
 * chart -- on-canvas labels overlapped badly near 2020. Threshold at 75.
 */
(async function () {
  const el = document.getElementById("fb-chart");
  if (!el || typeof Chart === "undefined") return;

  const res = await fetch(el.dataset.json);
  const d = await res.json();

  // theme-aware colors
  function css(name, fallback) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  }
  function isDark() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    if (scheme === "slate") return true;
    if (scheme === "default") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  // fixed colors that read on both light and dark backgrounds
  const COMPOSITE_COLOR = "#e5e5e5"; // light gray: visible on dark, distinct on light
  const COMPOSITE_COLOR_LIGHT = "#404040"; // dark gray for light mode

  // numbered markers: the number goes on the chart, the words go in the legend
  const EVENT_NUMBERS = { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5 };

  const eventLines = {
    id: "eventLines",
    afterDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      ctx.save();
      d.events.forEach((ev, i) => {
        const idx = d.dates.indexOf(ev.date);
        if (idx < 0) return;
        const x = scales.x.getPixelForValue(idx);
        if (x < chartArea.left || x > chartArea.right) return;
        ctx.strokeStyle = isDark() ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, chartArea.top);
        ctx.lineTo(x, chartArea.bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        // numbered circle at the top of the marker
        const num = EVENT_NUMBERS[i] != null ? EVENT_NUMBERS[i] : i + 1;
        const cy = chartArea.top + 10;
        ctx.beginPath();
        ctx.arc(x, cy, 9, 0, Math.PI * 2);
        ctx.fillStyle = isDark() ? "#1e293b" : "#ffffff";
        ctx.fill();
        ctx.strokeStyle = isDark() ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.5)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = isDark() ? "rgba(255,255,255,0.9)" : "rgba(0,0,0,0.8)";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(num), x, cy + 0.5);
      });
      // warning zone: yellow line at 75, shaded band above it
      // "Fed likely to act" - not deterministic; the Fed's own judgment decides,
      // but historically this is where they have been forced to respond.
      const y75 = scales.y.getPixelForValue(75);
      const y100 = scales.y.getPixelForValue(100);
      ctx.fillStyle = isDark() ? "rgba(234,179,8,0.10)" : "rgba(234,179,8,0.12)";
      ctx.fillRect(chartArea.left, y100, chartArea.right - chartArea.left, y75 - y100);
      // yellow line at 75
      ctx.strokeStyle = isDark() ? "rgba(234,179,8,0.9)" : "rgba(161,98,7,0.9)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(chartArea.left, y75);
      ctx.lineTo(chartArea.right, y75);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
      // label just above the 75 line, left side
      ctx.fillStyle = isDark() ? "rgba(234,179,8,0.95)" : "rgba(161,98,7,1)";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText("75: Fed likely to act", chartArea.left + 6, y75 - 4);
      ctx.restore();
    },
  };

  const gridColor = () => (isDark() ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)");
  const tickColor = () => (isDark() ? "#aaa" : "#333");

  const chart = new Chart(el, {
    type: "line",
    data: {
      labels: d.dates,
      datasets: [
        {
          label: "Repo / liquidity lockup",
          data: d.repo,
          borderColor: "#3b82c4",
          backgroundColor: "rgba(59,130,196,0.25)",
          fill: true,
          spanGaps: false,
          pointRadius: 0,
          borderWidth: 1.5,
        },
        {
          label: "Banking / CRE wall",
          data: d.banking,
          borderColor: "#d97706",
          backgroundColor: "rgba(217,119,6,0.25)",
          fill: true,
          pointRadius: 0,
          borderWidth: 1.5,
        },
        {
          label: "Employment trap door",
          data: d.employment,
          borderColor: "#8b5cf6",
          backgroundColor: "rgba(139,92,246,0.25)",
          fill: true,
          pointRadius: 0,
          borderWidth: 1.5,
        },
        {
          label: "Composite",
          data: d.composite,
          borderColor: isDark() ? COMPOSITE_COLOR : COMPOSITE_COLOR_LIGHT,
          backgroundColor: isDark() ? "rgba(229,229,229,0.12)" : "rgba(64,64,64,0.10)",
          fill: true,
          pointRadius: 0,
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      layout: {
        padding: { top: 6 },
      },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: "index",
          intersect: false,
          callbacks: {
            label: (item) => `Composite: ${item.formattedValue}`,
          },
        },
      },
      scales: {
        x: {
          ticks: { maxTicksLimit: 12, autoSkip: true, color: tickColor },
          grid: { color: gridColor },
        },
        y: {
          min: 0,
          max: 100,
          title: { display: true, text: "Measure risk score (0-100)", color: tickColor },
          ticks: { color: tickColor },
          grid: { color: gridColor },
        },
      },
    },
    plugins: [eventLines],
  });

  // numbered-event legend under the chart, one short blurb per marker
  const legendHost = document.getElementById("fb-chart-legend");
  if (legendHost) {
    const list = document.createElement("ol");
    list.style.cssText = "font-size:13px;margin:8px 0 0;padding-left:20px";
    d.events.forEach((ev, i) => {
      const li = document.createElement("li");
      li.style.margin = "2px 0";
      const num = EVENT_NUMBERS[i] != null ? EVENT_NUMBERS[i] : i + 1;
      li.innerHTML =
        `<strong>${num}. ${ev.date}</strong> \u2014 ` +
        (ev.note || ev.label);
      list.appendChild(li);
    });
    legendHost.appendChild(list);
  }

  // re-render colors when theme toggles
  function applyTheme() {
    chart.data.datasets[3].borderColor = isDark() ? COMPOSITE_COLOR : COMPOSITE_COLOR_LIGHT;
    chart.data.datasets[3].backgroundColor = isDark()
      ? "rgba(229,229,229,0.12)"
      : "rgba(64,64,64,0.10)";
    chart.options.scales.x.ticks.color = tickColor();
    chart.options.scales.y.ticks.color = tickColor();
    chart.options.scales.y.title.color = tickColor();
    chart.options.scales.x.grid.color = gridColor();
    chart.options.scales.y.grid.color = gridColor();
    chart.options.plugins.legend.labels.color = tickColor();
    chart.update("none");
  }
  const observer = new MutationObserver(applyTheme);
  observer.observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
  }
})();