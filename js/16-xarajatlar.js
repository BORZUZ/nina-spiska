// ===================== XARAJATLAR =====================
// Yozish va o'chirish faqat bazadagi save_expense / delete_expense orqali: bir bosish ikki marta yetib borsa ham bitta yozuv bo'ladi
(function() {
  var K = Korinish, h = htmlEscape, som = K.som, el = document.getElementById('bl-expenses'), $ = function(i) { return document.getElementById(i); };
  var X = { l: null, tur: [], oy: '', kat: '', izla: '', son: 60 }, S = {};
  var bugun = function(n) { return K.tosh(Date.now() - (n || 0) * 864e5).toISOString().slice(0, 10); };
  var yig = function(l) { return l.reduce(function(a, x) { return a + (Number(x.amount_sum) || 0); }, 0); };
  var oyda = function(k) { return X.l.filter(function(x) { return k === 'hamma' || x.spent_on.slice(0, 7) === k; }); };
  var bir = function(a, b) { return a.toLowerCase() === b.toLowerCase(); };

  window.loadExpenses = async function() {
    if (!X.l) el.innerHTML = K.orqa() + K.kut;
    try {
      var r = await Promise.all([
        K.hammasi(function() { return db.from('expenses').select('*').order('spent_on', { ascending: false }).order('created_at', { ascending: false }).order('id'); }),
        db.from('expense_categories').select('*').order('sort_order').order('name'), db.from('admins_public').select('id,full_name')
      ]);
      X.l = r[0]; X.tur = must(r[1]).data; X.kim = {}; (r[2].data || []).forEach(function(a) { X.kim[a.id] = a.full_name; });
      if (!X.oy) X.oy = bugun().slice(0, 7);
      chiz();
    } catch(e) { if (X.l) showToast(errText(e), 'error'); else el.innerHTML = K.orqa() + K.xato(e); }
  };

  function taqqos(jami) {
    if (X.oy === 'hamma') return L('Shu paytgacha hammasi', 'За всё время');
    var joriy = X.oy === bugun().slice(0, 7), ol = oyda(K.oyi(K.oyBoshi(X.oy, -1)));
    // Oy hali tugamagan: o'tgan oyning ham shu kunigacha bo'lgan qismi bilan solishtiriladi
    if (joriy) ol = ol.filter(function(x) { return x.spent_on.slice(8) <= bugun().slice(8); });
    var o = yig(ol), f = o ? Math.round((jami - o) / o * 100) : 0;
    if (!o) return joriy ? L("O'tgan oyning shu kunigacha xarajat yo'q", 'В прошлом месяце к этому дню расходов не было') : L("Undan oldingi oyda xarajat yo'q", 'Месяцем ранее расходов не было');
    if (!f) return L('Oldingi oy bilan teng', 'Как в прошлом месяце');
    return L((joriy ? "O'tgan oydan " : 'Undan oldingi oydan ') + Math.abs(f) + '% ' + (f > 0 ? "ko'p" : 'kam'), 'На ' + Math.abs(f) + '% ' + (f > 0 ? 'больше' : 'меньше') + ', чем месяцем ранее') + (joriy ? L(' (shu kungacha)', ' (к этому дню)') : '');
  }
  function chiz() {
    var l = oyda(X.oy), jami = yig(l), hozir = bugun().slice(0, 7), otgan = K.oyi(K.oyBoshi(hozir, -1)), oy = K.oylar(6), t1 = {};
    oy.forEach(function(x) { x.v = yig(oyda(x.k)); });
    var eng = Math.max.apply(null, oy.map(function(x) { return x.v; })) || 1;
    l.forEach(function(x) { t1[x.category] = (t1[x.category] || 0) + Number(x.amount_sum || 0); });
    if (X.kat && !t1[X.kat]) X.kat = '';
    var tl = Object.keys(t1).sort(function(a, b) { return t1[b] - t1[a]; });
    el.innerHTML = K.orqa('xturlar', L('Turkumlar', 'Категории')) + K.tepa(L('Xarajatlar', 'Расходы'), X.oy === 'hamma' ? L('Hammasi', 'Все') : K.oyNom(X.oy), 'xyoz', 'pl', L('Xarajat yozish', 'Записать расход')) +
      K.seg([[hozir, L('Shu oy', 'Этот месяц')], [otgan, L("O'tgan oy", 'Прошлый')], ['hamma', L('Hammasi', 'Все')]], X.oy, L('Davr', 'Период')) +
      '<div class="ikki"><div class="kol"><div class="pul xr"><div class="u">' + L('Jami xarajat', 'Всего расходов') + K.koz() + '</div><div class="s">' + som(jami) + '<small>' + t('som') + '</small></div><p>' + taqqos(jami) + '</p><div class="a"><button data-a="xyoz">' + K.ic('pl') + L('Xarajat yozish', 'Записать расход') + '</button></div></div>' +
      '<h2>' + L("Oylar bo'yicha", 'По месяцам') + '</h2><div class="gr ch chb">' + oy.map(function(x) {
        return '<button class="' + (X.oy === x.k ? 'hz' : '') + '" data-f="' + x.k + '" aria-pressed="' + (X.oy === x.k) + '" aria-label="' + K.oyNom(x.k) + '"><span>' + (K.yashirinmi() ? '••' : x.v ? (x.v / 1e6).toFixed(x.v < 1e7 ? 1 : 0).replace('.', ',') : '0') + '</span><u style="height:' + Math.round(x.v / eng * 70) + '%"></u>' + x.n + '</button>';
      }).join('') + '</div><p class="izh">' + L("Mln so'mda. Oyni bossangiz, shu oy ochiladi", 'В млн сум. Нажмите на месяц, чтобы открыть его') + '</p>' +
      (tl.length ? '<h2>' + L('Nimaga ketdi', 'На что ушло') + '</h2><div class="gr">' + tl.map(function(n) {
        return '<button class="q lq" data-kat="' + h(n) + '" aria-pressed="' + (X.kat === n) + '"><span><b>' + h(K.turkum(n)) + '</b><u class="lz"><u style="width:' + Math.max(2, Math.round(t1[n] / (t1[tl[0]] || 1) * 100)) + '%"></u></u></span><em>' + som(t1[n]) + '<small>' + Math.round(t1[n] / (jami || 1) * 100) + '%</small></em></button>';
      }).join('') + '</div>' : '') + '</div><div class="kol"><h2 class="oyb">' + L('Yozuvlar', 'Записи') + '<span class="tozala"></span></h2>' + K.izlash('x-izla', L('Izoh yoki turkum', 'Примечание или категория'), X.izla) + '<div class="ich"></div></div></div>';
    $('x-izla').oninput = function() { X.izla = this.value; X.son = 60; royxat(); };
    royxat();
  }
  function royxat() {
    var iz = qidiruvMatni(X.izla).trim(), kun = '', html = '';
    // Qidirilganda hamma oylar ichidan topiladi
    var l = (iz ? X.l : oyda(X.oy)).filter(function(x) { return (!X.kat || x.category === X.kat) && (!iz || qidiruvMatni(x.category + ' ' + K.turkum(x.category) + ' ' + (x.note || '')).indexOf(iz) >= 0); });
    el.querySelector('.tozala').innerHTML = X.kat ? '<button data-kat="">' + h(K.turkum(X.kat)) + ' ✕</button>' : '';
    var kunJami = {}; l.forEach(function(x) { kunJami[x.spent_on] = (kunJami[x.spent_on] || 0) + Number(x.amount_sum || 0); });
    l.slice(0, X.son).forEach(function(x) {
      if (x.spent_on !== kun) { kun = x.spent_on; html += (html ? '</div>' : '') + '<h2 class="oyb">' + (kun === bugun() ? L('Bugun', 'Сегодня') : kun === bugun(1) ? L('Kecha', 'Вчера') : K.sana(kun)) + '<small>' + som(kunJami[kun]) + '</small></h2><div class="gr">'; }
      html += '<button class="q" data-x="' + x.id + '"><span><b>' + h(K.turkum(x.category)) + '</b>' + (x.note ? '<small>' + h(x.note) + '</small>' : '') + '<small>' + h(X.kim[x.admin_id] || '—') + '</small></span><em>' + som(x.amount_sum) + (x.currency === 'usd' ? '<small>$' + (K.yashirinmi() ? '••' : String(+x.amount)) + '</small>' : '') + '</em></button>';
    });
    el.querySelector('.ich').innerHTML = html ? html + '</div>' + (l.length > X.son ? '<div class="gr yq"><button class="q yan" data-yana="1">' + L("Yana ko'rsatish", 'Показать ещё') + '</button></div>' : '')
      : '<div class="gr bsh"><span class="bm">' + (iz || X.kat ? L('Bunday yozuv topilmadi', 'Записей не найдено') : L("Hali xarajat yozilmagan", 'Расходов пока нет')) + '</span></div>';
  }
  el.addEventListener('click', function(e) {
    var b = e.target.closest('[data-f],[data-kat],[data-x],[data-yana]'); if (!b) return; var d = b.dataset;
    if (d.x) return oyna(X.l.find(function(x) { return x.id === d.x; }));
    if (d.yana) { X.son += 60; return royxat(); }
    if (d.f) { X.oy = d.f; X.kat = ''; X.son = 60; } else X.kat = X.kat === d.kat ? '' : d.kat;
    chiz();
  });

  // ---------- Yozish va tuzatish oynasi ----------
  function oyna(x) {
    S = { id: x ? x.id : null, kat: x ? x.category : '', val: x ? x.currency || 'sum' : 'sum', sana: x ? x.spent_on : bugun(), kalit: newRequestId() };
    $('expense-sheet-title').textContent = x ? L('Xarajatni tuzatish', 'Изменить расход') : L('Yangi xarajat', 'Новый расход');
    $('xarajat-ich').innerHTML = '<input type="number" class="form-input" id="expense-amount" placeholder="0" min="0" aria-label="' + L('Summa', 'Сумма') + '"><p class="ntj" id="xarajat-natija"></p>' +
      '<div class="sg ob" id="xarajat-val" role="group" aria-label="' + L('Valyuta', 'Валюта') + '"><button data-val="sum">' + L("So'm", 'Сум') + '</button><button data-val="usd">' + L('Dollar', 'Доллар') + '</button></div>' +
      '<div class="form-group" id="xarajat-kurs"><label class="form-label" for="expense-rate">' + L("Dollar kursi (so'm)", 'Курс доллара (сум)') + '</label><input type="number" class="form-input" id="expense-rate" placeholder="12800" min="0"></div>' +
      '<div class="form-group"><span class="form-label">' + L('Nimaga?', 'На что?') + '</span><div class="xt" id="xarajat-tur"></div></div>' +
      '<div class="form-group"><label class="form-label" for="expense-note">' + L("Izoh (bo'lmasa ham bo'ladi)", 'Примечание (необязательно)') + '</label><input type="text" class="form-input" id="expense-note" maxlength="300" placeholder="' + L('Masalan: mato olib kelish', 'Например: доставка ткани') + '"></div>' +
      '<div class="form-group"><span class="form-label">' + L('Qaysi kun?', 'За какой день?') + '</span><div class="xk" id="xarajat-kun"></div></div>' +
      (x ? '<p class="izh">' + L('Yozgan: ', 'Записал: ') + h(X.kim[x.admin_id] || '—') + (x.updated_by ? L(', oxirgi tuzatgan: ', ', изменил: ') + h(X.kim[x.updated_by] || '—') : '') + '</p>' : '') +
      '<button class="btn btn-primary btn-full" id="expense-save-btn">' + L('Saqlash', 'Сохранить') + '</button>' + (x ? '<button class="btn btn-full xoch" id="expense-delete-btn">' + L("Xarajatni o'chirish", 'Удалить расход') + '</button>' : '');
    $('expense-amount').value = x ? +x.amount : ''; $('expense-rate').value = x && x.rate ? +x.rate : oxirgiKurs(); $('expense-note').value = x ? x.note || '' : '';
    holat(); showSheet('expense-sheet');
  }
  function oxirgiKurs() { var x = (X.l || []).find(function(y) { return y.currency === 'usd' && y.rate; }); return x ? +x.rate : ''; }
  function holat() {
    var turlar = X.tur.filter(function(x) { return x.is_active; }).map(function(x) { return x.name; }), bor = {};
    // Ko'p ishlatilgani oldinda turadi
    X.l.slice(0, 200).forEach(function(x) { bor[x.category] = (bor[x.category] || 0) + 1; });
    turlar.sort(function(a, b) { return (bor[b] || 0) - (bor[a] || 0); });
    if (S.kat && turlar.indexOf(S.kat) < 0) turlar.unshift(S.kat);
    $('xarajat-tur').innerHTML = turlar.map(function(n) { return '<button data-tur="' + h(n) + '" aria-pressed="' + (n === S.kat) + '">' + h(K.turkum(n)) + '</button>'; }).join('') + '<button data-yangi="1">＋ ' + L('Boshqa nom', 'Другая') + '</button>';
    $('xarajat-kun').innerHTML = [[bugun(), L('Bugun', 'Сегодня')], [bugun(1), L('Kecha', 'Вчера')]].map(function(x) { return '<button data-kun="' + x[0] + '" aria-pressed="' + (S.sana === x[0]) + '">' + x[1] + '</button>'; }).join('') +
      '<input type="date" id="xarajat-sana" max="' + bugun() + '" value="' + S.sana + '" aria-label="' + L('Boshqa kun', 'Другой день') + '">';
    [].forEach.call($('xarajat-val').children, function(b) { b.setAttribute('aria-pressed', b.dataset.val === S.val); });
    $('xarajat-kurs').hidden = S.val !== 'usd'; natija();
  }
  function natija() {
    var s = getRawNumber($('expense-amount')), k = getRawNumber($('expense-rate'));
    $('xarajat-natija').innerHTML = S.val === 'usd' && s && k ? '= <b>' + fmt(s * k) + '</b> ' + t('som') : '';
  }
  var ich = $('xarajat-ich');
  ich.addEventListener('input', function(e) { if (e.target.id !== 'xarajat-sana') natija(); });
  ich.addEventListener('change', function(e) { if (e.target.id === 'xarajat-sana' && e.target.value) { S.sana = e.target.value; holat(); } });
  ich.addEventListener('click', function(e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if (b.id === 'expense-save-btn') return saqla();
    if (b.id === 'expense-delete-btn') return ochir();
    if (d.yangi) return turOyna(null, true);
    if (d.tur) S.kat = d.tur; else if (d.kun) S.sana = d.kun; else if (d.val) S.val = d.val; else return;
    holat();
  });

  async function saqla() {
    var s = getRawNumber($('expense-amount')), k = S.val === 'usd' ? getRawNumber($('expense-rate')) : null, iz = $('expense-note').value.trim();
    if (!(s > 0)) { showToast(L('Summani yozing', 'Введите сумму'), 'error'); $('expense-amount').focus(); return; }
    if (S.val === 'usd' && !(k > 0)) { showToast(L('Dollar kursini yozing', 'Введите курс доллара'), 'error'); $('expense-rate').focus(); return; }
    if (!S.kat) { showToast(L('Nimaga ketganini tanlang', 'Выберите, на что потрачено'), 'error'); return; }
    if (S.sana > bugun()) { showToast(L("Kelajakdagi kunga yozib bo'lmaydi", 'Нельзя записать на будущий день'), 'error'); return; }
    var btn = btnStart('expense-save-btn', t('saving')); if (!btn) return;
    try {
      var yoz = function(tekshir) { return db.rpc('save_expense', { p_id: S.id, p_category: S.kat, p_amount: s, p_currency: S.val, p_rate: k, p_note: iz || null, p_date: S.sana, p_request_id: S.kalit, p_check: tekshir }); }, r = await yoz(true);
      // Shu kunda xuddi shunday yozuv bor bo'lsa (boshqa telefondan yoki botdan yozilgani ham), so'ramasdan ikkinchisi yozilmaydi
      if (r.error && /expense_duplicate/.test(r.error.message)) {
        var nima = K.turkum(S.kat) + ', ' + fmt(s) + (S.val === 'usd' ? ' $' : ' ' + t('som'));
        if (!await showConfirm(L('Bunday xarajat bor', 'Такой расход уже есть'), L(nima + ' shu kunga yozilgan. Bu boshqa xarajatmi?', nima + ': уже записано на этот день. Это другой расход?'), L('Ha, yana yozilsin', 'Да, записать ещё'), false)) return;
        r = await yoz(false);
      }
      must(r);
      hideSheet('expense-sheet'); showToast(S.id ? L('Xarajat tuzatildi', 'Расход изменён') : L('Xarajat yozildi', 'Расход записан'));
      if (X.oy !== 'hamma') X.oy = S.sana.slice(0, 7);
      yangila();
    } catch(e) { showToast(errText(e), 'error'); } finally { btnEnd(btn); }
  }
  async function ochir() {
    var x = X.l.find(function(y) { return y.id === S.id; });
    if (!await showConfirm(L("Xarajat o'chirilsinmi?", 'Удалить расход?'), K.turkum(x.category) + ', ' + fmt(x.amount_sum) + ' ' + t('som'), L("O'chirish", 'Удалить'))) return;
    soundDelete(); hapticWarning();
    try { must(await db.rpc('delete_expense', { p_id: S.id })); hideSheet('expense-sheet'); showToast(L("Xarajat o'chirildi", 'Расход удалён')); yangila(); }
    catch(e) { showToast(errText(e), 'error'); }
  }
  function yangila() { if (K.ochiqmi('expenses')) loadExpenses(); else sahifaniYangila(); }

  // ---------- Turkumlar ----------
  function turlar() {
    $('xarajat-turlar').innerHTML = '<div class="gr">' + X.tur.map(function(x) { return '<button class="q" data-t2="' + x.id + '"><span><b>' + h(K.turkum(x.name)) + '</b>' + (x.is_active ? '' : '<small>' + L('Yashirilgan', 'Скрыта') + '</small>') + (x.in_cost ? '<small>' + L('Tannarx ichida', 'Входит в себестоимость') + '</small>' : '') + '</span>' + K.ic('qa') + '</button>'; }).join('') + '<button class="q yan" data-t2="">' + L("Yangi turkum qo'shish", 'Добавить категорию') + '</button></div>';
  }
  function turOyna(x, yozishdan) {
    S.t = x; S.tYoz = yozishdan;
    $('xtur-nomi').textContent = x ? L('Turkumni tuzatish', 'Изменить категорию') : L('Yangi turkum', 'Новая категория');
    $('xtur-ich').innerHTML = '<div class="form-group"><label class="form-label" for="xtur-input">' + L('Nomi', 'Название') + '</label><input type="text" class="form-input" id="xtur-input" maxlength="40"></div>' + (yozishdan ? '' : '<label class="xtn"><input type="checkbox" id="xtur-tan"' + (x && x.in_cost ? ' checked' : '') + '><span><b>' + L('Tannarx ichida', 'Входит в себестоимость') + '</b><small>' + L("Material yoki maosh kabi: mahsulot tannarxiga qo'shilgan. Foydadan ikkinchi marta ayirilmaydi", 'Например, материал или зарплата: уже учтено в себестоимости товара. Из прибыли второй раз не вычитается') + '</small></span></label>') + '<button class="btn btn-primary btn-full" id="xtur-saqla">' + L('Saqlash', 'Сохранить') + '</button>' +
      (x ? '<button class="btn btn-full xoch" id="xtur-yashir">' + (x.is_active ? L('Yashirish', 'Скрыть') : L("Yana ko'rsatish", 'Показать снова')) + '</button><p class="izh">' + L('Yashirilsa ham eski yozuvlar va hisob o\'zgarmaydi', 'Старые записи и отчёт не изменятся') + '</p>' : '');
    $('xtur-input').value = x ? x.name : ''; showSheet('xtur-sheet'); $('xtur-input').focus();
  }
  async function turSaqla(nom, faol) {
    nom = nom.trim(); var x = S.t;
    if (!nom) { showToast(L('Nomini yozing', 'Введите название'), 'error'); return; }
    var bor = X.tur.find(function(y) { return bir(y.name, nom) && (!x || y.id !== x.id); });
    if (bor && (x || bor.is_active)) { if (S.tYoz) { S.kat = bor.name; hideSheet('xtur-sheet'); holat(); } else showToast(L('Bunday turkum bor', 'Такая категория уже есть'), 'error'); return; }
    if (bor) { x = bor; nom = bor.name; } // yashirilgani qayta ochiladi
    var btn = btnStart('xtur-saqla', t('saving')); if (!btn) return;
    try {
      must(await db.rpc('save_expense_category', { p_id: x ? x.id : null, p_name: nom, p_sort: x ? x.sort_order : X.tur.length + 1, p_active: faol, p_in_cost: $('xtur-tan') ? $('xtur-tan').checked : !!(x && x.in_cost) }));
      X.tur = must(await db.from('expense_categories').select('*').order('sort_order').order('name')).data;
      hideSheet('xtur-sheet'); if (S.tYoz) { S.kat = nom; holat(); } else { turlar(); loadExpenses(); }
    } catch(e) { showToast(errText(e), 'error'); } finally { btnEnd(btn); }
  }
  $('xtur-ich').addEventListener('click', function(e) { if (e.target.id === 'xtur-saqla') turSaqla($('xtur-input').value, S.t ? S.t.is_active : true); else if (e.target.id === 'xtur-yashir') turSaqla(S.t.name, !S.t.is_active); });
  $('xarajat-turlar').addEventListener('click', function(e) { var b = e.target.closest('[data-t2]'); if (b) turOyna(X.tur.find(function(x) { return x.id === b.dataset.t2; }) || null); });

  K.A.xturlar = function() { $('xturlar-nomi').textContent = L('Xarajat turkumlari', 'Категории расходов'); turlar(); showSheet('xturlar-sheet'); };
  // Bosh sahifadan ham ochiladi: turkumlar hali kelmagan bo'lsa avval olinadi
  K.A.xyoz = async function() { if (!X.l) { await loadExpenses(); if (!X.l) { showToast(errText({ message: 'Failed to fetch' }), 'error'); return; } } oyna(null); };
  K.tilda.push(function() { el.innerHTML = ''; });
  K.kozda.push(function() { if (X.l && K.ochiqmi('expenses')) chiz(); });
})();


// ═══════════════════════════════════════════════════
// BIZNING QARZLARIMIZ  —  TO'LIQ QAYTA QURILDI
// Struktura: debt_transactions (type: debt|payment|return)
// ═══════════════════════════════════════════════════

var currentOdFilter = 'all';
var currentOdDebtId  = null;  // detail page uchun

// ── HELPER: qarz uchun balance hisoblash ───────────
// QOIDA: BARCHA hisob amount_sum (so'm) orqali.
// amount_sum = USD txn uchun (amount * rate), UZS txn uchun (amount).
// Valyuta farqi yo'q — so'm universal o'lchov.
function odCalcBalance(debt, txns) {
  var debtSum = 0, paySum = 0;
  var debtUsd = 0, payUsd = 0;
  var lastRate = 0;

  (txns || []).forEach(function(tx) {
    // So'mdagi qiymatni aniqlash: amount_sum > amount*rate > amount
    var val = 0;
    if (tx.amount_sum != null && Number(tx.amount_sum) > 0) {
      val = Number(tx.amount_sum);
    } else if (tx.currency === 'usd' && Number(tx.amount) > 0 && Number(tx.rate) > 0) {
      val = Math.round(Number(tx.amount) * Number(tx.rate));
    } else {
      val = Number(tx.amount) || 0;
    }

    if (tx.currency === 'usd' && Number(tx.rate) > 0) lastRate = Number(tx.rate);

    if (tx.type === 'debt') {
      debtSum += val;
      if (tx.currency === 'usd') debtUsd += Number(tx.amount) || 0;
    } else {
      // payment va return ikkalasi ham qarz kamaytiradi
      paySum += val;
      if (tx.currency === 'usd') payUsd += Number(tx.amount) || 0;
    }
  });

  var remain    = Math.max(0, debtSum - paySum);
  var remainUsd = Math.max(0, debtUsd - payUsd);

  // Ko'rsatish formati
  var remainStr;
  if (debt && debt.currency === 'usd' && remainUsd > 0) {
    remainStr = '$' + remainUsd.toFixed(2) + ' ≈ ' + fmt(remain) + ' ' + t('som');
  } else if (remain > 0) {
    remainStr = fmt(remain) + ' ' + t('som');
  } else {
    remainStr = '0 ' + t('som');
  }

  return {
    remain:    remain,
    remainUsd: remainUsd,
    remainStr: remainStr,
    isClosed:  remain <= 0,
    lastRate:  lastRate,
    debtSum:   debtSum,
    paySum:    paySum,
    debtUsd:   debtUsd,
    payUsd:    payUsd
  };
}

// ── FILTER ─────────────────────────────────────────
function filterOurDebts(btn, status) {
  currentOdFilter = status;
  document.querySelectorAll('#page-our-debts .filter-tab')
    .forEach(function(b){ b.classList.remove('active'); });
  btn.classList.add('active');
  loadOurDebts();
}

// ── LIST ────────────────────────────────────────────
async function loadOurDebts() {
  var el = document.getElementById('our-debts-list');
  if (!el) return;
  showLoading(el);
  try {
    // Barcha qarzlar va barcha tranzaksiyalarni alohida olamiz
    var ikki = await Promise.all([
      db.from('our_debts').select('*').order('created_at', { ascending: false }),
      db.from('debt_transactions').select('debt_id, type, amount, currency, amount_sum')
    ]);
    var debtsRes = ikki[0], txnsRes = must(ikki[1]);

    if (debtsRes.error) throw debtsRes.error;

    // Tranzaksiyalarni debt_id bo'yicha guruhlash
    var txnsByDebt = {};
    (txnsRes.data || []).forEach(function(tx){
      if (!txnsByDebt[tx.debt_id]) txnsByDebt[tx.debt_id] = [];
      txnsByDebt[tx.debt_id].push(tx);
    });

    // Har bir qarzga uning tranzaksiyalarini biriktirish
    var allList = (debtsRes.data || []).map(function(d){
      d.debt_transactions = txnsByDebt[d.id] || [];
      return d;
    });

    var filtered = allList.slice();

    // filter
    if (currentOdFilter !== 'all') {
      filtered = filtered.filter(function(d) { return d.status === currentOdFilter; });
    }

    // ─ Statistika ──────────────────────────────────
    var totalRemain = 0, totalRemainUsd = 0, openCount = 0, closedCount = 0;
    allList.forEach(function(d) {
      var txns = d.debt_transactions || [];
      var bal = odCalcBalance(d, txns);
      // Fallback: tranzaksiya yo'q yoki jami 0 bo'lsa our_debts dan
      if (bal.debtSum === 0 && (Number(d.amount_sum) > 0 || Number(d.amount) > 0)) {
        var ds = Number(d.amount_sum) || Number(d.amount) || 0;
        bal = { remain: ds, remainUsd: d.currency === 'usd' ? Number(d.amount)||0 : 0,
                remainStr: d.currency === 'usd' ? '$'+Number(d.amount).toFixed(2)+' ≈ '+fmt(ds)+" so'm" : fmt(ds)+" so'm",
                isClosed: d.status !== 'open', debtSum: ds, paySum: 0 };
      }
      if (d.status === 'open') {
        openCount++;
        totalRemain += bal.remain;
        totalRemainUsd += bal.remainUsd;
      } else {
        closedCount++;
      }
    });
    var e2 = document.getElementById('od-stat-sum');   if (e2) e2.textContent = fmt(totalRemain);
    var e3 = document.getElementById('od-stat-usd');   if (e3) e3.textContent = totalRemainUsd > 0 ? '$' + totalRemainUsd.toFixed(2) : '—';
    var e4 = document.getElementById('od-stat-open');  if (e4) e4.textContent = openCount;
    var e5 = document.getElementById('od-stat-closed');if (e5) e5.textContent = closedCount;

    if (!filtered.length) {
      el.innerHTML = renderEmpty(
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12V22H4V12"/><path d="M22 7H2v5h20V7z"/><path d="M12 22V7"/></svg>',
        t('debt_empty'), t('debt_empty_sub')
      );
      return;
    }

    // ─ Render ro'yxat ──────────────────────────────
    el.innerHTML = filtered.map(function(debt) {
      var txns   = debt.debt_transactions || [];
      var bal    = odCalcBalance(debt, txns);
      // Fallback: tranzaksiya yo'q yoki jami 0 bo'lsa
      if (bal.debtSum === 0 && (Number(debt.amount_sum) > 0 || Number(debt.amount) > 0)) {
        var ds = Number(debt.amount_sum) || Number(debt.amount) || 0;
        bal.remain    = ds;
        bal.remainUsd = debt.currency === 'usd' ? Number(debt.amount) || 0 : 0;
        bal.remainStr = debt.currency === 'usd'
          ? '$' + Number(debt.amount).toFixed(2) + ' ≈ ' + fmt(ds) + ' ' + t('som')
          : fmt(ds) + ' ' + t('som');
        bal.debtSum   = ds;
      }
      var isOpen = debt.status === 'open';
      var accentCol = isOpen ? '#F97316' : 'var(--success)';
      var accentBg  = isOpen ? '#FFF7ED' : 'var(--success-light)';
      var ini    = (debt.creditor_name || '?').charAt(0).toUpperCase();
      var bgColor = randomColor(debt.creditor_name || '');

      // Qancha tranzaksiya bor
      var txCount = txns.length;
      var payCount = txns.filter(function(t){ return t.type === 'payment' || t.type === 'return'; }).length;

      // Qoldiq bo'lsa qizil, bo'lmasa kulrang
      var hasDebt = bal.remain > 0;
      var amountCol = hasDebt ? '#F97316' : 'var(--text-muted)';
      var amountText = hasDebt ? bal.remainStr : (fmt(0) + ' ' + t('som'));

      return '<div class="list-item" onclick="odOpenDetail(\'' + debt.id + '\')" style="padding:14px 16px;align-items:stretch;gap:14px">' +
        // Avatar
        '<div style="width:44px;height:44px;border-radius:13px;background:' + bgColor + '18;color:' + bgColor + ';display:flex;align-items:center;justify-content:center;font-size:1.05rem;font-weight:800;flex-shrink:0;border:1.5px solid ' + bgColor + '28">' + ini + '</div>' +

        // Asosiy ma'lumot
        '<div class="list-item-info" style="gap:5px">' +
          '<div class="list-item-title" style="font-size:.92rem">' + htmlEscape(debt.creditor_name || '—') + '</div>' +
          '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' +
            // Sana
            '<span style="display:inline-flex;align-items:center;gap:3px;font-size:.7rem;color:var(--text-muted)">' +
              '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' +
              fmtDateShort(debt.created_at) +
            '</span>' +
            // Telefon
            (debt.phone
              ? '<span style="display:inline-flex;align-items:center;gap:3px;font-size:.7rem;color:var(--text-muted)">' +
                  '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.89 12 19.79 19.79 0 0 1 1.92 3.32C1.88 2.18 2.73 1 3.92 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' +
                  htmlEscape(debt.phone) +
                '</span>'
              : '') +
            // Tranzaksiyalar soni
            (txCount > 0
              ? '<span style="font-size:.7rem;color:var(--text-muted)">· ' + txCount + ' ' + t('debt_records') + '</span>'
              : '') +
          '</div>' +
        '</div>' +

        // O'ng tomon — faqat summa (badge yo'q)
        '<div class="list-item-right" style="justify-content:center">' +
          '<div style="font-weight:800;font-family:JetBrains Mono,monospace;font-size:.9rem;color:' + amountCol + ';text-align:right;line-height:1.2">' + amountText + '</div>' +
        '</div>' +
      '</div>';
    }).join('');

  } catch(e) {
    var el2 = document.getElementById('our-debts-list');
    if (el2) el2.innerHTML = '<div class="empty-state"><div class="empty-text">' + t("err_generic") + ': ' + e.message + '</div></div>';
  }
}

// ── DETAIL ──────────────────────────────────────────
function odOpenDetail(debtId) {
  currentOdDebtId = debtId;
  navigate('our-debt-detail', debtId);
}

