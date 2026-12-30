// Penjana PDF Notis Salah Laku (Lampiran 19). Fail yang sama digunakan oleh aplikasi dan Apps Script (NotisPDF.gs).
// notisPdf(n) memulangkan kandungan PDF sebagai rentetan bait (satu aksara = satu bait).
function notisPdf(n) {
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
  var p = String(n.tarikh || '').split('-'), tarikh = p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : '';
  var K = n.kesalahan || [], R = n.rujuk || [];

  o.push('1 J 1 j 0.9 w 0 G 0 g');
  teks(622, 65, 'LAMPIRAN 19', 17.5, 2, 'kanan');
  teks(622, 84, '(Notis Salah Laku Murid)', 12, 3, 'kanan');
  kotak(52, 104, 570, 784);
  ['NOTIS SALAH LAKU', 'BADAN PENGAWAS', n.sekolah || 'SMK BUGAYA II', '(BIRO DISIPLIN)'].forEach(function (t, i) { teks(337, 130 + i * 18.6, t, 13, 2, 'tengah'); });

  teks(59, 260, 'Tarikh:', 12.5, 2); kotak(126, 238, 135, 37); teks(193, 261, tarikh, 13, 1, 'tengah', 127);
  teks(286, 260, 'Masa:', 12.5, 2); kotak(347, 238, 101, 37); teks(397, 261, n.masa, 13, 1, 'tengah', 93);
  teks(473, 260, 'Ting/Tahun:', 12.5, 1); kotak(564, 238, 51, 37); teks(589.5, 261, n.kelas, 13, 1, 'tengah', 45);
  teks(59, 316, 'Nama Murid:', 12.5, 2); kotak(152, 289, 447, 45); teks(164, 316, n.nama, 13.5, 1, '', 425);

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
    if (b[2]) teks(144, b[0] + 17, b[2], 12.5, 1, '', 368);
  });

  teks(59, 627, 'Tandatangan Pencatat:', 12.5, 2); kotak(286, 600, 329, 46);
  (n.ttd || []).forEach(function (L) {
    var q = [];
    for (var i = 0; i + 1 < L.length; i += 2) q.push(381 + L[i] * 0.14, 602 + L[i + 1] * 0.14);
    if (q.length === 2) q.push(q[0] + 0.5, q[1]);
    if (q.length) garis(q, 1.4);
  });
  teks(59, 686, 'Nama:', 12.5, 2); kotak(176, 660, 439, 45); teks(188, 687, n.pencatat, 13, 1, '', 417);
  teks(59, 745, 'Jawatan:', 12.5, 2); kotak(176, 719, 439, 45); teks(188, 746, n.jawatan, 13, 1, '', 417);

  teks(59, 793, 'Kes Dirujuk kepada:', 12.5, 1);
  [['PK HEM', 269, 330], ['DISIPLIN', 396, 462], ['UBK', 527, 566]].forEach(function (r) {
    teks(r[1], 793, r[0], 12.5, 2); kotak(r[2], 777, 26, 24);
    if (R.indexOf(r[0]) >= 0) tanda(r[2], 777, 26, 24);
  });
  o.push('q [4 3] 0 d 1.5 w'); kotak(370, 838, 244, 33); o.push('Q');
  teks(382, 859, 'Salinan PKHEM/DISIPLIN/UBK', 11.5, 2);
  if (n.id) teks(52, 906, 'No. rujukan: ' + n.id + (n.dihantar ? '   |   Dihantar: ' + n.dihantar : '') + '   |   Sistem Laporan Pengawas', 9.5, 1);

  var isi = o.join('\n');
  var font = function (nama) { return '<< /Type /Font /Subtype /Type1 /BaseFont /' + nama + ' /Encoding /WinAnsiEncoding >>'; };
  var obj = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R >> >> /Contents 4 0 R >>',
    '<< /Length ' + isi.length + ' >>\nstream\n' + isi + '\nendstream', font('Helvetica'), font('Helvetica-Bold'), font('Helvetica-BoldOblique')];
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
