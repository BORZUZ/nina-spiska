// ===================== STATISTIKA =====================
(function() {
  var K = Korinish, ic = K.ic, som = K.som, h = htmlEscape, el = document.getElementById('bl-stats'), navbat = 0;
  // d: davr ('7', '30', 'hamma', 'sana' yoki oy '2026-12'), r: kelgan hisob, m: ustunlar so'mda yoki donada
  var T = { d: '30', dan: '', gacha: '', r: null, m: 'so', p: 'kop', hm: false, hp: false };
  var yig = function(l, f) { return l.reduce(function(a, x) { return a + (Number(f(x)) || 0); }, 0); };

  var kunK = function(x) { return K.tosh(x).toISOString().slice(0, 10); };
  function oraliq() {
    // Hamma oraliq Toshkent kunlari bo'yicha: savdo, xarajat va foyda bir xil kunlardan olinadi
    var bugun = kunK(Date.now()), kun = function(s) { return new Date(s + 'T00:00:00+05:00'); }, k = function(x) { return new Date(+kun(bugun) - x * 864e5).toISOString(); }, oldin = function(x) { return new Date(new Date(x) - 1).toISOString(); };
    if (T.d === '7' || T.d === '30') return { a: k(T.d - 1), b: null, oa: k(T.d * 2 - 1), ob: oldin(k(T.d - 1)), nom: L('Oxirgi ' + T.d + ' kun', 'Последние ' + T.d + ' дней') };
    if (T.d === 'hamma') return { a: null, b: null, nom: L('Hamma vaqt', 'За всё время') };
    if (T.d === 'sana') return { a: T.dan ? kun(T.dan).toISOString() : null, b: T.gacha ? new Date(+kun(T.gacha) + 864e5 - 1).toISOString() : null, nom: L('Tanlangan kunlar', 'Выбранные дни') };
    return { a: K.oyBoshi(T.d, 0).toISOString(), b: new Date(K.oyBoshi(T.d, 1) - 1).toISOString(), oa: K.oyBoshi(T.d, -1).toISOString(), ob: new Date(K.oyBoshi(T.d, 0) - 1).toISOString(), nom: K.oyNom(T.d) };
  }

  window.loadStats = async function() {
    var o = oraliq(), nv = ++navbat, p = { p_from: o.a, p_to: o.b }, oy = K.oylar(6);
    if (!T.r) el.innerHTML = K.orqa() + K.kut; else el.classList.add('kutish');
    var davr = function(q) { if (o.a) q = q.gte('created_at', o.a); if (o.b) q = q.lte('created_at', o.b); return q.order('created_at').order('id'); };
    try {
      // Hisoblar bazaning o'zida qilinadi. Bittasi kelmasa, chala hisob ko'rsatilmaydi
      var r = await Promise.all([
        db.rpc('rpc_sales_summary', p), db.rpc('rpc_profit', { p_from: o.a ? kunK(o.a) : '2000-01-01', p_to: kunK(o.b || Date.now()) }), db.rpc('rpc_product_sales_breakdown', p), db.rpc('rpc_customer_sales_breakdown', p),
        db.rpc('rpc_monthly_sales', { p_from: K.oyBoshi(oy[0].k, 0).toISOString(), p_to: new Date(Date.now() + 864e5).toISOString() }),
        o.oa ? db.rpc('rpc_sales_summary', { p_from: o.oa, p_to: o.ob }) : { data: [] },
        K.hammasi(function() { return davr(db.from('payments').select('id,amount')); })
      ]);
      if (nv !== navbat) return;
      r.slice(0, 6).forEach(must);
      oy.forEach(function(x) { var z = r[4].data.find(function(y) { return String(y.month_start).slice(0, 7) === x.k; }) || {}; x.pul = Number(z.revenue) || 0; x.dona = Number(z.qty) || 0; });
      // Nomi o'zgartirilgan mahsulot bir necha qator bo'lib keladi: bittaga qo'shiladi
      var mah = {}; r[2].data.forEach(function(x) { var y = mah[x.product_id] = mah[x.product_id] || { id: x.product_id, n: x.product_name, q: 0, s: 0 }, b = allProducts.find(function(z) { return z.id === x.product_id; }); if (b) y.n = b.name; y.q += Number(x.qty); y.s += Number(x.revenue); });
      T.r = {
        o: o, j: r[0].data[0] || {}, f: r[1].data, p: Object.keys(mah).map(function(k) { return mah[k]; }), c: r[3].data.filter(function(x) { return x.customer_id; }), oy: oy, old: Number((r[5].data[0] || {}).revenue) || 0,
        tol: yig(r[6], function(x) { return Math.max(0, x.amount); })
      };
      chiz();
    } catch(e) { if (nv === navbat) { T.r = null; el.innerHTML = K.orqa() + tanlov() + K.xato(e); } }
    finally { if (nv === navbat) el.classList.remove('kutish'); }
  };

  function tanlov() {
    return '<div class="bt"><div><h1>' + L('Statistika', 'Статистика') + '</h1><p>' + oraliq().nom + '</p></div></div>' + K.seg([['7', L('7 kun', '7 дней')], ['30', L('30 kun', '30 дней')], ['hamma', L('Hammasi', 'Всё')], ['sana', L('Sana', 'Даты')]], T.d, L('Davr', 'Период')) +
      (T.d === 'sana' ? '<div class="gr sn2"><label class="q"><span>' + L('Shu kundan', 'С даты') + '</span><input type="date" data-sana="dan" value="' + T.dan + '"></label><label class="q"><span>' + L('Shu kungacha', 'По дату') + '</span><input type="date" data-sana="gacha" value="' + T.gacha + '"></label></div>' : '');
  }
  function taqqos(tush, old, o) {
    if (!o.oa) return o.nom;
    if (!old) return L("Oldingi davrda savdo yo'q", 'В прошлом периоде продаж не было');
    var f = Math.round((tush - old) / old * 100), a = Math.abs(f) + '% ';
    if (!f) return L('Oldingi davr bilan teng', 'Как в прошлом периоде');
    return L((/^\d+$/.test(T.d) ? 'Oldingi ' + T.d + ' kundan ' : 'Oldingi oydan ') + a + (f > 0 ? "ko'p" : 'kam'), 'На ' + a + (f > 0 ? 'больше' : 'меньше') + ', чем в прошлом периоде');
  }
  function chiz() {
    var r = T.r, tush = Number(r.j.revenue) || 0, foyda = Number(r.f.net) || 0, ichki = Number(r.f.in_cost) || 0, pulmi = T.m === 'so', s = t('som'), sm = '<small>' + s + '</small>', kal = pulmi ? 'pul' : 'dona';
    var eng = Math.max.apply(null, r.oy.map(function(x) { return x[kal]; })) || 1, yoz = function(v) { return !pulmi ? fmt(v) : K.yashirinmi() ? '••' : v ? (v / 1e6).toFixed(v < 1e7 ? 1 : 0).replace('.', ',') : '0'; };
    var cl = r.c.slice().sort(function(a, b) { return b.revenue - a.revenue; }), pl = r.p.slice().sort(function(a, b) { return T.p === 'kop' ? b.q - a.q : a.q - b.q; }), pe = Math.max.apply(null, pl.map(function(p) { return p.q; })) || 1;
    var qat = function(a, b, c) { return '<div class="q"><span>' + a + '</span><em class="' + (c || '') + '">' + b + '</em></div>'; };
    var chizgi = function(v, e) { return '<u class="lz"><u style="width:' + Math.max(2, Math.round(v / (e || 1) * 100)) + '%"></u></u>'; };
    var yana = function(l, ochiq, n, k) { return !ochiq && l.length > n ? '<button class="q yan" data-hammasi="' + k + '">' + L('Hammasi', 'Все') + ' (' + l.length + ')</button>' : ''; };
    var kich = function(k, l) { return '<span class="kic">' + l.map(function(x) { return '<button data-k="' + k + '" data-v="' + x[0] + '" aria-pressed="' + (T[k] === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</span>'; };
    el.innerHTML = K.orqa() + tanlov() +
      '<div class="ikki"><div class="kol"><div class="pul"><div class="u">' + L('Savdo', 'Продажи') + K.koz() + '</div><div class="s">' + som(tush) + sm + '</div><p>' + taqqos(tush, r.old, r.o) + '</p></div>' +
      '<div class="ik"><div><small>' + L("To'lov keldi", 'Оплаты') + '</small><b>' + K.mln(r.tol) + '</b>' + sm + '</div><div><small>' + L('Sotildi', 'Продано') + '</small><b>' + fmt(r.j.qty) + '</b><small>' + L('dona, ' + (+r.j.orders_count || 0) + ' ta spiska', 'шт, списков: ' + (+r.j.orders_count || 0)) + '</small></div></div>' +
      '<h2 class="oyb">' + L("Oylar bo'yicha", 'По месяцам') + kich('m', [['so', L("mln so'm", 'млн сум')], ['do', L('dona', 'шт')]]) + '</h2><div class="gr ch chb">' + r.oy.map(function(x) {
        return '<button class="' + (T.d === x.k ? 'hz' : '') + '" data-f="' + x.k + '" aria-pressed="' + (T.d === x.k) + '" aria-label="' + K.oyNom(x.k) + '"><span>' + yoz(x[kal]) + '</span><u style="height:' + Math.round(x[kal] / eng * 70) + '%"></u>' + x.n + '</button>';
      }).join('') + '</div><p class="izh">' + L('Oyni bossangiz, shu oyning hisobi chiqadi', 'Нажмите на месяц, чтобы увидеть его отчёт') + '</p>' +
      '<h2>' + L('Foyda', 'Прибыль') + '</h2><div class="gr">' + qat(L('Savdo', 'Продажи'), som(r.f.revenue)) + qat(L('Tannarx', 'Себестоимость'), '−' + som(r.f.cost)) + '<button class="q" data-n="expenses"><span>' + L('Xarajatlar', 'Расходы') + '</span><em>−' + som(r.f.expenses - ichki) + '</em>' + ic('on') + '</button>' + qat('<b>' + L('Sof foyda', 'Чистая прибыль') + '</b>', som(foyda), foyda < 0 ? 'qz' : 'hq') + '</div>' + (ichki ? '<p class="izh">' + L('Yana ' + som(ichki) + " so'm xarajat tannarx ichida, shuning uchun ikkinchi marta ayirilmadi", 'Ещё ' + som(ichki) + ' сум расходов уже входит в себестоимость и второй раз не вычтено') + '</p>' : '') + '</div>' +
      '<div class="kol"><h2>' + L('Mijozlar', 'Клиенты') + '</h2><div class="gr">' + (cl.slice(0, T.hm ? 1e9 : 5).map(function(c) { var n = c.customer_name || '—'; return '<button class="q lq" data-c="' + c.customer_id + '">' + K.av(n) + '<span><b>' + h(n) + '</b>' + chizgi(c.revenue, cl[0].revenue) + '</span><em>' + som(c.revenue) + '</em></button>'; }).join('') || '<span class="bm">' + L("Bu davrda savdo yo'q", 'В этом периоде продаж нет') + '</span>') + yana(cl, T.hm, 5, 'hm') + '</div>' +
      '<h2 class="oyb">' + L('Mahsulotlar', 'Товары') + kich('p', [['kop', L("Ko'p ketgan", 'Больше всего')], ['kam', L('Kam ketgan', 'Меньше всего')]]) + '</h2><div class="gr">' + (pl.slice(0, T.hp ? 1e9 : 7).map(function(p) { return '<button class="q lq" data-m="' + p.id + '"><span><b>' + h(p.n) + '</b>' + chizgi(p.q, pe) + '</span><em>' + K.dona(p.q) + '<small>' + som(p.s) + '</small></em></button>'; }).join('') || '<span class="bm">' + L("Bu davrda sotilgan mahsulot yo'q", 'В этом периоде товары не продавались') + '</span>') + yana(pl, T.hp, 7, 'hp') + '</div></div></div>';
  }
  el.addEventListener('click', function(e) {
    var b = e.target.closest('[data-f],[data-k],[data-hammasi]'), x = b && b.dataset; if (!x) return;
    if (x.f) { T.d = T.d === x.f && x.f.indexOf('-') > 0 ? '30' : x.f; T.hm = T.hp = false; loadStats(); return; } // tanlangan oy qayta bosilsa, 30 kunga qaytadi
    if (!T.r) return;
    if (x.k) T[x.k] = x.v; else T[x.hammasi] = true;
    chiz();
  });
  el.addEventListener('change', function(e) { var k = e.target.dataset.sana; if (k) { T[k] = e.target.value; loadStats(); } });
  K.tilda.push(function() { T.r = null; });
  K.kozda.push(function() { if (T.r && K.ochiqmi('stats')) chiz(); });
})();
