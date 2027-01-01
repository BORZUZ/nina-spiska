// ===================== BITTA MIJOZ SAHIFASI =====================
(function() {
  var K = Korinish, ic = K.ic, som = K.som, h = htmlEscape, el = document.getElementById('customer-detail-content'), M = null, soralgan = null;

  window.loadCustomerDetail = async function(id) {
    soralgan = id; K.och('customer-detail', id);
    if (!M || M.c.id !== id) { M = null; el.innerHTML = bosh() + K.kut; }
    try {
      var r = await Promise.all([
        db.from('customers').select('*').eq('id', id).single(),
        db.from('spiska').select('*,spiska_items(product_id,product_name,quantity)').eq('customer_id', id).order('created_at', { ascending: false }),
        db.from('customer_debts').select('balance').eq('customer_id', id).maybeSingle(),
        db.from('payments').select('*').eq('customer_id', id).order('created_at', { ascending: false }),
        // Jami xarid mahsulotlar yig'indisidan olinadi: ba'zi eski spiskalarning total_amount ichida qarz ham bor
        db.rpc('rpc_customer_total_spent', { p_customer_id: id })
      ]);
      if (soralgan !== id) return;
      r.forEach(must);
      M = { c: r[0].data, s: r[1].data, b: Number(r[2].data && r[2].data.balance) || 0, t: r[3].data, jami: Number(r[4].data) || 0, tab: M ? M.tab : 's', hamma: false };
      M.s.forEach(function(s) { s.vaqt = spiskaVaqti(s); });
      chiz();
    } catch(e) { if (soralgan === id) { M = null; el.innerHTML = bosh() + K.xato(e); } }
  };
  function bosh() { return K.orqa(M ? 'mtahrir' : '', L("O'zgartirish", 'Изменить')); }

  function chiz() {
    var c = M.c, b = M.b, ochiq = M.s.find(function(s) { return s.status === 'open'; }), top = {}, ot = M.t.find(function(x) { return x.amount > 0; }), sm = '<small>' + t('som') + '</small>';
    M.s.forEach(function(s) { if (s.status === 'closed') s.spiska_items.forEach(function(i) { var x = top[i.product_id] = top[i.product_id] || { id: i.product_id, n: i.product_name, q: 0 }; x.q += Number(i.quantity); }); });
    var tl = Object.keys(top).map(function(k) { return top[k]; }).sort(function(x, y) { return y.q - x.q; }).slice(0, 5), l = M.tab === 's' ? M.s : M.t, kor = M.hamma ? l : l.slice(0, 5);
    el.innerHTML = bosh() + '<div class="kim">' + K.av(c.full_name) + '<h1>' + h(c.full_name) + '</h1><p>' + h(c.phone || L('Telefoni yozilmagan', 'Телефон не указан')) + '</p>' + (c.note ? '<p>' + h(c.note) + '</p>' : '') + '</div>' +
      '<div class="tz"><button data-a="mspiska">' + ic(ochiq ? 'sp' : 'pl') + (ochiq ? L('Davom etish', 'Продолжить') : L('Yangi spiska', 'Новый список')) + '</button><button data-a="mtolov">' + ic('to') + L("To'lov", 'Оплата') + '</button>' + K.tel(c.phone) + '<button data-a="mqarz">' + ic('hi') + L('Qarzni tuzatish', 'Исправить долг') + '</button></div>' +
      '<div class="ikki"><div class="kol"><div class="pul ' + (b > 0 ? '' : 'ok') + '"><div class="u">' + (b > 0 ? L('Mijozning qarzi', 'Долг клиента') : b < 0 ? L('Mijozning haqqi (biz qarzmiz)', 'Переплата (мы должны)') : L('Hisob', 'Баланс')) + K.koz() + '</div>' +
      '<div class="s">' + (b ? som(Math.abs(b)) + sm : L("Qarzi yo'q", 'Долга нет')) + '</div>' + (ot ? '<p>' + L("Oxirgi to'lov ", 'Последняя оплата ') + K.sana(ot.created_at) + '</p>' : '') + '</div>' +
      '<div class="ik"><div><small>' + L('Jami xarid', 'Всего куплено') + '</small><b>' + K.mln(M.jami) + '</b>' + sm + '</div><div><small>' + L('Spiskalar', 'Списки') + '</small><b>' + M.s.length + '</b><small>' + (ochiq ? L('1 tasi ochiq', '1 открыт') : L('hammasi yopilgan', 'все закрыты')) + '</small></div></div>' +
      (tl.length ? '<h2>' + L("Ko'p oladigan mahsulotlari", 'Чаще всего берёт') + '</h2><div class="gr">' + tl.map(function(x) { return '<button class="q" data-m="' + x.id + '"><span><b>' + h(x.n) + '</b></span><em>' + K.dona(x.q) + '</em></button>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="kol">' + K.seg([['s', L('Spiskalar', 'Списки'), M.s.length], ['t', L("To'lovlar", 'Оплаты'), M.t.length]], M.tab, L('Tarix', 'История')) + '<div class="gr">' + (kor.map(function(x, i) {
        if (M.tab === 's') return '<button class="q" data-s="' + x.id + '"><span><b>' + K.sana(x.vaqt) + '</b><small>' + K.xil(x.spiska_items.length) + (x.status === 'open' ? ', <strong>' + L('ochiq', 'открыт') + '</strong>' : '') + '</small></span><em>' + som(x.total_amount) + '</em></button>';
        var a = Number(x.amount); // manfiy summa: qo'lda qarz qo'shilgan
        return '<button class="q" data-chek="' + i + '"><span><b>' + K.sana(x.created_at) + '</b><small>' + (a < 0 ? L("Qarz qo'shildi", 'Долг добавлен') : L("To'lov", 'Оплата')) + (x.note ? ', ' + h(K.izoh(x.note)) : '') + '</small></span><em class="' + (a < 0 ? 'qz' : 'hq') + '">' + (a < 0 ? '−' : '+') + som(Math.abs(a)) + '</em></button>';
      }).join('') || '<span class="bm">' + L("Hali yozuv yo'q", 'Записей ещё нет') + '</span>') + (l.length > kor.length ? '<button class="q yan" data-hamma="1">' + L('Yana ' + (l.length - kor.length) + " tasini ko'rsatish", 'Показать ещё ' + (l.length - kor.length)) + '</button>' : '') + '</div>' +
      '<div class="gr xv"><button class="q" data-a="mochir">' + L("Mijozni o'chirish", 'Удалить клиента') + '</button></div></div></div>';
  }

  Object.assign(K.A, {
    mtahrir: function() { openCustomerSheet(M.c.id, M.c.full_name, M.c.phone || '', M.c.note || ''); },
    mtolov: function() { openPaymentSheet(M.c.id, M.c.full_name, M.b); },
    mqarz: function() { openDebtManageSheet(M.c.id, M.c.full_name, M.b); },
    mochir: function() { deleteCustomer(M.c.id); },
    mspiska: async function() {
      var o = M.s.find(function(s) { return s.status === 'open'; }), c = M.c; if (o) { loadSpiskaDetail(o.id); return; }
      if (await showConfirm(L('Yangi spiska', 'Новый список'), L(c.full_name + ' uchun yangi spiska ochilsinmi?', 'Открыть новый список: ' + c.full_name + '?'), L('Ochish', 'Открыть'), false)) createNewSpiska(c.id);
    }
  });
  el.addEventListener('click', function(e) {
    var b = e.target.closest('[data-f],[data-hamma],[data-chek]'); if (!b || !M) return;
    if (b.dataset.chek) { var x = M.t[+b.dataset.chek]; openReceiptSheet(x.id, Number(x.amount), x.created_at, M.c.full_name, M.c.phone || '', K.izoh(x.note), x.balance_after == null ? null : x.balance_after); return; }
    if (b.dataset.f) { M.tab = b.dataset.f; M.hamma = false; } else M.hamma = true;
    chiz();
  });
  K.tilda.push(function() { M = null; });
  K.kozda.push(function() { if (M && K.ochiqmi('customer-detail')) chiz(); });
})();

// ===================== TO'LOV OLISH =====================
var tolovQarzi = 0, tolovUsuli = '';
// To'lov turi: bosilmasa naqd. Tanlangani izoh boshiga yoziladi, chekda va botda ko'rinadi
function usulChiz() {
  document.getElementById('payment-usul').innerHTML = '<label class="form-label">' + L("TO'LOV TURI", 'СПОСОБ ОПЛАТЫ') + '</label><div class="usl">' + [['Karta', L('Karta', 'Карта')], ['Payme', 'Payme'], ['Click', 'Click']].map(function(x) {
    return '<button type="button" class="tzt" data-u="' + x[0] + '" aria-pressed="' + (tolovUsuli === x[0]) + '">' + x[1] + '</button>'; }).join('') +
    '</div><p class="ntj" aria-live="polite">' + (tolovUsuli ? L('Chekda: ', 'В чеке: ') + usulNomi() : L('Bosilmasa, naqd deb yoziladi', 'Если не выбрать, запишется «Наличные»')) + '</p>';
}
function usulNomi() { return { Karta: L('Karta orqali', 'Картой'), Payme: L('Payme orqali', 'Через Payme'), Click: L('Click orqali', 'Через Click') }[tolovUsuli] || L('Naqd', 'Наличные'); }
function tolovIzohi(yozilgan) {
  // Turi tugma bilan emas, qo'lda yozilgan bo'lsa ("karta 8600"), oldiga "Naqd" qo'shilmaydi
  if (!tolovUsuli && /naqd|karta|plastik|payme|clic|perevod|o['‘’ʻ`]?tkaz|налич|карт|пластик|пейми|пайми|клик|перевод/i.test(yozilgan)) return yozilgan;
  return usulNomi() + (yozilgan ? ', ' + yozilgan : '');
}
document.getElementById('payment-usul').addEventListener('click', function(e) {
  var b = e.target.closest('[data-u]'); if (!b) return;
  tolovUsuli = tolovUsuli === b.dataset.u ? '' : b.dataset.u; usulChiz();
  var y = document.querySelector('#payment-usul [data-u="' + b.dataset.u + '"]'); if (y) y.focus({ preventScroll: true });
});
function openPaymentSheet(customerId, customerName, currentDebt) {
  var b = tolovQarzi = Number(currentDebt) || 0;
  payRequestId = newRequestId();
  document.getElementById('payment-customer-id').value = customerId;
  document.getElementById('payment-sheet-title').textContent = L("To'lov olish", 'Принять оплату');
  document.getElementById('payment-amount').value = '';
  document.getElementById('payment-note').value = '';
  document.getElementById('payment-debt-info').innerHTML = oynaMijoz(customerName, b);
  document.getElementById('pay-quick-btns').innerHTML = b > 0 ? [[L('Hammasi', 'Весь долг'), b], [L('Yarmi', 'Половина'), Math.round(b / 2)]].map(function(x) { return '<button type="button" class="tzt" data-v="' + x[1] + '">' + x[0] + '<small>' + fmt(x[1]) + '</small></button>'; }).join('') : '';
  tolovUsuli = ''; usulChiz();
  document.getElementById('payment-note').placeholder = L("Qo'shimcha yozuv", 'Дополнительно');
  tolovNatija();
  showSheet('payment-sheet');
}
function tolovNatija() {
  var s = getRawNumber(document.getElementById('payment-amount'));
  natijaYoz('payment-natija', s, tolovQarzi - s, L("To'lovdan keyin", 'После оплаты'));
  document.querySelectorAll('#pay-quick-btns button').forEach(function(b) { b.setAttribute('aria-pressed', Number(b.dataset.v) === s); });
}
document.getElementById('payment-sheet').addEventListener('input', tolovNatija);
document.getElementById('pay-quick-btns').addEventListener('click', function(e) {
  var b = e.target.closest('.tzt'), i = document.getElementById('payment-amount'); if (!b) return;
  i.value = b.dataset.v; i.dispatchEvent(new Event('input', { bubbles: true }));
});

// Internet javob kelmay uzilsa, amal yozilgan-yozilmagani noma'lum. O'sha summa qayta kiritilsa, oyna yopib
// ochilgan bo'lsa ham eski raqami ishlatiladi: yozilgan bo'lsa baza uni ikkinchi marta hisoblamaydi
var uzilganlar = {};
function uzilganRaqam(k) { var u = uzilganlar[k]; return u && Date.now() - u.v < 15 * 6e4 ? u.id : null; }
function uzildi(e, k, id) {
  if (!/Failed to fetch|NetworkError|Load failed/i.test((e && e.message) || '')) return;
  uzilganlar[k] = { id: id, v: Date.now() };
  sahifaniYangila(); // orqadagi sahifada bazadagi haqiqiy qarz tursin
}

async function savePayment() {
  var customerId = document.getElementById('payment-customer-id').value;
  var amount = getRawNumber(document.getElementById('payment-amount'));
  var note = tolovIzohi(document.getElementById('payment-note').value.trim());

  if (!amount || amount <= 0) { showToast(t('payment_amount_err'), 'error'); return; }

  var btn = btnStart('payment-save-btn', t('saving'));
  if (!btn) return;
  var kalit = customerId + '|payment|' + amount, raqam = uzilganRaqam(kalit) || payRequestId, boshlandi = false;
  try {
    // Shu mijozdan shu summa bir kun ichida yozilgan bo'lsa, so'raladi: bitta to'lov ikki marta kiritilmasin
    if (!uzilganRaqam(kalit)) {
      var old = await db.from('payments').select('created_at').eq('customer_id', customerId).eq('amount', amount).gte('created_at', new Date(Date.now() - 864e5).toISOString()).order('created_at', { ascending: false }).limit(1);
      if (old.data && old.data.length) {
        var vq = old.data[0].created_at, pl = fmt(amount) + ' ' + t('som'), qachon = Korinish.sana(vq) + ', ' + Korinish.tosh(vq).toISOString().slice(11, 16);
        if (!await showConfirm(L("Bu to'lov allaqachon yozilgan", 'Такая оплата уже записана'), L('Shu mijozdan ' + pl + ' olingan: ' + qachon + '. Bu boshqa, yangi to\'lovmi?', 'От этого клиента уже принято ' + pl + ': ' + qachon + '. Это другая, новая оплата?'), L('Ha, yangi to\'lov', 'Да, новая'), false)) return;
      }
    }
    boshlandi = true;
    // Qarzni kamaytirish va to'lovni yozish bazada BITTA amalda bajariladi
    var yozildi = must(await db.rpc('record_payment', {
      p_customer_id: customerId, p_kind: 'payment', p_amount: amount,
      p_note: note || null, p_request_id: raqam
    })).data;
    delete uzilganlar[kalit]; boshlandi = false;
    payRequestId = newRequestId();

    hideSheet('payment-sheet');

    var custRes = await db.from('customers').select('full_name, phone').eq('id', customerId).single();
    var custName = (custRes.data && custRes.data.full_name) || '—';
    // To'lov olingan zahoti cheki ochiladi, rasmi va matni botga o'zi ketadi
    openReceiptSheet(null, amount, new Date().toISOString(), custName, (custRes.data && custRes.data.phone) || '', note, yozildi.new_balance, true);

    // Qaysi sahifadan to'lov olingan bo'lsa, o'sha sahifa yangilanadi
    sahifaniYangila();

    // AUDIT
    logAudit('debt', 'payment', custName, {
      entityId: customerId,
      newValue: fmt(amount) + " so'm",
      meta: { note: note || null },
      telegram: false
    });
  } catch(e) {
    if (boshlandi) uzildi(e, kalit, raqam);
    showToast(errText(e), 'error');
  } finally { btnEnd(btn); }
}

