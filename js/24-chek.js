// ===================== CHEKLAR: SPISKA CHEKI VA TO'LOV CHEKI =====================
// Chek rasm qilib chiziladi: ekranda ko'ringan narsaning aynan o'zi mijozga yuboriladi.
// Ko'p xilli spiska o'qiladigan kattalikda qolishi uchun bir necha qismga bo'linadi.
(function() {
  var K = Korinish, EN = 400, CHET = 14, ZICH = 3, BALAND = 720; // o'lchovlar ekran nuqtasida, rasm 3 barobar aniq
  var RANG = [['#0a57c2', '#e3eefc'], ['#a04a00', '#fdeedd'], ['#14713a', '#e0f4e7'], ['#7a2fb5', '#f2e8fb'], ['#b0235f', '#fce6ef'], ['#00697a', '#dcf3f6'], ['#6b5a00', '#f8f1cf'], ['#454b8c', '#e8e9f8']]; // turkum ranglari: to'q (yozuv), och (orqa)
  K.RANG = RANG; // spiska sahifasi ham shu ranglarni ishlatadi
  var QORA = '#15151a', KUL = '#5f5f68', QIZIL = '#c4261c', YASHIL = '#14713a', KOK = '#0a57c2';

  // ---------- Chizish yordamchilari ----------
  function shrift(c, kg, n) { c.font = kg + ' ' + n + 'px "DM Sans", -apple-system, "Segoe UI", Roboto, sans-serif'; }
  function yoz(c, m, x, y, o) { // o: kg, n, r (rang), t (tomon), en (sig'adigan eni)
    var n = o.n; shrift(c, o.kg || 500, n);
    while (o.en && n > 8 && c.measureText(m).width > o.en) shrift(c, o.kg || 500, n -= .5);
    c.fillStyle = o.r || QORA; c.textAlign = o.t || 'left'; c.textBaseline = 'alphabetic'; c.fillText(m, x, y);
  }
  // Uzun yozuvni qatorlarga bo'ladi; hech narsa tashlab ketilmaydi
  function bol(c, m, en, kg, n) {
    shrift(c, kg, n); var l = [], q = '';
    String(m == null ? '' : m).split(/\s+/).forEach(function(s) {
      while (c.measureText(s).width > en) { // bo'sh joysiz juda uzun so'z
        var i = s.length; while (i > 1 && c.measureText(s.slice(0, i)).width > en) i--;
        if (q) { l.push(q); q = ''; } l.push(s.slice(0, i)); s = s.slice(i);
      }
      if (!s) return;
      if (q && c.measureText(q + ' ' + s).width > en) { l.push(q); q = s; } else q = q ? q + ' ' + s : s;
    });
    if (q) l.push(q); return l;
  }
  function quti(c, x, y, e, b, r, rang) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + e, y, x + e, y + b, r); c.arcTo(x + e, y + b, x, y + b, r); c.arcTo(x, y + b, x, y, r); c.arcTo(x, y, x + e, y, r); c.closePath();
    c.fillStyle = rang; c.fill();
  }
  function chiziq(c, x, y, e) { c.fillStyle = '#e6e6eb'; c.fillRect(x, y, e, 1); }
  function zamin(b, chiz) { // b balandlikdagi varaq
    var v = document.createElement('canvas'), c; v.width = EN * ZICH; v.height = Math.ceil(b) * ZICH;
    c = v.getContext('2d'); c.scale(ZICH, ZICH); c.fillStyle = '#f2f2f7'; c.fillRect(0, 0, EN, b); chiz(c); return v;
  }
  var olchov = function() { return document.createElement('canvas').getContext('2d'); };
  var soni = function(n) { n = Number(n) || 0; return n % 1 ? String(n).replace('.', ',') : fmt(n); };
  var puli = function(n) { return fmt(n) + ' ' + t('som'); };
  var kun = function(x) { var y = String(K.tosh(x).getUTCFullYear()), s = K.sana(x).replace(' ' + y, ''); return L(y + '-yil ' + s, s + ' ' + y); };
  var soat = function(x) { return K.tosh(x).toISOString().slice(11, 16); };
  var yig = function(l, f) { return l.reduce(function(a, x) { return a + (Number(x[f]) || 0); }, 0); };
  // Hisob qatorlari: [nom, summa, rang, katta]
  function hisob(c, l, y) {
    var b = l.reduce(function(a, x) { return a + (x[3] ? 46 : 34); }, 8);
    quti(c, CHET, y, EN - 2 * CHET, b, 16, '#fff'); y += 4;
    l.forEach(function(x, i) {
      var h = x[3] ? 46 : 34; if (i) chiziq(c, CHET + 14, y, EN - 2 * CHET - 14);
      yoz(c, x[0], CHET + 14, y + h / 2 + 5, { kg: x[3] ? 700 : 500, n: x[3] ? 15.5 : 14, r: x[3] ? QORA : KUL, en: 165 });
      yoz(c, x[1], EN - CHET - 14, y + h / 2 + (x[3] ? 7 : 5), { kg: x[3] ? 800 : 700, n: x[3] ? 20 : 14.5, r: x[2], t: 'right', en: 185 });
      y += h;
    });
    return y + 4;
  }
  var hisobB = function(l) { return l.reduce(function(a, x) { return a + (x[3] ? 46 : 34); }, 8); };
  function izohChiz(c, l, y) {
    quti(c, CHET, y, EN - 2 * CHET, 34 + l.length * 18, 16, '#fff');
    yoz(c, L('Izoh', 'Примечание'), CHET + 14, y + 20, { kg: 600, n: 12, r: KUL });
    l.forEach(function(x, i) { yoz(c, x, CHET + 14, y + 39 + i * 18, { n: 14 }); });
  }

  // Spiskani turkumlarga ajratadi, turkumlar tartibi ilovadagidek
  function turkumlab(l) {
    var gr = { yoq: [] }; allCategories.forEach(function(x) { gr[x.id] = []; });
    l.forEach(function(i) { (gr[i.category_id] || gr.yoq).push(i); });
    return allCategories.concat([{ id: 'yoq', name: t('cat_other') }]).filter(function(x) { return gr[x.id].length; }).map(function(b) { return { b: b, l: gr[b.id] }; });
  }

  // ---------- Spiska cheki ----------
  function spiskaVaraqlari(s) {
    var l = s.items, q = Number(s.extra_debt) || 0, jami = yig(l, 'total_price'), dona = yig(l, 'quantity'), o = olchov(), n = 0;
    var ism = bol(o, (s.customers && s.customers.full_name) || '—', EN - 2 * CHET - 32, 800, 21);
    var tel = ((s.customers && s.customers.phone) || '').trim();
    var izoh = s.note ? bol(o, s.note, EN - 2 * CHET - 28, 500, 14) : [];
    var bolim = turkumlab(l), nomsiz = bolim.length === 1 && bolim[0].b.id === 'yoq', qator = [];
    bolim.forEach(function(g, gi) {
      g.l.forEach(function(i, k) {
        var nom = bol(o, i.product_name, 214, 600, 14.5);
        qator.push({ i: i, n: ++n, nom: nom, kod: spiskaItemCode(i), b: 38 + nom.length * 17, rang: RANG[gi % RANG.length], bolim: nomsiz ? null : g.b, bosh: k === 0, d: yig(g.l, 'quantity') });
      });
    });
    // Varaqlarga teng bo'lish: avval nechta varaq kerakligi, keyin har biriga sig'adigan eng kichik balandlik
    var BB = 38, umum = qator.reduce(function(a, x) { return a + x.b + (x.bosh && x.bolim ? BB : 0); }, 0), soniV = umum <= BALAND * 1.15 ? 1 : Math.ceil(umum / BALAND);
    function taqsim(chek) {
      var v = [], b = 0;
      qator.forEach(function(x) {
        var h = x.b + (x.bosh && x.bolim ? BB : 0);
        if (!v.length || b + h > chek) { v.push([]); b = x.bolim ? BB : 0; h = x.b; }
        v[v.length - 1].push(x); b += h;
      });
      return v;
    }
    var chek = umum / soniV, v; while ((v = taqsim(chek)).length > soniV) chek += 8;
    if (soniV === 1) v = [qator];

    var hs = [];
    if (q) { hs.push([L('Mahsulotlar', 'Товары'), puli(jami)]); hs.push(q > 0 ? [L('Oldingi qarz', 'Прежний долг'), '+ ' + puli(q), QIZIL] : [L('Mijozning haqqi', 'Переплата клиента'), '− ' + puli(-q), YASHIL]); }
    hs.unshift([L('Jami soni', 'Всего'), K.xil(l.length) + ', ' + K.dona(dona)]);
    hs.push([L("Jami to'lash", 'Итого к оплате'), puli(jami + q), KOK, 1]);

    return v.map(function(qs, vi) {
      var oxir = vi === v.length - 1, guruh = [], bosh1 = 78 + ism.length * 25 + (tel ? 18 : 0);
      qs.forEach(function(x) { var g = guruh[guruh.length - 1]; if (!g || g.bolim !== x.bolim) guruh.push(g = { bolim: x.bolim, rang: x.rang, q: [], d: x.d, davom: !x.bosh }); g.q.push(x); });
      var b = CHET + bosh1 + 10 + guruh.reduce(function(a, g) { return a + (g.bolim ? BB : 0) + g.q.reduce(function(a, x) { return a + x.b; }, 0) + 8; }, 0) +
        (oxir ? hisobB(hs) + (izoh.length ? 44 + izoh.length * 18 : 0) + 4 : 30) + CHET;
      return zamin(b, function(c) {
        var y = CHET, g = c.createLinearGradient(0, y, EN, y + bosh1); g.addColorStop(0, '#1a78ee'); g.addColorStop(1, '#0a4fb4');
        quti(c, CHET, y, EN - 2 * CHET, bosh1, 20, g);
        yoz(c, 'NINA', CHET + 16, y + 25, { kg: 800, n: 13, r: '#fff' });
        yoz(c, kun(spiskaVaqti(s)) + (v.length > 1 ? ', ' + (vi + 1) + '/' + v.length + L('-qism', ' часть') : ''), EN - CHET - 16, y + 25, { kg: 600, n: 13, r: '#fff', t: 'right' });
        ism.forEach(function(x, i) { yoz(c, x, CHET + 16, y + 54 + i * 25, { kg: 800, n: 21, r: '#fff' }); });
        if (tel) yoz(c, tel, CHET + 16, y + 49 + ism.length * 25, { kg: 500, n: 13.5, r: '#fff' });
        yoz(c, L("Jami to'lash", 'К оплате'), CHET + 16, y + bosh1 - 17, { kg: 600, n: 14, r: '#fff', en: 150 });
        yoz(c, puli(jami + q), EN - CHET - 16, y + bosh1 - 16, { kg: 800, n: 20, r: '#fff', t: 'right', en: 190 });
        y += bosh1 + 10;
        guruh.forEach(function(g) {
          var uz = g.q.reduce(function(a, x) { return a + x.b; }, 0), bb = g.bolim ? BB : 0;
          quti(c, CHET, y, EN - 2 * CHET, uz + bb, 14, '#fff');
          if (bb) { // turkum sarlavhasi: o'z rangida
            quti(c, CHET, y, EN - 2 * CHET, bb, 14, g.rang[1]); c.fillRect(CHET, y + bb - 14, EN - 2 * CHET, 14);
            c.fillStyle = g.rang[0]; c.beginPath(); c.arc(CHET + 18, y + bb / 2, 5, 0, 7); c.fill();
            yoz(c, g.bolim.name + (g.davom ? L(' (davomi)', ' (продолжение)') : ''), CHET + 32, y + bb / 2 + 5, { kg: 800, n: 15, r: g.rang[0], en: 230 });
            yoz(c, K.dona(g.d), EN - CHET - 14, y + bb / 2 + 5, { kg: 700, n: 13, r: g.rang[0], t: 'right', en: 90 }); y += bb;
          }
          g.q.forEach(function(x, k) {
            if (k) chiziq(c, CHET + 32, y, EN - 2 * CHET - 32);
            yoz(c, String(x.n), CHET + 24, y + 21, { kg: 600, n: 12, r: KUL, t: 'right' });
            x.nom.forEach(function(m, i) { yoz(c, m, CHET + 32, y + 21 + i * 17, { kg: 600, n: 14.5 }); });
            yoz(c, fmt(x.i.total_price), EN - CHET - 14, y + 21, { kg: 700, n: 15, t: 'right', en: 112 });
            // Soni nomning ostida, turkum rangidagi belgida; yonida narxi
            var m = soni(x.i.quantity) + L(' dona', ' шт'), yy = y + x.b - 30, e; shrift(c, 800, 14.5); e = c.measureText(m).width + 16;
            quti(c, CHET + 32, yy, e, 23, 8, x.rang[1]); yoz(c, m, CHET + 40, yy + 16.5, { kg: 800, n: 14.5, r: x.rang[0] });
            yoz(c, '× ' + fmt(x.i.unit_price), CHET + 32 + e + 7, yy + 16.5, { n: 13.5, r: KUL });
            if (x.kod) yoz(c, L('Kod ', 'Код ') + x.kod, EN - CHET - 14, yy + 16.5, { n: 12.5, r: KUL, t: 'right', en: 100 });
            y += x.b;
          });
          y += 8;
        });
        if (oxir) { y = hisob(c, hs, y + 4); if (izoh.length) izohChiz(c, izoh, y + 10); }
        else yoz(c, L('Davomi ', 'Продолжение: часть ') + (vi + 2) + L('-qismda', ''), EN / 2, y + 18, { kg: 600, n: 13, r: KUL, t: 'center' });
      });
    });
  }

  // ---------- To'lov cheki ----------
  // r: summa (manfiy: qarz qo'shildi), vaqt, ism, tel, izoh, qoldiq (null: eski yozuv, noma'lum)
  function tolovVaragi(r) {
    var o = olchov(), qarz = r.summa < 0, rang = qarz ? '#a04a00' : YASHIL, a = Math.abs(r.summa);
    var ism = bol(o, r.ism || '—', EN - 2 * CHET - 40, 700, 18), izoh = r.izoh ? bol(o, r.izoh, EN - 2 * CHET - 28, 500, 14) : [], hs = [];
    var qol = function(n, k) { return n > 0 ? [k ? L('Qolgan qarz', 'Остаток долга') : L('Oldingi qarz', 'Прежний долг'), puli(n), QIZIL] : n < 0 ? [k ? L('Mijozning haqqi', 'Переплата клиента') : L('Oldingi haqqi', 'Прежняя переплата'), puli(-n), YASHIL] : [k ? L('Qolgan qarz', 'Остаток долга') : L('Oldingi qarz', 'Прежний долг'), k ? L("Qarz yo'q", 'Долга нет') : puli(0), k ? YASHIL : QORA]; };
    if (r.qoldiq != null) {
      hs.push(qol(r.qoldiq + r.summa), [qarz ? L("Qo'shildi", 'Добавлено') : L("To'landi", 'Оплачено'), (qarz ? '+ ' : '− ') + puli(a), rang], qol(r.qoldiq, 1).concat(1));
    }
    var karta = 149 + ism.length * 23 + (r.tel ? 20 : 0);
    var b = CHET + karta + 10 + (hs.length ? hisobB(hs) + 10 : 0) + (izoh.length ? 44 + izoh.length * 18 : 0) + 22 + CHET;
    return [zamin(b, function(c) {
      var y = CHET, m = EN / 2; quti(c, CHET, y, EN - 2 * CHET, karta, 20, '#fff');
      c.beginPath(); c.arc(m, y + 40, 23, 0, 7); c.fillStyle = rang; c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; c.beginPath();
      if (qarz) { c.moveTo(m - 9, y + 40); c.lineTo(m + 9, y + 40); c.moveTo(m, y + 31); c.lineTo(m, y + 49); } else { c.moveTo(m - 10, y + 41); c.lineTo(m - 3, y + 48); c.lineTo(m + 10, y + 33); }
      c.stroke();
      yoz(c, qarz ? L("Qarz qo'shildi", 'Долг добавлен') : L("To'lov qabul qilindi", 'Оплата принята'), m, y + 86, { kg: 600, n: 15, r: rang, t: 'center' });
      yoz(c, puli(a), m, y + 122, { kg: 800, n: 30, t: 'center', en: EN - 2 * CHET - 30 });
      y += 153; ism.forEach(function(x, i) { yoz(c, x, m, y + i * 23, { kg: 700, n: 18, t: 'center' }); });
      if (r.tel) yoz(c, r.tel, m, y + ism.length * 23 - 2, { n: 14, r: KUL, t: 'center' });
      y = CHET + karta + 10;
      if (hs.length) y = hisob(c, hs, y) + 10;
      if (izoh.length) { izohChiz(c, izoh, y); y += 44 + izoh.length * 18; }
      yoz(c, 'NINA', CHET + 4, y + 14, { kg: 800, n: 12.5, r: KUL });
      yoz(c, kun(r.vaqt) + ', ' + soat(r.vaqt), EN - CHET - 4, y + 14, { kg: 600, n: 12.5, r: KUL, t: 'right' });
    })];
  }

  // ---------- Chek oynasi ----------
  var blob = function(v) { return new Promise(function(ok, xato) { v.toBlob(function(b) { b ? ok(b) : xato(new Error('toBlob')); }, 'image/png'); }); };
  // Bir nechta qism bitta rasmga yonma-yon (nusxa olish va saqlash uchun)
  function birga(l) {
    if (l.length === 1) return l[0];
    var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = l[0].width * l.length; v.height = Math.max.apply(null, l.map(function(x) { return x.height; }));
    c.fillStyle = '#f2f2f7'; c.fillRect(0, 0, v.width, v.height); l.forEach(function(x, i) { c.drawImage(x, i * l[0].width, 0); }); return v;
  }
  // Shrift kelmasa ham chek chiqadi: kutish uzog'i bilan bir yarim soniya
  async function chizib(chiz) {
    if (document.fonts) await Promise.race([Promise.all([500, 600, 700, 800].map(function(k) { return document.fonts.load(k + ' 16px "DM Sans"'); })), new Promise(function(r) { setTimeout(r, 1500); })]).catch(function() {});
    var v = chiz(), bl = await Promise.all(v.map(blob)), nomi = 'nina-' + K.tosh(new Date()).toISOString().slice(0, 16).replace(/\D/g, '');
    return { bl: bl, hamma: v.length > 1 ? await blob(birga(v)) : bl[0], fayl: bl.map(function(b, i) { return new File([b], nomi + '-' + (i + 1) + '.png', { type: 'image/png' }); }) };
  }
  // Botga yuborish. Javob: 'ok', 'qisman' (ba'zi chatga bormadi), 'matn' (rasmsiz), 'xato'
  async function botga(tayyor, matn) {
    try {
      var q = await tayyor, f = new FormData(); f.append('text', matn); q.fayl.forEach(function(x) { f.append('rasm', x, x.name); });
      var r = await db.functions.invoke('chek-yubor', { body: f }), d = r.data || {};
      if (!r.error && d.total) { if (d.rasm === d.total && d.matn === d.total) return 'ok'; if (d.rasm) return 'qisman'; if (d.matn) return 'matn'; }
    } catch (e) { console.warn('Chek botga bormadi:', e); }
    return 'xato';
  }
  async function matnBotga(matn) { // rasm yo'li ishlamasa, xabar hech bo'lmasa matn bo'lib boradi
    try { var r = await db.functions.invoke('notify-telegram', { body: { text: matn, target: 'all' } }), d = r.data || {}; return !r.error && d.total && d.failed < d.total ? 'matn' : 'xato'; } catch (e) { return 'xato'; }
  }
  function holatYozuvi(h) {
    return { kut: L('Botga yuborilmoqda...', 'Отправляется в бот...'), ok: L('Chek rasmi botga yuborildi', 'Чек отправлен в бот'), qisman: L("Botga yuborildi, lekin hamma chatga bormadi", 'Отправлено, но не во все чаты'),
      matn: L('Botga faqat matni bordi, rasmi bormadi', 'В бот дошёл только текст, без картинки'), xato: L('Botga yuborilmadi', 'В бот не отправлено') }[h];
  }

  // o: nom, tavsif, chiz, matn (nusxa olish), bot (bot uchun matn), avto (darhol botga yuborilsin)
  async function oyna(o) {
    var eski = document.getElementById('spiska-preview-overlay'); if (eski) eski.remove();
    var el = document.createElement('div'), url = []; el.id = 'spiska-preview-overlay'; el.className = 'chk ob';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.nom);
    el.innerHTML = '<div class="chk-t"><button data-c="yop">' + K.ic('or') + t('preview_back') + '</button><b>' + o.nom + '</b></div><div class="chk-b" role="status"></div><div class="chk-r">' + K.kut + '</div><div class="chk-p"></div>';
    document.body.appendChild(el); K.tgOrqa(); el.tabIndex = -1; el.focus({ preventScroll: true });
    var q, band = false, tayyor = chizib(o.chiz); tayyor.catch(function() {});
    function holat(h) {
      var b = el.querySelector('.chk-b'); b.className = 'chk-b ' + (h || 'bosh');
      b.innerHTML = !h ? '<button data-c="bot">' + K.ic('bo') + L('Chekni botga yuborish', 'Отправить чек в бот') + '</button>'
        : (h === 'kut' ? '<div class="spinner"></div>' : K.ic(h === 'ok' ? 'ok' : 'xa')) + '<b>' + holatYozuvi(h) + '</b>' + (h === 'kut' || h === 'ok' ? '' : '<button data-c="bot">' + L('Qayta yuborish', 'Повторить') + '</button>');
    }
    async function yubor(birinchi) {
      holat('kut'); var h = await botga(tayyor, o.bot());
      if (h === 'xato' && birinchi) h = await matnBotga(o.bot());
      holat(h); try { h === 'ok' ? hapticSuccess() : hapticMedium(); } catch (e) { /* titrash yo'q */ }
      // Oyna yopib yuborilgan bo'lsa ham natija bilinadi
      if (!el.isConnected) showToast(holatYozuvi(h), h === 'ok' ? 'success' : 'error');
    }
    el.addEventListener('click', async function(e) {
      var b = e.target.closest('[data-c]'); if (!b) return;
      var a = b.dataset.c; if (a === 'yop') { el.remove(); K.tgOrqa(); return; }
      if (a === 'matn') { o.matn(); return; }
      if (a === 'bot') { yubor(false); return; }
      if (band) return; band = true;
      try {
        if (a === 'ulash') await navigator.share({ files: q.fayl });
        else if (a === 'nusxa') { await navigator.clipboard.write([new ClipboardItem({ 'image/png': q.hamma })]); showToast(L("Rasm nusxalandi, chatga qo'ying", 'Картинка скопирована, вставьте её в чат')); }
        else { var h = document.createElement('a'); h.href = URL.createObjectURL(q.hamma); url.push(h.href); h.download = q.fayl[0].name.replace('-1.png', '.png'); document.body.appendChild(h); h.click(); h.remove(); }
      } catch (x) { if (!x || x.name !== 'AbortError') showToast(L("Bu qurilmada bo'lmadi. Chekni botdan oling", 'На этом устройстве не получилось. Возьмите чек из бота'), 'error'); }
      band = false;
    });
    if (o.avto) yubor(true); else holat('');
    try {
      q = await tayyor; if (!el.isConnected) return;
      el.querySelector('.chk-r').innerHTML = '';
      q.bl.forEach(function(b, i) { var r = new Image(); r.src = URL.createObjectURL(b); url.push(r.src); r.alt = o.tavsif + (q.bl.length > 1 ? ', ' + (i + 1) + '/' + q.bl.length : ''); el.querySelector('.chk-r').appendChild(r); });
      var ul = false; try { ul = !!navigator.share && navigator.canShare({ files: q.fayl }); } catch (x) { /* eski brauzer */ }
      var nu = !!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem);
      el.querySelector('.chk-p').innerHTML = (ul ? '<button class="c1" data-c="ulash">' + K.ic('bo') + L('Rasmni yuborish', 'Отправить') + '</button>' : nu ? '<button class="c1" data-c="nusxa">' + K.ic('nu') + L('Rasmni nusxalash', 'Копировать') + '</button>' : '') +
        '<button data-c="saqla" aria-label="' + L('Rasmni saqlash', 'Сохранить картинку') + '">' + K.ic('za') + L('Saqlash', 'Сохранить') + '</button><button data-c="matn" aria-label="' + L('Matnini olish', 'Копировать текст') + '">' + K.ic('hi') + L('Matni', 'Текст') + '</button>';
    } catch (e) {
      console.error('Chek chizilmadi:', e); if (el.isConnected) el.querySelector('.chk-r').innerHTML = K.xato(e);
    }
    // Oyna yopilgach rasm xotirasi bo'shatiladi
    new MutationObserver(function(_, m) { if (!el.isConnected) { m.disconnect(); setTimeout(function() { url.forEach(function(u) { URL.revokeObjectURL(u); }); }, 5000); } }).observe(document.body, { childList: true });
  }

  // ---------- Bot uchun matn: rasmdagi bilan bir xil ma'lumot ----------
  var kim = function() { return '👨‍💼 <b>' + t('tg_admin') + ':</b> ' + tgEscape((currentAdmin && currentAdmin.full_name) || '—'); };
  function spiskaBotMatni(s) {
    var l = s.items, q = Number(s.extra_debt) || 0, jami = yig(l, 'total_price'), c = s.customers || {}, n = 0, m = [];
    m.push(s.status === 'open' ? '📋 <b>' + L('OCHIQ SPISKA', 'ОТКРЫТЫЙ СПИСОК') + '</b>' : '✅ <b>' + t('tg_closed') + '</b>', '👤 <b>' + tgEscape(c.full_name) + '</b>' + (c.phone ? ', ' + tgEscape(c.phone) : ''), kim(), '📅 ' + kun(spiskaVaqti(s)) + ', ' + soat(spiskaVaqti(s)));
    turkumlab(l).forEach(function(g) {
      m.push('', '<b>' + tgEscape(g.b.name) + '</b> (' + K.dona(yig(g.l, 'quantity')) + ')');
      g.l.forEach(function(i) { var k = spiskaItemCode(i); m.push(++n + '. ' + tgEscape(i.product_name) + (k ? ' [' + tgEscape(k) + ']' : '') + ': ' + soni(i.quantity) + ' × ' + fmt(i.unit_price) + ' = ' + fmt(i.total_price)); });
    });
    m.push('', L('Jami soni', 'Всего') + ': ' + K.xil(l.length) + ', ' + K.dona(yig(l, 'quantity')));
    if (q) m.push(L('Mahsulotlar', 'Товары') + ': ' + puli(jami), q > 0 ? L('Oldingi qarz', 'Прежний долг') + ': +' + puli(q) : L('Mijozning haqqi', 'Переплата клиента') + ': −' + puli(-q));
    m.push('💰 <b>' + L("Jami to'lash", 'Итого к оплате') + ': ' + puli(jami + q) + '</b>'); if (s.note) m.push('📝 ' + tgEscape(s.note));
    return m.join('\n');
  }
  function tolovBotMatni(r) {
    var m = [(r.summa < 0 ? '🔶 <b>' + L("QARZ QO'SHILDI", 'ДОЛГ ДОБАВЛЕН') : '💵 <b>' + t('tg_payment')) + '</b>', '👤 <b>' + tgEscape(r.ism) + '</b>' + (r.tel ? ', ' + tgEscape(r.tel) : ''), '💰 <b>' + puli(Math.abs(r.summa)) + '</b>'];
    if (r.qoldiq != null) m.push(r.qoldiq > 0 ? L('Qolgan qarz', 'Остаток долга') + ': ' + puli(r.qoldiq) : r.qoldiq < 0 ? L('Mijozning haqqi', 'Переплата клиента') + ': ' + puli(-r.qoldiq) : L("Qarz yo'q", 'Долга нет'));
    if (r.izoh) m.push('📝 ' + tgEscape(r.izoh));
    m.push(kim(), '📅 ' + kun(r.vaqt) + ', ' + soat(r.vaqt)); return m.join('\n');
  }

  // avto: spiska hozirgina yopildi, chek botga o'zi ketadi
  window.openSpiskaPreview = function(s, avto) {
    s = s || currentSpiskaData; if (!s || !s.items || !s.items.length) { showToast(t('toast_error_retry'), 'error'); return; }
    return oyna({ nom: avto ? L('Spiska yopildi', 'Список закрыт') : L('Spiska cheki', 'Чек списка'), tavsif: L('Spiska cheki', 'Чек списка') + ': ' + ((s.customers && s.customers.full_name) || '') + ', ' + puli(yig(s.items, 'total_price') + (Number(s.extra_debt) || 0)),
      chiz: function() { return spiskaVaraqlari(s); }, matn: copySpiskaText, bot: function() { return spiskaBotMatni(s); }, avto: avto });
  };

  window.openReceiptSheet = function(id, summa, vaqt, ism, tel, izoh, qoldiq, avto) {
    var r = { summa: Number(summa), vaqt: vaqt, ism: ism || '—', tel: (tel || '').trim(), izoh: (izoh || '').trim(), qoldiq: qoldiq == null || isNaN(Number(qoldiq)) ? null : Number(qoldiq) };
    return oyna({ nom: avto ? L("To'lov saqlandi", 'Оплата сохранена') : L("To'lov cheki", 'Чек об оплате'), tavsif: (r.summa < 0 ? L("Qarz qo'shildi", 'Долг добавлен') : L("To'lov qabul qilindi", 'Оплата принята')) + ': ' + r.ism + ', ' + puli(Math.abs(r.summa)),
      chiz: function() { return tolovVaragi(r); }, matn: function() { tolovMatni(r); }, bot: function() { return tolovBotMatni(r); }, avto: avto });
  };

  function tolovMatni(r) {
    var l = [r.summa < 0 ? L("Qarz qo'shildi", 'Долг добавлен') : L("✅ To'lov qabul qilindi", '✅ Оплата принята'), puli(Math.abs(r.summa)), '', L('Mijoz', 'Клиент') + ': ' + r.ism];
    if (r.tel) l.push(L('Telefon', 'Телефон') + ': ' + r.tel);
    l.push(L('Sana', 'Дата') + ': ' + kun(r.vaqt) + ', ' + soat(r.vaqt));
    if (r.qoldiq != null) l.push(r.qoldiq > 0 ? L('Qolgan qarz', 'Остаток долга') + ': ' + puli(r.qoldiq) : r.qoldiq < 0 ? L('Mijozning haqqi', 'Переплата клиента') + ': ' + puli(-r.qoldiq) : L("Qarz yo'q", 'Долга нет'));
    if (r.izoh) l.push(L('Izoh', 'Примечание') + ': ' + r.izoh);
    var m = l.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(m).then(function() { showToast(t('copy_success'), 'success'); }, function() { fallbackCopy(m); }); else fallbackCopy(m);
  }
})();
