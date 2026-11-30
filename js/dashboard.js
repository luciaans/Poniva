(function () {
  'use strict';

  const data = window.PONIVA_DATA;
  if (!data) return;

  const districts = data.districts.slice().sort(function (a, b) {
    return b.rt - a.rt;
  });
  const totals = data.totals;

  document.getElementById('dashboard-note').textContent =
    'Perbandingan penduduk, RW, dan RT per kecamatan. ' + data.meta.note;
  document.getElementById('stat-penduduk').textContent = data.formatNumber(totals.penduduk);
  document.getElementById('stat-rw').textContent = data.formatNumber(totals.rw);
  document.getElementById('stat-rt').textContent = data.formatNumber(totals.rt);
  document.getElementById('stat-wilayah').textContent =
    data.formatNumber(totals.kecamatan) + ' / ' + data.formatNumber(totals.kelurahan);

  if (typeof Chart !== 'undefined') {
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.borderColor = 'rgba(148, 163, 184, 0.18)';
    Chart.defaults.font.family = "'Inter', system-ui, sans-serif";

    const valueLabelsPlugin = {
      id: 'valueLabels',
      afterDatasetsDraw: function (chart) {
        const ctx = chart.ctx;
        const isHorizontal = chart.options.indexAxis === 'y';
        const dataset = chart.data.datasets[0];
        const meta = chart.getDatasetMeta(0);
        ctx.save();
        ctx.font = "600 11px 'Inter', system-ui, sans-serif";
        ctx.fillStyle = '#e2e8f0';
        meta.data.forEach(function (bar, idx) {
          const val = dataset.data[idx];
          if (isHorizontal) {
            const pct = ((val / totals.penduduk) * 100).toFixed(1);
            const label = data.formatNumber(val) + ' (' + pct + '%)';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, bar.x + 6, bar.y);
          } else {
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(data.formatNumber(val), bar.x, bar.y - 4);
          }
        });
        ctx.restore();
      }
    };

    const rtCtx = document.getElementById('rtChart').getContext('2d');
    new Chart(rtCtx, {
      type: 'bar',
      data: {
        labels: districts.map(function (d) {
          return d.name.replace('Pontianak ', '');
        }),
        datasets: [
          {
            label: 'Jumlah RT',
            data: districts.map(function (d) {
              return d.rt;
            }),
            backgroundColor: '#10b981',
            borderColor: '#34d399',
            borderWidth: 1,
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 20 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                return data.formatNumber(ctx.parsed.y) + ' RT';
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            suggestedMax: 650,
            grid: { color: 'rgba(148, 163, 184, 0.12)' }
          },
          x: {
            grid: { display: false }
          }
        }
      },
      plugins: [valueLabelsPlugin]
    });

    const byPop = data.districts.slice().sort(function (a, b) {
      return b.penduduk - a.penduduk;
    });

    const popCtx = document.getElementById('pendudukChart').getContext('2d');
    new Chart(popCtx, {
      type: 'bar',
      data: {
        labels: byPop.map(function (d) {
          return d.name.replace('Pontianak ', '');
        }),
        datasets: [
          {
            label: 'Penduduk (jiwa)',
            data: byPop.map(function (d) {
              return d.penduduk;
            }),
            backgroundColor: '#059669',
            borderColor: '#34d399',
            borderWidth: 1,
            borderRadius: 6
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { right: 112 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                const val = ctx.parsed.x;
                const pct = ((val / totals.penduduk) * 100).toFixed(1);
                return data.formatNumber(val) + ' jiwa (' + pct + '%)';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            grid: { color: 'rgba(148, 163, 184, 0.12)' },
            ticks: {
              callback: function (v) {
                return Math.round(v / 1000) + 'k';
              }
            }
          },
          y: {
            grid: { display: false }
          }
        }
      },
      plugins: [valueLabelsPlugin]
    });
  }

  const tbody = document.getElementById('tableBody');
  districts.forEach(function (d, idx) {
    const tr = document.createElement('tr');

    const cells = [
      { text: String(idx + 1), cls: 'tabular' },
      { text: d.name, cls: '' },
      { text: data.formatNumber(d.kelurahanCount), cls: 'num' },
      { text: data.formatNumber(d.penduduk), cls: 'num' },
      { text: data.formatNumber(d.rw), cls: 'num' },
      { text: data.formatNumber(d.rt), cls: 'num' }
    ];

    cells.forEach(function (c, i) {
      const td = document.createElement('td');
      td.textContent = c.text;
      if (c.cls) td.className = c.cls;
      if (i === 1) td.style.fontWeight = '600';
      tr.appendChild(td);
    });

    const linkTd = document.createElement('td');
    linkTd.className = 'num';
    const a = document.createElement('a');
    a.className = 'table-link';
    a.href = 'peta.html?kecamatan=' + encodeURIComponent(d.name);
    a.textContent = 'Lihat di Peta →';
    linkTd.appendChild(a);
    tr.appendChild(linkTd);

    tbody.appendChild(tr);
  });

  const tfoot = document.getElementById('tableFoot');
  const totalRow = document.createElement('tr');
  const totalCells = [
    { text: '', cls: '' },
    { text: 'Total Kota Pontianak', cls: '' },
    { text: data.formatNumber(totals.kelurahan), cls: 'num' },
    { text: data.formatNumber(totals.penduduk), cls: 'num' },
    { text: data.formatNumber(totals.rw), cls: 'num' },
    { text: data.formatNumber(totals.rt), cls: 'num' },
    { text: '', cls: 'num' }
  ];
  totalCells.forEach(function (c) {
    const td = document.createElement('td');
    td.textContent = c.text;
    if (c.cls) td.className = c.cls;
    totalRow.appendChild(td);
  });
  tfoot.appendChild(totalRow);
})();
