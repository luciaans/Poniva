(function () {
  'use strict';

  const data = window.PONIVA_DATA;
  if (!data) return;

  const districts = data.districts;
  const totals = data.totals;

  const summaryHeading = document.getElementById('sidebar-summary-heading');
  const totalPendudukEl = document.getElementById('total-penduduk');
  const totalRwEl = document.getElementById('total-rw');
  const totalRtEl = document.getElementById('total-rt');
  const countPillEl = document.getElementById('total-markers');
  const mapStatusEl = document.getElementById('map-status');
  const rankListEl = document.getElementById('rank-list');
  const mobileSelectEl = document.getElementById('mobile-district-select');
  const showAllBtn = document.getElementById('show-all-btn');
  const resetBtn = document.getElementById('reset-map-btn');
  const mapEl = document.getElementById('map');

  document.getElementById('map-data-note').textContent =
    data.meta.source + '. ' + data.meta.note;

  function updateSummary(district) {
    if (district) {
      summaryHeading.textContent = 'Ringkasan: ' + district.name;
      totalPendudukEl.textContent = data.formatNumber(district.penduduk);
      totalRwEl.textContent = data.formatNumber(district.rw);
      totalRtEl.textContent = data.formatNumber(district.rt);
    } else {
      summaryHeading.textContent = 'Ringkasan: Kota Pontianak';
      totalPendudukEl.textContent = data.formatNumber(totals.penduduk);
      totalRwEl.textContent = data.formatNumber(totals.rw);
      totalRtEl.textContent = data.formatNumber(totals.rt);
    }
  }

  function setStatus(message, isError, withRetry) {
    mapStatusEl.classList.toggle('is-error', Boolean(isError));
    mapStatusEl.textContent = message;
    if (withRetry) {
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'btn btn-secondary btn-sm';
      retry.style.marginLeft = '0.75rem';
      retry.textContent = 'Coba Ulang';
      retry.addEventListener('click', loadBoundaryGeoJson);
      mapStatusEl.appendChild(retry);
    }
  }

  updateSummary(null);
  countPillEl.textContent =
    data.formatNumber(totals.kecamatan) +
    ' Kecamatan · ' +
    data.formatNumber(totals.kelurahan) +
    ' Kelurahan';

  let activeDistrictName = null;
  const districtButtons = new Map();

  districts.forEach(function (d) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'district-btn';
    btn.setAttribute('aria-pressed', 'false');

    const nameSpan = document.createElement('span');
    nameSpan.className = 'district-btn-name';
    nameSpan.textContent = d.name;

    const metaSpan = document.createElement('span');
    metaSpan.className = 'district-btn-meta';
    metaSpan.textContent = data.formatNumber(d.rt) + ' RT';

    btn.appendChild(nameSpan);
    btn.appendChild(metaSpan);
    btn.addEventListener('click', function () {
      focusOnDistrict(d.name, { scrollToMap: true, updateUrl: true });
    });

    districtButtons.set(d.name, btn);
    rankListEl.appendChild(btn);

    if (mobileSelectEl) {
      const opt = document.createElement('option');
      opt.value = d.name;
      opt.textContent = d.name + ' (' + data.formatNumber(d.rt) + ' RT)';
      mobileSelectEl.appendChild(opt);
    }
  });

  if (mobileSelectEl) {
    mobileSelectEl.addEventListener('change', function () {
      if (mobileSelectEl.value) {
        focusOnDistrict(mobileSelectEl.value, { scrollToMap: false, updateUrl: true });
      } else {
        resetMap();
      }
    });
  }

  function setActiveButton(districtName) {
    activeDistrictName = districtName;
    districtButtons.forEach(function (btn, name) {
      btn.setAttribute('aria-pressed', name === districtName ? 'true' : 'false');
    });
    if (mobileSelectEl) {
      mobileSelectEl.value = districtName || '';
    }
  }

  const map = L.map('map').setView([-0.02, 109.34], 12);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(map);

  function getColor(rt) {
    if (rt >= 550) return '#065f46';
    if (rt >= 500) return '#059669';
    if (rt >= 400) return '#10b981';
    return '#34d399';
  }

  function buildInfoCard(title, rows, hintText) {
    const wrap = document.createElement('div');
    wrap.className = 'info-card';

    const h4 = document.createElement('h4');
    h4.textContent = title;
    wrap.appendChild(h4);

    rows.forEach(function (row) {
      const p = document.createElement('p');
      const label = document.createElement('span');
      label.textContent = row[0];
      const val = document.createElement('b');
      val.textContent = row[1];
      p.appendChild(label);
      p.appendChild(val);
      wrap.appendChild(p);
    });

    if (hintText) {
      const hint = document.createElement('div');
      hint.className = 'info-card-hint';
      hint.textContent = hintText;
      wrap.appendChild(hint);
    }

    return wrap;
  }

  function createCustomMarker(point, districtName) {
    const isLarge = point.rt > 100;
    const icon = L.divIcon({
      className: 'custom-div-icon',
      html:
        '<div class="custom-marker' +
        (isLarge ? ' custom-marker-large' : '') +
        '">' +
        String(point.rt) +
        '</div>',
      iconSize: [isLarge ? 38 : 32, isLarge ? 38 : 32],
      iconAnchor: [isLarge ? 19 : 16, isLarge ? 19 : 16]
    });

    const marker = L.marker([point.lat, point.lng], {
      icon: icon,
      title: point.name
    });

    marker.bindPopup(
      buildInfoCard(point.name, [
        ['Kecamatan', districtName],
        ['Penduduk', data.formatNumber(point.penduduk) + ' jiwa'],
        ['Total RW', data.formatNumber(point.rw)],
        ['Total RT', data.formatNumber(point.rt)]
      ]),
      { maxWidth: 300 }
    );

    return marker;
  }

  let activeCluster = null;
  let geoJsonLayer = null;
  const districtBoundsMap = new Map();

  function clearMarkers() {
    if (activeCluster) {
      map.removeLayer(activeCluster);
      activeCluster = null;
    }
  }

  function showDistrictMarkers(district) {
    clearMarkers();
    const cluster = L.markerClusterGroup({
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: true,
      zoomToBoundsOnClick: true,
      maxClusterRadius: 55
    });

    district.points.forEach(function (point) {
      cluster.addLayer(createCustomMarker(point, district.name));
    });

    activeCluster = cluster;
    map.addLayer(cluster);
  }

  function showAllMarkers() {
    clearMarkers();
    const cluster = L.markerClusterGroup({
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: true,
      zoomToBoundsOnClick: true,
      maxClusterRadius: 55
    });

    districts.forEach(function (d) {
      d.points.forEach(function (point) {
        cluster.addLayer(createCustomMarker(point, d.name));
      });
    });

    activeCluster = cluster;
    map.addLayer(cluster);
    setActiveButton(null);
    updateSummary(null);
    syncUrlParam(null);

    if (geoJsonLayer) {
      geoJsonLayer.setStyle(styleFeature);
      map.fitBounds(geoJsonLayer.getBounds(), { padding: [20, 20] });
    }
    setStatus(
      'Menampilkan seluruh ' + data.formatNumber(totals.kelurahan) + ' kelurahan di Kota Pontianak.',
      false,
      false
    );
  }

  function syncUrlParam(districtName) {
    if (!window.history || !window.history.replaceState) return;
    const url = new URL(window.location.href);
    if (districtName) {
      url.searchParams.set('kecamatan', districtName);
    } else {
      url.searchParams.delete('kecamatan');
    }
    window.history.replaceState(null, '', url.toString());
  }

  function findDistrict(name) {
    if (!name) return null;
    const target = name.trim().toLowerCase();
    return (
      districts.find(function (d) {
        return d.name.toLowerCase() === target;
      }) || null
    );
  }

  function styleFeature(feature) {
    const distName = feature.properties && feature.properties.district;
    const d = findDistrict(distName);
    const isSelected = activeDistrictName && d && d.name === activeDistrictName;
    return {
      fillColor: d ? getColor(d.rt) : '#475569',
      weight: isSelected ? 3 : 1.5,
      color: isSelected ? '#f8fafc' : '#0f172a',
      fillOpacity: activeDistrictName ? (isSelected ? 0.62 : 0.25) : 0.45
    };
  }

  function focusOnDistrict(districtName, opts) {
    const options = opts || {};
    const district = findDistrict(districtName);
    if (!district) return;

    setActiveButton(district.name);
    updateSummary(district);
    showDistrictMarkers(district);

    if (geoJsonLayer) {
      geoJsonLayer.setStyle(styleFeature);
    }

    const bounds = districtBoundsMap.get(district.name);
    if (bounds) {
      map.fitBounds(bounds, { padding: [32, 32] });
    } else {
      map.setView(district.center, 14);
    }

    if (options.updateUrl !== false) {
      syncUrlParam(district.name);
    }

    setStatus(
      district.name +
        ': ' +
        district.kelurahanCount +
        ' kelurahan · ' +
        data.formatNumber(district.penduduk) +
        ' jiwa · ' +
        data.formatNumber(district.rt) +
        ' RT.',
      false,
      false
    );

    if (options.scrollToMap && window.innerWidth < 1024) {
      mapEl.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }

  function resetMap() {
    clearMarkers();
    setActiveButton(null);
    updateSummary(null);
    syncUrlParam(null);
    if (geoJsonLayer) {
      geoJsonLayer.setStyle(styleFeature);
      map.fitBounds(geoJsonLayer.getBounds(), { padding: [20, 20] });
    } else {
      map.setView([-0.02, 109.34], 12);
    }
    setStatus(
      'Batas 6 kecamatan aktif. Pilih kecamatan di peta atau daftar untuk melihat kelurahan.',
      false,
      false
    );
  }

  showAllBtn.addEventListener('click', showAllMarkers);
  resetBtn.addEventListener('click', resetMap);

  function loadBoundaryGeoJson() {
    setStatus('Memuat batas wilayah kecamatan…', false, false);
    fetch('data/6171.geojson')
      .then(function (r) {
        if (!r.ok) {
          throw new Error('HTTP ' + r.status);
        }
        return r.json();
      })
      .then(function (geo) {
        if (geoJsonLayer) {
          map.removeLayer(geoJsonLayer);
        }
        districtBoundsMap.clear();

        geoJsonLayer = L.geoJson(geo, {
          style: styleFeature,
          onEachFeature: function (feature, layer) {
            const props = feature.properties || {};
            const d = findDistrict(props.district);
            if (!d) return;

            const existingBounds = districtBoundsMap.get(d.name);
            const featureBounds = layer.getBounds();
            if (existingBounds) {
              existingBounds.extend(featureBounds);
            } else {
              districtBoundsMap.set(d.name, L.latLngBounds(featureBounds.getSouthWest(), featureBounds.getNorthEast()));
            }

            const villageNorm = data.normalizeName(props.village);
            const kelPoint = d.points.find(function (p) {
              return data.normalizeName(p.name) === villageNorm;
            });

            if (kelPoint) {
              layer.bindPopup(
                buildInfoCard(
                  kelPoint.name,
                  [
                    ['Kecamatan', d.name],
                    ['Penduduk', data.formatNumber(kelPoint.penduduk) + ' jiwa'],
                    ['RW / RT', data.formatNumber(kelPoint.rw) + ' / ' + data.formatNumber(kelPoint.rt)]
                  ],
                  'Klik wilayah untuk fokus kecamatan ' + d.name
                )
              );
            } else {
              layer.bindPopup(
                buildInfoCard(d.name, [
                  ['Penduduk', data.formatNumber(d.penduduk) + ' jiwa'],
                  ['Jumlah RW', data.formatNumber(d.rw)],
                  ['Jumlah RT', data.formatNumber(d.rt)]
                ])
              );
            }

            layer.on({
              mouseover: function (e) {
                e.target.setStyle({
                  weight: 3,
                  color: '#ffffff',
                  fillOpacity: 0.9
                });
              },
              mouseout: function (e) {
                geoJsonLayer.resetStyle(e.target);
              },
              click: function () {
                focusOnDistrict(d.name, { scrollToMap: false, updateUrl: true });
              }
            });
          }
        }).addTo(map);

        const initialDistrict = new URLSearchParams(window.location.search).get('kecamatan');
        if (initialDistrict && findDistrict(initialDistrict)) {
          focusOnDistrict(initialDistrict, { scrollToMap: false, updateUrl: false });
        } else {
          map.fitBounds(geoJsonLayer.getBounds(), { padding: [20, 20] });
          setStatus(
            'Batas 6 kecamatan (29 kelurahan) termuat. Pilih wilayah untuk melihat rincian.',
            false,
            false
          );
        }
      })
      .catch(function () {
        const hint =
          window.location.protocol === 'file:'
            ? 'Jalankan lewat web server lokal (bukan file://) agar batas wilayah dapat dimuat.'
            : 'Gagal memuat file batas wilayah data/6171.geojson.';
        setStatus(hint, true, true);
      });
  }

  loadBoundaryGeoJson();

  // Lazy-load external RSS news safely using DOM APIs (no innerHTML injection)
  const newsDisclosure = document.getElementById('news-disclosure');
  const newsContainer = document.getElementById('news-container');
  let newsLoaded = false;

  function isSafeHttpUrl(rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch (_) {
      return false;
    }
  }

  async function loadNews() {
    if (newsLoaded) return;
    newsLoaded = true;
    newsContainer.textContent = 'Memuat berita terkini…';

    try {
      const rssResponse = await fetch(
        'https://api.rss2json.com/v1/api.json?rss_url=https://www.antaranews.com/rss/terkini'
      );
      if (!rssResponse.ok) throw new Error('HTTP ' + rssResponse.status);
      const rssData = await rssResponse.json();

      if (!rssData.items || !rssData.items.length) {
        throw new Error('Kosong');
      }

      newsContainer.textContent = '';
      rssData.items.slice(0, 3).forEach(function (item) {
        if (!isSafeHttpUrl(item.link)) return;

        const a = document.createElement('a');
        a.className = 'news-item';
        a.href = item.link;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';

        const imgMatch =
          typeof item.description === 'string'
            ? item.description.match(/<img[^>]+src="([^">]+)"/)
            : null;
        if (imgMatch && isSafeHttpUrl(imgMatch[1])) {
          const img = document.createElement('img');
          img.className = 'news-thumb';
          img.src = imgMatch[1];
          img.alt = '';
          img.width = 56;
          img.height = 56;
          img.addEventListener('error', function () {
            img.remove();
          });
          a.appendChild(img);
        }

        const body = document.createElement('div');
        const h3 = document.createElement('h3');
        h3.className = 'news-title';
        h3.textContent = item.title || 'Berita';

        const dateP = document.createElement('p');
        dateP.className = 'news-date';
        const dt = new Date(item.pubDate);
        dateP.textContent = Number.isNaN(dt.getTime())
          ? ''
          : dt.toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            });

        body.appendChild(h3);
        body.appendChild(dateP);
        a.appendChild(body);
        newsContainer.appendChild(a);
      });
    } catch (_) {
      newsLoaded = false;
      newsContainer.textContent = '';
      const msg = document.createElement('p');
      msg.className = 'section-note';
      msg.textContent = 'Tidak dapat memuat berita saat ini.';
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'btn btn-secondary btn-sm';
      retryBtn.textContent = 'Coba Lagi';
      retryBtn.addEventListener('click', loadNews);
      newsContainer.appendChild(msg);
      newsContainer.appendChild(retryBtn);
    }
  }

  if (newsDisclosure) {
    newsDisclosure.addEventListener('toggle', function () {
      if (newsDisclosure.open) {
        loadNews();
      }
    });
  }
})();
