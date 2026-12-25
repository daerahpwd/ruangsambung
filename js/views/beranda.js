/* Beranda (v1.2): header sapaan, kartu kehadiran bercincin, Menu Utama (ikon sesuai peran), kegiatan mendatang bergulir, kartu jamaah/guru/generus */
(function () {
  const { esc, ic, tgl } = App, BLN = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
  const bar = ps => { const t = ps.reduce((a, p) => a + p.v, 0) || 1; return '<div class="bar">' + ps.map(p => '<i style="width:' + (p.v * 100 / t) + '%;background:' + p.c + '"></i>').join('') + '</div>'; };
  const sapa = () => { const h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'; };
  const GRAD = { Daerah: ['#14233F', '#1F4F5F'], Desa: ['#0F766E', '#14B8A6'], Kelompok: ['#6D28D9', '#8B5CF6'] };
  const ring = p => '<div class="ringw"><svg width="100%" height="100%" viewBox="0 0 80 80"><circle cx="40" cy="40" r="33" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="9"/><circle cx="40" cy="40" r="33" fill="none" stroke="#22C55E" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (2 * Math.PI * 33 * Math.min(100, p) / 100).toFixed(1) + ' 999" transform="rotate(-90 40 40)"/></svg><b>' + p + '%</b></div>';

  App.views.beranda = { render(ctx) {
    const el = ctx.el, u = App.state.user, adm = App.isAdmin(), sup = App.isSuper();
    let f = { desa: '', kelompok: '', bulan: '' }, d = App.state.beranda || null;
    App.title('Beranda');

    function header() {
      const gelap = document.documentElement.dataset.mode === 'dark', wil = u.kelompok ? 'Kelompok ' + u.kelompok : u.desa ? 'Desa ' + u.desa : 'Seluruh daerah';
      return '<div class="bh"><div class="av">' + esc(App.inisial(u.nama)) + '</div><div class="g"><b>' + sapa() + ', ' + esc((u.nama || '').split(' ')[0]) + '</b><small>' + esc(App.peran[u.role] || u.role) + ' · ' + esc(wil) + '</small></div>' +
        '<button class="tm" id="bhTema" aria-label="Ganti tema">' + ic(gelap ? 'sun' : 'moon', 19) + '</button></div>';
    }
    function filter() {
      const lv = App.lv(), ds = (App.state.ref.desa || []);
      if (adm && lv === 'daerah') {
        const kl = f.desa ? (ds.filter(x => x.nama === f.desa)[0] || { kelompok: [] }).kelompok : ds.reduce((a, x) => a.concat(x.kelompok), []);
        return '<div class="fr" style="margin-top:6px"><select class="input" id="fd" style="height:42px"><option value="">Semua desa</option>' + ds.map(x => '<option' + (x.nama === f.desa ? ' selected' : '') + '>' + esc(x.nama) + '</option>').join('') + '</select>' +
          '<select class="input" id="fk" style="height:42px"><option value="">Semua kelompok</option>' + kl.map(x => '<option' + (x.nama === f.kelompok ? ' selected' : '') + '>' + esc(x.nama) + '</option>').join('') + '</select></div>';
      }
      if (adm && lv === 'desa') {
        const kl = (ds.filter(x => x.nama === u.desa)[0] || { kelompok: [] }).kelompok;
        return '<div class="fr" style="margin-top:6px"><span class="chip" style="height:42px;padding:0 14px">' + ic('lock', 14) + ' Desa ' + esc(u.desa) + '</span><select class="input" id="fk" style="height:42px"><option value="">Semua kelompok</option>' + kl.map(x => '<option' + (x.nama === f.kelompok ? ' selected' : '') + '>' + esc(x.nama) + '</option>').join('') + '</select></div>';
      }
      return '';
    }
    function hero() {
      const k = d.kehadiran, t = k.hadir + k.izin + k.sakit + k.alfa;
      return '<div class="hero"><div class="hr">' + ring(k.persen) + '<div class="ht"><div class="row between"><small>Kehadiran</small><input type="month" class="mo" id="bl" value="' + esc(d.bulan) + '" aria-label="Bulan"></div>' +
        '<div class="tt">' + k.acara + ' acara · <i>' + k.hadir + ' hadir</i></div>' + bar(t ? [{ v: k.hadir, c: '#22C55E' }, { v: k.izin, c: '#8FA0EA' }, { v: k.sakit, c: '#F0BE5E' }, { v: k.alfa, c: '#F09A9A' }] : []) + '</div></div>' +
        '<div class="lg4">' + [['Hadir', k.hadir, '#22C55E'], ['Izin', k.izin, '#8FA0EA'], ['Sakit', k.sakit, '#F0BE5E'], ['Alfa', k.alfa, '#F09A9A']].map(x => '<div><span class="dot" style="background:' + x[2] + '"></span>' + x[0] + '<b>' + x[1] + '</b></div>').join('') + '</div>' +
        (k.terakhir ? '<a class="ter" href="#/kegiatan/' + esc(k.terakhir.id) + '"><span class="dot" style="background:#22C55E"></span><span class="grow">Terakhir: ' + esc(k.terakhir.nama) + '</span><span style="opacity:.8">' + esc(tgl(k.terakhir.tanggal)) + ' · ' + k.terakhir.hadir + ' hadir</span></a>' : '<div class="ter" style="opacity:.8">Belum ada absensi bulan ini.</div>') +
        '<button class="cta" data-go="' + (adm ? '#/laporan' : '#/kegiatan') + '">' + (adm ? 'Lihat Laporan' : 'Lihat Kegiatan') + '<span>' + ic('arrow', 17) + '</span></button></div>';
    }
    function menu() {
      const T = adm ? [['Kegiatan', 'calendar', '#3B82F6', '#1D4ED8', '#/kegiatan'], ['Buat Kegiatan', 'plus', '#8B5CF6', '#6D28D9', '#/kegiatan/baru'], ['Data Jamaah', 'users', '#14B8A6', '#0F766E', '#/data'], ['Impor Excel', 'upload', '#F59E0B', '#D97706', '#/data/impor'],
        ['Laporan', 'chart', '#EC4899', '#BE185D', '#/laporan'], ['Keaktifan', 'act', '#22C55E', '#15803D', '#/laporan/aktif'], ['Bagikan WA', 'share', '#10B981', '#047857', 'wa'], ['Lainnya', 'grid', '#64748B', '#334155', 'more']]
        : [['Kegiatan', 'calendar', '#3B82F6', '#1D4ED8', '#/kegiatan'], ['Bagikan WA', 'share', '#10B981', '#047857', 'wa'], ['Asisten AI', 'sparkles', '#8B5CF6', '#6D28D9', '#/asisten'], ['Lainnya', 'grid', '#64748B', '#334155', 'more']];
      return '<h3 class="sec">Menu Utama</h3><div class="mn">' + T.map(t => { const isi = '<span class="ti" style="--g1:' + t[2] + ';--g2:' + t[3] + '">' + ic(t[1], 23) + '</span>' + t[0];
        return t[4][0] === '#' ? '<a class="tl" href="' + t[4] + '">' + isi + '</a>' : '<button class="tl" data-m="' + t[4] + '">' + isi + '</button>'; }).join('') + '</div>';
    }
    function mendatang() {
      return '<div class="sech"><h3 class="sec">Kegiatan Mendatang</h3><a href="#/kegiatan">Lihat Semua</a></div>' + (d.mendatang.length ? '<div class="kr">' + d.mendatang.map(k => {
        const g = GRAD[k.tingkat] || GRAD.Daerah, m = /^\d{4}-(\d{2})-(\d{2})/.exec(k.tanggal) || [0, 1, 1];
        return '<a class="kc" href="#/kegiatan/' + esc(k.id) + '" style="--c1:' + g[0] + ';--c2:' + g[1] + '"><b>' + esc(k.nama) + '</b><small>' + (+m[2]) + ' ' + BLN[+m[1] - 1] + (k.jam ? ' · ' + esc(k.jam) : '') + ' · ' + esc(k.secara) + '</small><span class="chip">' + esc(k.tingkat) + '</span>' + (k.kelompok && k.tingkat !== 'Kelompok' ? ' <span class="chip">' + esc(k.kelompok) + '</span>' : '') + '</a>'; }).join('') + '</div>'
        : '<div class="card empty"><b>Belum ada kegiatan</b>' + (adm ? '<a class="btn pri sm" href="#/kegiatan/baru" style="margin-top:10px">Buat Kegiatan</a>' : '') + '</div>');
    }
    function stat() { // ringkas, hanya tampil di laptop (di HP datanya ada di kartu di bawah)
      if (!adm) return '';
      return '<div class="st"><div class="card"><small>Jamaah aktif</small><b>' + d.jamaah.total + '</b></div><div class="card"><small>Generus</small><b>' + d.generus.total + '</b></div><div class="card"><small>Guru</small><b>' + (d.guru ? d.guru.total : 0) + '</b></div><div class="card"><small>Lansia</small><b>' + d.jamaah.lansia + '</b></div></div>';
    }
    function jamaah() {
      const j = d.jamaah;
      return '<div class="card"><div class="row between"><div class="label">Data Jamaah</div><span class="chip">Tanpa generus</span></div><div class="row between"><div class="big">' + j.total + ' <small>jiwa</small></div><div class="row"><span class="chip teal">L ' + j.L + '</span><span class="chip soft">P ' + j.P + '</span></div></div>' +
        '<div style="margin:12px 0">' + bar([{ v: j.L, c: 'var(--teal)' }, { v: j.P, c: 'var(--teal-soft)' }]) + '</div><div class="row" style="background:var(--alt);border-radius:14px;padding:10px;text-align:center">' +
        [['Dewasa', j.dewasa], ['Duda & Janda', j.dudaJanda], ['Lansia', j.lansia]].map(x => '<div class="grow"><div class="muted" style="font-size:12px">' + x[0] + '</div><div style="font-weight:800;font-size:18px">' + x[1] + '</div></div>').join('') + '</div>' +
        '<button class="btn blk" id="wl" style="margin-top:12px;justify-content:space-between;background:var(--teal-soft);border-color:transparent;color:var(--tx)"><span class="row" style="gap:8px">' + ic('share') + ' Bagikan data lansia</span><span class="muted">' + j.lansia + ' orang ›</span></button></div>';
    }
    function guru() {
      const g = d.guru; if (!g) return '';
      const mx = Math.max(g.MT, g.MS, g.Asisten, 1);
      return '<div class="card"><div class="row between"><div class="label">Statistik Guru</div><span class="muted"><b>' + g.total + '</b> guru</span></div>' +
        [['MT', 'MT', g.MT], ['MS', 'MS', g.MS], ['AG', 'Asisten guru', g.Asisten]].map(x => '<div class="row" style="margin:8px 0"><div class="tile" style="width:38px;height:38px;font-size:12px">' + x[0] + '</div><div class="grow"><div class="row between"><b style="font-size:13px">' + x[1] + '</b><b style="font-size:16px">' + x[2] + '</b></div>' +
          bar([{ v: x[2], c: 'var(--teal)' }, { v: mx - x[2], c: 'transparent' }]) + '</div></div>').join('') + '</div>';
    }
    function generus() {
      const g = d.generus, mx = Math.max.apply(null, g.grup.map(x => x.total).concat([1]));
      return '<div class="card"><div class="row between"><div class="label">Data Generus</div><span><b>' + g.total + '</b> Generus <span class="muted">[L ' + g.L + ' · P ' + g.P + ']</span></span></div><div class="list">' +
        g.grup.map(x => '<div><div class="tile">' + esc(x.kode) + '</div><div class="grow"><div class="row between"><b>' + esc(x.nama) + '</b><span>' + x.total + ' anak <span class="muted" style="font-size:11px">(L ' + x.L + ' · P ' + x.P + ')</span></span></div>' + bar([{ v: x.total, c: 'var(--teal)' }, { v: mx - x.total, c: 'transparent' }]) + '</div></div>').join('') + '</div></div>';
    }
    function lainnya() {
      const R = [['Dapukan', 'badge', '#/dapukan'], ['Asisten AI', 'sparkles', '#/asisten'], ['Saya & Ganti PIN', 'user', '#/saya']].concat(adm ? [['Laporan', 'chart', '#/laporan']] : [])
        .concat(sup ? [['Pengguna', 'users', '#/pengaturan/pengguna'], ['Template WA', 'share', '#/pengaturan/template'], ['Penyedia AI', 'gear', '#/pengaturan/ai'], ['Referensi', 'grid', '#/pengaturan/referensi'], ['Audit', 'act', '#/pengaturan/audit']] : []);
      App.sheet('<h3 style="margin-bottom:8px">Lainnya</h3><div class="list">' + R.map(r => '<button class="row" data-go="' + r[2] + '" style="background:none;border:0;text-align:left;width:100%;padding:12px 0">' + ic(r[1]) + '<span class="grow"><b>' + r[0] + '</b></span>' + ic('chevron', 18) + '</button>').join('') + '</div>');
    }
    function tampil() {
      if (!d) { el.innerHTML = header() + '<div style="margin-top:-50px">' + App.skeleton(2) + '</div>'; wire(); return; }
      el.innerHTML = header() + '<div class="row2">' + hero() + stat() + '</div>' + filter() + menu() + mendatang() +
        (adm ? '<div class="cols" style="margin-top:6px">' + jamaah() + guru() + generus() + '</div>' : '');
      wire();
    }
    function wire() {
      const q = s => el.querySelector(s);
      if (q('#bhTema')) q('#bhTema').onclick = () => { App.setTema(document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark'); tampil(); };
      if (q('#fd')) q('#fd').onchange = e => { f.desa = e.target.value; f.kelompok = ''; muat(); tampil(); };
      if (q('#fk')) q('#fk').onchange = e => { f.kelompok = e.target.value; muat(); };
      if (q('#bl')) q('#bl').onchange = e => { f.bulan = e.target.value; muat(); };
      if (q('#wl')) q('#wl').onclick = async () => { try { const r = await API.call('wa.build', { kode: 'data_lansia', desa: f.desa, kelompok: f.kelompok }); window.open(r.url, '_blank') || (location.href = r.url); } catch (x) { App.galat(x); } };
    }
    el.onclick = async e => {
      const t = e.target.closest('[data-m]'); if (!t) return;
      if (t.dataset.m === 'more') return lainnya();
      if (t.dataset.m === 'wa') { const k = d && d.mendatang[0]; if (!k) return App.toast('Belum ada kegiatan mendatang untuk dibagikan', 'warn'); await App.muat('wa'); App.views.wa.bagikan(k.id); }
    };
    function muat() { API.baca('dash.beranda', f, { segar: 20000, onData: x => { d = x; tampil(); }, onGalat: App.galat }).catch(App.galat); }
    tampil(); muat();
    return App.on('boot', () => { if (!f.desa && !f.kelompok && !f.bulan && App.state.beranda) { d = App.state.beranda; tampil(); } });
  } };
})();
