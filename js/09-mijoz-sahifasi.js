// ===================== MIJOZ DETAIL =====================
async function loadCustomerDetail(customerId) {
  document.querySelectorAll('.page').forEach(function(p) { p.classList.remove('active'); });
  document.getElementById('page-customer-detail').classList.add('active');
  document.getElementById('page-title').textContent = t('page_customer_detail');

  var el = document.getElementById('customer-detail-content');
  el.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

  try {
    var results = await Promise.all([
      db.from('customers').select('*').eq('id', customerId).single(),
      db.from('spiska').select('*').eq('customer_id', customerId).order('created_at', {ascending:false}),
      db.from('customer_debts').select('*').eq('customer_id', customerId).maybeSingle(),
      db.from('payments').select('*').eq('customer_id', customerId).order('created_at', {ascending:false}).limit(10),
      // MUHIM: haqiqiy "jami xarid" spiska.total_amount emas, balki
      // spiska_items yig'indisidan RPC orqali olinadi — chunki ba'zi eski
      // yozuvlarda total_amount ichiga extra_debt ham qo'shib yuborilgan edi.
      db.rpc('rpc_customer_total_spent', { p_customer_id: customerId }),
    ]);
    var c = results[0].data;
    var spiskalar = results[1].data || [];
    var debt = (results[2].data && results[2].data.balance) || 0;
    var payments = results[3].data || [];
    var correctTotalSpent = Number(results[4].data) || 0;

    renderCustomerDetail(c, spiskalar, debt, payments, correctTotalSpent);
  } catch(e) {
    el.innerHTML = '<div class="empty-state"><div class="empty-text">' + t("err_generic") + ': ' + e.message + '</div></div>';
  }
}

function renderCustomerDetail(c, spiskalar, debt, payments, correctTotalSpent) {
  var el = document.getElementById('customer-detail-content');
  var color = randomColor(c.full_name);
  var ini = initials(c.full_name);

  var totalOrders = spiskalar.length;
  var closedOrders = spiskalar.filter(function(s){ return s.status === 'closed'; }).length;
  // MUHIM: totalSpent endi loadCustomerDetail'dan RPC orqali kelgan aniq
  // qiymat (spiska.total_amount emas — ba'zi eski yozuvlarda extra_debt
  // qo'shib yuborilgan bo'lishi mumkin edi).
  var totalSpent = Number(correctTotalSpent) || 0;

  // Qarz bloki — 3 holat:
  //  debt > 0  -> mijoz bizga qarzdor (qizil, to'lov qabul qilish tugmasi)
  //  debt < 0  -> biz mijozga qarzdormiz / ortiqcha to'lov (ko'k, hisobni
  //               boshqarish tugmasi — masalan naqd qaytarib berilganda)
  //  debt === 0 -> hisob toza (yashil)
  var debtHtml = debt > 0
    ? '<div class="customer-debt-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
          '<div style="font-size:.75rem;font-weight:700;color:var(--danger);text-transform:uppercase;letter-spacing:.05em">' + t('customer_debt_title') + '</div>' +
          '<button class="btn btn-primary btn-sm" style="height:44px;padding:0 16px" onclick="openPaymentSheet(\'' + c.id + '\',\'' + c.full_name.replace(/'/g,"\\'") + '\',' + debt + ')">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>' +
            ' ' + t('customer_pay_btn') +
          '</button>' +
        '</div>' +
        '<div style="font-size:1.6rem;font-weight:800;color:var(--danger);font-family:JetBrains Mono,monospace">' + fmt(debt) + " so'm</div>" +
      '</div>'
    : debt < 0
    ? '<div class="customer-debt-card credit">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
          '<div style="font-size:.75rem;font-weight:700;color:var(--accent);text-transform:uppercase;letter-spacing:.05em">🔵 ' + t('customer_credit_full') + '</div>' +
          '<button class="btn btn-primary btn-sm" onclick="openDebtManageSheet(\'' + c.id + '\',\'' + c.full_name.replace(/'/g,"\\'") + '\',' + debt + ')">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>' +
            ' Boshqarish' +
          '</button>' +
        '</div>' +
        '<div style="font-size:1.6rem;font-weight:800;color:var(--accent);font-family:JetBrains Mono,monospace">' + fmt(Math.abs(debt)) + " so'm</div>" +
        '<div style="font-size:.72rem;color:var(--accent);opacity:.85;margin-top:2px">' + t('customer_credit_sub') + '</div>' +
      '</div>'
    : '<div class="customer-debt-card paid">' +
        '<div style="display:flex;align-items:center;gap:8px">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color:var(--success)"><polyline points="20 6 9 17 4 12"/></svg>' +
          '<span style="font-weight:700;color:var(--success)">' + t('customer_no_debt') + '</span>' +
        '</div>' +
      '</div>';

  // Spiskalar ro'yxati
  var spiskalarHtml = spiskalar.length
    ? spiskalar.slice(0, 5).map(function(s) {
        return '<div class="list-item" onclick="loadSpiskaDetail(\'' + s.id + '\')" style="margin-bottom:6px">' +
          '<div class="list-item-avatar ' + (s.status==='open'?'':'green') + '">' +
            (s.status==='open'
              ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>'
              : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>') +
          '</div>' +
          '<div class="list-item-info">' +
            '<div class="list-item-title">' + fmtDateShort(s.created_at) + '</div>' +
            '<div class="list-item-subtitle">' + (s.status==='open' ? t('badge_open') : t('badge_closed')) + '</div>' +
          '</div>' +
          '<div class="list-item-amount">' + fmt(s.total_amount) + " so'm</div>" +
        '</div>';
      }).join('')
    : '<div style="text-align:center;padding:16px;color:var(--text-muted);font-size:.82rem">' + t('spiska_empty_title') + '</div>';

  // To'lovlar tarixi
  var paymentsHtml = payments.length
    ? payments.map(function(p) {
        var pAmount = Number(p.amount) || 0;
        var pDate   = p.created_at;
        var pNote   = p.note || '';
        var pId     = p.id;
        var isDebtAdd = pAmount < 0; // manfiy summa = qo'lda "qarz qo'shildi" yozuvi, haqiqiy to'lov emas
        // balance_after — eski (bu ustun qo'shilishidan oldingi) yozuvlarda bo'lmasligi mumkin
        var hasBalAfter = (p.balance_after !== null && p.balance_after !== undefined);
        var balAfterArg = hasBalAfter ? p.balance_after : 'null';
        // Cheka uzatish uchun ma'lumotlar (attribute escape qilingan)
        var attrName = attrEscape(c.full_name);
        var attrPhone = attrEscape(c.phone || '');
        var attrNote = attrEscape(pNote);
        var rowColor = isDebtAdd ? 'var(--warning)' : 'var(--success)';
        var rowLabel = isDebtAdd
          ? (t('receipt_status_debt') + ': ' + fmt(Math.abs(pAmount)) + " so'm")
          : ('+ ' + fmt(pAmount) + " so'm");
        return '<div onclick="openReceiptSheet(\'' + pId + '\',' + pAmount + ',\'' + pDate + '\',\'' + attrName + '\',\'' + attrPhone + '\',\'' + attrNote + '\',' + balAfterArg + ')" style="display:flex;justify-content:space-between;align-items:center;padding:10px 8px;border-bottom:1px solid var(--border);cursor:pointer;border-radius:8px;transition:background .15s" onmouseover="this.style.background=\'var(--bg-tertiary)\'" onmouseout="this.style.background=\'transparent\'">' +
          '<div>' +
            '<div style="font-size:.85rem;font-weight:600;color:' + rowColor + '">' + rowLabel + '</div>' +
            '<div style="font-size:.72rem;color:var(--text-muted)">' + fmtDate(pDate) + (pNote ? ' · ' + htmlEscape(pNote) : '') + '</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:8px">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--text-muted);opacity:.6"><polyline points="9 18 15 12 9 6"/></svg>' +
          '</div>' +
        '</div>';
      }).join('')
    : '<div style="text-align:center;padding:12px;color:var(--text-muted);font-size:.82rem">' + t('cust_detail_no_payments') + '</div>';

  el.innerHTML =
    '<button class="back-btn" onclick="navigate(\'customers\')">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>' +
      ' ' + t('spiska_back') +
    '</button>' +

    // Avatar + ism
    '<div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">' +
      '<div style="width:56px;height:56px;border-radius:18px;background:' + color + '20;color:' + color + ';display:flex;align-items:center;justify-content:center;font-size:1.2rem;font-weight:800;flex-shrink:0">' + ini + '</div>' +
      '<div>' +
        '<div style="font-size:1.2rem;font-weight:800;letter-spacing:-.02em">' + c.full_name + '</div>' +
        '<div style="font-size:.82rem;color:var(--text-muted)">' + (c.phone || '—') + '</div>' +
      '</div>' +
      '<button class="btn-icon" style="margin-left:auto" onclick="openCustomerSheet(\'' + c.id + '\',\'' + c.full_name.replace(/'/g,"\\'") + '\',\'' + (c.phone||'') + '\',\'' + (c.note||'') + '\')">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>' +
      '</button>' +
    '</div>' +

    // Statistika
    '<div class="stats-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:16px">' +
      '<div class="stat-card" style="padding:12px">' +
        '<div class="stat-label">' + t('spiska_all') + '</div>' +
        '<div class="stat-value" style="font-size:1.4rem">' + totalOrders + '</div>' +
        '<div class="stat-trend">' + t('page_spiska_detail') + '</div>' +
      '</div>' +
      '<div class="stat-card" style="padding:12px">' +
        '<div class="stat-label">' + t('spiska_closed') + '</div>' +
        '<div class="stat-value" style="font-size:1.4rem">' + closedOrders + '</div>' +
        '<div class="stat-trend">' + t('nav_spiska') + '</div>' +
      '</div>' +
      '<div class="stat-card" style="padding:12px">' +
        '<div class="stat-label">' + t('stats_revenue') + '</div>' +
        '<div class="stat-value" style="font-size:.9rem;color:var(--accent)">' + fmt(totalSpent) + '</div>' +
        '<div class="stat-trend">' + t('som') + '</div>' +
      '</div>' +
    '</div>' +

    // Qarz
    debtHtml +

    // Spiskalar
    '<div class="section-label">' + t('dash_recent') + '</div>' +
    '<div style="margin-bottom:16px">' + spiskalarHtml + '</div>' +

    // To'lovlar
    '<div class="section-label">' + t('cust_detail_payments') + ' ' + t('sidebar_history') + '</div>' +
    '<div class="card">' + paymentsHtml + '</div>' +

    // O'chirish ro'yxatda emas, shu yerda: adashib bosilmasin
    '<button class="btn btn-ghost btn-full" style="margin-top:24px;height:46px;color:var(--danger)" onclick="deleteCustomer(\'' + c.id + '\')">' + t('customer_delete_btn') + '</button>';
}

// ===================== QARZ TO'LOV =====================
// To'lov usuli: naqd yoki karta. Izohning boshiga yoziladi.
var paymentMethod = '';
function setPaymentMethod(m) {
  paymentMethod = m;
  document.querySelectorAll('#payment-method button').forEach(function(b) { b.className = b.dataset.usul === m ? 'on' : ''; b.setAttribute('aria-pressed', b.dataset.usul === m); });
}
function openPaymentSheet(customerId, customerName, currentDebt) {
  payRequestId = newRequestId();
  document.getElementById('payment-customer-id').value = customerId;
  document.getElementById('payment-sheet-title').textContent = customerName + ': ' + t('customer_pay_btn');
  document.getElementById('payment-amount').value = '';
  document.getElementById('payment-note').value = '';
  document.getElementById('payment-note').placeholder = t('payment_note_ph2');
  setPaymentMethod('');
  document.querySelector('[data-usul="Naqd"]').textContent = t('pay_cash');
  document.querySelector('[data-usul="Karta"]').textContent = t('pay_card');

  // Qarz info
  document.getElementById('payment-debt-info').innerHTML =
    '<div class="customer-debt-card">' +
      '<div style="font-size:.72rem;font-weight:700;color:var(--danger);margin-bottom:4px">' + t('debt_amount_zero_label') + '</div>' +
      '<div style="font-size:1.4rem;font-weight:800;color:var(--danger);font-family:JetBrains Mono,monospace">' + fmt(currentDebt) + " so'm</div>" +
    '</div>';

  // Tezkor tugmalar
  var quickAmounts = [
    Math.round(currentDebt * 0.25),
    Math.round(currentDebt * 0.5),
    currentDebt
  ].filter(function(a){ return a > 0; });

  document.getElementById('pay-quick-btns').innerHTML =
    quickAmounts.map(function(a) {
      return '<button class="pay-quick-btn" onclick="var _pi=document.getElementById(\'payment-amount\');_pi.value=' + a + ';_pi.dataset.rawValue=\'' + a + '\'">' +
        (a === currentDebt ? t('pay_all') : fmt(a) + " so'm") +
      '</button>';
    }).join('');

  showSheet('payment-sheet');
}

async function savePayment() {
  var customerId = document.getElementById('payment-customer-id').value;
  var amount = getRawNumber(document.getElementById('payment-amount'));
  var note = document.getElementById('payment-note').value.trim();

  if (!amount || amount <= 0) { showToast(t('payment_amount_err'), 'error'); return; }
  if (!paymentMethod) { showToast(t('payment_method_err'), 'error'); return; }
  note = paymentMethod + (note ? ', ' + note : '');

  var btn = btnStart('payment-save-btn', t('saving'));
  if (!btn) return;
  try {
    // Qarzni kamaytirish va to'lovni yozish bazada BITTA amalda bajariladi
    must(await db.rpc('record_payment', {
      p_customer_id: customerId, p_kind: 'payment', p_amount: amount,
      p_note: note || null, p_request_id: payRequestId
    }));
    payRequestId = newRequestId();

    hideSheet('payment-sheet');
    showToast(t('payment_saved') + ': ' + fmt(amount) + ' ' + t('som'));

    // Telegram xabar
    var custRes = await db.from('customers').select('full_name').eq('id', customerId).single();
    var custName = (custRes.data && custRes.data.full_name) || '—';
    sendTelegramMessage(
      '💵 <b>' + t('tg_payment') + '</b>\n\n' +
      '👤 <b>' + t('tg_client') + ':</b> ' + tgEscape(custName) + "\n" +
      '💰 <b>' + t('tg_amount') + ':</b> ' + fmt(amount) + ' ' + t('som') + '\n' +
      (note ? '📝 <b>' + t('tg_note') + ':</b> ' + tgEscape(note) + '\n' : '') +
      '👨‍💼 <b>' + t('tg_admin') + ':</b> ' + tgEscape(currentAdmin.full_name || '—') + "\n" +
      '📅 <b>' + t('tg_date') + ':</b> ' + fmtDate(new Date().toISOString()) + "\n\n" +
      "<i>Nina Spiska tizimi</i>"
    );

    // Sahifani yangilash
    loadCustomerDetail(customerId);

    // AUDIT
    logAudit('debt', 'payment', custName, {
      entityId: customerId,
      newValue: fmt(amount) + " so'm",
      meta: { note: note || null },
      telegram: false
    });
  } catch(e) {
    showToast(errText(e), 'error');
  } finally { btnEnd(btn); }
}

