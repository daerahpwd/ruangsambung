/* Login (v1.2): kartu bergaya kaca, ikon di isian, tampil/sembunyi PIN, "Ingat saya" = hanya mengingat USERNAME (PIN tidak pernah disimpan) */
(function () {
  const { esc, ic } = App, KU = 'rs_user';
  App.views.login = { render(ctx) {
    App.title('Masuk'); let saved = ''; try { saved = localStorage.getItem(KU) || ''; } catch (e) { }
    const gelap = () => document.documentElement.dataset.mode === 'dark';
    ctx.el.innerHTML = '<div class="lgp"><button type="button" class="lgt" id="lt" aria-label="Ganti tema"></button>' +
      '<div class="gl"><img class="logo-l" src="icons/logo-hijau.png" alt="Purwodadi Ruang Sambung"><img class="logo-d" src="icons/logo-mint.png" alt=""></div>' +
      '<h1>Selamat Datang</h1><p class="sb">Masuk untuk melanjutkan</p>' +
      '<form id="f" autocomplete="on" novalidate>' +
      '<div class="fi">' + ic('user') + '<input class="input" id="u" name="username" placeholder="Username" autocomplete="username" autocapitalize="none" spellcheck="false" aria-label="Username"></div>' +
      '<div class="fi">' + ic('lock') + '<input class="input" id="p" name="password" type="password" inputmode="numeric" placeholder="PIN" autocomplete="current-password" aria-label="PIN" style="padding-right:50px"><button type="button" class="eye" id="ey" aria-label="Tampilkan PIN">' + ic('eye', 19) + '</button></div>' +
      '<div class="rw2"><label><input type="checkbox" id="rm"' + (saved ? ' checked' : '') + '> Ingat saya</label><button type="button" id="lp">Lupa PIN?</button></div>' +
      '<div class="err" id="e" role="alert" hidden style="margin:-6px 0 10px"></div>' +
      '<button class="lgb" id="b">Masuk<span>' + ic('arrow', 18) + '</span></button></form>' +
      '<p class="lgf">DAERAH PURWODADI · RUANG SAMBUNG</p></div>';
    const q = s => ctx.el.querySelector(s), f = q('#f'), b = q('#b'), e = q('#e'), u = q('#u'), p = q('#p');
    u.value = saved;
    const ikonTema = () => { q('#lt').innerHTML = ic(gelap() ? 'sun' : 'moon', 18); };
    ikonTema(); q('#lt').onclick = () => { App.setTema(gelap() ? 'light' : 'dark'); ikonTema(); };
    q('#ey').onclick = () => { const t = p.type === 'password'; p.type = t ? 'text' : 'password'; q('#ey').innerHTML = ic(t ? 'eyeoff' : 'eye', 19); q('#ey').setAttribute('aria-label', t ? 'Sembunyikan PIN' : 'Tampilkan PIN'); };
    q('#lp').onclick = () => App.sheet('<h3 style="margin-bottom:6px">Lupa PIN?</h3><p class="muted" style="margin-top:0">Hubungi <b>Admin Daerah</b> untuk mengatur ulang PIN Anda. Setelah itu Anda akan diberi PIN baru yang bisa diganti di menu Saya.</p><button class="btn pri blk" data-tutup>Mengerti</button>');
    f.onsubmit = async ev => {
      ev.preventDefault(); e.hidden = true;
      if (!u.value.trim() || !p.value) { e.textContent = 'Username dan PIN wajib diisi.'; e.hidden = false; return; }
      b.disabled = true; b.firstChild.nodeValue = 'Memeriksa… ';
      try {
        const r = await API.call('auth.login', { username: u.value, pin: p.value }, { tulis: true });
        try { q('#rm').checked ? localStorage.setItem(KU, u.value.trim().toLowerCase()) : localStorage.removeItem(KU); } catch (x) { }
        App.masuk(r.token, r.user); await App.boot();
        App.toast('Selamat datang, ' + r.user.nama, 'ok'); App.go('#/beranda');
      } catch (x) { e.textContent = x.message; e.hidden = false; b.disabled = false; b.firstChild.nodeValue = 'Masuk'; p.value = ''; p.focus(); }
    };
    setTimeout(() => (saved ? p : u).focus(), 60);
  } };
})();
