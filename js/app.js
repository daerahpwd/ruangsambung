/* app.js — inti: router hash, tema, navigasi per peran, toast/sheet, sesi & boot cepat.
   Halaman didaftarkan lewat App.views.nama = { render(ctx) } dan dimuat lazy dari js/views/nama.js */
(function () {
  const C = window.RS_CONFIG, $ = (s, r) => (r || document).querySelector(s);
  const App = window.App = { views: {}, state: { user: null, ref: null, ai: false, jamaah: null }, ls: {} };
  const SA = 'super_admin', AK = 'admin_kelompok';

  // ---------- Util ----------
  App.$ = $;
  App.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IC = {
    badge: '<circle cx="12" cy="8" r="6"/><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>', undo: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    act: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', eyeoff: '<path d="M17.9 17.9A10.1 10.1 0 0 1 12 19c-6 0-10-7-10-7a18 18 0 0 1 5.1-5.9M9.9 4.2A9.7 9.7 0 0 1 12 4c6 0 10 7 10 7a18 18 0 0 1-2.2 3.2M1 1l22 22"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    check: '<path d="M20 6 9 17l-5-5"/>', chevron: '<path d="m9 18 6-6-6-6"/>', back: '<path d="m15 18-6-6 6-6"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M21 5h-4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9"/>', lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>', download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    whatsapp: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>', chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>', map: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    act: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M9.9 4.2A10 10 0 0 1 12 4c6 0 10 8 10 8a17 17 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s4 8 10 8a10 10 0 0 0 5.4-1.6M14.1 14.1a3 3 0 1 1-4.2-4.2M2 2l20 20"/>',
    act: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 4"/><path d="M6.6 6.6C3.9 8.4 2 12 2 12s4 7 10 7a9.7 9.7 0 0 0 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    act: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    act: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M9.9 4.2A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A16 16 0 0 0 2 12s4 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="m2 2 20 20"/>', more: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>'
  };
  IC.grid = '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>';
  IC.act = '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>';
  App.ic = (n, sz) => '<svg class="ic" width="' + (sz || 20) + '" height="' + (sz || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>';
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  App.tgl = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? (+m[3]) + ' ' + BLN[+m[2] - 1] + ' ' + m[1] : (s || '-'); };
  App.rupiah = n => (Number(n) ? 'Rp ' + String(Number(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '-');
  App.inisial = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  // 9 peran: tiga admin (Daerah/Desa/Kelompok) + operator laki-laki & perempuan di tiap tingkat
  App.peran = { super_admin: 'Admin Daerah', admin_desa: 'Admin Desa', admin_kelompok: 'Admin Kelompok', operator_l: 'Operator Daerah (L)', operator_p: 'Operator Daerah (P)',
    operator_desa_l: 'Operator Desa (L)', operator_desa_p: 'Operator Desa (P)', operator_kelompok_l: 'Operator Kelompok (L)', operator_kelompok_p: 'Operator Kelompok (P)' };
  App.lvDari = r => /^operator_desa|^admin_desa/.test(r) ? 'desa' : /kelompok/.test(r) ? 'kelompok' : 'daerah';
  App.isAdmin = () => { const u = App.state.user; return !!u && (u.admin === undefined ? [SA, AK, 'admin_desa'].indexOf(u.role) > -1 : u.admin); };
  App.lv = () => { const u = App.state.user; return !u ? 'daerah' : (u.lv || App.lvDari(u.role)); };   // tingkat wilayah: daerah | desa | kelompok
  App.isSuper = () => !!App.state.user && App.state.user.role === SA;
  App.warnaDesa = d => { const x = ((App.state.ref || {}).desa || []).filter(v => v.nama === d)[0]; return x ? x.warna : '#9aa7b8'; };
  App.skeleton = (n) => Array.from({ length: n || 3 }, () => '<div class="card"><div class="sk" style="height:14px;width:40%;margin-bottom:12px"></div><div class="sk" style="height:34px;width:30%;margin-bottom:12px"></div><div class="sk" style="height:8px"></div></div>').join('');
  App.title = (t, sub) => { $('#tbTitle').textContent = t; $('#tbSub').textContent = (sub || 'RUANG SAMBUNG').toUpperCase(); document.title = t + ' · ' + C.APP_NAME; };
  App.go = h => { if (location.hash === h) route(); else location.hash = h; };

  // Event sederhana (mis. 'boot' saat data awal diperbarui)
  const subs = {};
  App.on = (e, f) => { (subs[e] = subs[e] || []).push(f); return () => { subs[e] = (subs[e] || []).filter(x => x !== f); }; };
  App.emit = (e, d) => (subs[e] || []).slice().forEach(f => { try { f(d); } catch (x) { console.error(x); } });

  // ---------- Toast & Sheet ----------
  App.toast = (msg, tipe) => {
    const t = document.createElement('div'); t.className = 'toast ' + (tipe || ''); t.textContent = msg; $('#toasts').appendChild(t);
    setTimeout(() => t.remove(), 3200);
  };
  App.sheet = (html) => { $('#sheetBody').innerHTML = html; $('#sheet').classList.add('on'); return $('#sheetBody'); };
  App.sheetTutup = () => { $('#sheet').classList.remove('on'); $('#sheetBody').innerHTML = ''; };
  $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet' || e.target.closest('[data-tutup]')) App.sheetTutup(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') App.sheetTutup(); });
  App.galat = e => App.toast(e && e.message ? e.message : 'Terjadi kesalahan.', 'err');

  // ---------- Tema (terang / gelap / ikuti sistem) ----------
  App.tema = () => localStorage.getItem('rs_theme') || 'system';
  App.setTema = m => { localStorage.setItem('rs_theme', m); terapkanTema(); };
  function terapkanTema() {
    const m = App.tema(), gelap = m === 'dark' || (m === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.mode = gelap ? 'dark' : 'light';
    $('#themeColor').content = gelap ? '#1B2E4F' : '#14233F';
    $('#btnTheme').innerHTML = App.ic(gelap ? 'sun' : 'moon');
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', terapkanTema);
  $('#btnTheme').onclick = () => App.setTema(document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark');

  // ---------- Navigasi per peran ----------
  function bangunNav() {
    const u = App.state.user, adm = App.isAdmin();
    // v1.2: Asisten tidak lagi jadi tab. Tombol robot di tengah (HP) / kanan bawah (laptop) membuka Asisten untuk semua peran.
    // HP: menu bawah = Beranda, Kegiatan, [robot], Data (admin), Saya. Laptop: sidebar menambah Laporan (admin) & Pengaturan (Admin Daerah); mudah ditambah menu baru.
    const hp = [['beranda', 'Beranda', 'home'], ['kegiatan', 'Kegiatan', 'calendar'], adm && ['data', 'Data', 'users'], ['saya', 'Saya', 'user']].filter(Boolean);
    const dsk = [['dapukan', 'Dapukan', 'badge'], adm && ['laporan', 'Laporan', 'chart'], App.isSuper() && ['pengaturan', 'Pengaturan', 'gear']].filter(Boolean);
    const tengah = Math.ceil(hp.length / 2), tautan = (x, c) => '<a class="' + (c || '') + '" href="#/' + x[0] + '" data-k="' + x[0] + '">' + App.ic(x[2]) + '<span>' + x[1] + '</span></a>';
    $('#nav').innerHTML = '<div class="navbrand"><img src="icons/logo-putih.png" alt="Ruang Sambung"></div>' + hp.map((x, i) => (i === tengah ? '<span class="gap"></span>' : '') + tautan(x)).join('') + dsk.map(x => tautan(x, 'dsk')).join('');
    document.body.dataset.fab = '1';
    $('#fab').innerHTML = '<img src="icons/robot-ai.png" alt="" width="72" height="72">';
  }
  $('#fab').onclick = () => App.go('#/asisten');
  document.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (a) { e.preventDefault(); App.go(a.dataset.go); } });

  // ---------- Router (hash) + muat halaman lazy ----------
  let tok = 0, bersih = null;
  const dimuat = {};
  function muatView(n) {
    if (App.views[n]) return Promise.resolve();
    if (dimuat[n]) return dimuat[n];
    return dimuat[n] = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = 'js/views/' + n + '.js?v=' + C.VERSION;
      s.onload = ok; s.onerror = () => { delete dimuat[n]; no(new Error('Gagal memuat halaman ' + n)); }; document.head.appendChild(s);
    });
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); App.installEvt = e; App.emit('install'); }); // tombol "Pasang aplikasi" di menu Saya
  App.muat = muatView; // dipakai halaman lain untuk memuat modul lazy (mis. 'wa')
  const ALIAS = { absen: 'kegiatan' };
  function parse() { const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent); return { nama: p[0] || 'beranda', params: p.slice(1) }; }
  async function route() {
    const r = parse(), my = ++tok, u = App.state.user; API.epoch = my;
    if (!u && r.nama !== 'login') return location.replace('#/login');
    if (u && r.nama === 'login') return location.replace('#/beranda');
    if (u && r.nama === 'data' && !App.isAdmin()) return location.replace('#/beranda');
    document.body.dataset.shell = r.nama === 'login' ? 'bare' : 'app'; document.body.dataset.page = r.nama; document.body.dataset.page = r.nama; document.body.dataset.page = r.nama; document.body.dataset.page = r.nama; document.body.dataset.page = r.nama; document.body.dataset.page = r.nama;
    document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.k === (ALIAS[r.nama] || r.nama)));
    $('#fab').classList.toggle('on', r.nama === 'asisten');
    App.sheetTutup(); if (typeof bersih === 'function') { try { bersih(); } catch (e) { } bersih = null; }
    const el = $('#view'); el.innerHTML = App.skeleton(2);
    try {
      await muatView(r.nama);
      if (my !== tok) return;
      const v = App.views[r.nama];
      if (!v) { el.innerHTML = '<div class="empty"><b>Halaman belum tersedia</b>Fitur ini dibuat pada bagian berikutnya.</div>'; return; }
      el.innerHTML = ''; window.scrollTo(0, 0);
      bersih = await v.render({ el: el, params: r.params, rute: r });
    } catch (e) { if (my === tok) el.innerHTML = '<div class="empty"><b>Tidak dapat memuat halaman</b>' + App.esc(e.message) + '<br><br><button class="btn pri" onclick="location.reload()">Muat ulang</button></div>'; }
  }
  window.addEventListener('hashchange', route);

  // ---------- Sesi & boot ----------
  App.masuk = (token, user) => { API.setSession(token, user.username); App.state.user = user; };
  App.keluar = () => { API.clear(); App._pf = false; App.state.user = null; App.state.jamaah = null; $('#nav').innerHTML = ''; location.hash = '#/login'; };
  API.onAuth = () => { if (App.state.user) { App.toast('Sesi berakhir, silakan masuk lagi.', 'warn'); App.keluar(); } };

  function terapBoot(d) {
    Object.assign(App.state, { user: d.user, ref: d.ref, ai: !!d.ai });
    if (d.jamaah) App.state.jamaah = d.jamaah.rows;
    if (d.beranda) App.state.beranda = d.beranda;
    bangunNav(); App.emit('boot', d);
    if (!App._pf) { App._pf = true; App.prefetch(); }
  }
  let diroute = false;
  // Muat awal 1 panggilan (server mengabaikan jamaah untuk operator). Dipakai juga setelah login.
  App.boot = function () {
    return API.baca('boot', { jamaah: true }, { segar: 0, global: true, onData: (d, cache) => { terapBoot(d); if (cache) { diroute = true; route(); } } });
  };

  async function mulai() {
    terapkanTema();
    document.addEventListener('visibilitychange', () => { if (!document.hidden && App.state.user) API.baca('boot', { jamaah: true }, { segar: 60000, global: true, onData: (d, c) => !c && terapBoot(d) }).catch(() => { }); });
    const up = () => document.body.classList.toggle('offline', !navigator.onLine); addEventListener('online', up); addEventListener('offline', up); up();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
    if (!API.hasToken()) return route();
    document.body.dataset.shell = 'app'; $('#view').innerHTML = App.skeleton(2);
    try { await App.boot(); } catch (e) { if (!App.state.user) { if (e.jaringan) { $('#view').innerHTML = '<div class="empty"><b>Tidak ada koneksi</b>' + App.esc(e.message) + '</div>'; return; } API.clear(); } }
    if (!diroute) route();
  }
  // Prefetch (performa): setelah tampil, siapkan skrip halaman & data menu lain di waktu senggang supaya klik antarmenu instan
  App.prefetch = function () {
    const idle = window.requestIdleCallback || (f => setTimeout(f, 600)), adm = App.isAdmin();
    idle(async function () {
      for (const n of ['kegiatan', 'saya', 'asisten', 'dapukan'].concat(adm ? ['data', 'laporan', 'absen'] : ['absen'])) { try { await muatView(n); } catch (e) { } await new Promise(r => setTimeout(r, 120)); }
      const tab = sessionStorage.getItem('rs_ktab') || 'mendatang';
      API.baca('kegiatan.list', { tab: tab, tingkat: '' }, { segar: 60000 }).catch(() => { });
      if (adm) API.baca('laporan.statistik', { tahun: String(new Date().getFullYear()) }, { segar: 60000 }).catch(() => { });
    });
  };
  App.rute = route;
  mulai();
})();
