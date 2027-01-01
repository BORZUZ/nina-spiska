// ===================== YIL VA CHORAKLAR: solishtirish, yopish =====================
(function() {
  var K = Korinish, h = htmlEscape, som = K.som, el = document.getElementById('bl-choraklar'), navbat = 0;
  // l: bazadan kelgan choraklar, d: 'ch' chorak yoki 'yil', a: ko'rilayotgan davr, b: solishtiriladigan davr, x: mijoz va mahsulotlar
  var T = { l: null, d: 'ch', a: '', b: '', x: null, hm: false, hp: false };
  var MAYDON = ['revenue', 'cost', 'expenses', 'minus_profit', 'in_cost', 'net', 'qty', 'spiska', 'tolov'];
  var chNom = function(k) { var c = Math.ceil(+k.slice(5, 7) / 3); return L(k.slice(0, 4) + ', ' + c + '-chorak', c + ' квартал ' + k.slice(0, 4)); };
  var nom = function(k) { return k.length === 4 ? L(k + '-yil', k + ' год') : chNom(k); };

  // Yil uning choraklaridan yig'iladi, shuning uchun ikkalasi hech qachon farq qilmaydi
  function davrlar() {
    if (T.d === 'ch') return T.l.map(function(q) { return { k: q.boshi, boshi: q.boshi, oxiri: q.oxiri, h: q.hisob, hozirgi: q.hozirgi }; });
    var y = {};
    T.l.forEach(function(q) {
      var k = q.boshi.slice(0, 4), o = y[k] = y[k] || { k: k, boshi: k + '-01-01', oxiri: k + '-12-31', h: {} };
      MAYDON.forEach(function(m) { o.h[m] = (o.h[m] || 0) + (Number(q.hisob[m]) || 0); });
      o.hozirgi = o.hozirgi || q.hozirgi;
    });
    return Object.keys(y).sort().map(function(k) { return y[k]; });
  }
  function tanla() { // oxirgi davr va undan oldingisi
    var l = davrlar(), n = l.length;
    T.a = l[n - 1].k; T.b = n > 1 ? l[n - 2].k : '';
  }
  window.loadChoraklar = async function() {
    if (!T.l) el.innerHTML = K.orqa() + K.kut;
    try {
      T.l = must(await db.rpc('rpc_choraklar')).data;
      if (!davrlar().some(function(x) { return x.k === T.a; })) tanla();
      await ichki();
    } catch(e) { if (T.l) showToast(errText(e), 'error'); else el.innerHTML = K.orqa() + K.xato(e); }
  };
  async function ichki() {
    var nv = ++navbat, l = davrlar(), A = l.find(function(x) { return x.k === T.a; }), B = l.find(function(x) { return x.k === T.b; });
    T.x = null; chiz();
    var p = function(x) { return { p_from: new Date(x.boshi + 'T00:00:00+05:00').toISOString(), p_to: new Date(+new Date(x.oxiri + 'T00:00:00+05:00') + 864e5 - 1).toISOString() }; }, bosh = { data: [] };
    try {
      var r = await Promise.all(['rpc_customer_sales_breakdown', 'rpc_product_sales_breakdown'].reduce(function(s, f) { return s.concat(db.rpc(f, p(A)), B ? db.rpc(f, p(B)) : bosh); }, []));
      if (nv !== navbat) return;
      r.forEach(must);
      var yig = function(a, b, id, n) {
        var m = {}, qosh = function(l, s, q) { l.forEach(function(x) { if (!x[id]) return; var y = m[x[id]] = m[x[id]] || { id: x[id], n: x[n], s: 0, q: 0, s0: 0, q0: 0 }; y[s] += Number(x.revenue) || 0; y[q] += Number(x.qty) || 0; }); };
        qosh(b, 's0', 'q0'); qosh(a, 's', 'q');
        return Object.keys(m).map(function(k) { return m[k]; });
      };
      var c = yig(r[0].data, r[1].data, 'customer_id', 'customer_name'), m = yig(r[2].data, r[3].data, 'product_id', 'product_name');
      m.forEach(function(x) { var z = allProducts.find(function(y) { return y.id === x.id; }); if (z) x.n = z.name; });
      T.x = { c: c.sort(function(a, b) { return b.s + b.s0 - a.s - a.s0; }), m: m.sort(function(a, b) { return Math.abs(b.s - b.s0) - Math.abs(a.s - a.s0); }) };
      chiz();
    } catch(e) { if (nv === navbat) showToast(errText(e), 'error'); }
  }
  // Farq: yangi davr eskisiga nisbatan. Eskisi nol yoki manfiy bo'lsa foiz ma'nosiz
  function farq(a, b, yaxshi) {
    if (!T.b || K.yashirinmi() || a === b) return '';
    if (!(b > 0)) return a > b ? '<small class="' + (yaxshi === 0 ? '' : 'hq') + '">' + L('oldin yo\'q edi', 'раньше не было') + '</small>' : '';
    var f = Math.round((a - b) / b * 100), r = yaxshi === 0 ? '' : a > b ? 'hq' : 'qz';
    return '<small class="' + r + '">' + (f > 0 ? '+' : f < 0 ? '−' : '') + Math.abs(f) + '%</small>';
  }
  function chiz() {
    var l = davrlar(), A = l.find(function(x) { return x.k === T.a; }), B = l.find(function(x) { return x.k === T.b; }), a = A.h, b = B ? B.h : null, ega = isMainAdmin();
    var qat = function(n, k, o) { o = o || {}; var v = function(z) { return o.f ? o.f(z) : Number(z[k]) || 0; }, yoz = o.yoz || som; return '<div class="q"><span><b>' + n + '</b>' + (b ? '<small>' + yoz(v(b)) + '</small>' : '') + '</span><em>' + yoz(v(a)) + (b && !o.farqsiz ? farq(v(a), v(b), o.y) : '') + '</em></div>'; };
    var ulush = function(z) { return Number(z.revenue) ? Number(z.net) / Number(z.revenue) * 100 : 0; };
    var tan = function(k, v, n, bosh) { return '<label class="q"><span>' + n + '</span><select data-davr="' + k + '">' + (bosh ? '<option value="">' + L('Solishtirmaslik', 'Не сравнивать') + '</option>' : '') + l.slice().reverse().map(function(x) { return '<option value="' + x.k + '"' + (x.k === v ? ' selected' : '') + '>' + nom(x.k) + '</option>'; }).join('') + '</select></label>'; };
    var royxat = function(q, ochiq, n, kal, harf, dona) {
      if (!T.x) return K.kut;
      return '<div class="gr">' + (q.slice(0, ochiq ? 1e9 : n).map(function(x) { return '<button class="q" data-' + harf + '="' + x.id + '"><span><b>' + h(x.n || '—') + '</b>' + (b ? '<small>' + som(x.s0) + (dona ? ', ' + K.dona(x.q0) : '') + '</small>' : '') + '</span><em>' + som(x.s) + (dona ? '<small>' + K.dona(x.q) + '</small>' : farq(x.s, x.s0)) + '</em></button>'; }).join('') || '<span class="bm">' + L("Bu davrda savdo yo'q", 'В этом периоде продаж нет') + '</span>') + (!ochiq && q.length > n ? '<button class="q yan" data-hammasi="' + kal + '">' + L('Hammasi', 'Все') + ' (' + q.length + ')</button>' : '') + '</div>';
    };
    var izoh = A.hozirgi ? '<p class="izh">' + L(nom(A.k) + ' hali davom etmoqda, shuning uchun raqamlar kam', nom(A.k) + ' ещё не закончился, поэтому цифры меньше') + '</p>' : '';
    el.innerHTML = K.orqa() + '<div class="bt"><div><h1>' + L('Yil va choraklar', 'Годы и кварталы') + '</h1><p>' + L('Solishtirish va yopish', 'Сравнение и закрытие') + '</p></div><button data-a="koz" aria-label="' + L('Summalar', 'Суммы') + '">' + K.ic(K.yashirinmi() ? 'yo' : 'ko') + '</button></div>' +
      K.seg([['ch', L('Choraklar', 'Кварталы')], ['yil', L('Yillar', 'Годы')]], T.d, L('Davr', 'Период')) +
      '<div class="ikki"><div class="kol"><div class="gr tnl">' + tan('a', T.a, L('Davr', 'Период')) + tan('b', T.b, L('Nima bilan', 'С чем'), true) + '</div>' + izoh +
      '<h2>' + L('Hisob', 'Итоги') + '</h2><div class="gr">' + qat(L('Savdo', 'Продажи'), 'revenue') + qat(L('Tannarx', 'Себестоимость'), 'cost', { y: 0 }) + qat(L('Xarajatlar', 'Расходы'), 'minus_profit', { y: 0 }) + qat(L('Sof foyda', 'Чистая прибыль'), 'net') +
      qat(L("100 so'm savdodan foyda", 'Прибыль со 100 сум продаж'), '', { f: ulush, farqsiz: true, yoz: function(v) { return K.yashirinmi() ? '••' : v.toFixed(1).replace('.', ',') + L(" so'm", ' сум'); } }) + qat(L("To'lov keldi", 'Оплаты'), 'tolov') + qat(L('Sotildi', 'Продано'), 'qty', { yoz: K.dona }) + qat(L('Yopilgan spiska', 'Закрытых списков'), 'spiska', { yoz: fmt }) + '</div>' +
      (b ? '<p class="izh">' + L('Kulrang son: ' + nom(T.b), 'Серым: ' + nom(T.b)) + '</p>' : '') + '</div><div class="kol">' +
      '<h2>' + L('Mijozlar', 'Клиенты') + '</h2>' + royxat(T.x && T.x.c, T.hm, 5, 'hm', 'c') +
      '<h2>' + (b ? L("Mahsulotlar: eng ko'p o'zgargani", 'Товары: самые большие изменения') : L('Mahsulotlar', 'Товары')) + '</h2>' + royxat(T.x && T.x.m, T.hp, 7, 'hp', 'm', true) + '</div></div>' +
      '<h2>' + L('Yopilgan va ochiq choraklar', 'Закрытые и открытые кварталы') + '</h2><div class="gr">' + T.l.slice().reverse().map(function(q) { return holat(q, ega); }).join('') + '</div><p class="izh">' + L("Yopilgan chorakdagi spiska, to'lov va xarajatni hech kim o'zgartira olmaydi. Hammasi ko'rinib turadi.", 'Списки, оплаты и расходы закрытого квартала никто не может изменить. Всё остаётся видно.') + '</p>';
  }
  function holat(q, ega) {
    var s = q.hisobot, o = s && ['revenue', 'cost', 'minus_profit', 'net', 'tolov'].some(function(m) { return Number(s[m]) !== Number(q.hisob[m]); });
    var yozuv = q.ochiq_gacha ? L('Ochiq, soat ' + K.tosh(q.ochiq_gacha).toISOString().slice(11, 16) + ' gacha', 'Открыт до ' + K.tosh(q.ochiq_gacha).toISOString().slice(11, 16)) : q.yopiq ? L('Yopilgan', 'Закрыт') : q.hozirgi ? L('Hozirgi chorak', 'Текущий квартал') : L('Tugagan, hali yopilmagan', 'Закончился, ещё не закрыт');
    var tugma = !ega || q.hozirgi ? '' : q.yopiq && !q.ochiq_gacha && !o ? ['och', L('Ochish', 'Открыть')] : ['yop', L('Yopish', 'Закрыть')];
    return '<div class="q"><i class="ico ' + (q.yopiq && !q.ochiq_gacha ? 'tl' : 'sar') + '">' + K.ic(q.yopiq && !q.ochiq_gacha ? 'qu' : 'sp') + '</i><span><b>' + chNom(q.boshi) + '</b><small>' + yozuv + '</small><small>' + L('Sof foyda ', 'Чистая прибыль ') + som(q.hisob.net) + '</small>' + (o ? '<small class="qz">' + L("Yopilgandan keyin o'zgargan, oldin " + som(s.net) + ' edi', 'Изменён после закрытия, было ' + som(s.net)) + '</small>' : '') + '</span>' + (tugma ? '<button class="dav" data-davr-amal="' + tugma[0] + '" data-boshi="' + q.boshi + '">' + tugma[1] + '</button>' : '') + '</div>';
  }
  async function amal(b) {
    var x = b.dataset, och = x.davrAmal === 'och', n = chNom(x.boshi);
    if (!await showConfirm(och ? L('Chorak ochilsinmi?', 'Открыть квартал?') : L('Chorak yopilsinmi?', 'Закрыть квартал?'),
      och ? L(n + " 1 soatga ochiladi. Faqat siz o'zgartira olasiz, keyin o'zi qulflanadi.", n + ' откроется на 1 час. Менять сможете только вы, потом он закроется сам.') : L(n + " qulflanadi. Hech narsa o'chmaydi, faqat o'zgartirib bo'lmaydi.", n + ' будет закрыт. Ничего не удалится, но изменить будет нельзя.'), och ? L('Ochish', 'Открыть') : L('Yopish', 'Закрыть'))) return;
    b.disabled = true;
    try { T.l = must(await db.rpc('davr_amal', { p_boshi: x.boshi, p_amal: x.davrAmal })).data; chiz(); showToast(och ? L('1 soatga ochildi', 'Открыт на 1 час') : L('Chorak yopildi', 'Квартал закрыт'), 'success'); }
    catch(e) { b.disabled = false; showToast(errText(e), 'error'); }
  }
  el.addEventListener('click', function(e) {
    var b = e.target.closest('[data-f],[data-hammasi],[data-davr-amal]'), x = b && b.dataset; if (!x || !T.l) return;
    if (x.davrAmal) amal(b); else if (x.hammasi) { T[x.hammasi] = true; chiz(); } else if (x.f !== T.d) { T.d = x.f; T.hm = T.hp = false; tanla(); ichki(); }
  });
  el.addEventListener('change', function(e) { var k = e.target.dataset.davr; if (k) { T[k] = e.target.value; if (T.a === T.b) T.b = ''; T.hm = T.hp = false; ichki(); } });
  K.kozda.push(function() { if (T.l && K.ochiqmi('choraklar')) chiz(); });
})();
