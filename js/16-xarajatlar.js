// ===================== XARAJATLAR =====================
var currentExpensePeriod = 'month';
var _expSearchQuery = '';

// ── KATEGORIYA CHIP TIZIMI ─────────────────────────
var EXP_DEFAULT_CATS = ['Material','Transport','Maosh','Kommunal','Ijara','Boshqa'];
var _expSelectedCat = '';

function expGetAllCats() {
  var custom = [];
  try { custom = JSON.parse(localStorage.getItem('nina_exp_cats') || '[]'); } catch(e) {}
  var all = EXP_DEFAULT_CATS.slice();
  custom.forEach(function(c) { if (all.indexOf(c) < 0) all.push(c); });
  return all;
}

function expSaveCustomCat(cat) {
  if (!cat || EXP_DEFAULT_CATS.indexOf(cat) >= 0) return;
  var custom = [];
  try { custom = JSON.parse(localStorage.getItem('nina_exp_cats') || '[]'); } catch(e) {}
  if (custom.indexOf(cat) < 0) { custom.push(cat); localStorage.setItem('nina_exp_cats', JSON.stringify(custom)); }
}

function renderExpCatChips(selectedCat) {
  _expSelectedCat = selectedCat || '';
  var cats = expGetAllCats();
  var el = document.getElementById('exp-cat-chips');
  if (!el) return;
  el.innerHTML = cats.map(function(c) {
    var isActive = c === _expSelectedCat;
    return '<button type="button" onclick="selectExpCat(\'' + c.replace(/'/g, "\\'") + '\')" style="' +
      'padding:5px 12px;border-radius:20px;font-size:.75rem;font-weight:700;cursor:pointer;white-space:nowrap;' +
      'border:1.5px solid ' + (isActive ? 'var(--accent)' : 'var(--border)') + ';' +
      'background:' + (isActive ? 'var(--accent)' : 'var(--bg-tertiary)') + ';' +
      'color:' + (isActive ? '#fff' : 'var(--text-secondary)') + ';transition:all .15s">' + c + '</button>';
  }).join('');
}

function selectExpCat(cat) {
  _expSelectedCat = cat;
  var inp = document.getElementById('expense-category-input');
  if (inp) inp.value = cat;
  renderExpCatChips(cat);
}

function onExpCatInput(val) {
  _expSelectedCat = val.trim();
  renderExpCatChips(_expSelectedCat);
  var inp = document.getElementById('expense-category-input');
  if (inp) inp.value = val;
}

// ── PERIOD FILTER ──────────────────────────────────
function filterExpenses(btn, period) {
  currentExpensePeriod = period;
  document.querySelectorAll('#page-expenses .filter-tab').forEach(function(b){ b.classList.remove('active'); });
  btn.classList.add('active');
  var customEl = document.getElementById('exp-custom-dates');
  if (customEl) customEl.style.display = period === 'custom' ? 'flex' : 'none';
  if (period !== 'custom') loadExpenses();
}

function expGetDateRange() {
  var now = new Date();
  var from = null, to = null;
  if (currentExpensePeriod === 'month') {
    from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  } else if (currentExpensePeriod === 'week') {
    var d7 = new Date(now); d7.setDate(d7.getDate() - 7);
    from = d7.toISOString();
  } else if (currentExpensePeriod === 'custom') {
    var f = document.getElementById('exp-date-from');
    var t2 = document.getElementById('exp-date-to');
    if (f && f.value) from = new Date(f.value).toISOString();
    if (t2 && t2.value) to = new Date(t2.value + 'T23:59:59').toISOString();
  }
  return { from: from, to: to };
}

// ── QIDIRUV ─────────────────────────────────────────
function filterExpensesList(q) {
  _expSearchQuery = (q || '').toLowerCase().trim();
  _renderExpensesList(window._expCachedList || []);
}

// ── ASOSIY YUKLASH ───────────────────────────────────
// ── YAGONA HISOBLASH YORDAMCHI ────────────────────────
// Statistika va Xarajatlar sahifasi uchun bir xil mantig'
function _calcExpTotals(list) {
  var totalSum = 0, totalUsd = 0;
  list.forEach(function(e) {
    // amount_sum — har doim so'mdagi qiymat (UZS yoki USD konvertatsiya)
    // Bu Statistika bilan bir xil hisoblash usuli
    totalSum += e.amount_sum || (e.currency === 'sum' || e.currency === 'uzs' ? (e.amount || 0) : 0);
    if (e.currency === 'usd') totalUsd += e.amount || 0;
  });
  var avg = list.length > 0 ? Math.round(totalSum / list.length) : 0;
  return { totalSum: totalSum, totalUsd: totalUsd, avg: avg };
}

async function loadExpenses() {
  var el = document.getElementById('expenses-list');
  if (!el) return;
  showLoading(el);

  // Grafik va breakdown ni ham loading qilamiz
  var chartEl = document.getElementById('exp-monthly-chart');
  var catEl   = document.getElementById('exp-cat-breakdown');
  if (chartEl) chartEl.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;width:100%;color:var(--text-muted);font-size:.82rem">' + t('loading') + '</div>';
  if (catEl)   catEl.innerHTML   = '<div style="text-align:center;padding:16px;color:var(--text-muted);font-size:.82rem">' + t('loading') + '</div>';

  try {
    var range = expGetDateRange();
    // expenses jadvalida admins ga bir nechta FK bo'lishi mumkin (admin_id, updated_by).
    // Shuning uchun join ishlatmaymiz — select('*') bilan admin_id ni olamiz, nom alohida yuklaymiz.
    var q = db.from('expenses').select('*').order('created_at', {ascending: false});
    if (range.from) q = q.gte('created_at', range.from);
    if (range.to)   q = q.lte('created_at', range.to);
    var res = await q;

    // Xato tekshiruvi
    if (res.error) throw res.error;

    var list = res.data || [];

    // Admin nomlarini alohida yuklaymiz (join ishlatmasdan — ambiguous FK muammosi)
    var adminIds = [];
    list.forEach(function(e) {
      if (e.admin_id && adminIds.indexOf(e.admin_id) < 0) adminIds.push(e.admin_id);
    });
    var adminMap = {};
    if (adminIds.length > 0) {
      var ar = await db.from('admins_public').select('id,full_name').in('id', adminIds);
      if (!ar.error && ar.data) {
        ar.data.forEach(function(a) { adminMap[a.id] = a.full_name || '—'; });
      }
    }
    // Har bir expense ga admin nomini qo'shamiz
    list = list.map(function(e) {
      return Object.assign({}, e, { _adminName: adminMap[e.admin_id] || '—' });
    });

    // Cache — keyingi filter/sort/qidiruv uchun
    window._expCachedList = list;

    // ── STAT KARTALAR — Statistika bilan bir xil hisoblash ──
    var totals = _calcExpTotals(list);

    _setEl('exp-stat-sum',   fmt(totals.totalSum));
    _setEl('exp-stat-usd',   '$' + totals.totalUsd.toFixed(2));
    _setEl('exp-stat-count', list.length);
    _setEl('exp-stat-avg',   fmt(totals.avg));

    // ── OYLIK GRAFIK ──────────────────────────────
    _renderExpMonthlyChart(list);

    // ── KATEGORIYA BREAKDOWN ──────────────────────
    _renderExpCatBreakdown(list, totals.totalSum);

    // ── RO'YXAT ───────────────────────────────────
    _renderExpensesList(list);

  } catch(err) {
    console.error('loadExpenses xato:', err);
    if (el) el.innerHTML = '<div class="empty-state"><div class="empty-text">' + t('err_generic') + ': ' + (err.message || err) + '</div></div>';
  }
}

// ── OYLIK GRAFIK ─────────────────────────────────────
function _renderExpMonthlyChart(list) {
  var chartEl = document.getElementById('exp-monthly-chart');
  if (!chartEl) return;

  var now = new Date();
  var months = [];
  for (var i = 5; i >= 0; i--) {
    var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      label: d.toLocaleDateString('uz-UZ', {month:'short'}),
      from:  new Date(d.getFullYear(), d.getMonth(), 1),
      to:    new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59),
      val:   0
    });
  }

  list.forEach(function(e) {
    var d = new Date(e.created_at);
    // _calcExpTotals bilan bir xil hisoblash: amount_sum ustunlik, fallback amount (UZS)
    var val = e.amount_sum || (e.currency === 'sum' || e.currency === 'uzs' ? (e.amount || 0) : 0);
    months.forEach(function(m) {
      if (d >= m.from && d <= m.to) m.val += val;
    });
  });

  var maxVal = Math.max.apply(null, months.map(function(m){ return m.val; })) || 1;
  var isCurrentMonth = function(i){ return i === 5; };

  chartEl.innerHTML = months.map(function(m, i) {
    var h = Math.max((m.val / maxVal) * 100, m.val > 0 ? 6 : 0);
    var displayVal = m.val > 0 ? (fmt(Math.round(m.val / 1000)) + 'K') : '';
    return '<div class="bar-wrap">' +
      '<div class="bar-val" style="color:var(--danger);font-size:.6rem">' + displayVal + '</div>' +
      '<div style="flex:1;display:flex;align-items:flex-end;width:100%">' +
        '<div class="bar" style="height:' + h + '%;background:' + (isCurrentMonth(i) ? '#EF4444' : 'rgba(239,68,68,.2)') + '">' +
          '<span class="bar-label">' + m.label + '</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

// ── KATEGORIYA BREAKDOWN ─────────────────────────────
function _renderExpCatBreakdown(list, totalSum) {
  var catEl = document.getElementById('exp-cat-breakdown');
  if (!catEl) return;

  if (!list.length) {
    catEl.innerHTML = '<div style="text-align:center;padding:12px;color:var(--text-muted);font-size:.82rem">' + t('no_data') + '</div>';
    return;
  }

  // Kategoriya bo'yicha guruh
  var cats = {};
  list.forEach(function(e) {
    var cat = e.category || 'Boshqa';
    // _calcExpTotals bilan bir xil hisoblash
    var val = e.amount_sum || (e.currency === 'sum' || e.currency === 'uzs' ? (e.amount || 0) : 0);
    if (!cats[cat]) cats[cat] = { sum: 0, count: 0 };
    cats[cat].sum   += val;
    cats[cat].count += 1;
  });

  var catList = Object.keys(cats).map(function(c) {
    return { name: c, sum: cats[c].sum, count: cats[c].count };
  }).sort(function(a, b){ return b.sum - a.sum; });

  var catColors = ['#EF4444','#F97316','#F59E0B','#10B981','#3B82F6','#8B5CF6','#EC4899','#14B8A6','#64748B'];
  var maxCat = catList[0] ? catList[0].sum : 1;

  catEl.innerHTML = catList.map(function(c, i) {
    var pct    = totalSum > 0 ? Math.round((c.sum / totalSum) * 100) : 0;
    var barPct = maxCat  > 0 ? Math.round((c.sum / maxCat)   * 100) : 0;
    var col    = catColors[i % catColors.length];
    return '<div style="margin-bottom:12px">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px">' +
        '<div style="display:flex;align-items:center;gap:8px">' +
          '<div style="width:10px;height:10px;border-radius:50%;background:' + col + ';flex-shrink:0"></div>' +
          '<span style="font-size:.85rem;font-weight:600">' + c.name + '</span>' +
          '<span style="font-size:.68rem;color:var(--text-muted);background:var(--bg-tertiary);padding:1px 6px;border-radius:8px">' + c.count + ' ta</span>' +
        '</div>' +
        '<div style="text-align:right">' +
          '<span style="font-size:.82rem;font-weight:700;color:' + col + ';font-family:JetBrains Mono,monospace">' + fmt(c.sum) + " so'm</span>" +
          '<span style="font-size:.68rem;color:var(--text-muted);margin-left:5px">' + pct + '%</span>' +
        '</div>' +
      '</div>' +
      '<div style="height:5px;background:var(--bg-tertiary);border-radius:3px;overflow:hidden">' +
        '<div style="height:100%;width:' + barPct + '%;background:' + col + ';border-radius:3px;transition:width .6s cubic-bezier(.22,1,.36,1)"></div>' +
      '</div>' +
    '</div>';
  }).join('');
}

// ── RO'YXAT RENDER ────────────────────────────────────
function _renderExpensesList(list) {
  var el = document.getElementById('expenses-list');
  if (!el) return;

  // Qidiruv filtri
  var filtered = list;
  if (_expSearchQuery) {
    filtered = list.filter(function(e) {
      var cat  = (e.category || '').toLowerCase();
      var note = (e.note || '').toLowerCase();
      return cat.indexOf(_expSearchQuery) >= 0 || note.indexOf(_expSearchQuery) >= 0;
    });
  }

  // Sort
  var sortEl = document.getElementById('exp-sort');
  var sort   = sortEl ? sortEl.value : 'newest';
  filtered = filtered.slice().sort(function(a, b) {
    if (sort === 'oldest')  return new Date(a.created_at) - new Date(b.created_at);
    if (sort === 'highest') {
      var va = a.currency === 'usd' ? (a.amount_sum || 0) : (a.amount || 0);
      var vb = b.currency === 'usd' ? (b.amount_sum || 0) : (b.amount || 0);
      return vb - va;
    }
    if (sort === 'lowest') {
      var va2 = a.currency === 'usd' ? (a.amount_sum || 0) : (a.amount || 0);
      var vb2 = b.currency === 'usd' ? (b.amount_sum || 0) : (b.amount || 0);
      return va2 - vb2;
    }
    // newest (default)
    return new Date(b.created_at) - new Date(a.created_at);
  });

  if (!filtered.length) {
    el.innerHTML = renderEmpty(
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
      t('exp_empty'), _expSearchQuery ? t('search_no_results') : t('exp_empty_sub')
    );
    return;
  }

  var catColors = {
    'Material':'#F97316','Transport':'#3B82F6','Maosh':'#10B981',
    'Kommunal':'#8B5CF6','Ijara':'#EF4444','Boshqa':'#64748B'
  };

  el.innerHTML = filtered.map(function(e) {
    var catLabel  = e.category || '—';
    var catColor  = catColors[catLabel] || '#64748B';
    var amountStr = e.currency === 'usd'
      ? '$' + (e.amount || 0).toFixed(2) + (e.amount_sum ? ' ≈ ' + fmt(e.amount_sum) + " so'm" : '')
      : fmt(e.amount) + " so'm";
    var adminName = e._adminName || (e.admins && e.admins.full_name) || '—';
    var isEdited  = e.updated_at && e.updated_at !== e.created_at;

    return '<div class="list-item" style="cursor:default;align-items:flex-start;padding:14px 16px">' +
      // Avatar
      '<div style="width:42px;height:42px;border-radius:12px;background:' + catColor + '18;color:' + catColor + ';display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:.8rem;font-weight:800;border:1.5px solid ' + catColor + '28">' +
        catLabel.charAt(0).toUpperCase() +
      '</div>' +
      '<div class="list-item-info" style="gap:3px">' +
        '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' +
          '<span style="font-size:.88rem;font-weight:700">' + catLabel + '</span>' +
          (isEdited ? '<span style="font-size:.6rem;background:var(--warning-light);color:var(--warning);padding:1px 6px;border-radius:8px;font-weight:700">✏️ ' + t('exp_edited_badge') + '</span>' : '') +
        '</div>' +
        (e.note ? '<div style="font-size:.78rem;color:var(--text-secondary)">' + e.note + '</div>' : '') +
        '<div style="font-size:.7rem;color:var(--text-muted);display:flex;align-items:center;gap:4px;margin-top:2px">' +
          '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' +
          fmtDate(e.created_at) + ' · ' + adminName +
        '</div>' +
      '</div>' +
      '<div class="list-item-right" style="gap:5px;align-items:flex-end">' +
        '<div style="font-weight:800;color:var(--danger);font-family:JetBrains Mono,monospace;font-size:.85rem;text-align:right;white-space:nowrap">' + amountStr + '</div>' +
        '<div style="display:flex;gap:4px">' +
          '<button class="btn-icon" style="width:28px;height:28px" onclick="editExpense(\'' + e.id + '\')" title="' + t('exp_edit_btn') + '">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>' +
          '</button>' +
          '<button class="btn-icon btn-icon-danger" style="width:28px;height:28px" onclick="deleteExpense(\'' + e.id + '\')" title="' + t('exp_delete_btn') + '">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function _setEl(id, val) {
  var el = document.getElementById(id);
  if (el) el.textContent = (val === null || val === undefined) ? '—' : val;
}

function getExpCatLabel(cat) { return cat || 'Boshqa'; }

// ── SHEET: YANGI ─────────────────────────────────────
function openExpenseSheet() {
  document.getElementById('expense-edit-id').value = '';
  document.getElementById('expense-category-input').value = '';
  document.getElementById('expense-note').value = '';
  document.getElementById('expense-amount').value = '';
  document.getElementById('expense-rate').value = '';
  document.getElementById('exp-equiv').style.display = 'none';
  document.getElementById('exp-rate-group').style.display = 'none';
  document.getElementById('exp-edit-history').style.display = 'none';
  document.querySelector('input[name="exp-currency"][value="sum"]').checked = true;
  var title = document.getElementById('expense-sheet-title');
  if (title) title.textContent = t('exp_add_btn');
  _expSelectedCat = '';
  renderExpCatChips('');
  showSheet('expense-sheet');
}

// ── SHEET: TAHRIRLASH ────────────────────────────────
async function editExpense(id) {
  try {
    var res = await db.from('expenses')
      .select('*')
      .eq('id', id).single();
    if (res.error) throw res.error;
    var e = res.data;

    // Admin nomini alohida yuklaymiz
    var createdAdminName = '—';
    if (e.admin_id) {
      var ar = await db.from('admins_public').select('full_name').eq('id', e.admin_id).single();
      if (!ar.error && ar.data) createdAdminName = ar.data.full_name || '—';
    }

    document.getElementById('expense-edit-id').value = e.id;
    document.getElementById('expense-category-input').value = e.category || '';
    document.getElementById('expense-note').value   = e.note || '';
    document.getElementById('expense-amount').value = e.amount || '';
    document.getElementById('expense-rate').value   = e.rate || '';

    var cur = e.currency || 'sum';
    document.querySelector('input[name="exp-currency"][value="' + cur + '"]').checked = true;
    document.getElementById('exp-rate-group').style.display = cur === 'usd' ? 'block' : 'none';
    if (cur === 'usd' && e.amount && e.rate) {
      var eq = document.getElementById('exp-equiv');
      eq.style.display = 'block';
      eq.textContent = "So'mdagi ekvivalent: " + fmt(Math.round(e.amount * e.rate)) + " so'm";
    }

    _expSelectedCat = e.category || '';
    renderExpCatChips(_expSelectedCat);

    // Tarix bloki
    var histEl = document.getElementById('exp-edit-history');
    var createdAdmin = createdAdminName;
    var isEdited     = e.updated_at && e.updated_at !== e.created_at;
    histEl.style.display = 'block';
    histEl.innerHTML =
      '<div style="display:flex;flex-direction:column;gap:5px">' +
        '<div style="display:flex;align-items:center;gap:6px">' +
          '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' +
          '<span>' + t('exp_created_by') + ': <b>' + createdAdmin + '</b> — ' + fmtDate(e.created_at) + '</span>' +
        '</div>' +
        (isEdited
          ? '<div style="display:flex;align-items:center;gap:6px;color:var(--warning)">' +
              '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>' +
              '<span>' + t('exp_edited_by') + ': <b>' + t('exp_edited_unknown') + '</b> — ' + fmtDate(e.updated_at) + '</span>' +
            '</div>'
          : '') +
      '</div>';

    var title = document.getElementById('expense-sheet-title');
    if (title) title.textContent = t('exp_edit_title');
    showSheet('expense-sheet');
  } catch(err) {
    showToast(t('exp_load_err') + ': ' + err.message, 'error');
  }
}

function toggleExpCurrency() {
  var isUsd = document.querySelector('input[name="exp-currency"]:checked').value === 'usd';
  document.getElementById('exp-rate-group').style.display = isUsd ? 'block' : 'none';
  if (!isUsd) document.getElementById('exp-equiv').style.display = 'none';
  calcExpEquiv();
}

function calcExpEquiv() {
  var isUsd = document.querySelector('input[name="exp-currency"]:checked').value === 'usd';
  if (!isUsd) return;
  var amount = getRawNumber(document.getElementById('expense-amount')) || 0;
  var rate   = getRawNumber(document.getElementById('expense-rate')) || 0;
  var equivEl = document.getElementById('exp-equiv');
  if (amount > 0 && rate > 0) {
    equivEl.style.display = 'block';
    equivEl.textContent = t('exp_equiv_label') + ': ' + fmt(Math.round(amount * rate)) + " so'm";
  } else {
    equivEl.style.display = 'none';
  }
}

// ── SAQLASH ───────────────────────────────────────────
async function saveExpense() {
  var editId   = document.getElementById('expense-edit-id').value;
  var category = (document.getElementById('expense-category-input').value || '').trim();
  var note     = document.getElementById('expense-note').value.trim();
  var amount   = getRawNumber(document.getElementById('expense-amount'));
  var currency = document.querySelector('input[name="exp-currency"]:checked').value;
  var rate     = getRawNumber(document.getElementById('expense-rate')) || 0;

  if (!category) { showToast(t('exp_cat_err'), 'error'); document.getElementById('expense-category-input').focus(); return; }
  if (!amount || amount <= 0) { showToast(t('payment_amount_err'), 'error'); return; }
  if (currency === 'usd' && !rate) { showToast(t('exp_rate_err'), 'error'); return; }

  expSaveCustomCat(category);

  var btn = btnStart('expense-save-btn', t('saving'));
  if (!btn) return;

  try {
    var data = {
      category:   category,
      note:       note || null,
      amount:     amount,
      currency:   currency,
      amount_sum: currency === 'usd' ? Math.round(amount * rate) : amount,
      rate:       currency === 'usd' ? rate : null
    };

    var isEdit   = !!editId;
    var amtStr   = currency === 'usd'
      ? '$' + amount.toFixed(2) + ' ≈ ' + fmt(Math.round(amount * rate)) + ' ' + t('som')
      : fmt(amount) + ' ' + t('som');

    if (isEdit) {
      data.updated_at = new Date().toISOString();
      data.updated_by = currentAdmin.id;
      var res = await db.from('expenses').update(data).eq('id', editId);
      if (res.error) throw res.error;
      showToast(t('exp_updated'));
      sendTelegramMessage(
        '✏️ <b>' + t('exp_tg_edited') + '</b>\n\n' +
        '📂 <b>' + t('tg_category') + ':</b> ' + tgEscape(category) + '\n' +
        (note ? '📝 <b>' + t('tg_note') + ':</b> ' + tgEscape(note) + '\n' : '') +
        '💰 <b>' + t('tg_amount') + ':</b> ' + amtStr + '\n' +
        '👨‍💼 <b>' + t('tg_admin') + ':</b> ' + tgEscape(currentAdmin.full_name || '—') + '\n' +
        '📅 <b>' + t('tg_date') + ':</b> ' + fmtDate(new Date().toISOString()) + '\n\n' +
        '<i>' + t('tg_system') + '</i>'
      );
    } else {
      data.admin_id = currentAdmin.id;
      var res2 = await db.from('expenses').insert(data);
      if (res2.error) throw res2.error;
      showToast(t('exp_saved'));
      sendTelegramMessage(
        '💸 <b>' + t('exp_tg_new') + '</b>\n\n' +
        '📂 <b>' + t('tg_category') + ':</b> ' + tgEscape(category) + '\n' +
        (note ? '📝 <b>' + t('tg_note') + ':</b> ' + tgEscape(note) + '\n' : '') +
        '💰 <b>' + t('tg_amount') + ':</b> ' + amtStr + '\n' +
        '👨‍💼 <b>' + t('tg_admin') + ':</b> ' + tgEscape(currentAdmin.full_name || '—') + '\n' +
        '📅 <b>' + t('tg_date') + ':</b> ' + fmtDate(new Date().toISOString()) + '\n\n' +
        '<i>' + t('tg_system') + '</i>'
      );
    }

    hideSheet('expense-sheet');
    // Xarajatlar sahifasini yangilaymiz
    loadExpenses();
    // Agar Statistika sahifasi ochiq bo'lsa, uni ham yangilaymiz
    if (currentStatsSub === 'expenses') loadStatsExpenses();
  } catch(e) {
    showToast(e.message, 'error');
  } finally {
    btnEnd(btn);
  }
}

// ── O'CHIRISH ─────────────────────────────────────────
async function deleteExpense(id) {
  var ok = await showConfirm(
    t('exp_delete_confirm_title'),
    t('exp_delete_confirm_msg'),
    t('exp_delete_confirm_btn')
  );
  if (!ok) return;
  soundDelete(); hapticWarning();
  try {
    var res = await db.from('expenses').delete().eq('id', id);
    if (res.error) throw res.error;
    showToast(t('exp_deleted'));
    // Cache dan ham olib tashlaymiz — reload qilmasdan
    if (window._expCachedList) {
      window._expCachedList = window._expCachedList.filter(function(e){ return String(e.id) !== String(id); });
      _renderExpensesList(window._expCachedList);
      // Stat kartalarni qayta hisoblash — yagona _calcExpTotals orqali
      var totals2 = _calcExpTotals(window._expCachedList);
      _setEl('exp-stat-sum',   fmt(totals2.totalSum));
      _setEl('exp-stat-usd',   '$' + totals2.totalUsd.toFixed(2));
      _setEl('exp-stat-count', window._expCachedList.length);
      _setEl('exp-stat-avg',   fmt(totals2.avg));
      _renderExpMonthlyChart(window._expCachedList);
      _renderExpCatBreakdown(window._expCachedList, totals2.totalSum);
      // Agar Statistika sahifasi Xarajatlar bo'limida ochiq bo'lsa — uni ham yangilaymiz
      if (currentStatsSub === 'expenses') loadStatsExpenses();
    }
  } catch(e) {
    showToast(t('exp_delete_err') + ': ' + e.message, 'error');
  }
}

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
    remainStr = '$' + remainUsd.toFixed(2) + ' ≈ ' + fmt(remain) + " so'm";
  } else if (remain > 0) {
    remainStr = fmt(remain) + " so'm";
  } else {
    remainStr = "0 so'm";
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
    var debtsRes = await db.from('our_debts')
      .select('*')
      .order('created_at', { ascending: false });

    var txnsRes = await db.from('debt_transactions')
      .select('debt_id, type, amount, currency, amount_sum');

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
          ? '$' + Number(debt.amount).toFixed(2) + ' ≈ ' + fmt(ds) + " so'm"
          : fmt(ds) + " so'm";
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
      var amountText = hasDebt ? bal.remainStr : (fmt(0) + " so'm");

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

