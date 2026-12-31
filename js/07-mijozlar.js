// ===================== CUSTOMERS =====================
var currentCustomerFilter = 'all';
var allCustomersCache = [];
var allDebtsCache = {};

async function fetchActiveCustomers() {
  allCustomersCache = must(await db.from('customers').select('*').eq('is_active', true).order('full_name')).data;
}

async function loadCustomers() {
  var el = document.getElementById('customers-list');
  showLoading(el);

  var dRes;
  try {
    var both = await Promise.all([db.from('customer_debts').select('customer_id,balance'), fetchActiveCustomers()]);
    dRes = must(both[0]);
  } catch(e) { el.innerHTML = '<div class="empty-state"><div class="empty-text">' + errText(e) + '</div></div>'; return; }
  // MUHIM: faqat FAOL (o'chirilmagan) mijozlarning balansini hisobga
  // olamiz. Aks holda, o'chirilgan mijozning eski balansi ro'yxatdan
  // yo'qolib ketgan bo'lsa-da, "Umumiy qarz"/"Bizning qarzimiz"
  // bannerida "arvoh" bo'lib qo'shilib qolaverar edi.
  var activeIds = {};
  allCustomersCache.forEach(function(c){ activeIds[c.id] = true; });
  allDebtsCache = {};
  (dRes.data || []).forEach(function(d) {
    if (activeIds[d.customer_id]) allDebtsCache[d.customer_id] = d.balance || 0;
  });

  // Umumiy qarz va umumiy kredit — ALOHIDA hisoblanadi, chunki agar
  // shunchaki barcha balanslarni qo'shsak, mijozga bo'lgan qarzimiz
  // mijozlarning qarzini "yutib" yuborib, chalg'ituvchi son chiqishi mumkin.
  var totalOwedToUs = 0, totalWeOwe = 0;
  Object.values(allDebtsCache).forEach(function(v){
    if (v > 0) totalOwedToUs += v;
    else if (v < 0) totalWeOwe += Math.abs(v);
  });
  var banner = document.getElementById('total-debt-banner');
  var owedBox = document.getElementById('total-debt-banner-owed');
  var creditBox = document.getElementById('total-debt-banner-credit');
  var amountEl = document.getElementById('total-debt-amount');
  var creditAmountEl = document.getElementById('total-credit-amount');
  if (banner) {
    var showAny = totalOwedToUs > 0 || totalWeOwe > 0;
    banner.style.display = showAny ? 'flex' : 'none';
    if (owedBox)   owedBox.style.display   = totalOwedToUs > 0 ? 'block' : 'none';
    if (creditBox) creditBox.style.display = totalWeOwe    > 0 ? 'block' : 'none';
    if (amountEl)       amountEl.textContent       = fmt(totalOwedToUs) + " so'm";
    if (creditAmountEl) creditAmountEl.textContent  = fmt(totalWeOwe) + " so'm";
  }

  applyCustomerFilter();
}

function filterCustomers(btn, type) {
  currentCustomerFilter = type;
  document.querySelectorAll('#page-customers .filter-tab').forEach(function(t){ t.classList.remove('active'); });
  btn.classList.add('active');
  applyCustomerFilter();
}

function applyCustomerFilter() {
  var el = document.getElementById('customers-list');
  var list = allCustomersCache;
  if (currentCustomerFilter === 'debt') {
    list = list.filter(function(c){ return (allDebtsCache[c.id] || 0) > 0; });
  } else if (currentCustomerFilter === 'credit') {
    list = list.filter(function(c){ return (allDebtsCache[c.id] || 0) < 0; });
  } else if (currentCustomerFilter === 'clean') {
    list = list.filter(function(c){ return (allDebtsCache[c.id] || 0) === 0; });
  }
  var search = document.getElementById('customer-search').value.trim().toLowerCase();
  if (search) list = list.filter(function(c){ return c.full_name.toLowerCase().indexOf(search) >= 0; });
  renderCustomersList(list, el, allDebtsCache);
}

function renderCustomersList(list, el, debts) {
  debts = debts || {};
  if (!list.length) {
    el.innerHTML = renderEmpty(
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>',
      t('customer_empty_title'), t('customer_empty_sub')
    );
    return;
  }
  el.innerHTML = list.map(function(c) {
    var ini = initials(c.full_name);
    var color = randomColor(c.full_name);
    var debt = debts[c.id] || 0;
    var safeName = htmlEscape(c.full_name);
    var safePhone = htmlEscape(c.phone || '—');
    var attrName  = attrEscape(c.full_name);
    var attrPhone = attrEscape(c.phone || '');
    var attrNote  = attrEscape(c.note || '');
    // 3 holat: debt>0 -> mijoz bizga qarzdor; debt<0 -> biz mijozga
    // qarzdormiz (ortiqcha to'lov); debt===0 -> hisob toza.
    var debtBadge = debt > 0
      ? '<span class="debt-badge has-debt">💸 ' + fmt(debt) + " so'm</span>"
      : debt < 0
        ? '<span class="debt-badge credit">🔵 ' + t('customer_credit_label') + ' ' + fmt(Math.abs(debt)) + " so'm</span>"
        : '<span class="debt-badge no-debt">✓ ' + t('customer_no_debt') + '</span>';
    var debtBtn = debt > 0
      ? '<button class="btn btn-ghost btn-sm" style="border-color:var(--danger);color:var(--danger);font-size:.72rem;padding:4px 8px;height:auto" onclick="event.stopPropagation();openDebtManageSheet(\'' + c.id + '\',\'' + attrName + '\',' + debt + ')">'+t('customer_debt_label').replace(':','')+'</button>'
      : debt < 0
        ? '<button class="btn btn-ghost btn-sm" style="border-color:var(--accent);color:var(--accent);font-size:.72rem;padding:4px 8px;height:auto" onclick="event.stopPropagation();openDebtManageSheet(\'' + c.id + '\',\'' + attrName + '\',' + debt + ')">'+t('customer_credit_label').replace(':','')+'</button>'
        : '<button class="btn btn-ghost btn-sm" style="font-size:.72rem;padding:4px 8px;height:auto" onclick="event.stopPropagation();openDebtManageSheet(\'' + c.id + '\',\'' + attrName + '\',0)">+'+t('customer_debt_label').replace(':','')+'</button>';
    return '<div class="list-item" onclick="loadCustomerDetail(\'' + c.id + '\')">' +
      '<div class="list-item-avatar" style="background:' + color + '20;color:' + color + ';font-weight:700;font-size:.82rem">' + ini + '</div>' +
      '<div class="list-item-info">' +
        '<div class="list-item-title">' + safeName + '</div>' +
        '<div class="list-item-subtitle">' + safePhone + '</div>' +
        '<div style="margin-top:4px">' + debtBadge + '</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px">' +
        debtBtn +
        '<div style="display:flex;gap:4px">' +
          '<button class="btn-icon" style="width:28px;height:28px" onclick="event.stopPropagation();openCustomerSheet(\'' + c.id + '\',\'' + attrName + '\',\'' + attrPhone + '\',\'' + attrNote + '\')">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>' +
          '</button>' +
          '<button class="btn-icon btn-icon-danger" style="width:28px;height:28px" onclick="event.stopPropagation();deleteCustomer(\'' + c.id + '\')">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

// ===================== QARZ BOSHQARUVI =====================
var currentDebtTab = 'add';

function openDebtManageSheet(customerId, customerName, currentDebt) {
  document.getElementById('debt-customer-id').value = customerId;
  document.getElementById('debt-current-balance').value = currentDebt;
  document.getElementById('debt-manage-title').textContent = customerName;
  document.getElementById('debt-amount-input').value = '';
  document.getElementById('debt-note-input').value = '';
  // 3 holat: qarz (qizil) / toza (yashil) / biz qarzmiz-kredit (ko'k)
  var infoColor = currentDebt > 0 ? 'var(--danger)' : (currentDebt < 0 ? 'var(--accent)' : 'var(--success)');
  var infoBg    = currentDebt > 0 ? 'var(--danger-light)' : (currentDebt < 0 ? 'var(--accent-light)' : 'var(--success-light)');
  var infoLabel = currentDebt > 0 ? t('debt_amount_zero_label') : (currentDebt < 0 ? t('customer_credit_full') : t('debt_amount_zero_label'));
  document.getElementById('debt-current-info').innerHTML =
    '<div style="background:' + infoBg + ';border-radius:var(--radius-md);padding:12px 14px">' +
      '<div style="font-size:.65rem;font-weight:700;color:' + infoColor + ';text-transform:uppercase;margin-bottom:4px">' + infoLabel + '</div>' +
      '<div style="font-size:1.4rem;font-weight:800;color:' + infoColor + ';font-family:JetBrains Mono,monospace">' + fmt(Math.abs(currentDebt)) + " so'm</div>" +
    '</div>';
  debtRequestId = newRequestId();
  switchDebtTab('add');
  showSheet('debt-manage-sheet');
}

function switchDebtTab(tab) {
  currentDebtTab = tab;
  ['add','reduce','zero'].forEach(function(t) {
    var el = document.getElementById('debt-tab-' + t);
    if (el) { el.style.background=''; el.style.color=''; el.style.borderColor=''; }
  });
  var active = document.getElementById('debt-tab-' + tab);
  if (active) { active.style.background='var(--accent-light)'; active.style.color='var(--accent)'; active.style.borderColor='var(--accent)'; }
  var ag = document.getElementById('debt-amount-group');
  var al = document.getElementById('debt-amount-label');
  var sb = document.getElementById('debt-save-btn');
  if (tab === 'zero') {
    if (ag) ag.style.display = 'none';
    if (sb) { sb.textContent = "✓ Qarzni nolga o'tkazish"; sb.className = 'btn btn-success btn-full'; sb.style.height='48px'; }
  } else {
    if (ag) ag.style.display = '';
    if (tab === 'add') {
      if (al) al.textContent = "QO'SHILADIGAN QARZ (SO'M)";
      if (sb) { sb.textContent = "+ Qarz qo'shish"; sb.className = 'btn btn-primary btn-full'; sb.style.height='48px'; }
    } else {
      if (al) al.textContent = "KAMAYTIRILAYOTGAN SUMMA (SO'M)";
      if (sb) { sb.textContent = "− Qarzni kamaytirish"; sb.className = 'btn btn-success btn-full'; sb.style.height='48px'; }
    }
  }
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
    actionText = "Qarz -" + fmt(amount) + " so'm kamaydi";
  } else {
    actionText = t('debt_zero_btn');
  }

  var btn = btnStart('debt-save-btn', t('saving'));
  if (!btn) return;
  try {
    // Qarz va tarix yozuvi bazada BITTA amalda saqlanadi
    var kind = currentDebtTab === 'add' ? 'add' : (currentDebtTab === 'zero' ? 'zero' : 'reduce');
    var dRes = must(await db.rpc('record_payment', {
      p_customer_id: customerId, p_kind: kind, p_amount: kind === 'zero' ? null : amount,
      p_note: note || actionText, p_request_id: debtRequestId
    }));
    debtRequestId = newRequestId();
    var currentBalance = Number(dRes.data.old_balance) || 0;
    var newBalance = Number(dRes.data.new_balance) || 0;

    // Telegram xabar
    var custRes = await db.from('customers').select('full_name,phone').eq('id', customerId).single();
    var custName = (custRes.data && custRes.data.full_name) || '—';
    var emoji = currentDebtTab === 'add' ? '🔴' : (currentDebtTab === 'zero' ? '✅' : '🟡');
    sendTelegramMessage(
      emoji + ' <b>' + t('tg_debt_changed') + '</b>\n\n' +
      '👤 <b>Mijoz:</b> ' + tgEscape(custName) + '\n' +
      '💸 <b>' + t('tg_prev') + ':</b> ' + fmt(currentBalance) + ' ' + t('som') + '\n' +
      (currentDebtTab !== 'zero' ? '📊 <b>' + t('tg_change') + ':</b> ' + (currentDebtTab === 'add' ? '+' : '-') + fmt(amount) + " so'm\n" : '') +
      '💰 <b>' + t('tg_new_debt') + ':</b> ' + fmt(newBalance) + ' ' + t('som') + '\n' +
      (note ? '📝 <b>' + t('tg_note') + ':</b> ' + tgEscape(note) + '\n' : '') +
      '👨‍💼 <b>' + t('tg_admin') + ':</b> ' + tgEscape(currentAdmin.full_name || '—') + '\n' +
      '📅 <b>Sana:</b> ' + fmtDate(new Date().toISOString()) + '\n\n' +
      '<i>Nina Spiska tizimi</i>'
    );

    hideSheet('debt-manage-sheet');
    showToast(actionText);
    loadCustomers();
  } catch(e) { showToast(t('err_generic') + ': ' + errText(e), 'error'); }
  finally { btnEnd(btn); }
}

