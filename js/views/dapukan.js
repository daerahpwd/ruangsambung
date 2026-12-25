/* Dapukan: pengurus Daerah / Desa / Kelompok (4S, TIM 7, PPG, ...). Semua pengguna melihat; admin mengatur sesuai lingkup.
   Admin Daerah juga mengatur daftar kelompok dapukan & bidang (#/dapukan/struktur). */
(function () {
  const { esc, ic } = App, st = () => App.state;
  const INV = ['dapukan.'];
  const NAMA = { daerah: 'Daerah', desa: 'Desa', kelompok: 'Kelompok' };
  const PILL = { Pindah: 'p-pindah', Meninggal: 'p-meninggal' };

  function awal() {   // tampilan awal = wilayah milik pengguna
    try { const s = JSON.parse(sessionStorage.getItem('rs_dpk') || 'null'); if (s && NAMA[s.t] && s.u === st().user.username) return { t: s.t, w: s.w }; } catch (e) { }   // pilihan terakhir hanya untuk pengguna yang sama
    const u = st().user, lv = App.lv();
    return lv === 'kelompok' ? { t: 'kelompok', w: u.kelompok || '' } : lv === 'desa' ? { t: 'desa', w: u.desa || '' } : { t: 'daerah', w: '' };
  }
  const simpan = s => { try { sessionStorage.setItem('rs_dpk', JSON.stringify({ u: st().user.username, t: s.t, w: s.w })); } catch (e) { } };
  const desaList = () => (st().ref.desa || []);

  function pilihWilayah(s) {
    if (s.t === 'desa') return '<select class="input" id="ws" aria-label="Pilih desa">' + desaList().map(d => '<option' + (d.nama === s.w ? ' selected' : '') + '>' + esc(d.nama) + '</option>').join('') + '</select>';
    if (s.t === 'kelompok') return '<select class="input" id="ws" aria-label="Pilih kelompok">' + desaList().map(d => '<optgroup label="Desa ' + esc(d.nama) + '">' + d.kelompok.map(k => '<option' + (k.nama === s.w ? ' selected' : '') + '>' + esc(k.nama) + '</option>').join('') + '</optgroup>').join('') + '</select>';
    return '';
  }
  function chip(o, boleh) {
    const nama = App.isAdmin() ? '<a href="#/data/' + esc(o.jid) + '"><b>' + esc(o.nama) + '</b></a>' : '<b>' + esc(o.nama) + '</b>';
    return '<span class="chip dp-chip">' + nama + '<small class="muted">' + esc(o.kelompok) + '</small>' + (PILL[o.status] ? '<span class="pill ' + PILL[o.status] + '">' + esc(o.status) + '</span>' : '') +
      (boleh ? '<button type="button" class="dp-x" data-del="' + esc(o.aid) + '" data-n="' + esc(o.nama) + '" aria-label="Hapus ' + esc(o.nama) + '">' + ic('x', 14) + '</button>' : '') + '</span>';
  }

  async function halaman(el) {
    App.title('Dapukan');
    let s = awal(), data = null;
    el.innerHTML = '<h1 style="font-size:20px;margin-bottom:2px">Dapukan</h1><p class="muted" style="margin-top:0">Pengurus Daerah, Desa, dan Kelompok.</p>' +
      '<div class="seg" id="tg"></div><div id="wl" style="margin-bottom:10px"></div><div id="isi"></div>' +
      (App.isSuper() ? '<div style="text-align:center;margin:12px 0"><a class="btn sm" href="#/dapukan/struktur">' + ic('gear', 16) + ' Atur kelompok dapukan &amp; bidang</a></div>' : '');
    const q = x => el.querySelector(x);
    function kepala() {
      q('#tg').innerHTML = ['daerah', 'desa', 'kelompok'].map(t => '<button data-t="' + t + '" class="' + (t === s.t ? 'on' : '') + '">' + NAMA[t] + '</button>').join('');
      q('#wl').innerHTML = pilihWilayah(s);
      if (q('#ws')) q('#ws').onchange = e => { s.w = e.target.value; simpan(s); muat(); };
    }
    async function muat() {
      if (s.t !== 'daerah' && !s.w) { const d0 = desaList()[0]; s.w = s.t === 'desa' ? (d0 ? d0.nama : '') : (d0 && d0.kelompok[0] ? d0.kelompok[0].nama : ''); }
      kepala(); simpan(s);
      q('#isi').innerHTML = App.skeleton(2);
      try { data = await API.call('dapukan.list', { tingkat: s.t, wilayah: s.w }); } catch (e) { q('#isi').innerHTML = ''; App.galat(e); return; }
      gambar();
    }
    function gambar() {
      const judul = s.t === 'daerah' ? 'Daerah' : NAMA[s.t] + ' ' + s.w;
      q('#isi').innerHTML = '<div class="muted" style="font-size:13px;margin:2px 2px 8px">Pengurus ' + esc(judul) + (data.boleh ? '' : ' · hanya lihat') + '</div>' +
        data.grup.map((g, gi) => '<div class="card"><div class="label">' + esc(g.grup) + '</div>' + g.jabatan.map((j, ji) =>
          '<div class="dp-row"><div class="dp-j">' + esc(j.nama) + '</div><div class="dp-o">' +
          (j.orang.length ? j.orang.map(o => chip(o, data.boleh)).join('') : '<span class="muted" style="font-size:13px">Belum ada</span>') +
          (data.boleh ? '<button type="button" class="chip btn-chip" data-add="' + gi + '|' + ji + '">' + ic('plus', 14) + ' Tambah</button>' : '') + '</div></div>').join('') + '</div>').join('');
    }
    function tambah(gi, ji) {
      const g = data.grup[gi], j = g.jabatan[ji], sudah = {}; j.orang.forEach(o => { sudah[o.jid] = 1; });
      const sheet = App.sheet('<h3 style="margin-bottom:2px">' + esc(j.nama) + '</h3><p class="muted" style="margin-top:0">' + esc(g.grup) + ' · ' + esc(s.t === 'daerah' ? 'Daerah' : NAMA[s.t] + ' ' + s.w) + '</p>' +
        '<input class="input" id="cr" type="search" placeholder="Cari nama jamaah…" autocomplete="off"><div id="hs" class="list" style="max-height:46vh;overflow:auto;margin-top:6px"></div>');
      const hs = sheet.querySelector('#hs'), cr = sheet.querySelector('#cr');
      function isi() {
        const k = cr.value.trim().toLowerCase();
        const a = (st().jamaah || []).filter(x => x.status === 'Aktif' && !sudah[x.id] && (!k || (x.nama + ' ' + (x.panggilan || '')).toLowerCase().indexOf(k) > -1))
          .sort((x, y) => x.nama.localeCompare(y.nama)).slice(0, 40);
        hs.innerHTML = a.length ? a.map(x => '<button type="button" class="row" data-j="' + esc(x.id) + '" style="background:none;border:0;text-align:left;width:100%"><div class="tile">' + esc(App.inisial(x.nama)) + '</div><span class="grow"><b>' + esc(x.nama) + '</b><div class="muted" style="font-size:12px">' + esc(x.kelompok) + ' · ' + esc(x.jenjang || '-') + (x.umur !== '' ? ' · ' + x.umur + ' th' : '') + '</div></span>' + ic('plus', 18) + '</button>').join('')
          : '<div class="empty" style="padding:18px 0"><b>Tidak ada yang cocok</b>Hanya jamaah berstatus Aktif dalam lingkup Anda yang bisa dipilih.</div>';
      }
      cr.oninput = isi; isi(); cr.focus();
      hs.onclick = async e => {
        const b = e.target.closest('[data-j]'); if (!b) return; b.disabled = true;
        try { await API.tulis('dapukan.tambah', { tingkat: s.t, wilayah: s.w, grup: g.grup, jabatan: j.nama, idJamaah: b.dataset.j }, INV); App.sheetTutup(); App.toast('Dapukan ditambahkan', 'ok'); muat(); }
        catch (x) { b.disabled = false; App.galat(x); }
      };
    }
    el.onclick = e => {
      const t = e.target.closest('[data-t]'), a = e.target.closest('[data-add]'), x = e.target.closest('[data-del]');
      if (t) { s = { t: t.dataset.t, w: '' }; if (s.t === 'desa') s.w = (App.lv() === 'desa' && st().user.desa) || ''; if (s.t === 'kelompok') s.w = (App.lv() === 'kelompok' && st().user.kelompok) || ''; muat(); }
      else if (a) { const p = a.dataset.add.split('|'); tambah(+p[0], +p[1]); }
      else if (x) {
        const sh = App.sheet('<h3 style="margin-bottom:6px">Hapus dari dapukan?</h3><p class="muted" style="margin-top:0"><b>' + esc(x.dataset.n) + '</b> dikeluarkan dari bidang ini. Data jamaahnya tidak berubah, dan bisa ditambahkan lagi kapan saja.</p><div class="row"><button class="btn grow" data-tutup>Batal</button><button class="btn danger grow" id="ya">Ya, hapus</button></div>');
        sh.querySelector('#ya').onclick = async ev => {
          ev.target.disabled = true;
          try { await API.tulis('dapukan.hapus', { id: x.dataset.del }, INV); App.sheetTutup(); App.toast('Dihapus dari dapukan', 'ok'); muat(); }
          catch (er) { ev.target.disabled = false; App.galat(er); }
        };
      }
    };
    muat();
  }

  // ---------- Struktur (Admin Daerah) ----------
  async function struktur(el) {
    if (!App.isSuper()) return App.go('#/dapukan');
    App.title('Kelompok Dapukan');
    el.innerHTML = '<a href="#/dapukan" class="row muted" style="margin-bottom:8px">' + ic('back') + ' Dapukan</a><h1 style="font-size:20px;margin-bottom:2px">Kelompok dapukan &amp; bidang</h1><p class="muted" style="margin-top:0">Daftar ini berlaku untuk semua wilayah pada tingkat yang sama. Bidang yang masih dipegang orang tidak bisa dihapus.</p><div id="st">' + App.skeleton(2) + '</div>';
    const box = el.querySelector('#st');
    async function muat() {
      let S; try { S = await API.call('dapukan.struktur', {}); } catch (e) { box.innerHTML = ''; App.galat(e); return; }
      const semua = ['daerah', 'desa', 'kelompok'];
      box.innerHTML = semua.map(t => '<div class="card"><div class="label">Tingkat ' + NAMA[t] + '</div>' + (S[t].length ? S[t].map(g => '<div style="margin:8px 0"><b>' + esc(g.grup) + '</b><div class="dp-o" style="margin-top:4px">' + g.jabatan.map(j => '<span class="chip dp-chip">' + esc(j.nama) + '<button type="button" class="dp-x" data-sd="' + esc(j.id) + '" data-n="' + esc(j.nama) + '" aria-label="Hapus bidang ' + esc(j.nama) + '">' + ic('x', 14) + '</button></span>').join('') + '</div></div>').join('') : '<span class="muted">Belum ada.</span>') + '</div>').join('') +
        '<div class="card"><div class="label">Tambah</div><p class="muted" style="margin-top:0;font-size:13px">Isi nama kelompok dapukan yang sudah ada untuk menambah bidang, atau nama baru untuk membuat kelompok dapukan baru.</p>' +
        '<div class="field"><label>Tingkat</label><select class="input" id="ft">' + semua.map(t => '<option value="' + t + '">' + NAMA[t] + '</option>').join('') + '</select></div>' +
        '<div class="field"><label>Kelompok dapukan</label><input class="input" id="fg" list="dg" maxlength="60" placeholder="mis. TIM 7"><datalist id="dg">' + [].concat(S.daerah, S.desa, S.kelompok).map(g => g.grup).filter((v, i, a) => a.indexOf(v) === i).map(v => '<option value="' + esc(v) + '">').join('') + '</datalist></div>' +
        '<div class="field"><label>Bidang</label><input class="input" id="fj" maxlength="60" placeholder="mis. Ketua"></div><button class="btn pri blk" id="ft2">' + ic('plus', 16) + ' Tambah</button></div>';
      box.querySelector('#ft2').onclick = async ev => {
        const b = ev.currentTarget; b.disabled = true;
        try { await API.tulis('dapukan.strukturTambah', { tingkat: box.querySelector('#ft').value, grup: box.querySelector('#fg').value, jabatan: box.querySelector('#fj').value }, INV); App.toast('Ditambahkan', 'ok'); muat(); }
        catch (x) { b.disabled = false; App.galat(x); }
      };
    }
    box.onclick = e => {
      const x = e.target.closest('[data-sd]'); if (!x) return;
      const sh = App.sheet('<h3 style="margin-bottom:6px">Hapus bidang?</h3><p class="muted" style="margin-top:0">Bidang <b>' + esc(x.dataset.n) + '</b> dihapus dari daftar. Bila masih dipegang orang, penghapusan ditolak.</p><div class="row"><button class="btn grow" data-tutup>Batal</button><button class="btn danger grow" id="ya">Ya, hapus</button></div>');
      sh.querySelector('#ya').onclick = async ev => {
        ev.target.disabled = true;
        try { await API.tulis('dapukan.strukturHapus', { id: x.dataset.sd }, INV); App.sheetTutup(); App.toast('Bidang dihapus', 'ok'); muat(); }
        catch (er) { ev.target.disabled = false; App.sheetTutup(); App.galat(er); }
      };
    };
    muat();
  }

  App.views.dapukan = { render(ctx) {
    const p = ctx.params, el = ctx.el;
    if (p[0] === 'struktur') return struktur(el);
    return halaman(el);
  } };
})();
