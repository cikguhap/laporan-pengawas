// Penjana PDF Notis Salah Laku (Lampiran 19). Fail yang sama digunakan oleh aplikasi dan Apps Script (NotisPDF.gs).
// notisPdf(n) memulangkan kandungan PDF sebagai rentetan bait (satu aksara = satu bait).
function notisPdf(n) { return pdfDokumen_([halamanNotis_(n)]); }
/** Laporan Pengawas (harian), diikuti setiap notis salah laku hari itu sebagai lampiran. */
function harianPdf(h) { return pdfDokumen_(halamanHarian_(h).concat((h.notis || []).map(halamanNotis_))); }
/** Laporan Mingguan: rumusan notis salah laku dan laporan harian, dengan tandatangan pelapor. */
function mingguanPdf(m) { return pdfDokumen_(halamanMingguan_(m)); }
function halamanMingguan_(m) {
  var KIRI = 56, LEBAR = 566, HAD = 895, helai = [], A, y;
  var NAMA = ['Lewat ke Sekolah', 'Ponteng Perhimpunan', 'Ponteng Kelas', 'Kesalahan Kekemasan Diri', 'Kesalahan Tingkah Laku'];
  var HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  function tkh(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; }
  function hari(iso) { var p = String(iso).split('-'); return HARI[new Date(Date.UTC(+p[0], p[1] - 1, +p[2], 12)).getUTCDay()]; }
  function baru() { A = pdfAlat_(); A.o.push('1 J 1 j 0.7 w 0 G 0 g'); helai.push(A.o); y = 70; }
  function perlu(h) { if (y + h > HAD) baru(); }
  function balut(t, lebar, saiz, font) {
    var keluar = [], b = '';
    A.bersih(t).split(' ').forEach(function (k) {
      if (b && A.lebar(b + ' ' + k, saiz, font) > lebar) { keluar.push(b); b = ''; }
      b = b ? b + ' ' + k : k;
      while (b.length > 1 && A.lebar(b, saiz, font) > lebar) {
        var i = b.length; while (i > 1 && A.lebar(b.slice(0, i), saiz, font) > lebar) i--;
        keluar.push(b.slice(0, i)); b = b.slice(i);
      }
    });
    if (b) keluar.push(b);
    return keluar.length ? keluar : [''];
  }
  function tajuk(t) { perlu(70); y += 14; A.teks(KIRI, y, t, 13, 2); A.garis([KIRI, y + 6, KIRI + LEBAR, y + 6], 1.2); y += 24; }
  function ayat(t, inden, font) {
    String(t || '').split('\n').forEach(function (p) {
      if (!p.trim()) return;
      balut(p, LEBAR - (inden || 0), 11.5, font || 1).forEach(function (b) { perlu(17); A.teks(KIRI + (inden || 0), y, b, 11.5, font || 1); y += 17; });
    });
  }
  /** Jadual dengan tajuk lajur; diulang pada halaman baharu. */
  function jadual(lebar, kepala, baris) {
    function lukisBaris(sel, font) {
      // Fon sel dikecilkan supaya perkataan panjang tidak dipotong di tengah.
      var saiz = sel.map(function (v, i) {
        var z = 10.5;
        while (z > 7 && A.bersih(v).split(' ').some(function (k) { return A.lebar(k, z, font) > lebar[i] - 10; })) z -= 0.5;
        return z;
      });
      var isi = sel.map(function (v, i) { return balut(v, lebar[i] - 10, saiz[i], font); });
      var t = Math.max.apply(null, isi.map(function (x) { return x.length; })) * 14 + 7;
      if (y + t > HAD) { baru(); if (font !== 2) lukisBaris(kepala, 2); }
      var x = KIRI;
      isi.forEach(function (B, i) { A.kotak(x, y - 12, lebar[i], t); B.forEach(function (b, j) { A.teks(x + 5, y + 2 + j * 14, b, saiz[i], font); }); x += lebar[i]; });
      y += t;
    }
    perlu(60); lukisBaris(kepala, 2); baris.forEach(function (r) { lukisBaris(r, 1); }); y += 8;
  }

  var N = (m.notis || []).slice().sort(function (a, b) { return a.tarikh + a.masa < b.tarikh + b.masa ? -1 : 1; });
  var L = (m.harian || []).slice().sort(function (a, b) { return a.tarikh + a.pasukan < b.tarikh + b.pasukan ? -1 : 1; });
  var P = (m.pasukan || []).slice();
  N.concat(L).forEach(function (o) { if (P.indexOf(o.pasukan) < 0) P.push(o.pasukan); });
  var jumlah = [0, 0, 0, 0, 0];
  N.forEach(function (n) { (n.kesalahan || []).forEach(function (k) { jumlah[k - 1]++; }); });
  var total = jumlah.reduce(function (a, b) { return a + b; }, 0);

  baru();
  A.teks(339, y, 'LAPORAN MINGGUAN PENGAWAS', 16, 2, 'tengah'); y += 20;
  A.teks(339, y, 'BADAN PENGAWAS SMK BUGAYA II', 12, 2, 'tengah'); y += 30;
  A.teks(KIRI, y, 'MINGGU: ' + tkh(m.mula) + ' hingga ' + tkh(m.akhir), 12, 1); y += 18;
  A.teks(KIRI, y, 'Notis salah laku: ' + N.length + '  |  Jumlah kesalahan: ' + total + '  |  Laporan harian: ' + L.length, 12, 1); y += 10;

  tajuk('A. Rumusan notis salah laku');
  jadual([426, 140], ['Kesalahan', 'Jumlah'], NAMA.map(function (k, i) { return [(i + 1) + '. ' + k, String(jumlah[i])]; }).concat([['JUMLAH', String(total)]]));
  jadual([206, 120, 120, 120], ['Pasukan', 'Notis', 'Kesalahan', 'Laporan harian'], P.map(function (p) {
    var M = N.filter(function (n) { return n.pasukan === p; });
    return [p, String(M.length), String(M.reduce(function (a, n) { return a + (n.kesalahan || []).length; }, 0)),
      String(L.filter(function (h) { return h.pasukan === p; }).length)];
  }));
  if (N.length) {
    jadual([48, 180, 92, 246], ['Tarikh', 'Nama murid', 'Ting/Tahun', 'Kesalahan'], N.map(function (n) {
      return [tkh(n.tarikh).slice(0, 5), n.nama, n.kelas, (n.kesalahan || []).map(function (k) {
        var t = k === 4 ? n.nyata4 : k === 5 ? n.nyata5 : ''; return NAMA[k - 1] + (t ? ' (' + t + ')' : ''); }).join(', ')];
    }));
  } else ayat('Tiada notis salah laku pada minggu ini.');

  tajuk('B. Rumusan laporan harian');
  if (!L.length) ayat('Tiada laporan harian diterima pada minggu ini.');
  L.forEach(function (h) {
    perlu(70);
    ayat(hari(h.tarikh) + ' ' + tkh(h.tarikh) + '  |  ' + h.pasukan + '  |  ' + h.tempat, 0, 2);
    [['Pemerhatian', h.pemerhatian], ['Kebersihan', h.kebersihan], ['Kejadian disiplin', h.kejadian], ['Lain-lain', h.lain]].forEach(function (r) {
      if (r[1]) ayat(r[0] + ': ' + r[1], 14);
    });
    y += 6;
  });

  tajuk('C. Laporan Ketua Pengawas');
  [['Pencapaian', m.pencapaian], ['Isu utama disiplin', m.isu], ['Pasukan terbaik', m.pasukanTerbaik], ['Cadangan penambahbaikan', m.cadangan],
   ['Perhatian guru disiplin', m.perhatian]].forEach(function (r) { perlu(34); ayat(r[0], 0, 2); ayat(r[1] || '-', 14); y += 4; });

  perlu(140); y += 14;
  A.teks(KIRI, y, 'DILAPORKAN OLEH:', 12, 1); A.teks(360, y, 'DISAHKAN OLEH:', 12, 1);
  (m.ttd || []).forEach(function (s) {
    var q = [];
    for (var i = 0; i + 1 < s.length; i += 2) q.push(90 + s[i] * 0.16, y + 8 + s[i + 1] * 0.16);
    if (q.length) A.garis(q, 1.4);
  });
  [KIRI, 360].forEach(function (x) { A.garis([x, y + 62, x + 215, y + 62], 0.6); A.teks(x, y + 80, '(', 12, 1); A.teks(x + 215, y + 80, ')', 12, 1, 'kanan'); });
  var bil = A.muat(KIRI + 107, y + 79, m.pelapor, 11, 195, 2, 'bawah');
  A.muat(KIRI + 107, y + 83 + bil * 13, m.jawatan, 10, 210, 2, 'bawah');

  return helai.map(function (o, i) {
    A = pdfAlat_();
    A.teks(KIRI, 930, (m.id ? 'No. rujukan: ' + m.id + '   |   ' : '') + 'Muka ' + (i + 1) + '/' + helai.length + '   |   Sistem Laporan Pengawas', 9.5, 1);
    return o.concat(A.o).join('\n');
  });
}
function pdfAlat_() {
  var W = '278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584'.split(',');
  var WB = '278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584'.split(',');
  // Koordinat mengikut grid 678 x 959 (sama dengan contoh Lampiran 19), dipetakan ke A4.
  var s = 595.28 / 678, H = 841.89, o = [];
  function f(v) { return (Math.round(v * 100) / 100).toString(); }
  function X(x) { return f(x * s); }
  function Y(y) { return f(H - y * s); }
  function bersih(t) {
    return String(t == null ? '' : t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-')
      .replace(/\s+/g, ' ').replace(/[^\x20-\x7e\xa0-\xff]/g, '?');
  }
  function lebar(t, saiz, font) {
    var T = font === 1 ? W : WB, j = 0;
    for (var i = 0; i < t.length; i++) j += +(T[t.charCodeAt(i) - 32] || 556);
    return j * saiz / 1000;
  }
  function teks(x, y, t, saiz, font, susun, maks) {
    t = bersih(t); font = font || 1;
    if (maks) {
      while (saiz > 7 && lebar(t, saiz, font) > maks) saiz -= 0.5;
      while (t.length && lebar(t, saiz, font) > maks) t = t.slice(0, -1);
    }
    var w = lebar(t, saiz, font);
    if (susun === 'tengah') x -= w / 2; else if (susun === 'kanan') x -= w;
    o.push('BT /F' + font + ' ' + f(saiz * s) + ' Tf ' + X(x) + ' ' + Y(y) + ' Td (' + t.replace(/([\\()])/g, '\\$1') + ') Tj ET');
  }
  function kotak(x, y, w, h) { o.push(X(x) + ' ' + Y(y + h) + ' ' + f(w * s) + ' ' + f(h * s) + ' re S'); }
  function garis(p, tebal) {
    var c = (tebal ? f(tebal * s) + ' w ' : '') + X(p[0]) + ' ' + Y(p[1]) + ' m';
    for (var i = 2; i < p.length; i += 2) c += ' ' + X(p[i]) + ' ' + Y(p[i + 1]) + ' l';
    o.push('q ' + c + ' S Q');
  }
  function tanda(x, y, w, h) { garis([x + w * 0.25, y + h * 0.55, x + w * 0.44, y + h * 0.8, x + w * 0.76, y + h * 0.2], 2.2); }
  /** Teks panjang dalam ruang: balut ikut perkataan, kecilkan fon jika perlu. Tiada teks dibuang. */
  function muat(x, y, t, saiz, lebarMaks, maksBaris, susun, font) {
    t = bersih(t).trim(); font = font || 1;
    if (!t) return 1;
    var B;
    for (;;) {
      B = []; var b = '', patah = false;
      t.split(' ').forEach(function (k) {
        if (b && lebar(b + ' ' + k, saiz, font) > lebarMaks) { B.push(b); b = ''; }
        b = b ? b + ' ' + k : k;
        while (b.length > 1 && lebar(b, saiz, font) > lebarMaks) {
          var i = b.length; while (i > 1 && lebar(b.slice(0, i), saiz, font) > lebarMaks) i--;
          B.push(b.slice(0, i)); b = b.slice(i); patah = true;
        }
      });
      if (b) B.push(b);
      if ((!patah && B.length <= maksBaris) || saiz <= 6) break;
      saiz -= 0.5;
    }
    var jarak = saiz * 1.15;
    // y ialah garis dasar bagi satu baris; beberapa baris dipusatkan di sekitarnya.
    var mula = susun === 'bawah' ? y : y - (B.length - 1) * jarak / 2;
    B.forEach(function (v, i) { teks(x, mula + i * jarak, v, saiz, font, susun === 'bawah' ? 'tengah' : susun); });
    return B.length;
  }
  return { muat: muat, o: o, s: s, f: f, X: X, Y: Y, bersih: bersih, lebar: lebar, teks: teks, kotak: kotak, garis: garis, tanda: tanda };
}
function halamanNotis_(n) {
  var A = pdfAlat_(), muat = A.muat, o = A.o, s = A.s, f = A.f, X = A.X, Y = A.Y, teks = A.teks, kotak = A.kotak, garis = A.garis, tanda = A.tanda;
  var p = String(n.tarikh || '').split('-'), tarikh = p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : '';
  var K = n.kesalahan || [], R = n.rujuk || [];

  o.push('1 J 1 j 0.9 w 0 G 0 g');
  teks(622, 65, 'LAMPIRAN 19', 17.5, 2, 'kanan');
  teks(622, 84, '(Notis Salah Laku Murid)', 12, 3, 'kanan');
  kotak(52, 104, 570, 784);
  ['NOTIS SALAH LAKU', 'BADAN PENGAWAS', n.sekolah || 'SMK BUGAYA II', '(BIRO DISIPLIN)'].forEach(function (t, i) { teks(337, 130 + i * 18.6, t, 13, 2, 'tengah'); });

  teks(59, 260, 'Tarikh:', 12.5, 2); kotak(126, 238, 135, 37); teks(193, 261, tarikh, 13, 1, 'tengah', 127);
  teks(286, 260, 'Masa:', 12.5, 2); kotak(347, 238, 101, 37); teks(397, 261, n.masa, 13, 1, 'tengah', 93);
  teks(456, 260, 'Ting/Tahun:', 12.5, 1); kotak(532, 238, 83, 37); muat(573.5, 261, n.kelas, 13, 77, 2, 'tengah');
  teks(59, 316, 'Nama Murid:', 12.5, 2); kotak(152, 289, 447, 45); muat(164, 316, n.nama, 13.5, 425, 2);

  teks(59, 360, 'KESALAHAN MURID:-', 12.5, 2);
  var butir = [[382, 369, '1. Lewat ke Sekolah'], [409, 396, '2. Ponteng Perhimpunan'], [436, 423, '3. Ponteng Kelas'],
               [463, 450, '4. Kesalahan Kekemasan Diri'], [532, 519, '5. Kesalahan Tingkah Laku']];
  butir.forEach(function (b, i) {
    teks(59, b[0], b[2], 12.5, 1);
    kotak(414, b[1], 39, 20);
    if (K.indexOf(i + 1) >= 0) tanda(414, b[1], 39, 20);
  });
  [[482, 'Cth: Pakaian/Tanda Nama/ Lencana /Rambut/Kuku /dll)', n.nyata4], [551, 'Cth: Lawan Arahan Pengawas/Buli/Bergaduh /dll)', n.nyata5]].forEach(function (b) {
    teks(70, b[0], b[1], 12.5, 1);
    teks(70, b[0] + 19, '( Nyatakan:', 12.5, 1);
    o.push('q [0.8 2] 0 d'); o.push(X(140) + ' ' + Y(b[0] + 21) + ' m ' + X(516) + ' ' + Y(b[0] + 21) + ' l S Q');
    teks(519, b[0] + 19, ')', 12.5, 1);
    // Kesalahan panjang menggunakan baris Cth dan baris Nyatakan.
    if (b[2]) {
      var dua = A.lebar(A.bersih(b[2]), 11, 1) > 368;
      muat(144, b[0] + (dua ? 23 : 17), b[2], dua ? 11 : 12.5, 368, dua ? 2 : 1);
    }
  });

  teks(59, 627, 'Tandatangan Pencatat:', 12.5, 2); kotak(286, 600, 329, 46);
  (n.ttd || []).forEach(function (L) {
    var q = [];
    for (var i = 0; i + 1 < L.length; i += 2) q.push(381 + L[i] * 0.14, 602 + L[i + 1] * 0.14);
    if (q.length === 2) q.push(q[0] + 0.5, q[1]);
    if (q.length) garis(q, 1.4);
  });
  teks(59, 686, 'Nama:', 12.5, 2); kotak(176, 660, 439, 45); muat(188, 687, n.pencatat, 13, 417, 2);
  teks(59, 745, 'Jawatan:', 12.5, 2); kotak(176, 719, 439, 45); muat(188, 746, n.jawatan, 13, 417, 2);

  teks(59, 793, 'Kes Dirujuk kepada:', 12.5, 1);
  [['PK HEM', 269, 330], ['DISIPLIN', 396, 462], ['UBK', 527, 566]].forEach(function (r) {
    teks(r[1], 793, r[0], 12.5, 2); kotak(r[2], 777, 26, 24);
    if (R.indexOf(r[0]) >= 0) tanda(r[2], 777, 26, 24);
  });
  o.push('q [4 3] 0 d 1.5 w'); kotak(370, 838, 244, 33); o.push('Q');
  teks(382, 859, 'Salinan PKHEM/DISIPLIN/UBK', 11.5, 2);
  if (n.id) teks(52, 906, 'No. rujukan: ' + n.id + (n.dihantar ? '   |   Dihantar: ' + n.dihantar : '') + '   |   Sistem Laporan Pengawas', 9.5, 1);

  return o.join('\n');
}
function halamanHarian_(h) {
  var LEBAR = 542, KIRI = 68, baris = [], A = pdfAlat_();
  function balut(t, inden) {
    var kata = A.bersih(t).split(' '), b = '', mula = baris.length;
    function tolak() { baris.push({ t: b, x: baris.length === mula ? 0 : inden }); b = ''; }
    kata.forEach(function (k) {
      var had = LEBAR - (baris.length === mula ? 0 : inden);
      if (b && A.lebar(b + ' ' + k, 12, 1) > had) { tolak(); had = LEBAR - inden; }
      b = b ? b + ' ' + k : k;
      while (A.lebar(b, 12, 1) > had) {
        var i = b.length; while (i > 1 && A.lebar(b.slice(0, i), 12, 1) > had) i--;
        var baki = b.slice(i); b = b.slice(0, i); tolak(); b = baki; had = LEBAR - inden;
      }
    });
    if (b) tolak();
  }
  function perenggan(tajuk, isi) {
    baris.push({ t: tajuk, x: 0, tebal: true });
    String(isi || '').trim().split('\n').forEach(function (x) { if (x.trim()) balut(x, 0); });
    if (!String(isi || '').trim()) balut('Tiada.', 0);
  }
  var nama = ['Lewat ke Sekolah', 'Ponteng Perhimpunan', 'Ponteng Kelas', 'Kesalahan Kekemasan Diri', 'Kesalahan Tingkah Laku'];
  var N = h.notis || [];
  perenggan('1. Pemerhatian sekolah', h.pemerhatian);
  perenggan('2. Kebersihan', h.kebersihan);
  perenggan('3. Kejadian disiplin', h.kejadian);
  baris.push({ t: '4. Notis salah laku (' + N.length + ')', x: 0, tebal: true });
  if (!N.length) balut('Tiada notis salah laku direkodkan.', 0);
  N.forEach(function (n, i) {
    var kes = (n.kesalahan || []).map(function (k) { var y = k === 4 ? n.nyata4 : k === 5 ? n.nyata5 : ''; return nama[k - 1] + (y ? ' (' + y + ')' : ''); }).join(', ');
    balut((i + 1) + ') ' + n.masa + ', ' + n.nama + ' (' + n.kelas + '): ' + kes + '. Dirujuk: ' + ((n.rujuk || []).join(', ') || '-') + '.', 14);
  });
  perenggan('5. Lain-lain (Biro Pengawas)', h.lain);

  var p = String(h.tarikh || '').split('-'), tarikh = p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : '';
  var hari = p.length === 3 ? ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'][new Date(Date.UTC(+p[0], p[1] - 1, +p[2], 12)).getUTCDay()] : '';
  // Halaman pertama memuatkan 23 baris; halaman sambungan 32 baris.
  var helai = [baris.slice(0, 23)];
  for (var i = 23; i < baris.length; i += 32) helai.push(baris.slice(i, i + 32));
  return helai.map(function (B, m) {
    var A = pdfAlat_(), o = A.o, X = A.X, Y = A.Y, teks = A.teks;
    function titik(x1, x2, y) { o.push('q [0.8 2] 0 d ' + X(x1) + ' ' + Y(y) + ' m ' + X(x2) + ' ' + Y(y) + ' l S Q'); }
    o.push('1 J 1 j 0.9 w 0 G 0 g');
    var mula, bil;
    if (!m) {
      teks(339, 100, 'LAPORAN PENGAWAS', 16, 2, 'tengah');
      [['TARIKH', tarikh], ['HARI', hari], ['MASA', h.masa], ['TEMPAT', h.tempat]].forEach(function (r, i) {
        var y = 160 + i * 24;
        teks(KIRI, y, r[0], 12.5, 1); teks(148, y, ':', 12.5, 1); titik(158, 420, y + 3); A.muat(162, y, r[1], 12.5, 255, 2);
      });
      teks(KIRI, 272, 'LAPORAN:', 13.5, 1); mula = 298; bil = 23;
    } else { teks(KIRI, 80, 'LAPORAN (sambungan) - ' + tarikh, 13.5, 1); mula = 108; bil = 32; }
    for (var i = 0; i < bil; i++) {
      var y = mula + i * 20;
      titik(KIRI, KIRI + LEBAR, y + 3);
      if (B[i]) teks(KIRI + B[i].x + 2, y, B[i].t, 12, B[i].tebal ? 2 : 1);
    }
    if (m === helai.length - 1) {
      teks(KIRI, 790, 'DILAPORKAN OLEH:', 12, 1); teks(350, 790, 'DISAHKAN OLEH:', 12, 1);
      (h.ttd || []).forEach(function (L) {
        var q = [];
        for (var i = 0; i + 1 < L.length; i += 2) q.push(100 + L[i] * 0.14, 800 + L[i + 1] * 0.14);
        if (q.length) A.garis(q, 1.4);
      });
      titik(KIRI, 275, 845); titik(350, 557, 845);
      teks(KIRI, 863, '(', 12, 1); teks(275, 863, ')', 12, 1, 'kanan');
      var n = A.muat(171.5, 862, h.pelapor, 11, 188, 2, 'bawah');
      A.muat(171.5, 866 + n * 13, h.jawatan ? h.jawatan + (h.pasukan ? ', ' + h.pasukan : '') : '', 10, 240, 2, 'bawah');
      teks(350, 863, '(', 12, 1); teks(557, 863, ')', 12, 1, 'kanan');
    }
    teks(52, 930, (h.id ? 'No. rujukan: ' + h.id + '   |   ' : '') + 'Muka ' + (m + 1) + '/' + helai.length + (N.length ? '   |   Lampiran: ' + N.length + ' notis salah laku' : '') + '   |   Sistem Laporan Pengawas', 9.5, 1);
    return o.join('\n');
  });
}
function pdfDokumen_(helai) {
  var font = function (nama) { return '<< /Type /Font /Subtype /Type1 /BaseFont /' + nama + ' /Encoding /WinAnsiEncoding >>'; };
  var obj = ['<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [' + helai.map(function (_, i) { return (6 + i * 2) + ' 0 R'; }).join(' ') + '] /Count ' + helai.length + ' >>',
    font('Helvetica'), font('Helvetica-Bold'), font('Helvetica-BoldOblique')];
  helai.forEach(function (isi, i) {
    obj.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ' + (7 + i * 2) + ' 0 R >>',
      '<< /Length ' + isi.length + ' >>\nstream\n' + isi + '\nendstream');
  });
  var pdf = '%PDF-1.4\n', kedudukan = [];
  obj.forEach(function (b, i) { kedudukan.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + b + '\nendobj\n'; });
  var xref = pdf.length;
  pdf += 'xref\n0 ' + (obj.length + 1) + '\n0000000000 65535 f \n' +
    kedudukan.map(function (k) { return ('000000000' + k).slice(-10) + ' 00000 n \n'; }).join('') +
    'trailer\n<< /Size ' + (obj.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
  return pdf;
}
/** Nama fail PDF yang selamat. */
function notisNamaFail(n) {
  return 'Notis_Salah_Laku_' + (n.tarikh || '') + '_' + String(n.nama || '').toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) + '_' + (n.id || '') + '.pdf';
}
