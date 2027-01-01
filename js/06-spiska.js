// ===================== NEW SPISKA =====================
async function openNewSpiskaSheet() {
  // Oyna darrov ochiladi, ro'yxat va qarzlar orqa fonda keladi
  document.getElementById('new-spiska-title').textContent = tn('who');
  renderNewSpiskaCustomers(null);
  showSheet('new-spiska-sheet');
  try {
    var r = await Promise.all([db.from('customer_debts').select('customer_id,balance'), db.from('spiska').select('id,customer_id').eq('status', 'open'), fetchActiveCustomers()]);
    var qarz = {}, ochiq = {};
    must(r[0]).data.forEach(function(d) { qarz[d.customer_id] = Number(d.balance) || 0; });
    must(r[1]).data.forEach(function(s) { ochiq[s.customer_id] = s.id; });
    renderNewSpiskaCustomers(qarz, ochiq);
  } catch(e) { showToast(errText(e), 'error'); }
}
// ochiq: ochiq spiskasi bor mijozlar. Ular bosilsa yangisi ochilmaydi, bori davom etadi
function renderNewSpiskaCustomers(qarz, ochiq) {
  var el = document.getElementById('new-spiska-customers');
  if (!allCustomersCache.length) { el.innerHTML = qarz ? '<p>' + t('customer_empty_title') + '</p>' : Korinish.kut; return; }
  el.innerHTML = allCustomersCache.map(function(c) {
    var d = qarz ? qarz[c.id] || 0 : null, o = ochiq && ochiq[c.id];
    return '<button data-id="' + c.id + '"' + (o ? ' data-ochiq="' + o + '"' : '') + '>' + Korinish.av(c.full_name) + '<span>' + htmlEscape(c.full_name) + '</span>' +
      (o ? '<small class="och">' + L("Ochig'i bor, davom etish", 'Есть открытый, продолжить') + '</small>'
        : '<small class="' + (d > 0 ? 'd' : '') + '">' + (d === null ? '' : d > 0 ? tn('debt', fmt(d)) : d < 0 ? tn('credit', fmt(-d)) : tn('noDebt')) + '</small>') + '</button>';
  }).join('');
}
document.getElementById('new-spiska-customers').addEventListener('click', function(e) {
  var b = e.target.closest('button[data-id]'); if (!b) return;
  if (b.dataset.ochiq) { hideSheet('new-spiska-sheet'); loadSpiskaDetail(b.dataset.ochiq); } else createNewSpiska(b.dataset.id);
});
var newSpiskaBusy = false;
async function createNewSpiska(cid) {
  if (!cid || newSpiskaBusy) return;
  newSpiskaBusy = true;
  try {
    var res = await db.from('spiska').insert({
      customer_id: cid, admin_id: currentAdmin.id,
      note: null, status: 'open', total_amount: 0
    }).select().single();
    if (res.error) throw res.error;
    hideSheet('new-spiska-sheet');

    // Telegram xabar
    var cust = allCustomersCache.filter(function(c) { return c.id === cid; })[0] || {};
    var custName = cust.full_name || '—';
    var custPhone = cust.phone || '—';
    var adminName = (currentAdmin && currentAdmin.full_name) || '—';
    var tgMsg =
      '🆕 <b>' + t('tg_new') + '</b>\n\n' +
      '👤 <b>' + t('tg_client') + ':</b> ' + tgEscape(custName) + '\n' +
      '📞 <b>' + t('tg_phone') + ':</b> ' + tgEscape(custPhone) + '\n' +
      '👨‍💼 <b>' + t('tg_admin') + ':</b> ' + tgEscape(adminName) + '\n' +
      '📅 <b>' + t('tg_date') + ':</b> ' + fmtDate(new Date().toISOString()) + '\n' +
      '\n<i>' + t('tg_system') + '</i>';
    sendTelegramMessage(tgMsg);

    await loadSpiskaDetail(res.data.id);
    if (currentSpiskaData && currentSpiskaData.id === res.data.id) openAddItemSheet();
  } catch(e) { showToast(errText(e), 'error'); }
  finally { newSpiskaBusy = false; }
}

// ===================== SPISKALAR RO'YXATI (tarix ham shu yerda) =====================
(function() {
  var K = Korinish, som = K.som, h = htmlEscape, el = document.getElementById('bl-spiska');
  var S = { bor: false, filtr: '', izla: '', son: 30 };
  var ism = function(s) { return (s.customers && s.customers.full_name) || '—'; };
  K.spiskaFiltr = function(f) { S.filtr = f; S.izla = ''; S.son = 30; var i = document.getElementById('s-izla'); if (i) i.value = ''; if (S.bor) chiz(); };

  window.loadSpiskaList = async function() {
    if (!S.bor) el.innerHTML = K.kut; else chiz();
    try {
      var r = await Promise.all([
        K.hammasi(function() { return db.from('spiska').select('*,customers(full_name),spiska_items(count)').order('created_at', { ascending: false }).order('id'); }),
        db.from('spiska').select('id,spiska_items(quantity)').eq('status', 'open')
      ]);
      var soni = {};
      must(r[1]).data.forEach(function(s) { soni[s.id] = s.spiska_items.reduce(function(a, i) { return a + Number(i.quantity); }, 0); });
      r[0].forEach(function(s) { s.xil = s.spiska_items[0] ? s.spiska_items[0].count : 0; s.dona = soni[s.id] || 0; s.vaqt = spiskaVaqti(s); });
      spiskaCache = r[0].sort(function(a, b) { return a.vaqt < b.vaqt ? 1 : -1; });
      S.bor = true; chiz();
    } catch(e) { if (S.bor) showToast(errText(e), 'error'); else el.innerHTML = K.xato(e); }
  };

  function chiz() {
    var l = spiskaCache, o = l.filter(function(s) { return s.status === 'open'; }).length, y = L('Yangi spiska', 'Новый список');
    if (!el.querySelector('.ich')) {
      el.innerHTML = '<div class="tp"></div>' + K.izlash('s-izla', L('Mijoz ismi yoki oy', 'Имя клиента или месяц'), S.izla) + '<div class="sgj"></div><div class="ich"></div>';
      document.getElementById('s-izla').oninput = function() { S.izla = this.value; S.son = 30; royxat(); };
    }
    el.querySelector('.tp').innerHTML = K.tepa(L('Spiskalar', 'Списки'), L(l.length + ' ta spiska', 'Всего: ' + l.length), 'yangi', 'pl', y);
    el.querySelector('.sgj').innerHTML = K.seg([['', L('Hammasi', 'Все'), l.length], ['open', L('Ochiq', 'Открытые'), o], ['closed', L('Yopilgan', 'Закрытые'), l.length - o]], S.filtr, L('Saralash', 'Фильтр'));
    royxat();
  }
  function royxat() {
    var iz = qidiruvMatni(S.izla).trim(), oylik = {}, oy = '', html = '';
    var l = spiskaCache.filter(function(s) { return (!S.filtr || s.status === S.filtr) && (!iz || qidiruvMatni(ism(s) + ' ' + K.sana(s.vaqt) + ' ' + K.oyNom(K.oyi(s.vaqt))).indexOf(iz) >= 0); });
    var och = l.filter(function(s) { return s.status === 'open'; }), yop = l.filter(function(s) { return s.status !== 'open'; });
    if (och.length) html += '<h2>' + L('Ochiq', 'Открытые') + '</h2><div class="gr">' + och.map(function(s) {
      return '<button class="q" data-s="' + s.id + '">' + K.av(ism(s)) + '<span><b>' + h(ism(s)) + '</b><small>' + K.xil(s.xil) + ', ' + K.dona(s.dona) + '</small><small>' + som(s.total_amount) + ' ' + t('som') + '</small></span><span class="dav">' + L('Davom etish', 'Продолжить') + '</span></button>';
    }).join('') + '</div>';
    yop.forEach(function(s) { var k = K.oyi(s.vaqt), x = oylik[k] = oylik[k] || { n: 0, j: 0 }; x.n++; x.j += Number(s.total_amount); });
    yop.slice(0, S.son).forEach(function(s) {
      var k = K.oyi(s.vaqt);
      if (k !== oy) { html += (oy ? '</div>' : '') + '<h2 class="oyb">' + K.oyNom(k) + '<small>' + L(oylik[k].n + ' ta', oylik[k].n + ' шт') + ', ' + K.mln(oylik[k].j) + '</small></h2><div class="gr">'; oy = k; }
      html += '<button class="q" data-s="' + s.id + '">' + K.av(ism(s)) + '<span><b>' + h(ism(s)) + '</b><small>' + K.sana(s.vaqt) + ', ' + K.xil(s.xil) + '</small></span><em>' + som(s.total_amount) + '</em></button>';
    });
    if (oy) html += '</div>';
    if (yop.length > S.son) html += '<div class="gr yq"><button class="q yan" data-yana="1">' + L('Yana ' + Math.min(30, yop.length - S.son) + " tasini ko'rsatish", 'Показать ещё ' + Math.min(30, yop.length - S.son)) + '</button></div>';
    el.querySelector('.ich').innerHTML = html || '<div class="gr bsh"><span class="bm">' + (iz ? L('Bunday spiska topilmadi', 'Такой список не найден') : S.filtr === 'open' ? L("Hozir ochiq spiska yo'q", 'Сейчас нет открытых списков') : L("Hali spiska yo'q", 'Списков ещё нет')) + '</span></div>';
  }
  el.addEventListener('click', function(e) {
    var b = e.target.closest('[data-f],[data-yana]'); if (!b) return;
    if (b.dataset.yana) { S.son += 30; royxat(); } else { S.filtr = b.dataset.f; S.son = 30; chiz(); }
  });
  K.tilda.push(function() { el.innerHTML = ''; });
  K.kozda.push(function() { if (S.bor && el.querySelector('.ich')) royxat(); });
})();

// ===================== SPISKA DETAIL =====================
// Spiska qatorlarida category_id yoki product_code bo'sh bo'lsa (eski yozuvlar), mahsulotning
// hozirgi ma'lumotidan to'ldiradi. FAQAT xotirada, ko'rsatish uchun — bazaga hech narsa yozilmaydi.
// Har qanday xatoda indamay chiqib ketadi: spiska odatdagidek ochiladi.
async function enrichSpiskaItems(items) {
  try {
    var need = (items || []).filter(function(i) { return i.product_id && (!i.category_id || !i.product_code); });
    if (need.length) {
      var ids = [];
      need.forEach(function(i) { if (ids.indexOf(i.product_id) < 0) ids.push(i.product_id); });
      var map = {};
      allProducts.forEach(function(p) { map[p.id] = p; });
      ids = ids.filter(function(id) { return !map[id]; });
      if (ids.length) {
        var r = await db.from('products').select('id,code,category_id').in('id', ids);
        (r.data || []).forEach(function(p) { map[p.id] = p; });
      }
      items.forEach(function(i) {
        var p = map[i.product_id];
        if (!p) return;
        if (!i.category_id && p.category_id) i.category_id = p.category_id;
        if (!i.product_code && p.code) i.product_code = p.code;
      });
    }
  } catch(e) {}
  try { if (!allCategories.length) await loadCategories(); } catch(e) {}
}

// Mahsulot kodi: avval spiska_items.product_code, bo'lmasa (eski yozuvlar) mahsulotlar ro'yxatidan.
// Hech qachon xato tashlamaydi — kod topilmasa bo'sh qaytaradi.
function spiskaItemCode(item) {
  try {
    if (item && item.product_code) return String(item.product_code);
    if (item && item.product_id && Array.isArray(allProducts)) {
      for (var i = 0; i < allProducts.length; i++) {
        if (allProducts[i].id === item.product_id) return allProducts[i].code ? String(allProducts[i].code) : '';
      }
    }
  } catch(e) {}
  return '';
}

// ---------- Bitta spiska sahifasi ----------
(function() {
  var K = Korinish, ic = K.ic, som = K.som, h = htmlEscape, $ = function(i) { return document.getElementById(i); };
  var D = { id: null, tahrir: false, izla: '' }, el = $('spiska-detail-content');
  var yig = function(l, f) { return l.reduce(function(a, x) { return a + (Number(f(x)) || 0); }, 0); };

  window.loadSpiskaDetail = async function(id) {
    currentSpiskaId = id;
    K.och('spiska-detail', id);
    // Shu spiskaning o'zi yangilanayotgan bo'lsa, ekran o'chib-yonmaydi
    if (el.dataset.id !== id) { D = { id: id, tahrir: false, izla: '' }; el.dataset.id = ''; el.innerHTML = K.orqa() + K.kut; }
    try {
      var r = await Promise.all([
        db.from('spiska').select('*, customers(*), admins(full_name)').eq('id', id).single(),
        db.from('spiska_items').select('*').eq('spiska_id', id).order('created_at'),
        allCategories.length ? null : loadCategories()
      ]);
      if (currentSpiskaId !== id) return; // bu orada boshqa spiska ochilgan
      var s = must(r[0]).data;
      s.items = must(r[1]).data;
      // Eski yozuvlarda category_id / product_code bo'sh bo'lishi mumkin: mahsulotdan to'ldiramiz
      await enrichSpiskaItems(s.items);
      s.extra_debt = s.extra_debt || 0;
      if (currentSpiskaId !== id) return;
      currentSpiskaData = s;
      if (s.status !== 'open') D.tahrir = false;
      D.id = id; chiz();
      el.dataset.id = id;
    } catch(e) {
      if (currentSpiskaId !== id) return;
      // Eski holat ekranda qolsa, odam uni hozirgi deb o'ylaydi: shuning uchun faqat xato ko'rsatiladi
      currentSpiskaData = null; el.dataset.id = '';
      el.innerHTML = K.orqa() + K.xato(e); panel();
    }
  };

  function chiz() {
    var s = currentSpiskaData, ochiq = s.status === 'open', l = s.items, q = +s.extra_debt || 0, c = s.customers || {};
    var jami = yig(l, function(i) { return i.total_price; }), dona = yig(l, function(i) { return i.quantity; }), sm = '<small>' + t('som') + '</small>';
    var tz = '<div class="tz"><button data-a="dmijoz">' + ic('ki') + L('Mijoz', 'Клиент') + '</button>' + K.tel(c.phone) +
      (l.length ? '<button data-a="drasm">' + ic('ra') + L('Rasmi', 'Картинка') + '</button><button data-a="dnusxa">' + ic('nu') + L('Matnini olish', 'Копировать') + '</button>' : '') + '</div>';
    el.innerHTML = K.orqa(ochiq && l.length ? 'dtahrir' : '', D.tahrir ? L('Tayyor', 'Готово') : L("O'zgartirish", 'Изменить')) +
      '<div class="ikki sdi"><div class="kol"><div class="pul ' + (ochiq ? '' : 'ok') + '"><div class="u">' + (ochiq ? L('Ochiq spiska', 'Открытый список') : L('Yopilgan, qarzga yozilgan', 'Закрыт, записан в долг')) + K.koz() + '</div>' +
      '<b class="sn">' + h(c.full_name || '—') + '</b><div class="s">' + som(jami + q) + sm + '</div><p>' + K.xil(l.length) + ', ' + K.dona(dona) + ', ' + K.sana(spiskaVaqti(s)) + '</p></div>' + tz +
      (q ? '<div class="gr"><div class="q"><span>' + L('Mahsulotlar', 'Товары') + '</span><em>' + som(jami) + '</em></div><div class="q"><span>' + (q > 0 ? L('Oldingi qarzi', 'Прежний долг') : L('Mijozning haqqi', 'Переплата клиента')) + '</span><em class="' + (q > 0 ? 'qz' : 'hq') + '">' + (q > 0 ? '+' : '−') + som(Math.abs(q)) + '</em></div></div>' : '') +
      '<div class="ost kmp"></div></div><div class="kol">' + (l.length > 10 ? K.izlash('d-izla', L('Shu spiskadan izlash', 'Поиск в этом списке'), D.izla) : '') + '<div class="ich"></div></div></div><div class="ost tel"></div>';
    var ost = (ochiq ? '<div class="gr"><button class="q yan" data-a="dqarz">' + (q ? L("Oldingi qarzni o'zgartirish", 'Изменить прежний долг') : L("Oldingi qarzni ko'rsatish", 'Показать прежний долг')) + '</button></div>' : '') +
      '<div class="gr xv"><button class="q" data-a="dochir">' + L("Spiskani o'chirish", 'Удалить список') + '</button></div>';
    el.querySelectorAll('.ost').forEach(function(x) { x.innerHTML = (x.classList.contains('kmp') && ochiq ? '<div class="kt">' + tugmalar(l) + '</div>' : '') + ost; });
    var i = $('d-izla'); if (i) i.oninput = function() { D.izla = this.value; royxat(); };
    royxat(); panel();
  }

  function tugmalar(l) {
    return D.tahrir ? '<button class="a1" data-a="dtahrir">' + ic('ok') + L('Tayyor', 'Готово') + '</button>'
      : '<button class="a2" data-a="dqosh">' + ic('pl') + L('Mahsulot', 'Товар') + '</button><button class="a1" data-a="dyop"' + (l.length ? '' : ' disabled') + '>' + ic('ok') + L('Tekshirib yopish', 'Проверить и закрыть') + '</button>';
  }

  // Turkumlar bo'yicha. Son oddiy yozuv: faqat "O'zgartirish" ichidagi qalamcha orqali, tasdiq bilan o'zgaradi
  function royxat() {
    var l = currentSpiskaData.items, n = 0, gr = { yoq: [] }, iz = qidiruvMatni(D.izla).trim();
    allCategories.forEach(function(c) { gr[c.id] = []; });
    l.forEach(function(i) { (gr[i.category_id] || gr.yoq).push(i); });
    var html = allCategories.concat([{ id: 'yoq', name: t('cat_other') }]).map(function(c) {
      var q = gr[c.id].map(function(i) {
        n++; var kod = spiskaItemCode(i), nom = h(i.product_name);
        if (iz && qidiruvMatni(i.product_name + ' ' + kod).indexOf(iz) < 0) return '';
        return '<div class="q dq">' + (D.tahrir ? '<button class="mn" data-ol="' + i.id + '" aria-label="' + tn('remove') + ': ' + nom + '">' + ic('mn') + '</button>' : '<i>' + n + '</i>') +
          '<span><b>' + nom + '</b><small>' + (kod ? L('Kod', 'Код') + ' <strong>' + h(kod) + '</strong>, ' : '') + fmt(i.unit_price) + '</small></span><em><b class="nson">' + fmt(i.quantity) + '</b><small>' + som(i.total_price) + '</small></em>' +
          (D.tahrir ? '<button class="qal" data-son="' + i.product_id + '" aria-label="' + tn('editQty') + ': ' + nom + '">' + ic('qa') + '</button>' : '') + '</div>';
      }).join('');
      return q && '<h2 class="oyb">' + h(c.name) + '<small>' + K.dona(yig(gr[c.id], function(i) { return i.quantity; })) + '</small></h2><div class="gr">' + q + '</div>';
    }).join('');
    el.querySelector('.ich').innerHTML = html || '<div class="gr bsh">' + (iz ? '<span class="bm">' + L("Bu spiskada bunday mahsulot yo'q", 'В этом списке такого товара нет') + '</span>' : '<button class="q yan" data-a="dqosh">' + L("Birinchi mahsulotni qo'shish", 'Добавить первый товар') + '</button>') + '</div>';
  }

  // Telefonda: pastki menyu o'rnida shu spiskaning ikki asosiy tugmasi turadi
  function panel() {
    var s = currentSpiskaData, o = !!s && s.status === 'open' && s.id === D.id;
    document.documentElement.classList.toggle('pbor', o); $('spiska-panel').innerHTML = o ? tugmalar(s.items) : '';
  }

  Object.assign(K.A, {
    dtahrir: function() { D.tahrir = !D.tahrir; var y = scrollY; chiz(); scrollTo(0, y); },
    dqosh: function() { D.tahrir = false; openAddItemSheet(); }, dyop: function() { openSpiskaCheck(D.id); }, dmijoz: function() { loadCustomerDetail(currentSpiskaData.customer_id); },
    drasm: function() { openSpiskaPreview(); }, dnusxa: copySpiskaText, dqarz: openSpiskaDebtSheet, dochir: function() { confirmDeleteSpiska(D.id); }
  });
  el.addEventListener('click', function(e) { var b = e.target.closest('[data-ol],[data-son]'); if (b) b.dataset.ol ? removeItem(b.dataset.ol) : editSpiskaItem(b.dataset.son); });
  K.kozda.push(function() { if (K.ochiqmi('spiska-detail') && currentSpiskaData) chiz(); });
})();

// ===================== MATN NUSXALASH =====================
function copySpiskaText() {
  var s = currentSpiskaData;
  if (!s || !s.items || !s.items.length) { showToast(t('toast_error_retry'), 'error'); return; }

  var items     = s.items || [];
  var extraDebt = s.extra_debt || 0;
  var prodTotal = items.reduce(function(sum,i){ return sum+(i.total_price||0); }, 0);
  var grandTotal = prodTotal + extraDebt;
  var custName  = (s.customers && s.customers.full_name) || '—';
  var totalDona = items.reduce(function(sum,i){ return sum+(i.quantity||0); }, 0);

  var d2 = LANGS[getLang()] || LANGS['uz_latin'];
  var som2 = d2.som || "so'm";
  var lines = [];

  // Bosh qism
  lines.push(custName + ' | ' + fmtDateShort(spiskaVaqti(s)));
  lines.push('');

  // Kategoriya bo'yicha guruhlash
  var hasCategories = allCategories.length > 0 && items.some(function(i){ return i.category_id; });
  var gi = 0;

  if (hasCategories) {
    var groups = {};
    var noCatItems = [];
    var catOrder = [];
    allCategories.forEach(function(c) { groups[c.id] = { cat: c, items: [] }; catOrder.push(c.id); });
    items.forEach(function(item) {
      if (item.category_id && groups[item.category_id]) groups[item.category_id].items.push(item);
      else noCatItems.push(item);
    });

    catOrder.forEach(function(cid) {
      var g = groups[cid];
      if (!g.items.length) return;
      lines.push((g.cat.icon || '') + ' ' + g.cat.name + ':');
      g.items.forEach(function(item) {
        gi++;
        lines.push(gi + '. ' + item.product_name + ' \u2014 ' + item.quantity + '\u00d7' + fmt(item.unit_price) + ' = ' + fmt(item.total_price));
      });
      lines.push('');
    });
    if (noCatItems.length) {
      lines.push((d2.cat_other || 'Boshqa') + ':');
      noCatItems.forEach(function(item) {
        gi++;
        lines.push(gi + '. ' + item.product_name + ' \u2014 ' + item.quantity + '\u00d7' + fmt(item.unit_price) + ' = ' + fmt(item.total_price));
      });
      lines.push('');
    }
  } else {
    items.forEach(function(item, i) {
      lines.push((i+1) + '. ' + item.product_name + ' \u2014 ' + item.quantity + '\u00d7' + fmt(item.unit_price) + ' = ' + fmt(item.total_price));
    });
    lines.push('');
  }

  lines.push('\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500');

  if (extraDebt > 0) {
    lines.push(d2.preview_prev_debt + ': +' + fmt(extraDebt) + ' ' + som2);
  } else if (extraDebt < 0) {
    lines.push('🔵 ' + d2.preview_prev_credit + ': -' + fmt(Math.abs(extraDebt)) + ' ' + som2);
  }

  lines.push(d2.preview_grand + ': ' + fmt(grandTotal) + ' ' + som2 + ' (' + Math.round(totalDona) + ' ' + d2.pieces + ')');

  if (s.note) {
    lines.push('');
    lines.push(d2.preview_note_label + ': ' + s.note);
  }

  lines.push('');
  lines.push('\u2014 Nina Spiska');

  var text = lines.join('\n');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function() {
      showToast(t('copy_success'), 'success');
    }).catch(function() {
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    document.execCommand('copy');
    showToast(t('copy_success'), 'success');
  } catch(e) {
    showToast(t('err_copy_fail'), 'error');
  }
  document.body.removeChild(ta);
}


// ===================== SPISKA QARZ =====================
async function openSpiskaDebtSheet() {
  var s = currentSpiskaData;
  if (!s) return;
  var currentDebt = s.extra_debt || 0;
  document.getElementById('spiska-debt-amount').value = currentDebt !== 0 ? currentDebt : '';
  document.getElementById('spiska-debt-note').value = '';

  var quickEl = document.getElementById('spiska-debt-quick');
  var hintBox = document.getElementById('spiska-debt-hint-box');
  var amountLabel = document.getElementById('spiska-debt-amount-label');
  // Ushbu spiskadagi mahsulotlar summasi — kreditni undan ortiq
  // qo'llamaslik uchun (aks holda "jami to'lash" manfiy chiqib, chekda
  // chalkash ko'rinadi).
  var productTotal = (s.items||[]).reduce(function(sum,i){ return sum+(i.total_price||0); },0);

  // Supabase dan real-time mijoz qarzini olamiz
  try {
    var dr = await db.from('customer_debts').select('balance').eq('customer_id', s.customer_id).maybeSingle();
    var realDebt = (dr.data && dr.data.balance) ? dr.data.balance : 0;

    if (quickEl) {
      if (realDebt > 0) {
        if (hintBox) hintBox.innerHTML = t('spiska_debt_hint_debt');
        if (amountLabel) amountLabel.textContent = t('spiska_debt_amount_label_debt');
        quickEl.innerHTML =
          '<div style="width:100%;background:var(--danger-light);border:1px solid rgba(239,68,68,.2);border-radius:var(--radius-md);padding:10px 12px;margin-bottom:4px">' +
            '<div style="font-size:.68rem;font-weight:700;color:var(--danger);text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">⚠️ MIJOZNING MAVJUD QARZI</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center">' +
              '<span style="font-size:1.1rem;font-weight:800;color:var(--danger);font-family:JetBrains Mono,monospace">' + fmt(realDebt) + " so'm</span>" +
              '<button class="btn btn-sm" style="background:var(--danger);color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:.78rem;font-weight:700;cursor:pointer" onclick="var _di=document.getElementById(\'spiska-debt-amount\');_di.value=' + realDebt + ';_di.dataset.rawValue=\'' + realDebt + '\'">' +
                'Shu summani kiriting' +
              '</button>' +
            '</div>' +
            '<div style="font-size:.72rem;color:var(--danger);margin-top:6px;opacity:.8">⚡ Bu qarz allaqachon tizimda bor — spiskaga qo\'shsangiz, yakunlanganda 2 marta hisoblanmaydi</div>' +
          '</div>';
      } else if (realDebt < 0) {
        if (hintBox) hintBox.innerHTML = t('spiska_debt_hint_credit');
        if (amountLabel) amountLabel.textContent = t('spiska_debt_amount_label_credit');
        var absCredit = Math.abs(realDebt);
        // Kredit shu buyurtma summasidan ortiq qo'llanmaydi (manfiy
        // "jami to'lash" chiqmasligi uchun) — qolgan kredit mijozning
        // umumiy balansida keyingi xaridlar uchun saqlanib qoladi.
        var applyAmount = Math.min(absCredit, productTotal);
        quickEl.innerHTML =
          '<div style="width:100%;background:var(--accent-light);border:1px solid rgba(var(--accent-rgb),.2);border-radius:var(--radius-md);padding:10px 12px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center">' +
              '<div>' +
                '<div style="font-size:.68rem;font-weight:700;color:var(--accent);text-transform:uppercase;letter-spacing:.06em;margin-bottom:2px">🔵 ' + t('customer_credit_full') + '</div>' +
                '<span style="font-size:1.1rem;font-weight:800;color:var(--accent);font-family:JetBrains Mono,monospace">' + fmt(absCredit) + " so'm</span>" +
              '</div>' +
              (applyAmount > 0
                ? '<button class="btn btn-sm" style="background:var(--accent);color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:.78rem;font-weight:700;cursor:pointer" onclick="var _di=document.getElementById(\'spiska-debt-amount\');_di.value=-' + applyAmount + ';_di.dataset.rawValue=\'-' + applyAmount + '\'">' +
                    t('spiska_credit_apply_btn') +
                  '</button>'
                : '') +
            '</div>' +
            '<div style="font-size:.72rem;color:var(--accent);margin-top:6px;opacity:.85">' + t('customer_credit_sub') + '</div>' +
          '</div>';
      } else {
        if (hintBox) hintBox.innerHTML = t('spiska_debt_hint_debt');
        if (amountLabel) amountLabel.textContent = t('spiska_debt_amount_label_debt');
        quickEl.innerHTML =
          '<div style="width:100%;background:var(--success-light);border:1px solid rgba(16,185,129,.2);border-radius:var(--radius-md);padding:8px 12px">' +
            '<div style="font-size:.78rem;color:var(--success);font-weight:600">✅ Mijozning qarzi yo\'q</div>' +
          '</div>';
      }
    }
  } catch(e) {
    if (quickEl) quickEl.innerHTML = '';
  }

  showSheet('spiska-debt-sheet');
}

async function saveSpiskaDebt(forceZero) {
  var s = currentSpiskaData;
  if (!s) return;

  var amount = forceZero === 0 ? 0 : getRawNumber(document.getElementById('spiska-debt-amount')) || 0;
  var note = document.getElementById('spiska-debt-note').value.trim();
  var productTotal = (s.items||[]).reduce(function(sum,i){ return sum+(i.total_price||0); },0);

  // MUHIM: manfiy qiymatga endi ruxsat beriladi — bu "mijozning mavjud
  // kreditini ushbu buyurtmadan ayirib ko'rsatish" degani (masalan
  // mijozda -100,000 balans bo'lsa, shu summa yangi spiskaga qo'llanadi).
  // Lekin kredit shu buyurtma summasidan OSHIB ketmasligi kerak — aks
  // holda "JAMI TO'LASH" manfiy chiqib, mijozga chalkash ko'rinadi.
  if (amount < 0 && Math.abs(amount) > productTotal) {
    showToast(t('spiska_credit_exceeds_err', fmt(productTotal)), 'error');
    return;
  }

  // MUHIM (2-tekshiruv): kredit mijozning HAQIQIY joriy kreditidan ham
  // oshib ketmasligi kerak. Bazadan ENG YANGI balansni olamiz (sheet
  // ochilgan paytdagi eski qiymatga emas) — aks holda admin xato yoki
  // eski ma'lumot asosida haqiqatdan katta "chegirma" berib qo'yishi,
  // natijada kassada kam pul yig'ilib qolishi mumkin.
  if (amount < 0) {
    try {
      var crRes = must(await db.from('customer_debts').select('balance').eq('customer_id', s.customer_id).maybeSingle());
      var realBalance = (crRes.data && crRes.data.balance) || 0;
      var realCredit = realBalance < 0 ? Math.abs(realBalance) : 0;
      if (Math.abs(amount) > realCredit) {
        showToast(t('spiska_credit_real_exceeds_err', fmt(realCredit)), 'error');
        return;
      }
    } catch(e) {
      showToast(errText(e), 'error');
      return;
    }
  }

  var btnId = forceZero === 0 ? 'spiska-debt-remove-btn' : 'spiska-debt-save-btn';
  var btn = btnStart(btnId, t('saving'));
  if (!btn) return;
  try {
    // Spiskaga extra_debt saqlash
    // total_amount = FAQAT tovar summasi (extra_debt qo'shilmaydi — statistika buziladi)
    must(await db.from('spiska').update({
      extra_debt: amount,
      total_amount: productTotal
    }).eq('id', s.id).eq('status', 'open').select('id').single());

    hideSheet('spiska-debt-sheet');
    if (amount > 0) showToast(t('debt_saved') + ': ' + fmt(amount) + ' ' + t('som'));
    else if (amount < 0) showToast(t('spiska_credit_applied_toast') + ': -' + fmt(Math.abs(amount)) + ' ' + t('som'));
    else showToast(t('debt_saved'));
    loadSpiskaDetail(s.id);
  } catch(e) {
    showToast(t('spiska_delete_err') + e.message, 'error');
  } finally { btnEnd(btn); }
}

// Javob: 'bekor' (odam bekor qildi), true (yopildi), false (xato)
async function confirmCloseSpiska(sid, btnEl, msg) {
  var ok = await showConfirm(t('confirm_close_spiska_title'), msg || t('confirm_close_spiska_msg'), t('confirm_close_yes'), false);
  if (!ok) return 'bekor';
  // Tugmani bloklash
  if (btnEl) { btnEl.disabled = true; btnEl.style.opacity = '0.5'; }
  try {
    // Yopish, ombordan ayirish va qarzga qo'shish — bazada BITTA amal.
    // Ekrandagi summa bazadagidan farq qilsa, server yopmaydi.
    var s = currentSpiskaData && currentSpiskaData.id === sid ? currentSpiskaData : null;
    if (!s) throw new Error('total_changed');
    var extraDebt = s.extra_debt || 0;
    var productTotal = (s.items||[]).reduce(function(sum,i){ return sum+(Number(i.total_price)||0); },0);
    var grandTotal = productTotal + extraDebt;
    must(await db.rpc('close_spiska', { p_spiska_id: sid, p_expected_total: productTotal }));

    showToast(t('spiska_closed_toast'));

    // Telegram xabar — yangi format
    if (s) {
      var custName = (s.customers && s.customers.full_name) || '—';
      var custPhone = (s.customers && s.customers.phone) || '—';
      var adminName = (currentAdmin && currentAdmin.full_name) || '—';
      var items = s.items || [];
      // Kategoriya bo'yicha guruhlangan xabar
      var itemLines = '';
      var hasCategories = allCategories.length > 0 && items.some(function(i){ return i.category_id; });
      if (hasCategories) {
        var tgGroups = {};
        var tgNoCat = [];
        allCategories.forEach(function(c) { tgGroups[c.id] = { cat: c, items: [] }; });
        items.forEach(function(item) {
          if (item.category_id && tgGroups[item.category_id]) tgGroups[item.category_id].items.push(item);
          else tgNoCat.push(item);
        });
        var gi = 0;
        allCategories.forEach(function(c) {
          var g = tgGroups[c.id];
          if (!g.items.length) return;
          itemLines += '\n' + (g.cat.icon||'📦') + ' <b>' + tgEscape(g.cat.name) + ':</b>\n';
          g.items.forEach(function(item) {
            gi++;
            itemLines += gi + '. ' + tgEscape(item.product_name) + ' — ' + item.quantity + ' × ' + fmt(item.unit_price) + " so'm = " + fmt(item.total_price) + " so'm\n";
          });
        });
        if (tgNoCat.length) {
          itemLines += '\n📋 <b>Boshqa:</b>\n';
          tgNoCat.forEach(function(item) {
            gi++;
            itemLines += gi + '. ' + tgEscape(item.product_name) + ' — ' + item.quantity + ' × ' + fmt(item.unit_price) + " so'm = " + fmt(item.total_price) + " so'm\n";
          });
        }
      } else {
        itemLines = items.map(function(item, i) {
          return (i+1) + '. ' + tgEscape(item.product_name) + ' — ' + item.quantity + ' × ' + fmt(item.unit_price) + " so'm = " + fmt(item.total_price) + " so'm";
        }).join('\n');
      }

      var tgMsg =
        '✅ <b>' + t('tg_closed') + '</b>\n\n' +
        '👤 <b>' + t('tg_client') + ':</b> ' + tgEscape(custName) + '\n' +
        '📞 <b>' + t('tg_phone') + ':</b> ' + tgEscape(custPhone) + '\n' +
        '👨‍💼 <b>' + t('tg_admin') + ':</b> ' + tgEscape(adminName) + '\n' +
        '📅 <b>' + t('tg_date') + ':</b> ' + fmtDate(new Date().toISOString()) + '\n\n' +
        '📦 <b>' + t('tg_products') + ' (' + items.length + '):</b>\n' +
        (itemLines || '—') + '\n' +
        '🔢 <b>Jami dona:</b> ' + Math.round(items.reduce(function(sum,i){ return sum+(i.quantity||0); },0)) + ' dona\n' +
        '💼 <b>' + t('tg_products_total') + ':</b> ' + fmt(productTotal) + ' ' + t('som') + '\n' +
        (extraDebt > 0
          ? '💸 <b>' + t('tg_extra_debt') + ':</b> +' + fmt(extraDebt) + ' ' + t('som') + '\n'
          : extraDebt < 0
          ? '🔵 <b>' + t('tg_extra_credit') + ':</b> -' + fmt(Math.abs(extraDebt)) + ' ' + t('som') + '\n'
          : '') +
        '\n💰 <b>' + t('tg_grand_total') + ': ' + fmt(grandTotal) + ' ' + t('som') + '</b>\n' +
        '\n<i>Nina Spiska tizimi</i>';
      sendTelegramMessage(tgMsg);

      // AUDIT: spiska yopildi (telegram: false — sendTelegramMessage allaqachon yuboradi)
      logAudit('spiska', 'update', custName, {
        entityId: sid,
        newValue: fmt(grandTotal) + " so'm",
        meta: { closed: true, items: items.length },
        telegram: false
      });
    }

    loadSpiskaDetail(sid);
    return true;
  } catch(e) {
    showToast(errText(e), 'error');
    if (/already_closed|total_changed|spiska_not_found/.test(e.message || '')) loadSpiskaDetail(sid);
    if (btnEl) { btnEl.disabled = false; btnEl.style.opacity = ''; }
    return false;
  }
}

// ===================== SPISKA O'CHIRISH =====================
async function confirmDeleteSpiska(sid) {
  var ok = await showConfirm(t('confirm_delete_spiska_title'), t('confirm_delete_spiska_msg'), t('confirm_delete_btn'));
  if (!ok) return;
  soundDelete(); hapticWarning();
  deleteSpiska(sid);
}

async function deleteSpiska(sid) {
  showToast(t('spiska_deleting'), 'success');
  try {
    // 1. Spiska ma'lumotlarini olish (o'chirishdan OLDIN)
    var sr = await db.from('spiska').select('*, spiska_items(total_price), customers(full_name)').eq('id', sid).single();
    if (sr.error) throw sr.error;
    var spiska = sr.data;
    var customerName = (spiska.customers && spiska.customers.full_name) || '—';

    // 2. Qarzni kamaytirish, tovarni omborga qaytarish va o'chirish — bazada bitta amal
    must(await db.rpc('delete_spiska', { p_spiska_id: sid }));

    showToast(t('spiska_deleted'), 'success');

    // AUDIT
    var spiskaItemsTotal = (spiska.spiska_items || []).reduce(function(s, i){ return s + (i.total_price || 0); }, 0);
    logAudit('spiska', 'delete', customerName, {
      entityId: sid,
      oldValue: fmt(spiskaItemsTotal) + " so'm",
      meta: { status: spiska.status }
    });

    currentSpiskaId = null;
    currentSpiskaData = null;
    navigate('spiska');

  } catch(e) {
    console.error('O\'chirish xatosi:', e);
    showToast(t('spiska_delete_err') + errText(e), 'error');
  }
}


async function removeItem(itemId) {
  // 2 bosqichli tasdiq — tasodifan bosilishidan himoya
  var ok = await showConfirm(t('confirm_remove_item_title'), t('confirm_remove_item_msg'), t('confirm_delete_btn'));
  if (!ok) return;
  try {
    soundDelete(); hapticWarning();
    must(await db.from('spiska_items').delete().eq('id', itemId));
    // jami summani bazadagi trigger o'zi yangilaydi
    loadSpiskaDetail(currentSpiskaId);
  } catch(e) { showToast(errText(e), 'error'); }
}

// ===================== BTN SPINNER YORDAMCHI =====================
function btnStart(id, text) {
  var btn = document.getElementById(id);
  if (!btn) return null;
  if (btn.disabled) return null; // allaqachon ishlayapti
  btn.disabled = true;
  btn._origHtml = btn.innerHTML;
  btn.innerHTML = '<svg style="animation:spin .7s linear infinite;vertical-align:middle" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> ' + (text || '...');
  return btn;
}
function btnEnd(btn, html) {
  if (!btn) return;
  btn.disabled = false;
  btn.innerHTML = html || btn._origHtml || '';
}
