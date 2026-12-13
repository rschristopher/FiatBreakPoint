/* Hello world test chart — minimal, same pattern as the working top chart. */
(async function () {
  const el = document.getElementById("fb-measures-chart");
  if (!el || typeof Chart === "undefined") return;

  const res = await fetch(el.dataset.json);
  const d = await res.json();

  new Chart(el, {
    type: "line",
    data: {
      labels: d.dates,
      datasets: [
        {
          label: "Test line",
          data: d.dates.map((_, i) => i),
          borderColor: "#e11d48",
          pointRadius: 0,
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { display: false } },
    },
  });
})();
