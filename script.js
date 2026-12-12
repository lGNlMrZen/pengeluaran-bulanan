// Tema: Apple-like light/dark + aksen
(function () {
  window.PALET = [
    {n: 'Biru', f: ['#0071ec', '#0a84ff'], t: ['#ffffff', '#ffffff'], a: ['#0062ce', '#5eb0ff']},
    {n: 'Indigo', f: ['#5856d6', '#5e5ce6'], t: ['#ffffff', '#ffffff'], a: ['#4f4dca', '#7d7aff']},
    {n: 'Hijau', f: ['#248a3d', '#30d158'], t: ['#ffffff', '#003d12'], a: ['#1f7a35', '#34d35a']},
    {n: 'Jingga', f: ['#c93400', '#ff9f0a'], t: ['#ffffff', '#2b1700'], a: ['#b32d00', '#ffb340']},
    {n: 'Merah', f: ['#d70015', '#ff453a'], t: ['#ffffff', '#2b0000'], a: ['#c40012', '#ff6961']},
    {n: 'Teal', f: ['#0f766e', '#2dd4bf'], t: ['#ffffff', '#042f2e'], a: ['#0d6b63', '#5eead4']},
    {n: 'Pink', f: ['#d12c6a', '#ff6482'], t: ['#ffffff', '#2b000a'], a: ['#bd245d', '#ff8aa1']},
    {n: 'Grafit', f: ['#3a3a3c', '#8e8e93'], t: ['#ffffff', '#1c1c1e'], a: ['#3a3a3c', '#aeaeb2']}
  ];
  try { window.TEMA = JSON.parse(localStorage.getItem('tema-v1')) || {}; } catch (e) { window.TEMA = {}; }
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  window.terapkanTema = function () {
    var gelap = TEMA.mode === 'dark' || (TEMA.mode !== 'light' && mq.matches);
    var d = gelap ? 1 : 0;
    var w = PALET.filter(function (x) { return x.n === TEMA.warna; })[0] || PALET[0];
    var r = document.documentElement;
    r.setAttribute('data-mode', gelap ? 'dark' : 'light');
    r.style.colorScheme = gelap ? 'dark' : 'light';
    r.style.setProperty('--af', w.f[d]);
    r.style.setProperty('--of', w.t[d]);
    r.style.setProperty('--acc', w.a[d]);
    r.style.setProperty('--accent', w.a[d]);
    r.style.setProperty('--accent-fill', w.f[d]);
    r.style.setProperty('--accent-text', w.a[d]);
    var tc = document.getElementById('tc');
    if (tc) tc.setAttribute('content', gelap ? '#1c1c1e' : '#f5f5f7');
  };
  mq.addEventListener('change', function () { if (TEMA.mode !== 'light' && TEMA.mode !== 'dark') terapkanTema(); });
  terapkanTema();
})();

const KEY = 'pengeluaran-v1';
const rp = n => new Intl.NumberFormat('id-ID', {style:'currency', currency:'IDR', maximumFractionDigits:0}).format(n);
const $ = id => document.getElementById(id);
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const animAngka = (el, to, fmt) => {
  if (!el) return;
  const from = Number(el.dataset.v || 0);
  if (reduceMotion() || from === to) { el.textContent = fmt(to); el.dataset.v = String(to); return; }
  const t0 = performance.now(), dur = 520;
  const step = t => {
    const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(Math.round(from + (to - from) * e));
    if (p < 1) requestAnimationFrame(step); else el.dataset.v = String(to);
  };
  requestAnimationFrame(step);
};
const bump = el => { if (!el || reduceMotion()) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
let data = [];
try { data = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { data = []; }
const simpan = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); localStorage.setItem(KEY2, JSON.stringify(pemasukan)); localStorage.setItem(KEYQ, JSON.stringify(antrian)); localStorage.setItem(KEYT, JSON.stringify(tutup)); } catch (e) {} };

const KEY2 = 'pendapatan-v1';
let pemasukan = {};
try { pemasukan = JSON.parse(localStorage.getItem(KEY2)) || {}; } catch (e) { pemasukan = {}; }

const KEYQ = 'antrian-v1', KEYC = 'sync-cfg-v1', KEYT = 'tutup-v1';
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
let antrian = baca(KEYQ, []), cfg = baca(KEYC, {});

// Tutup buku = tanggal mulai tiap periode (1-28). 25 = gajian tiap tanggal 25.
let tutup = baca(KEYT, 25);
const batasNilai = v => Math.min(28, Math.max(1, Math.floor(Number(v)) || 1));
if (tutup && typeof tutup === 'object') {
  const kunci = Object.keys(tutup).find(k => /^\d{4}-\d{2}-\d{2}$/.test(k));
  tutup = kunci ? Number(kunci.slice(8, 10)) || 25 : 25;
}
tutup = batasNilai(tutup);

const pad = n => String(n).padStart(2, '0');
const NAMA_BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const isoHariIni = () => { const t = new Date(); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); };
const diffHari = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
// Periode sebuah tanggal. g = tanggal mulai periode (1 = bulan kalender biasa).
const periode = (tgl, g) => {
  let [y, m] = tgl.split('-').map(Number);
  const d = Number(tgl.slice(8, 10)) || 1;
  if (d < g) { m--; if (m === 0) { m = 12; y--; } }
  return y + '-' + pad(m);
};
const rentang = (key, g) => {
  const [y, m] = key.split('-').map(Number);
  const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
  if (g === 1) return new Date(y, m - 1).toLocaleDateString('id-ID', {month: 'long', year: 'numeric'});
  return g + ' ' + NAMA_BLN[m - 1] + ' ' + y + ' – ' + (g - 1) + ' ' + NAMA_BLN[nm - 1] + ' ' + ny;
};
const batasPeriode = key => {
  const [y, m] = key.split('-').map(Number);
  const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
  return {mulai: key + '-' + pad(tutup), akhir: ny + '-' + pad(nm) + '-' + pad(tutup)};
};
const geserPeriode = (key, n) => {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return d.getFullYear() + '-' + pad(d.getMonth() + 1);
};

// Data lama memakai kunci tanggal mulai periode; pindah ke kunci "YYYY-MM".
Object.keys(pemasukan).forEach(k => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
  const b = periode(k, tutup);
  if (pemasukan[b] === undefined) pemasukan[b] = pemasukan[k];
  delete pemasukan[k];
});

const simpanCfg = () => { try { localStorage.setItem(KEYC, JSON.stringify(cfg)); } catch (e) {} };
const setStatus = t => { $('status').textContent = t; };
const statusDasar = () => setStatus(!cfg.url ? 'Belum tersambung: data hanya ada di perangkat ini.'
  : antrian.length ? 'Menunggu koneksi: ' + antrian.length + ' perubahan belum terkirim.' : 'Tersinkron.');

// Terapkan perubahan ke data lokal (sama persis dengan aturan di Code.gs)
const terapkan = op => {
  if (op.t === 'add') { if (!data.some(d => d.id === op.e.id)) data.push(op.e); }
  else if (op.t === 'del') data = data.filter(d => d.id !== op.id);
  else if (op.t === 'delbulan') data = data.filter(d => periode(d.tgl, op.g || tutup) !== op.bulan);
  else if (op.t === 'inc') { if (op.jml > 0) pemasukan[op.bulan] = op.jml; else delete pemasukan[op.bulan]; }
  else if (op.t === 'incbila') { if (pemasukan[op.bulan] === undefined && op.jml > 0) pemasukan[op.bulan] = op.jml; }
  else if (op.t === 'edit') { data = data.map(d => d.id === Number(op.e.id) ? {id: Number(op.e.id), tgl: String(op.e.tgl), kat: String(op.e.kat), ket: String(op.e.ket), jml: Number(op.e.jml)} : d); }
  else if (op.t === 'tutup') tutup = batasNilai(op.v);
};
// Setiap perubahan: tampil langsung, masuk antrian, lalu coba kirim (kalau offline, menunggu)
const antri = op => { terapkan(op); antrian.push(op); simpan(); tampil(); sinkron(); };

let sibuk = false, ulang = false;
async function sinkron() {
  if (!cfg.url || !cfg.pin) return statusDasar();
  if (sibuk) { ulang = true; return; }
  sibuk = true;
  setStatus('Menyinkronkan…');
  const kirim = antrian.slice();
  try {
    const r = await fetch(cfg.url, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({pin: cfg.pin, ops: kirim})});
    const j = await r.json();
    if (!j.ok) {
      setStatus(j.error === 'pin' ? 'PIN salah. Cek di Atur sinkron.' : 'Server menolak: ' + j.error);
    } else {
      antrian = antrian.slice(kirim.length);
      data = j.data; pemasukan = j.pemasukan;
      if (j.tutup && j.tutup !== tutup) { tutup = batasNilai(j.tutup); $('bulan').value = periode(isoHariIni(), tutup); }
      antrian.forEach(terapkan); // perubahan yang dibuat saat proses kirim berlangsung
      simpan(); tampil();
      setStatus('Tersinkron ' + new Date().toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit'}) + (antrian.length ? ' (' + antrian.length + ' menunggu)' : ''));
    }
  } catch (e) {
    setStatus(e instanceof SyntaxError ? 'Balasan tidak valid. Cek URL Apps Script.'
      : 'Offline: ' + (antrian.length ? antrian.length + ' perubahan menunggu dikirim.' : 'menampilkan data terakhir.'));
  }
  sibuk = false;
  if (ulang) { ulang = false; sinkron(); }
}

$('bulan').value = periode(isoHariIni(), tutup);
$('tgl').value = isoHariIni();

const esc = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let filterKat = '';
let halaman = 1, jumlahHalaman = 1;
let editId = 0, undoOp = null;

function setUndo(pesan, op) {
  undoOp = op;
  $('undoPesan').textContent = pesan;
  $('undoBtn').hidden = !op;
  $('undo').hidden = false;
}

function resetEdit() {
  editId = 0;
  $('ket').value = ''; $('jml').value = '';
  $('btnTambah').textContent = 'Tambah';
  $('batalEdit').hidden = true;
}

function mulaiEdit(id) {
  const d = data.find(x => x.id === id);
  if (!d) return;
  editId = id;
  $('bulan').value = periode(d.tgl, tutup);
  $('tgl').value = d.tgl;
  $('kat').value = d.kat;
  $('ket').value = d.ket;
  $('jml').value = d.jml;
  $('btnTambah').textContent = 'Simpan perubahan';
  $('batalEdit').hidden = false;
  $('ket').focus();
  halaman = 1;
  tampil();
}
const ringkasan = () => {
  const b = $('bulan').value;
  const masuk = pemasukan[b] || 0;
  const keluar = data.filter(d => periode(d.tgl, tutup) === b).reduce((s, d) => s + d.jml, 0);
  const sisa = masuk - keluar;
  const prev = geserPeriode(b, -1);
  const prevKeluar = data.filter(d => periode(d.tgl, tutup) === prev).reduce((a, d) => a + d.jml, 0);
  const delta = prevKeluar ? (keluar - prevKeluar) / prevKeluar * 100 : 0;
  $('deltaKeluar').textContent = prevKeluar
    ? (delta >= 0 ? '+' : '\u2212') + Math.abs(delta).toFixed(1) + '% vs periode lalu'
    : 'Data periode lalu belum ada';
  $('deltaKeluar').className = 'ket ' + (!prevKeluar ? '' : delta > 0 ? 'neg' : delta < 0 ? 'pos' : '');
  const rata = (() => {
    const {mulai, akhir} = batasPeriode(b);
    const hariStr = isoHariIni();
    const hari = periode(hariStr, tutup) === b ? Math.min(diffHari(mulai, hariStr) + 1, diffHari(mulai, akhir)) : diffHari(mulai, akhir);
    return Math.round(keluar / Math.max(hari, 1));
  })();
  [['total', keluar], ['sisa', sisa], ['rata', rata]].forEach(([id, v]) => {
    const el = $(id);
    el.textContent = rp(v);
    el.dataset.v = String(v);
  });
  $('sisa').classList.toggle('minus', sisa < 0);
  const pakai = masuk ? keluar / masuk * 100 : 0;
  $('persen').textContent = masuk ? Math.round(pakai) + '% pendapatan terpakai' : 'Isi pendapatan untuk melihat sisa';
  $('variansi').textContent = masuk ? 'Variansi ' + rp(sisa) + (sisa < 0 ? ' · over budget' : ' · Within budget') : 'Belum ada anggaran';
  $('variansi').className = 'ket ' + (sisa < 0 ? 'neg' : pakai > 90 ? 'warn' : 'pos');
  $('pendapatanKet').textContent = masuk ? 'Total dana tersedia' : 'Isi manual untuk analisis';
};

function gambarTren() {
  const b = $('bulan').value;
  const daftar = Array.from({length: 6}, (_, i) => {
    const k = geserPeriode(b, i - 5);
    return {k: k, n: new Date(k + '-01T00:00:00').toLocaleDateString('id-ID', {month: 'short', year: '2-digit'})};
  });
  const kel = daftar.map(x => data.filter(d => periode(d.tgl, tutup) === x.k).reduce((a, d) => a + d.jml, 0));
  const mas = daftar.map(x => pemasukan[x.k] || 0);
  const max = Math.max(...kel, ...mas, 1);
  const y = v => 160 - v / max * 120;
  const xyKel = kel.map((v, i) => [40 + i * 100, y(v)]);
  const xyMas = mas.map((v, i) => [40 + i * 100, y(v)]);
  const ptsKel = xyKel.map(p => p.join(',')).join(' ');
  const ptsMas = xyMas.map(p => p.join(',')).join(' ');
  const area = 'M' + xyKel[0][0] + ' ' + xyKel[0][1] + ' ' + xyKel.slice(1).map(p => 'L' + p[0] + ' ' + p[1]).join(' ') + ' L540 160 L40 160 Z';
  const titik = (xy, v, cls) => xy.map((p, i) => '<circle class="titik pop ' + cls + (i === 5 ? ' aktif' : '') + '" style="animation-delay:' + (0.35 + i * 0.05) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="3.5"><title>' + daftar[i].n + ': ' + rp(v[i]) + '</title></circle>').join('');
  const draw = reduceMotion() ? '' : ' draw';
  $('tren').innerHTML = '<desc id="trenDesc">Perbandingan pendapatan dan pengeluaran enam periode terakhir.</desc>'
    + '<line class="gridline" x1="40" y1="40" x2="560" y2="40"></line>'
    + '<line class="gridline" x1="40" y1="100" x2="560" y2="100"></line>'
    + '<line class="gridline" x1="40" y1="160" x2="560" y2="160"></line>'
    + '<path class="area' + draw + '" d="' + area + '"></path>'
    + '<polyline class="line mas' + draw + '" points="' + ptsMas + '"></polyline>'
    + '<polyline class="line kel' + draw + '" points="' + ptsKel + '"></polyline>'
    + titik(xyMas, mas, 'mas') + titik(xyKel, kel, 'kel')
    + daftar.map((x, i) => '<text x="' + (40 + i * 100) + '" y="182" text-anchor="middle">' + x.n + '</text>').join('');
  $('trenData').innerHTML = daftar.map((x, i) => '<tr><td>' + rentang(x.k, tutup) + '</td><td class="num">' + rp(mas[i]) + '</td><td class="num">' + rp(kel[i]) + '</td></tr>').join('');
}
const tampil = () => {
  const b = $('bulan').value;
  const rows = data.filter(d => periode(d.tgl, tutup) === b).sort((a, z) => a.tgl.localeCompare(z.tgl));
  const bl = $('bulanLabel');
  const labelBaru = rentang(b, tutup);
  if (bl.textContent !== labelBaru) { bl.textContent = labelBaru; bl.classList.remove('pop'); void bl.offsetWidth; bl.classList.add('pop'); }
  const blSide = $('bulanLabelSide'); if (blSide) blSide.textContent = labelBaru;
  if (document.activeElement !== $('masuk')) $('masuk').value = pemasukan[b] || '';
  ringkasan();

  const per = {};
  rows.forEach(d => per[d.kat] = (per[d.kat] || 0) + d.jml);
  const totalKeluar = rows.reduce((a, d) => a + d.jml, 0);
  $('katBars').innerHTML = Object.entries(per).sort((a, z) => z[1] - a[1]).map(([k, v], i) => {
    const pct = totalKeluar ? Math.round(v / totalKeluar * 100) : 0;
    return '<li><div class="row"><span>' + esc(k) + '</span><span class="jumlah">' + rp(v) + ' · ' + pct + '%</span></div><div class="bar" role="img" aria-label="' + esc(k) + ' ' + pct + ' persen"><span data-w="' + pct + '" style="width:0%"></span></div></li>';
  }).join('') || '<li class="kosong">Belum ada pengeluaran periode ini.</li>';
  requestAnimationFrame(() => $('katBars').querySelectorAll('.bar > span[data-w]').forEach(s => { s.style.width = s.dataset.w + '%'; }));
  gambarTren();
  if (filterKat && !per[filterKat]) filterKat = '';
  const chip = (k, t, aktif) => `<button type="button" class="chip${aktif ? ' on' : ''}" data-kat="${esc(k)}" aria-pressed="${aktif}">${t}</button>`;
  $('cats').innerHTML = chip('', 'Semua', !filterKat) + Object.entries(per).sort((a, z) => z[1] - a[1])
    .map(([k, v]) => chip(k, `${esc(k)}: <b>${rp(v)}</b>`, k === filterKat)).join('');
  const tampilRows = filterKat ? rows.filter(d => d.kat === filterKat) : rows;
  jumlahHalaman = Math.max(1, Math.ceil(tampilRows.length / 15));
  if (halaman > jumlahHalaman) halaman = jumlahHalaman;
  const offset = (halaman - 1) * 15;
  const barisHal = tampilRows.slice(offset, offset + 15);
  $('info').textContent = (filterKat ? `${filterKat}: ${tampilRows.length} catatan, total ${rp(per[filterKat])}` : '')
    + (jumlahHalaman > 1 ? `Halaman ${halaman} dari ${jumlahHalaman} · 15 per halaman` : '');

  $('isi').innerHTML = barisHal.length ? barisHal.map((d, i) => `<tr class="row-in" style="animation-delay:${Math.min(i * 28, 280)}ms">
    <td>${new Date(d.tgl).toLocaleDateString('id-ID', {day:'numeric', month:'short'})}</td>
    <td>${esc(d.kat)}</td><td>${esc(d.ket)}</td>
    <td class="num">${rp(d.jml)}</td>
    <td><button data-edit="${d.id}" aria-label="Ubah ${esc(d.ket)}">Ubah</button> <button data-id="${d.id}" aria-label="Hapus ${esc(d.ket)}">Hapus</button></td></tr>`).join('')
    : '<tr><td colspan="5" class="empty">Belum ada pengeluaran periode ini. Isi form di atas untuk menambah.</td></tr>';
  const totalTampil = tampilRows.reduce((a, d) => a + d.jml, 0);
  $('totalBaris').innerHTML = '<tr><td colspan="3">Total · ' + tampilRows.length + ' catatan</td><td class="num">' + rp(totalTampil) + '</td><td></td></tr>';
  const ringkas = $('toolbarRingkas');
  if (ringkas) ringkas.textContent = tampilRows.length + ' transaksi · ' + rp(totalTampil);
  $('halaman').innerHTML = jumlahHalaman < 2 ? ''
    : '<button type="button" data-h="prev" ' + (halaman === 1 ? 'disabled' : '') + '>‹ Prev</button>'
      + Array.from({length: jumlahHalaman}, (_, i) => `<button type="button" data-h="${i + 1}" ${i + 1 === halaman ? 'aria-current="page"' : ''}>${i + 1}</button>`).join('')
      + '<button type="button" data-h="next" ' + (halaman === jumlahHalaman ? 'disabled' : '') + '>Next ›</button>';
};

$('form').addEventListener('submit', e => {
  e.preventDefault();
  const lama = editId ? data.find(x => x.id === editId) : null;
  const baru = {id: editId || Date.now(), tgl: $('tgl').value, kat: $('kat').value, ket: $('ket').value.trim(), jml: Number($('jml').value)};
  const bBaru = periode(baru.tgl, tutup);
  $('bulan').value = bBaru;
  const n = data.filter(d => periode(d.tgl, tutup) === bBaru).length + (editId ? 0 : 1);
  halaman = editId ? 1 : Math.max(1, Math.ceil(n / 15));
  if (editId) {
    antri({t: 'edit', e: baru});
    if (lama) setUndo('Perubahan disimpan', {t: 'edit', e: {...lama}});
  } else {
    antri({t: 'add', e: baru});
    setUndo('Catatan ditambah', {t: 'del', id: baru.id});
  }
  resetEdit();
  $('ket').focus();
});
$('batalEdit').addEventListener('click', () => { resetEdit(); $('ket').focus(); });
$('isi').addEventListener('click', e => {
  const ubah = e.target.dataset.edit;
  if (ubah) { mulaiEdit(Number(ubah)); return; }
  const id = e.target.dataset.id;
  if (!id) return;
  const lama = data.find(x => x.id === Number(id));
  antri({t: 'del', id: Number(id)});
  if (lama) setUndo('Catatan dihapus', {t: 'add', e: {...lama}});
});
const pindahPeriode = n => {
  $('bulan').value = geserPeriode($('bulan').value, n);
  halaman = 1;
  tampil();
  const main = document.querySelector('main');
  if (main && !reduceMotion()) { main.animate([{opacity:.72, transform:'translateY(4px)'}, {opacity:1, transform:'none'}], {duration:220, easing:'ease-out'}); }
};
$('bulanSebelum').addEventListener('click', () => pindahPeriode(-1));
$('bulanDepan').addEventListener('click', () => pindahPeriode(1));

// Navigasi sidebar/mobile tab: scroll halus + active state
const navItems = [...document.querySelectorAll('[data-nav]')];
const setNav = id => navItems.forEach(a => a.classList.toggle('active', a.dataset.nav === id));
navItems.forEach(a => a.addEventListener('click', e => {
  const href = a.getAttribute('href') || '';
  if (!href.startsWith('#')) return;
  const target = document.querySelector(href);
  if (!target) return;
  e.preventDefault();
  setNav(a.dataset.nav);
  target.scrollIntoView({behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start'});
  history.replaceState(null, '', href);
}));
const navSections = ['ringkas','grafik','transaksi']
  .map(id => ({id, el: document.getElementById('sec-' + id)}))
  .filter(x => x.el);
if ('IntersectionObserver' in window && navSections.length) {
  const ioNav = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) setNav(en.target.id.replace('sec-','')); });
  }, {rootMargin: '-20% 0px -60% 0px', threshold: 0});
  navSections.forEach(x => ioNav.observe(x.el));
}
const mobileMenuBtn = $('mobileMenuBtn');
if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => {
  const target = document.getElementById('sec-transaksi');
  if (target) target.scrollIntoView({behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start'});
});

// Sidebar collapse/expand (desktop)
const shell = document.querySelector('.app-shell');
const sidebarToggle = $('sidebarToggle');
const SIDEBAR_KEY = 'sidebar-collapsed-v1';
const setSidebar = collapsed => {
  if (!shell) return;
  shell.classList.toggle('sidebar-collapsed', collapsed);
  if (sidebarToggle) {
    sidebarToggle.setAttribute('aria-expanded', String(!collapsed));
    sidebarToggle.setAttribute('aria-label', collapsed ? 'Tampilkan sidebar' : 'Sembunyikan sidebar');
    sidebarToggle.title = collapsed ? 'Tampilkan sidebar' : 'Sembunyikan sidebar';
  }
  try { localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0'); } catch (e) {}
};
try { if (localStorage.getItem(SIDEBAR_KEY) === '1') setSidebar(true); } catch (e) {}
if (sidebarToggle) sidebarToggle.addEventListener('click', () => setSidebar(!shell.classList.contains('sidebar-collapsed')));
$('bulan').addEventListener('change', () => {
  if (!/^\d{4}-\d{2}$/.test($('bulan').value)) $('bulan').value = periode(isoHariIni(), tutup);
  halaman = 1;
  tampil();
});
$('halaman').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const h = b.dataset.h;
  halaman = h === 'prev' ? Math.max(1, halaman - 1)
    : h === 'next' ? Math.min(jumlahHalaman, halaman + 1) : Number(h);
  tampil();
});
$('cats').addEventListener('click', e => {
  const b = e.target.closest('.chip');
  if (!b) return;
  filterKat = b.dataset.kat === filterKat ? '' : b.dataset.kat;
  halaman = 1;
  tampil();
});
const batas = () => batasNilai($('gTgl').value);
const contohTutup = () => { const g = batas(); $('contohPeriode').textContent = 'Periode saat ini: ' + rentang(periode(isoHariIni(), g), g); };
$('btnTutup').addEventListener('click', () => { $('gTgl').value = tutup; contohTutup(); $('dtutup').showModal(); });
$('gTgl').addEventListener('input', contohTutup);
$('ftutup').addEventListener('submit', e => {
  if (!e.submitter || e.submitter.value !== 'simpan') return;
  const g = batas(), lama = tutup;
  $('bulan').value = periode(isoHariIni(), g);
  antri({t: 'tutup', v: g});
  setUndo('Periode diubah', {t: 'tutup', v: lama});
});
$('undoBtn').addEventListener('click', () => {
  if (!undoOp) return;
  const op = undoOp;
  undoOp = null;
  $('undo').hidden = true;
  antri(op);
});
$('undoTutup').addEventListener('click', () => { undoOp = null; $('undo').hidden = true; });
$('masuk').addEventListener('input', () => {
  pemasukan[$('bulan').value] = Math.max(0, Number($('masuk').value) || 0);
  simpan(); ringkasan();
});
$('masuk').addEventListener('change', () => {
  antri({t: 'inc', bulan: $('bulan').value, jml: Math.max(0, Number($('masuk').value) || 0)});
});
$('hapus').addEventListener('click', () => {
  if (!confirm('Hapus semua pengeluaran di periode ini?')) return;
  antri({t: 'delbulan', bulan: $('bulan').value, g: tutup});
});
$('csv').addEventListener('click', () => {
  const b = $('bulan').value;
  const q = s => '"' + String(s).replace(/"/g, '""') + '"';
  const rows = data.filter(d => periode(d.tgl, tutup) === b).sort((a, z) => a.tgl.localeCompare(z.tgl));
  const masuk = pemasukan[b] || 0;
  const keluar = rows.reduce((s, d) => s + d.jml, 0);
  const baris = ['Tanggal,Kategori,Keterangan,Jumlah']
    .concat(rows.map(d => [d.tgl, q(d.kat), q(d.ket), d.jml].join(',')))
    .concat(['', 'Pendapatan,,,' + masuk, 'Total pengeluaran,,,' + keluar, 'Sisa,,,' + (masuk - keluar)]);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([baris.join('\n')], {type:'text/csv'}));
  a.download = 'pengeluaran-' + b + '.csv';
  a.click();
});
tampil();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

$('setelan').addEventListener('click', () => {
  $('surl').value = cfg.url || ''; $('spin').value = cfg.pin || '';
  $('dlg').showModal();
});
$('fsync').addEventListener('submit', e => {
  if (!e.submitter || e.submitter.value !== 'simpan') return;
  cfg = {url: $('surl').value.trim(), pin: $('spin').value};
  simpanCfg();
  // Kirim data yang sudah ada di HP ini (aman diulang: data yang sama tidak akan dobel)
  data.forEach(d => antrian.push({t: 'add', e: d}));
  Object.keys(pemasukan).forEach(b => antrian.push({t: 'incbila', bulan: b, jml: pemasukan[b]}));
  if (tutup !== 1) antrian.push({t: 'tutupbila', v: tutup});
  simpan(); sinkron();
});
$('putus').addEventListener('click', () => {
  cfg = {}; simpanCfg(); $('dlg').close(); statusDasar();
});
addEventListener('online', sinkron);
document.addEventListener('visibilitychange', () => { if (!document.hidden) sinkron(); });
setInterval(() => { if (!document.hidden) sinkron(); }, 30000);
const simpanTema = () => { try { localStorage.setItem('tema-v1', JSON.stringify(TEMA)); } catch (e) {} };
const gambarTema = () => {
  const d = document.documentElement.getAttribute('data-mode') === 'dark' ? 1 : 0;
  const aktif = TEMA.warna || 'Biru';
  const mode = TEMA.mode || 'auto';
  $('pilihWarna').innerHTML = PALET.map(w => `<button type="button" class="sw" data-n="${w.n}" aria-label="${w.n}" aria-pressed="${w.n === aktif}" style="background:${w.f[d]};color:${w.t[d]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></button>`).join('');
  $('namaWarna').textContent = 'Warna: ' + aktif;
  document.querySelectorAll('#pilihMode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
};
$('btnTema').addEventListener('click', () => { gambarTema(); $('dtema').showModal(); });
$('pilihWarna').addEventListener('click', e => {
  const b = e.target.closest('.sw');
  if (!b) return;
  TEMA.warna = b.dataset.n; simpanTema(); terapkanTema(); gambarTema();
});
$('pilihMode').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  TEMA.mode = b.dataset.m; simpanTema(); terapkanTema(); gambarTema();
});

let backupSementara = null;
const parseBackup = raw => {
  if (!raw || typeof raw !== 'object') throw new Error('Format file bukan JSON backup yang valid.');
  const rawList = Array.isArray(raw) ? raw : Array.isArray(raw.data) ? raw.data : [];
  const tutupBaru = !Array.isArray(raw) && raw.tutup !== undefined && raw.tutup !== null ? batasNilai(raw.tutup) : null;
  const gRef = tutupBaru || tutup;
  const seen = new Set();
  let nextId = Date.now();
  const list = [];
  rawList.forEach(item => {
    if (!item || typeof item !== 'object') return;
    const tgl = String(item.tgl || '').trim();
    const jml = Number(item.jml);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl) || Number.isNaN(Date.parse(tgl + 'T00:00:00'))) return;
    if (!Number.isFinite(jml) || jml < 0) return;
    let id = Number(item.id);
    if (!Number.isFinite(id) || id <= 0 || seen.has(id)) {
      while (seen.has(nextId)) nextId++;
      id = nextId++;
    }
    seen.add(id);
    list.push({
      id: id,
      tgl: tgl,
      kat: String(item.kat || 'Lainnya').trim() || 'Lainnya',
      ket: String(item.ket ?? '').trim(),
      jml: jml
    });
  });
  const masukBaru = {};
  if (!Array.isArray(raw) && raw.pemasukan && typeof raw.pemasukan === 'object' && !Array.isArray(raw.pemasukan)) {
    Object.entries(raw.pemasukan).forEach(([k, v]) => {
      const j = Number(v);
      if (!Number.isFinite(j) || j <= 0) return;
      if (/^\d{4}-\d{2}$/.test(k)) masukBaru[k] = j;
      else if (/^\d{4}-\d{2}-\d{2}$/.test(k)) masukBaru[periode(k, gRef)] = j;
    });
  }
  let temaBaru = null;
  if (!Array.isArray(raw) && raw.tema && typeof raw.tema === 'object' && !Array.isArray(raw.tema)) {
    const mode = ['auto', 'light', 'dark'].includes(raw.tema.mode) ? raw.tema.mode : undefined;
    const warna = PALET.some(p => p.n === raw.tema.warna) ? raw.tema.warna : undefined;
    if (mode || warna) temaBaru = Object.assign({}, mode ? {mode} : {}, warna ? {warna} : {});
  }
  if (!list.length && !Object.keys(masukBaru).length && tutupBaru === null) {
    throw new Error('File tidak berisi data pengeluaran maupun pendapatan yang valid.');
  }
  return {data: list, pemasukan: masukBaru, tutup: tutupBaru, tema: temaBaru};
};

const terapkanImpor = timpa => {
  if (!backupSementara) return;
  const bkp = backupSementara;
  backupSementara = null;
  $('dimpor').close();
  resetEdit();
  filterKat = '';
  halaman = 1;

  const ops = [];
  if (timpa) {
    const baruIds = new Set(bkp.data.map(d => d.id));
    const lamaMap = new Map(data.map(d => [d.id, d]));
    data.forEach(d => { if (!baruIds.has(d.id)) ops.push({t: 'del', id: d.id}); });
    bkp.data.forEach(d => ops.push({t: lamaMap.has(d.id) ? 'edit' : 'add', e: {...d}}));
    Object.keys(pemasukan).forEach(b => {
      if (bkp.pemasukan[b] === undefined) ops.push({t: 'inc', bulan: b, jml: 0});
    });
    Object.entries(bkp.pemasukan).forEach(([b, j]) => ops.push({t: 'inc', bulan: b, jml: j}));
    if (bkp.tutup !== null) ops.push({t: 'tutup', v: bkp.tutup});
    if (bkp.tema) { TEMA = bkp.tema; simpanTema(); terapkanTema(); }
  } else {
    const adaIds = new Set(data.map(d => d.id));
    bkp.data.forEach(d => { if (!adaIds.has(d.id)) ops.push({t: 'add', e: {...d}}); });
    Object.entries(bkp.pemasukan).forEach(([b, j]) => {
      if (pemasukan[b] === undefined) ops.push({t: 'incbila', bulan: b, jml: j});
    });
    if (bkp.tutup !== null && !data.length && !Object.keys(pemasukan).length) {
      ops.push({t: 'tutup', v: bkp.tutup});
    }
  }

  const pakaiSync = Boolean(cfg.url && cfg.pin);
  ops.forEach(op => { terapkan(op); if (pakaiSync) antrian.push(op); });
  if (timpa && bkp.tutup !== null) $('bulan').value = periode(isoHariIni(), tutup);
  const cur = $('bulan').value;
  const adaDiCur = data.some(d => periode(d.tgl, tutup) === cur) || pemasukan[cur] !== undefined;
  if (!adaDiCur && data.length) {
    const terbaru = data.reduce((m, d) => d.tgl > m ? d.tgl : m, data[0].tgl);
    $('bulan').value = periode(terbaru, tutup);
  }
  simpan(); tampil(); sinkron();
  const jmlCatatan = timpa ? bkp.data.length : ops.filter(o => o.t === 'add').length;
  const jmlMasuk = timpa ? Object.keys(bkp.pemasukan).length : ops.filter(o => o.t === 'incbila').length;
  setUndo((timpa ? 'Data diganti dari backup' : 'Backup digabungkan') + ` (${jmlCatatan} catatan, ${jmlMasuk} pendapatan)`, null);
};

$('ekspor').addEventListener('click', () => {
  if (!data.length && !Object.keys(pemasukan).length && !confirm('Belum ada data pengeluaran atau pendapatan. Tetap unduh backup kosong?')) return;
  const payload = {
    app: 'pengeluaran-bulanan',
    versi: 1,
    dieksportPada: new Date().toISOString(),
    tutup: tutup,
    data: data,
    pemasukan: pemasukan,
    tema: TEMA
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'}));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'backup-pengeluaran-' + isoHariIni() + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  setUndo('Backup JSON diunduh', null);
});
$('impor').addEventListener('click', () => $('imporFile').click());
$('imporFile').addEventListener('change', async e => {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const raw = JSON.parse(await file.text());
    backupSementara = parseBackup(raw);
    const infoTutup = backupSementara.tutup !== null ? `, tutup buku tgl ${backupSementara.tutup}` : '';
    $('imporRingkas').textContent = `Ditemukan ${backupSementara.data.length} catatan pengeluaran dan ${Object.keys(backupSementara.pemasukan).length} data pendapatan${infoTutup}.`;
    $('dimpor').showModal();
  } catch (err) {
    backupSementara = null;
    alert('Gagal membaca backup: ' + (err && err.message ? err.message : 'file tidak valid.'));
  }
});
$('imporGabung').addEventListener('click', () => terapkanImpor(false));
$('imporTimpa').addEventListener('click', () => terapkanImpor(true));
$('dimpor').addEventListener('close', () => { backupSementara = null; });

const aktifkanReveal = () => {
  const els = [...document.querySelectorAll('.reveal:not(.in)')];
  if (reduceMotion() || !('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); obs.unobserve(en.target); } });
  }, {threshold: .12});
  els.forEach(el => io.observe(el));
};
aktifkanReveal();
statusDasar(); sinkron();
