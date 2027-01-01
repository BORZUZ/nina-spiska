// ===================== MAHSULOT TANLASH, SONINI O'ZGARTIRISH, TEKSHIRISH =====================
// Qoidalar:
//  - qo'shilgan mahsulot qulflanadi, soni faqat alohida oynada va tasdiq bilan o'zgaradi;
//  - har bir mahsulot darhol bazaga yoziladi, "Tayyor"ni kutmaydi;
//  - boshqa telefon shu spiskani o'zgartirgan bo'lsa, ustidan yozilmaydi: bazadagi holat ko'rsatiladi;
//  - yakunlashdan oldin hamma qator bitta oynada tekshiriladi, u yerda sonni o'zgartirib bo'lmaydi.
var TANLASH_MATN = {
  uz_latin: {
    sub: 'Mahsulot va sonini tanlang', search: 'Nomi yoki kodi', before: 'Oldin olganlari', all: 'Hammasi', none: 'Bunday mahsulot topilmadi',
    other: 'Boshqa', added: "Qo'shilgan", prev: 'oldin {0} ta', addedCount: "Qo'shilganlar: {0}", showAll: "Hammasini ko'rish", fold: "Yig'ish", empty: "Hali mahsulot qo'shilmagan",
    done: 'Tayyor', saving: 'Saqlanmoqda', totals: '{0}, {1} dona', som: "so'm", sum: 'jami', isAdded: "Bu mahsulot qo'shilgan: {0} dona", prevBtn: 'Oldingi: {0}',
    change: "{0} o'rniga {1} qilish", typeNew: 'Yangi sonini yozing', qty: 'soni', close: 'Yopish', clear: 'Tozalash', back1: "Bittasini o'chirish",
    notSaved: '{0} saqlanmadi. ', checkList: "Saqlanmagan mahsulot bor. Ro'yxatni tekshiring", other_phone: "bu spiska boshqa telefonda o'zgartirilgan. Ro'yxat yangilandi, tekshiring",
    check: 'Tekshirish: {0}', checkSub: "Ko'rgan qatoringizni bosib belgilang: {0} / {1}", checkAll: 'Hamma qator tekshirildi', warn: 'Diqqat: oldin {0} ta olgan', back: 'Orqaga', finish: 'Yakunlash',
    unticked: ' {0} ta qator belgilanmagan.', final: " Yakunlangandan keyin o'zgartirib bo'lmaydi.", who: 'Kimga spiska?', debt: 'Qarzi {0}', credit: 'Haqqi {0}', noDebt: "Qarzi yo'q",
    editQty: "Sonini o'zgartirish", remove: "O'chirish", gone: "Bu mahsulot ro'yxatdan olib tashlangan, sonini o'zgartirib bo'lmaydi"
  },
  ru: {
    sub: 'Выберите товар и количество', search: 'Название или код', before: 'Брал раньше', all: 'Все', none: 'Такой товар не найден',
    other: 'Другое', added: 'Добавлено', prev: 'раньше {0} шт', addedCount: 'Добавлено: {0}', showAll: 'Показать все', fold: 'Свернуть', empty: 'Товары ещё не добавлены',
    done: 'Готово', saving: 'Сохраняется', totals: '{0}, {1} шт', som: 'сум', sum: 'итого', isAdded: 'Товар уже добавлен: {0} шт', prevBtn: 'Раньше: {0}',
    change: 'Заменить {0} на {1}', typeNew: 'Введите новое количество', qty: 'количество', close: 'Закрыть', clear: 'Очистить', back1: 'Удалить цифру',
    notSaved: '{0}: не сохранено. ', checkList: 'Есть несохранённый товар. Проверьте список', other_phone: 'список изменён на другом телефоне. Данные обновлены, проверьте',
    check: 'Проверка: {0}', checkSub: 'Нажимайте на проверенные строки: {0} / {1}', checkAll: 'Все строки проверены', warn: 'Внимание: раньше брал {0} шт', back: 'Назад', finish: 'Завершить',
    unticked: ' Не отмечено строк: {0}.', final: ' После завершения изменить нельзя.', who: 'Кому список?', debt: 'Долг {0}', credit: 'Переплата {0}', noDebt: 'Долга нет',
    editQty: 'Изменить количество', remove: 'Удалить', gone: 'Товар удалён из каталога, количество изменить нельзя'
  }
};
function tn(k) {
  var m = (TANLASH_MATN[getLang()] || TANLASH_MATN.uz_latin)[k], a = arguments;
  return m.replace(/\{(\d)\}/g, function(_, i) { return a[+i + 1]; });
}

// Kirillcha yozilgan nom lotincha qidirilsa ham topiladi ("velyur" -> "Велюр")
var KIRILL = { 'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'ts','ч':'ch','ш':'sh','щ':'sh','ъ':'','ы':'i','ь':'','э':'e','ю':'yu','я':'ya','ў':'o','қ':'q','ғ':'g','ҳ':'h' };
function qidiruvMatni(s) {
  return String(s || '').toLowerCase().replace(/[а-яёўқғҳ]/g, function(c) { return KIRILL[c] === undefined ? c : KIRILL[c]; })
    .replace(/['‘’ʻʼ`]/g, '').replace(/h/g, 'x').replace(/\s+/g, ' ').trim();
}

var tnOyna = null;   // oyna elementi
var tnHolat = null;  // ochiq oynaning holati
var tnBand = false, tnKeng = false;

function tnEl() {
  if (!tnOyna) { tnOyna = document.createElement('div'); tnOyna.className = 'np'; tnOyna.id = 'tanlash-oynasi'; document.body.appendChild(tnOyna); }
  return tnOyna;
}
function tnYop() { tnEl().className = 'np'; tnOyna.innerHTML = ''; tnHolat = null; }
function tnNarx(p) { return Number(p.sell_price || p.price) || 0; }
function tnMahsulot(pid) { return allProducts.find(function(x) { return x.id === pid; }); }

// Bazadagi qatorlarni holatga yozadi. it: product_id -> { id, q, u, name }
function tnQatorlar(h, items) {
  h.it = {}; h.tartib = [];
  items.forEach(function(i) {
    if (!h.it[i.product_id]) h.tartib.push(i.product_id);
    h.it[i.product_id] = { id: i.id, q: Number(i.quantity), u: Number(i.unit_price), name: i.product_name };
  });
}
async function tnOqi(h) {
  tnQatorlar(h, must(await db.from('spiska_items').select('*').eq('spiska_id', h.s.id).order('created_at')).data);
}
function tnYangiHolat() {
  var h = { s: currentSpiskaData, tab: 'oldin', izla: '', pad: null, navbat: Promise.resolve(), xato: 0, oxir: {}, marta: {} };
  tnQatorlar(h, h.s.items || []);
  return h;
}
// Mijoz oldin nimani va nechta olgani (oxirgi 50 ta yopilgan spiskadan)
async function tnTarix(h) {
  var r = must(await db.from('spiska').select('id, created_at, spiska_items(product_id, quantity)').eq('customer_id', h.s.customer_id).eq('status', 'closed')
    .order('created_at', { ascending: false }).limit(50));
  r.data.forEach(function(s) {
    (s.spiska_items || []).forEach(function(i) {
      h.marta[i.product_id] = (h.marta[i.product_id] || 0) + 1;
      if (!h.oxir[i.product_id]) h.oxir[i.product_id] = Number(i.quantity);
    });
  });
}

// ---------- Tanlash oynasi ----------
async function openAddItemSheet() {
  if (tnBand || !currentSpiskaData || currentSpiskaData.status !== 'open') return;
  tnBand = true;
  var el = tnEl(), h = tnHolat = tnYangiHolat(); tnKeng = false;
  el.className = 'np on';
  el.innerHTML = '<div class="in" role="dialog" aria-modal="true"><section><header><div><b>' + htmlEscape((h.s.customers && h.s.customers.full_name) || '—') + '</b><small>' + tn('sub') + '</small></div></header>' +
    '<input class="q" type="search" autocomplete="off" placeholder="' + tn('search') + '" aria-label="' + tn('search') + '"><div class="tb"></div><div class="ls"><div class="loading-spinner"><div class="spinner"></div></div></div></section>' +
    '<aside><h3></h3><div class="qs"></div></aside><footer><div><small></small><b></b></div><button class="ok">' + tn('done') + '</button></footer><div class="pad"></div></div>';
  el.querySelector('footer .ok').onclick = tnTayyor;
  el.querySelector('.q').oninput = function() { h.izla = qidiruvMatni(this.value); if (h.tayyor) tnRoyxat(); };
  tnJami();
  try {
    await Promise.all([fetchActiveProducts(), tnTarix(h), tnOqi(h)]);
    if (tnHolat !== h) return;
    h.tayyor = true;
    if (!allProducts.some(function(p) { return h.marta[p.id]; })) h.tab = 'hamma';
    tnTablar(); tnRoyxat(); tnJami();
  } catch(e) {
    showToast(errText(e), 'error');
    if (tnHolat === h) tnYop();
  } finally { tnBand = false; }
}

async function tnTayyor() {
  var h = tnHolat; if (!h || h.yopilmoqda) return;
  var a = document.activeElement; if (a && tnOyna.contains(a)) a.blur(); // yozib turilgan son ham saqlansin
  var b = tnOyna.querySelector('footer .ok');
  h.yopilmoqda = true; b.disabled = true; b.textContent = tn('saving');
  await h.navbat;
  h.yopilmoqda = false;
  if (tnHolat !== h) return;
  b.disabled = false; b.textContent = tn('done');
  // Saqlanmagani bo'lsa, birinchi bosishda yopilmaydi: xodim ro'yxatni ko'rib oladi
  if (h.xato) { h.xato = 0; showToast(tn('checkList'), 'error'); return; }
  tnYop(); loadSpiskaDetail(h.s.id);
}

// Bazaga navbat bilan yozadi. Yozilmasa ekranda bazadagi haqiqiy holat qaytadi.
function tnYoz(p, q) {
  var h = tnHolat, eski = h.it[p.id];
  if (eski) { h.it[p.id] = { id: eski.id, q: q, u: eski.u, name: eski.name, kut: true }; }
  else { h.it[p.id] = { q: q, u: tnNarx(p), name: p.name, kut: true }; h.tartib.push(p.id); }
  h.navbat = h.navbat.then(async function() {
    try {
      var hoz = h.it[p.id];
      if (eski) {
        // Faqat ekranda ko'rib turilgan son hali ham bazada tursa o'zgaradi. Narx o'zgarmaydi.
        var r = must(await db.from('spiska_items').update({ quantity: q, total_price: eski.u * q }).eq('id', eski.id).eq('quantity', eski.q).select('id'));
        if (!r.data.length) throw new Error('boshqa_telefon');
      } else {
        var both = await Promise.all([
          db.from('products').select('id,name,code,price,sell_price,category_id').eq('id', p.id).single(),
          db.from('spiska_items').select('id').eq('spiska_id', h.s.id).eq('product_id', p.id).limit(1)
        ]);
        var pr = must(both[0]).data;
        if (must(both[1]).data.length) throw new Error('boshqa_telefon');
        var u = tnNarx(pr);
        var ins = await db.from('spiska_items').insert({ spiska_id: h.s.id, product_id: pr.id, product_name: pr.name, product_code: pr.code,
          unit_price: u, quantity: q, total_price: u * q, category_id: pr.category_id || null }).select('id').single();
        if (ins.error && ins.error.code === '23505') throw new Error('boshqa_telefon');
        hoz.id = must(ins).data.id; hoz.u = u;
      }
      hoz.kut = false;
    } catch(e) {
      h.xato++;
      showToast(tn('notSaved', p.name) + (/boshqa_telefon/.test(e.message) ? tn('other_phone') : errText(e)), 'error');
      try { await tnOqi(h); }
      catch(e2) { if (eski) h.it[p.id] = eski; else { delete h.it[p.id]; h.tartib = h.tartib.filter(function(x) { return x !== p.id; }); } }
      if (tnHolat === h && h.tayyor && tnOyna.querySelector('.ls')) tnRoyxat(true);
    }
    if (tnHolat === h) tnJami();
  });
  return h.navbat;
}

function tnTablar() {
  var h = tnHolat, l = [['hamma', tn('all')]].concat(allCategories.map(function(c) { return [c.id, c.name]; }));
  if (allProducts.some(function(p) { return h.marta[p.id]; })) l.unshift(['oldin', tn('before')]);
  if (allProducts.some(function(p) { return !p.category_id; })) l.push(['yoq', tn('other')]);
  var b = tnOyna.querySelector('.tb'); b.innerHTML = '';
  l.forEach(function(x) {
    var e = document.createElement('button'); e.textContent = x[1]; e.className = h.tab === x[0] ? 'on' : '';
    e.onclick = function() { h.tab = x[0]; h.izla = ''; tnOyna.querySelector('.q').value = ''; b.querySelectorAll('button').forEach(function(y) { y.className = y === e ? 'on' : ''; }); tnRoyxat(); };
    b.appendChild(e);
  });
}
function tnRoyxat(joyida) {
  var h = tnHolat, l = allProducts.filter(function(p) {
    if (h.izla) return qidiruvMatni(p.name + ' ' + p.code).indexOf(h.izla) >= 0;
    return h.tab === 'hamma' || (h.tab === 'oldin' ? h.marta[p.id] : h.tab === 'yoq' ? !p.category_id : p.category_id === h.tab);
  });
  if (h.tab === 'oldin' && !h.izla) l.sort(function(a, b) { return h.marta[b.id] - h.marta[a.id]; });
  var ls = tnOyna.querySelector('.ls'), joy = joyida ? ls.scrollTop : 0;
  ls.innerHTML = l.length ? '' : '<p class="none">' + tn('none') + '</p>';
  l.forEach(function(p) { ls.appendChild(tnQator(p)); });
  ls.scrollTop = joy;
}
function tnQator(p) {
  var h = tnHolat, r = document.createElement('div'), x = h.it[p.id];
  r.className = 'r' + (x ? ' on' : ''); r.dataset.p = p.id;
  r.innerHTML = '<div><b>' + htmlEscape(p.name) + '</b><small>' + (x ? tn('added') : htmlEscape(p.code) + ' · ' + fmt(tnNarx(p)) + ' ' + tn('som') + (h.oxir[p.id] ? ' · ' + tn('prev', fmt(h.oxir[p.id])) : '')) + '</small></div>';
  if (x) {
    var q = document.createElement('button'); q.className = 'qulf'; q.textContent = '✓ ' + fmt(x.q);
    q.setAttribute('aria-label', p.name + ', ' + tn('isAdded', fmt(x.q))); r.appendChild(q);
    r.onclick = function() { tnRaqam(p.id); };
    return r;
  }
  var i = document.createElement('input'), bitdi = false;
  i.type = 'text'; i.inputMode = 'numeric'; i.placeholder = '0'; i.enterKeyHint = 'next'; i.autocomplete = 'off'; i.setAttribute('aria-label', p.name + ' ' + tn('qty'));
  i.oninput = function() { i.value = i.value.replace(/\D/g, '').slice(0, 5); };
  i.onblur = function() {
    var n = +i.value || 0; if (bitdi || !n || tnHolat !== h) return;
    bitdi = true; tnYoz(p, n); tnJami();
    setTimeout(function() { if (r.isConnected && tnHolat === h) r.replaceWith(tnQator(p)); });
  };
  i.onkeydown = function(e) {
    if (e.key !== 'Enter') return;
    var n = r.nextElementSibling; while (n && !n.querySelector('input')) n = n.nextElementSibling;
    if (n) n.querySelector('input').focus(); else i.blur();
  };
  r.appendChild(i); r.onclick = function(e) { if (e.target !== i) i.focus(); };
  return r;
}
// Qo'shilganlar ro'yxati va jami
function tnJami() {
  var h = tnHolat, bo = tnOyna.querySelector('aside'); if (!bo) return;
  var d = 0, s = 0, l = h.tartib.map(function(pid, k) {
    var x = h.it[pid]; d += x.q; s += x.q * x.u;
    return '<button data-e="' + pid + '"' + (x.kut ? ' class="kut"' : '') + '><i>' + (k + 1) + '</i><span>' + htmlEscape(x.name) + '</span><b>' + fmt(x.q) + (x.kut ? ' …' : '') + '</b></button>';
  });
  bo.className = tnKeng ? 'keng' : '';
  bo.querySelector('h3').innerHTML = '<span>' + tn('addedCount', l.length) + '</span>' + (l.length > 2 ? '<button class="ko">' + tn(tnKeng ? 'fold' : 'showAll') + '</button>' : '');
  bo.querySelector('.qs').innerHTML = l.length ? l.reverse().join('') : '<p>' + tn('empty') + '</p>';
  bo.onclick = function(e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.className === 'ko') { tnKeng = !tnKeng; tnJami(); } else if (h.tayyor) tnRaqam(b.dataset.e);
  };
  tnOyna.querySelector('footer small').textContent = tn('totals', Korinish.xil(l.length), fmt(d));
  tnOyna.querySelector('footer b').textContent = fmt(s) + ' ' + tn('som');
}

// ---------- Qo'shilgan mahsulot sonini o'zgartirish: raqamli oyna ----------
function tnRaqam(pid, tugagach) {
  var h = tnHolat, x = h.it[pid], p = tnMahsulot(pid);
  if (!x) { if (tugagach) tugagach(); return; }
  if (!p) { showToast(tn('gone'), 'error'); if (tugagach) tugagach(); return; }
  if (document.activeElement) document.activeElement.blur();
  var bor = x.q, v = '', box = tnOyna.querySelector('.pad'), ox = h.oxir[pid];
  box.className = 'pad on';
  box.innerHTML = '<div class="pd"><div class="hd"><div><b>' + htmlEscape(x.name) + '</b><small>' + tn('isAdded', fmt(bor)) + '</small></div><button class="x" aria-label="' + tn('close') + '">×</button></div><div class="num"></div><div class="sm"></div>' +
    '<div class="fast">' + (ox ? '<button data-t="' + ox + '">' + tn('prevBtn', fmt(ox)) + '</button>' : '') + [10, 20, 30, 50].map(function(n) { return '<button data-t="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
    '<div class="ks">' + ['1','2','3','4','5','6','7','8','9','C','0','⌫'].map(function(k) { return '<button data-k="' + k + '"' + (k === 'C' ? ' aria-label="' + tn('clear') + '"' : k === '⌫' ? ' aria-label="' + tn('back1') + '"' : '') + '>' + k + '</button>'; }).join('') + '</div><button class="ok"></button></div>';
  var ok = box.querySelector('.ok');
  function chiz() {
    var n = box.querySelector('.num'); n.textContent = fmt(+v || bor); n.className = 'num' + (v ? '' : ' z');
    box.querySelector('.sm').textContent = fmt((+v || bor) * x.u) + ' ' + tn('som');
    ok.disabled = !+v || +v === bor; ok.textContent = ok.disabled ? tn('typeNew') : tn('change', fmt(bor), fmt(+v));
  }
  function yop() { h.pad = null; box.className = 'pad'; if (tugagach) tugagach(); }
  function saqla() {
    if (!+v || +v === bor) return;
    h.pad = null; box.className = 'pad'; tnYoz(p, +v);
    if (tugagach) { h.navbat.then(tugagach); return; }
    var e = tnOyna.querySelector('.ls [data-p="' + pid + '"]'); if (e) e.replaceWith(tnQator(p));
    tnJami();
  }
  function tugma(k) { v = k === 'C' ? '' : k === '⌫' ? v.slice(0, -1) : (v + k).replace(/^0+/, '').slice(0, 5); chiz(); }
  h.pad = { tugma: tugma, saqla: saqla, yop: yop };
  box.onclick = function(e) {
    if (e.target === box) return yop();
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) tugma(b.dataset.k); else if (b.dataset.t) { v = b.dataset.t; chiz(); } else if (b.className === 'x') yop(); else saqla();
  };
  chiz();
}
// Kompyuter klaviaturasi
document.addEventListener('keydown', function(e) {
  var pad = tnHolat && tnHolat.pad; if (!pad) return;
  if (/^\d$/.test(e.key)) pad.tugma(e.key); else if (e.key === 'Backspace') pad.tugma('⌫'); else if (e.key === 'Enter') pad.saqla(); else if (e.key === 'Escape') pad.yop(); else return;
  e.preventDefault();
});
// Spiska sahifasidagi qalamcha: faqat shu mahsulot
async function editSpiskaItem(pid) {
  if (tnBand || !currentSpiskaData || currentSpiskaData.status !== 'open') return;
  tnBand = true;
  var h = tnYangiHolat();
  try { await Promise.all([tnMahsulot(pid) ? null : fetchActiveProducts(), tnTarix(h), tnOqi(h)]); }
  catch(e) { showToast(errText(e), 'error'); return; }
  finally { tnBand = false; }
  tnHolat = h; tnEl().className = 'np on faqat'; tnOyna.innerHTML = '<div class="pad"></div>';
  tnRaqam(pid, function() { if (tnHolat !== h) return; tnYop(); loadSpiskaDetail(h.s.id); });
}

// ---------- Yakunlashdan oldin tekshirish ----------
async function openSpiskaCheck(sid) {
  if (tnBand) return; tnBand = true;
  var h;
  try {
    await loadSpiskaDetail(sid); // boshqa telefon o'zgartirgan bo'lsa, yangisi tekshiriladi
    if (!currentSpiskaData || currentSpiskaData.id !== sid || document.getElementById('spiska-detail-content').dataset.id !== sid) return;
    if (currentSpiskaData.status !== 'open' || !currentSpiskaData.items.length) return;
    h = tnYangiHolat();
    try { await tnTarix(h); } catch(e) { /* tarix faqat ogohlantirish uchun: u bo'lmasa ham tekshirish ochiladi */ }
  } finally { tnBand = false; }
  if (currentSpiskaId !== sid) return;
  var l = currentSpiskaData.items, d = 0, s = 0, n = 0, el = tnEl();
  l.forEach(function(i) { d += Number(i.quantity); s += Number(i.total_price); });
  var jami = tn('totals', Korinish.xil(l.length), fmt(d)), pul = fmt(s) + ' ' + tn('som');
  tnHolat = h; el.className = 'np on tk';
  el.innerHTML = '<div class="in" role="dialog" aria-modal="true"><header><div><b>' + htmlEscape(tn('check', (h.s.customers && h.s.customers.full_name) || '—')) + '</b><small></small></div></header><div class="ls"></div>' +
    '<footer><button class="or">' + tn('back') + '</button><div><small>' + jami + '</small><b>' + pul + '</b></div><button class="ok">' + tn('finish') + '</button></footer></div>';
  var ls = el.querySelector('.ls');
  function yozuv() { el.querySelector('header small').textContent = n === l.length ? tn('checkAll') : tn('checkSub', n, l.length); }
  l.forEach(function(i, k) {
    var o = h.oxir[i.product_id], q = Number(i.quantity), g = o && (q >= o * 3 || q * 3 <= o), b = document.createElement('button');
    b.className = 'tq' + (g ? ' g' : ''); b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<i>' + (k + 1) + '</i><span>' + htmlEscape(i.product_name) + '<small>' + (g ? tn('warn', fmt(o)) : fmt(i.unit_price) + ' · ' + tn('sum') + ' ' + fmt(i.total_price)) + '</small></span><b>' + fmt(q) + '</b>';
    b.onclick = function() {
      var y = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', y);
      b.firstChild.textContent = y ? '✓' : k + 1; n += y ? 1 : -1; yozuv();
    };
    ls.appendChild(b);
  });
  yozuv();
  el.querySelector('.or').onclick = tnYop;
  el.querySelector('footer .ok').onclick = async function() {
    var matn = jami + ', ' + pul + '.' + (n < l.length ? tn('unticked', l.length - n) : '') + tn('final');
    // 'bekor' bo'lsa tekshirish oynasi ochiq qoladi, boshqa hollarda spiska sahifasi natijani ko'rsatadi
    if (await confirmCloseSpiska(sid, this, matn) !== 'bekor' && tnHolat === h) tnYop();
  };
}
