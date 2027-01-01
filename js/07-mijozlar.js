// ===================== MIJOZLAR =====================
var allCustomersCache = [];
var allDebtsCache = {};

async function fetchActiveCustomers() {
  allCustomersCache = must(await db.from('customers').select('*').eq('is_active', true).order('full_name')).data;
}

// Ro'yxat: eng katta qarz tepada
(function() {
  var K = Korinish, som = K.som, h = htmlEscape, el = document.getElementById('bl-customers');
  var M = { bor: false, filtr: 'all', izla: '' }, qarz = function(c) { return Number(allDebtsCache[c.id]) || 0; };

  window.loadCustomers = async function() {
    if (!M.bor) el.innerHTML = K.kut; else chiz();
    try {
      var r = await Promise.all([db.from('customer_debts').select('customer_id,balance'), fetchActiveCustomers()]), faol = {}, q = {};
      // Faqat faol mijozlar qarzi: o'chirilganining eski balansi jamiga qo'shilib qolmasin
      allCustomersCache.forEach(function(c) { faol[c.id] = true; });
      must(r[0]).data.forEach(function(d) { if (faol[d.customer_id]) q[d.customer_id] = Number(d.balance) || 0; });
      allDebtsCache = q; M.bor = true; chiz();
    } catch(e) { if (M.bor) showToast(errText(e), 'error'); else el.innerHTML = K.xato(e); }
  };
  function chiz() {
    var l = allCustomersCache, n = function(f) { return l.filter(function(c) { return f(qarz(c)); }).length; };
    if (!el.querySelector('.ich')) {
      el.innerHTML = '<div class="tp"></div>' + K.izlash('m-izla', L('Ismi yoki telefoni', 'Имя или телефон'), M.izla) + '<div class="sgj"></div><div class="ich"></div>';
      document.getElementById('m-izla').oninput = function() { M.izla = this.value; royxat(); };
    }
    el.querySelector('.tp').innerHTML = K.tepa(L('Mijozlar', 'Клиенты'), L(l.length + ' ta mijoz', 'Всего: ' + l.length), 'mijoz', 'mq', L('Yangi mijoz', 'Новый клиент'));
    el.querySelector('.sgj').innerHTML = K.seg([['all', L('Hammasi', 'Все'), l.length], ['debt', L('Qarzdor', 'Должники'), n(function(b) { return b > 0; })], ['credit', L('Haqdor', 'Переплата'), n(function(b) { return b < 0; })]], M.filtr, L('Saralash', 'Фильтр'));
    royxat();
  }
  function royxat() {
    var oxir = {}, iz = qidiruvMatni(M.izla).trim(), raqam = M.izla.replace(/\D/g, '');
    spiskaCache.forEach(function(s) { var v = spiskaVaqti(s); if (!oxir[s.customer_id] || oxir[s.customer_id] < v) oxir[s.customer_id] = v; });
    var l = allCustomersCache.filter(function(c) {
      return (M.filtr === 'all' || (M.filtr === 'debt' ? qarz(c) > 0 : qarz(c) < 0)) && (!iz || qidiruvMatni(c.full_name).indexOf(iz) >= 0 || raqam && (c.phone || '').replace(/\D/g, '').indexOf(raqam) >= 0);
    }).sort(function(x, y) { return qarz(y) - qarz(x) || x.full_name.localeCompare(y.full_name); });
    var jami = l.reduce(function(a, c) { return a + Math.max(0, qarz(c)); }, 0);
    el.querySelector('.ich').innerHTML = l.length ? '<div class="gr">' + l.map(function(c) {
      var q = qarz(c);
      return '<button class="q" data-c="' + c.id + '">' + K.av(c.full_name) + '<span><b>' + h(c.full_name) + '</b><small>' + (oxir[c.id] ? L('Spiska ', 'Список ') + K.sana(oxir[c.id]) : L("Hali spiska yo'q", 'Списков ещё нет')) + '</small></span><em class="' + (q > 0 ? 'qz' : q < 0 ? 'hq' : '') + '">' +
        (q ? som(Math.abs(q)) + '<small>' + (q > 0 ? L('qarzi', 'долг') : L('haqqi', 'переплата')) + '</small>' : '<small>' + L("qarzi yo'q", 'нет долга') + '</small>') + '</em></button>';
    }).join('') + '</div>' + (jami ? '<p class="jm"><span>' + L('Jami qarz', 'Всего долг') + '</span><b>' + som(jami) + ' ' + t('som') + '</b></p>' : '')
      : '<div class="gr bsh"><span class="bm">' + (iz || M.filtr !== 'all' ? L('Bunday mijoz topilmadi', 'Такой клиент не найден') : L("Hali mijoz yo'q", 'Клиентов ещё нет')) + '</span></div>';
  }
  el.addEventListener('click', function(e) { var b = e.target.closest('[data-f]'); if (b) { M.filtr = b.dataset.f; chiz(); } });
  K.tilda.push(function() { el.innerHTML = ''; });
  K.kozda.push(function() { if (M.bor && el.querySelector('.ich')) royxat(); });
})();

// ===================== MIJOZ QO'SHISH, TAHRIRLASH, O'CHIRISH =====================
function openCustomerSheet(id, name, phone, note) {
  id = id||''; name = name||''; phone = phone||''; note = note||'';
  document.getElementById('customer-edit-id').value = id;
  document.getElementById('customer-name-input').value = name;
  document.getElementById('customer-phone-input').value = phone;
  document.getElementById('customer-note-input').value = note;
  document.getElementById('customer-sheet-title').textContent = id ? t('customer_sheet_edit') : t('customer_sheet_title');
  showSheet('customer-sheet');
}

async function saveCustomer() {
  var id = document.getElementById('customer-edit-id').value;
  var full_name = document.getElementById('customer-name-input').value.trim();
  var phone = document.getElementById('customer-phone-input').value.trim();
  var note = document.getElementById('customer-note-input').value.trim();
  if (!full_name) { showToast(t('customer_name_err'), 'error'); return; }
  var btn = btnStart('customer-save-btn', t('saving'));
  if (!btn) return;
  try {
    if (id) {
      must(await db.from('customers').update({full_name:full_name, phone:phone||null, note:note||null}).eq('id', id));
      showToast(t('customer_saved'));
      // AUDIT
      logAudit('customer', 'update', full_name, { entityId: id });
    } else {
      var insRes = must(await db.from('customers').insert({full_name:full_name, phone:phone||null, note:note||null, created_by:currentAdmin.id}).select().single());
      showToast(t('customer_saved'));
      // AUDIT
      logAudit('customer', 'create', full_name, {
        entityId: insRes.data && insRes.data.id,
        meta: { phone: phone || null }
      });
    }
    hideSheet('customer-sheet');
    loadCustomers();
    if (id && Korinish.ochiqmi('customer-detail')) loadCustomerDetail(id);
  } catch(e) { showToast(errText(e), 'error'); }
  finally { btnEnd(btn); }
}

async function deleteCustomer(id) {
  // MUHIM: mijozni o'chirishdan oldin uning joriy balansini tekshiramiz.
  // Agar qarz yoki kredit (biz qarzmiz) qolgan bo'lsa, buni ko'rmasdan/
  // bilmasdan yashirincha yo'qotib yubormasligimiz kerak — aks holda bu
  // summa hech qayerda ko'rinmaydigan "arvoh" balans bo'lib qolib ketadi.
  var debtRes = await db.from('customer_debts').select('balance').eq('customer_id', id).maybeSingle();
  if (debtRes.error) { showToast(errText(debtRes.error), 'error'); return; }
  var balance = (debtRes.data && debtRes.data.balance) || 0;

  if (balance !== 0) {
    var isCredit = balance < 0;
    var absAmt = fmt(Math.abs(balance)) + ' ' + t('som');
    var warnTitle = isCredit ? t('delete_customer_credit_warn_title') : t('delete_customer_debt_warn_title');
    var warnMsg = isCredit ? t('delete_customer_credit_warn_msg', absAmt) : t('delete_customer_debt_warn_msg', absAmt);
    var okWriteoff = await showConfirm(warnTitle, warnMsg, t('delete_customer_writeoff_btn'));
    if (!okWriteoff) return;

  }

  var ok = await showConfirm(t('confirm_delete_customer_title'), t('confirm_delete_customer_msg'), t('confirm_delete_btn'));
  if (!ok) return;
  // Eski ma'lumotni olamiz
  var oldRes = await db.from('customers').select('full_name').eq('id', id).single();
  var oldData = oldRes.data || {};
  // Balansni nolga tushirish (tarixga yozib) va o'chirish — bitta amal
  var delRes = await db.rpc('delete_customer', { p_customer_id: id, p_expected_balance: balance, p_note: t('delete_customer_writeoff_note') });
  if (delRes.error) { showToast(errText(delRes.error), 'error'); loadCustomerDetail(id); return; }
  if (balance !== 0) {
    logAudit('debt', 'update', oldData.full_name || '—', {
      entityId: id,
      oldValue: fmt(balance) + " so'm",
      newValue: "0 so'm",
      meta: { note: t('delete_customer_writeoff_note') }
    });
  }
  showToast(t('customer_deleted'));
  // AUDIT
  logAudit('customer', 'delete', oldData.full_name || '—', { entityId: id });
  navigate('customers');
}

// ===================== QARZNI TUZATISH =====================
var currentDebtTab = 'add';

function openDebtManageSheet(customerId, customerName, currentDebt) {
  document.getElementById('debt-customer-id').value = customerId;
  document.getElementById('debt-current-balance').value = currentDebt;
  document.getElementById('debt-manage-title').textContent = L('Qarzni tuzatish', 'Исправить долг');
  document.getElementById('debt-amount-input').value = '';
  document.getElementById('debt-note-input').value = '';
  document.getElementById('debt-current-info').innerHTML = oynaMijoz(customerName, currentDebt);
  debtRequestId = newRequestId();
  switchDebtTab('add');
  showSheet('debt-manage-sheet');
}
// To'lov va qarz oynasining tepasi: kim va hozirgi qarzi (bu yerda summa hech qachon yashirilmaydi)
function oynaMijoz(nom, qarz) {
  return '<div class="okim">' + Korinish.av(nom) + '<div><b>' + htmlEscape(nom) + '</b><small>' + (qarz > 0 ? L('Qarzi ', 'Долг ') + fmt(qarz) + ' ' + t('som') : qarz < 0 ? L('Haqqi ', 'Переплата ') + fmt(-qarz) + ' ' + t('som') : L("Qarzi yo'q", 'Долга нет')) + '</small></div></div>';
}
// Yozilayotgan summaning natijasi saqlashdan oldin ko'rinadi
function natijaYoz(id, summa, keyin, boshi) {
  document.getElementById(id).innerHTML = summa > 0 ? boshi + ' ' + (keyin > 0 ? L('qarzi ', 'долг ') + '<b>' + fmt(keyin) + '</b> ' + t('som') : keyin < 0 ? L('haqqi ', 'переплата ') + '<b class="hq">' + fmt(-keyin) + '</b> ' + t('som') : '<b class="hq">' + L('qarzi qolmaydi', 'долга не будет') + '</b>') : '';
}
function qarzNatija() {
  var s = getRawNumber(document.getElementById('debt-amount-input')), b = Number(document.getElementById('debt-current-balance').value) || 0;
  natijaYoz('debt-natija', currentDebtTab === 'zero' ? 0 : s, currentDebtTab === 'reduce' ? b - s : b + s, L('Saqlagandan keyin', 'После сохранения'));
}
document.getElementById('debt-manage-sheet').addEventListener('input', qarzNatija);

function switchDebtTab(tab) {
  currentDebtTab = tab;
  ['add', 'reduce', 'zero'].forEach(function(x) { document.getElementById('debt-tab-' + x).setAttribute('aria-pressed', x === tab); });
  var tugma = document.getElementById('debt-save-btn');
  document.getElementById('debt-amount-group').style.display = tab === 'zero' ? 'none' : '';
  document.getElementById('debt-amount-label').textContent = tab === 'add' ? L("Qo'shiladigan qarz", 'Сумма, на которую вырастет долг') : L('Kamaytiriladigan summa', 'Сумма, на которую уменьшится долг');
  tugma.textContent = tab === 'zero' ? L("Qarzni nolga o'tkazish", 'Обнулить долг') : tab === 'add' ? L("Qarz qo'shish", 'Добавить долг') : L('Qarzni kamaytirish', 'Уменьшить долг');
  tugma.className = 'btn btn-full ' + (tab === 'add' ? 'btn-primary' : 'btn-success');
  qarzNatija();
}

async function saveDebtChange() {
  var customerId = document.getElementById('debt-customer-id').value;
  var amount = getRawNumber(document.getElementById('debt-amount-input')) || 0;
  var note = document.getElementById('debt-note-input').value.trim();
  var actionText = '';

  if (currentDebtTab === 'add' || currentDebtTab === 'reduce') {
    if (!amount || amount <= 0) { showToast(t('payment_amount_err'), 'error'); return; }
  }
  if (currentDebtTab === 'add') {
    actionText = t('debt_add_btn') + ': +' + fmt(amount) + ' ' + t('som');
  } else if (currentDebtTab === 'reduce') {
    // MUHIM: endi 0 ga cheklanmaydi — agar kamaytirilayotgan summa joriy
    // qarzdan katta bo'lsa, natija manfiy chiqadi va bu "biz mijozga
    // qarzdormiz" degani (masalan ortiqcha to'lov holatida).
    actionText = L('Qarz kamaydi: -', 'Долг уменьшен: -') + fmt(amount) + ' ' + t('som');
  } else {
    actionText = t('debt_zero_btn');
  }

  var btn = btnStart('debt-save-btn', t('saving'));
  if (!btn) return;
  var kalit = '', raqam = debtRequestId, boshlandi = false;
  try {
    // Qarz va tarix yozuvi bazada BITTA amalda saqlanadi
    var kind = currentDebtTab === 'add' ? 'add' : (currentDebtTab === 'zero' ? 'zero' : 'reduce');
    kalit = customerId + '|' + kind + '|' + amount; raqam = uzilganRaqam(kalit) || raqam; boshlandi = true;
    var dRes = must(await db.rpc('record_payment', {
      p_customer_id: customerId, p_kind: kind, p_amount: kind === 'zero' ? null : amount,
      p_note: note || actionText, p_request_id: raqam
    }));
    delete uzilganlar[kalit]; boshlandi = false;
    debtRequestId = newRequestId();
    var currentBalance = Number(dRes.data.old_balance) || 0;
    var newBalance = Number(dRes.data.new_balance) || 0;

    // Telegram xabar
    var custRes = await db.from('customers').select('full_name,phone').eq('id', customerId).single();
    var custName = (custRes.data && custRes.data.full_name) || '—';
    var emoji = currentDebtTab === 'add' ? '🔴' : (currentDebtTab === 'zero' ? '✅' : '🟡');
    sendTelegramMessage(
      emoji + ' <b>' + t('tg_debt_changed') + '</b>\n\n' +
      '👤 <b>' + t('tg_client') + ':</b> ' + tgEscape(custName) + '\n' +
      '💸 <b>' + t('tg_prev') + ':</b> ' + fmt(currentBalance) + ' ' + t('som') + '\n' +
      (currentDebtTab !== 'zero' ? '📊 <b>' + t('tg_change') + ':</b> ' + (currentDebtTab === 'add' ? '+' : '-') + fmt(amount) + ' ' + t('som') + '\n' : '') +
      '💰 <b>' + t('tg_new_debt') + ':</b> ' + fmt(newBalance) + ' ' + t('som') + '\n' +
      (note ? '📝 <b>' + t('tg_note') + ':</b> ' + tgEscape(note) + '\n' : '') +
      '👨‍💼 <b>' + t('tg_admin') + ':</b> ' + tgEscape(currentAdmin.full_name || '—') + '\n' +
      '📅 <b>' + t('tg_date') + ':</b> ' + fmtDate(new Date().toISOString()) + '\n\n' +
      '<i>' + t('tg_system') + '</i>'
    );

    hideSheet('debt-manage-sheet');
    showToast(actionText);
    logAudit('debt', 'update', custName, { entityId: customerId, oldValue: fmt(currentBalance) + " so'm", newValue: fmt(newBalance) + " so'm", meta: { note: note || null }, telegram: false });
    loadCustomers();
    if (Korinish.ochiqmi('customer-detail')) loadCustomerDetail(customerId);
  } catch(e) { if (boshlandi) uzildi(e, kalit, raqam); showToast(t('err_generic') + ': ' + errText(e), 'error'); }
  finally { btnEnd(btn); }
}
