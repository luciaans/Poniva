(function (global) {
  'use strict';

  // Sumber resmi via Satu Data Kota Pontianak (ckan.pontianak.go.id):
  // - Penduduk per kelurahan: Disdukcapil Kota Pontianak Semester I Tahun 2026
  // - Jumlah RW/RT: Kecamatan & Sekretariat Daerah Kota Pontianak Tahun 2025
  const rawDistricts = [
    {
      name: 'Pontianak Utara',
      center: [0.005, 109.335],
      points: [
        { name: 'Kelurahan Batulayang', lat: 0.0173, lng: 109.3102, rt: 143, rw: 34, penduduk: 27722 },
        { name: 'Kelurahan Siantan Hilir', lat: 0.0075, lng: 109.3373, rt: 144, rw: 34, penduduk: 36939 },
        { name: 'Kelurahan Siantan Hulu', lat: 0.0008, lng: 109.3639, rt: 142, rw: 33, penduduk: 49749 },
        { name: 'Kelurahan Siantan Tengah', lat: -0.0059, lng: 109.3485, rt: 144, rw: 34, penduduk: 38183 }
      ]
    },
    {
      name: 'Pontianak Barat',
      center: [-0.0167, 109.2998],
      points: [
        { name: 'Kelurahan Pal Lima', lat: -0.0288, lng: 109.293, rt: 78, rw: 12, penduduk: 21373 },
        { name: 'Kelurahan Sungai Beliung', lat: -0.0091, lng: 109.2883, rt: 195, rw: 37, penduduk: 59965 },
        { name: 'Kelurahan Sungai Jawi Dalam', lat: -0.0191, lng: 109.3046, rt: 133, rw: 27, penduduk: 33305 },
        { name: 'Kelurahan Sungai Jawi Luar', lat: -0.0099, lng: 109.3112, rt: 155, rw: 29, penduduk: 39641 }
      ]
    },
    {
      name: 'Pontianak Kota',
      center: [-0.0296, 109.3164],
      points: [
        { name: 'Kelurahan Darat Sekip', lat: -0.0332, lng: 109.3314, rt: 135, rw: 31, penduduk: 9071 },
        { name: 'Kelurahan Mariana', lat: -0.0203, lng: 109.3314, rt: 115, rw: 29, penduduk: 8520 },
        { name: 'Kelurahan Sungai Bangkong', lat: -0.033, lng: 109.32, rt: 128, rw: 29, penduduk: 54317 },
        { name: 'Kelurahan Sungai Jawi', lat: -0.0381, lng: 109.3012, rt: 100, rw: 24, penduduk: 52203 },
        { name: 'Kelurahan Tengah', lat: -0.0241, lng: 109.3142, rt: 42, rw: 8, penduduk: 7253 }
      ]
    },
    {
      name: 'Pontianak Timur',
      center: [-0.042, 109.365],
      points: [
        { name: 'Kelurahan Banjar Serasan', lat: -0.0444, lng: 109.3616, rt: 60, rw: 12, penduduk: 13656 },
        { name: 'Kelurahan Dalam Bugis', lat: -0.0273, lng: 109.3503, rt: 58, rw: 12, penduduk: 18943 },
        { name: 'Kelurahan Parit Mayor', lat: -0.0578, lng: 109.3762, rt: 62, rw: 13, penduduk: 12158 },
        { name: 'Kelurahan Saigon', lat: -0.0408, lng: 109.3722, rt: 64, rw: 13, penduduk: 28567 },
        { name: 'Kelurahan Tambelan Sampit', lat: -0.0336, lng: 109.3531, rt: 55, rw: 11, penduduk: 7781 },
        { name: 'Kelurahan Tanjung Hulu', lat: -0.0285, lng: 109.3701, rt: 61, rw: 12, penduduk: 19997 },
        { name: 'Kelurahan Tanjung Hilir', lat: -0.0242, lng: 109.3571, rt: 61, rw: 13, penduduk: 11980 }
      ]
    },
    {
      name: 'Pontianak Selatan',
      center: [-0.05, 109.335],
      points: [
        { name: 'Kelurahan Akcaya', lat: -0.0468, lng: 109.3287, rt: 108, rw: 24, penduduk: 18969 },
        { name: 'Kelurahan Benua Melayu Laut', lat: -0.0387, lng: 109.3457, rt: 85, rw: 19, penduduk: 8770 },
        { name: 'Kelurahan Benua Melayu Darat', lat: -0.0347, lng: 109.339, rt: 90, rw: 20, penduduk: 25349 },
        { name: 'Kelurahan Kota Baru', lat: -0.0618, lng: 109.3113, rt: 78, rw: 17, penduduk: 21852 },
        { name: 'Kelurahan Parit Tokaya', lat: -0.0656, lng: 109.3224, rt: 52, rw: 12, penduduk: 19668 }
      ]
    },
    {
      name: 'Pontianak Tenggara',
      center: [-0.067, 109.3483],
      points: [
        { name: 'Kelurahan Bangka Belitung Darat', lat: -0.0805, lng: 109.3509, rt: 48, rw: 12, penduduk: 14985 },
        { name: 'Kelurahan Bangka Belitung Laut', lat: -0.0591, lng: 109.3566, rt: 52, rw: 13, penduduk: 13915 },
        { name: 'Kelurahan Bansir Darat', lat: -0.0758, lng: 109.3357, rt: 45, rw: 11, penduduk: 11749 },
        { name: 'Kelurahan Bansir Laut', lat: -0.0526, lng: 109.3501, rt: 45, rw: 11, penduduk: 10080 }
      ]
    }
  ];

  const districts = rawDistricts.map(function (d) {
    const sum = d.points.reduce(
      function (acc, p) {
        return {
          rt: acc.rt + p.rt,
          rw: acc.rw + p.rw,
          penduduk: acc.penduduk + p.penduduk
        };
      },
      { rt: 0, rw: 0, penduduk: 0 }
    );
    return {
      name: d.name,
      center: d.center,
      points: d.points,
      rt: sum.rt,
      rw: sum.rw,
      penduduk: sum.penduduk,
      kelurahanCount: d.points.length
    };
  });

  const totals = districts.reduce(
    function (acc, d) {
      return {
        penduduk: acc.penduduk + d.penduduk,
        rw: acc.rw + d.rw,
        rt: acc.rt + d.rt,
        kecamatan: acc.kecamatan + 1,
        kelurahan: acc.kelurahan + d.kelurahanCount
      };
    },
    { penduduk: 0, rw: 0, rt: 0, kecamatan: 0, kelurahan: 0 }
  );

  function formatNumber(n) {
    return Number(n).toLocaleString('id-ID');
  }

  function normalizeName(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/^kelurahan\s+/, '')
      .replace(/\s+/g, '');
  }

  global.PONIVA_DATA = {
    meta: {
      source: 'Disdukcapil & Sekretariat Daerah Kota Pontianak (Satu Data Kota Pontianak)',
      note: 'Penduduk: Disdukcapil Kota Pontianak Semester I 2026; RW/RT: Sekretariat Daerah Kota Pontianak 2025.'
    },
    districts: districts,
    totals: totals,
    formatNumber: formatNumber,
    normalizeName: normalizeName
  };
})(typeof window !== 'undefined' ? window : globalThis);
