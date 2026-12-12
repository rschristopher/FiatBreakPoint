/* Fiat Breakpoint vector chart — Chart.js, client-side.
 * Reads assets/data/chart_data.json (weekly points + event markers).
 *
 * Design: the three vectors as separate lines on a shared 0-100 axis
 * (each vector is independently 0-100; stacking them was misleading).
 * Composite drawn as a dashed black/white line that adapts to the active
 * theme. Breakpoint threshold at 75. Event markers as vertical lines.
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
    return document.body.getAttribute("data-md-color-scheme") === "slate" ||
      (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }
  function compositeColor() {
    return isDark() ? css("--md-default-fg-color", "#e0e0e0") : css("--md-default-fg-color", "#111");
  }

  const eventLines = {
    id: "eventLines",
    afterDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      ctx.save();
      d.events.forEach((ev) => {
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
        ctx.fillStyle = isDark() ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.6)";
        ctx.font = "11px sans-serif";
        ctx.save();
        ctx.translate(x + 10, chartArea.top + 40);
        ctx.rotate(Math.PI / 2);
        ctx.fillText(ev.label, 0, 0);
        ctx.restore();
      });
      // breakpoint threshold at 75
      ctx.strokeStyle = "rgba(197,48,48,0.6)";
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      const y75 = scales.y.getPixelForValue(75);
      ctx.moveTo(chartArea.left, y75);
      ctx.lineTo(chartArea.right, y75);
      ctx.stroke();
      ctx.setLineDash([]);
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
          backgroundColor: "transparent",
          pointRadius: 0,
          borderWidth: 1.5,
        },
        {
          label: "Banking / CRE wall",
          data: d.banking,
          borderColor: "#d97706",
          backgroundColor: "transparent",
          pointRadius: 0,
          borderWidth: 1.5,
        },
        {
          label: "Employment trap door",
          data: d.employment,
          borderColor: "#8b5cf6",
          backgroundColor: "transparent",
          pointRadius: 0,
          borderWidth: 1.5,
        },
        {
          label: "Composite",
          data: d.composite,
          borderColor: compositeColor(),
          backgroundColor: "transparent",
          borderDash: [6, 3],
          pointRadius: 0,
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: tickColor },
        },
        tooltip: { mode: "index", intersect: false },
      },
      scales: {
        x: {
          ticks: { maxTicksLimit: 12, autoSkip: true, color: tickColor },
          grid: { color: gridColor },
        },
        y: {
          min: 0,
          max: 100,
          title: { display: true, text: "Vector risk score (0-100)", color: tickColor },
          ticks: { color: tickColor },
          grid: { color: gridColor },
        },
      },
    },
    plugins: [eventLines],
  });

  // re-render composite color when theme toggles (Material theme classes)
  const observer = new MutationObserver(() => {
    chart.data.datasets[3].borderColor = compositeColor();
    chart.update("none");
  });
  observer.observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      chart.data.datasets[3].borderColor = compositeColor();
      chart.update("none");
    });
  }
})();