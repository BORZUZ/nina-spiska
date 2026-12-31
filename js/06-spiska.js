// ===================== NEW SPISKA =====================
async function openNewSpiskaSheet() {
  // Oyna darrov ochiladi, ro'yxat esa orqa fonda yangilanadi (tanlangan mijoz saqlanib qoladi)
  document.getElementById('new-spiska-note').value = '';
  fillCustomerSelect(allCustomersCache, '');
  showSheet('new-spiska-sheet');
  try {
    await fetchActiveCustomers();
    fillCustomerSelect(allCustomersCache, document.getElementById('new-spiska-customer').value);
  } catch(e) { showToast(errText(e), 'error'); }
}
function fillCustomerSelect(customers, selected) {
  var sel = document.getElementById('new-spiska-customer');
  sel.innerHTML = '<option value="">' + (customers.length ? '— Mijoz tanlang —' : t('loading')) + '</option>' +
    customers.map(function(c) {
      return '<option value="' + c.id + '">' + htmlEscape(c.full_name) + '</option>';
    }).join('');
  sel.value = selected;
  if (sel.selectedIndex < 0) sel.value = '';
}

async function createNewSpiska() {
  var cid = document.getElementById('new-spiska-customer').value;
  var note = document.getElementById('new-spiska-note').value;
  if (!cid) { showToast(t('new_spiska_select_err'), 'error'); return; }
  var btn = btnStart('new-spiska-btn', t('saving'));
  if (!btn) return;
  try {
    var res = await db.from('spiska').insert({
      customer_id: cid, admin_id: currentAdmin.id,
      note: note||null, status: 'open', total_amount: 0
    }).select().single();
    if (res.error) throw res.error;
    hideSheet('new-spiska-sheet');
    showToast(t('spiska_created_toast'));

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
      (note ? '📝 <b>' + t('tg_note') + ':</b> ' + tgEscape(note) + '\n' : '') +
      '\n<i>' + t('tg_system') + '</i>';
    sendTelegramMessage(tgMsg);

    loadSpiskaDetail(res.data.id);
  } catch(e) { showToast(e.message, 'error'); btnEnd(btn); }
  finally { btnEnd(btn); }
}

// ===================== SPISKA DETAIL =====================
async function loadSpiskaDetail(spiskaId) {
  currentSpiskaId = spiskaId;
  document.querySelectorAll('.page').forEach(function(p) { p.classList.remove('active'); });
  document.getElementById('page-spiska-detail').classList.add('active');
  document.querySelectorAll('.nav-item').forEach(function(n) { n.classList.remove('active'); });
  document.querySelectorAll('.sidebar-nav-item').forEach(function(n) { n.classList.remove('active'); });
  document.getElementById('nav-spiska').classList.add('active');
  var sNavSpiska = document.getElementById('snav-spiska');
  if (sNavSpiska) sNavSpiska.classList.add('active');
  document.getElementById('page-title').textContent = 'Spiska';

  // Shu spiskaning o'zi yangilanayotgan bo'lsa, ekran o'chib-yonmaydi
  var el = document.getElementById('spiska-detail-content');
  if (el.dataset.id !== spiskaId) el.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';
  else showLoading(el);

  try {
    var results = await Promise.all([
      db.from('spiska').select('*, customers(*), admins(full_name)').eq('id', spiskaId).single(),
      db.from('spiska_items').select('*').eq('spiska_id', spiskaId).order('created_at'),
      allCategories.length ? null : loadCategories(),
    ]);
    if (currentSpiskaId !== spiskaId) return; // bu orada boshqa spiska ochilgan
    var s = must(results[0]).data;
    s.items = must(results[1]).data;
    // Eski yozuvlarda category_id / product_code bo'sh bo'lishi mumkin — mahsulotdan to'ldiramiz
    await enrichSpiskaItems(s.items);
    // extra_debt maydonini olish (agar jadvalda bo'lsa)
    s.extra_debt = s.extra_debt || 0;
    if (currentSpiskaId !== spiskaId) return;
    renderSpiskaDetail(s);
    el.dataset.id = spiskaId;
  } catch(e) {
    if (currentSpiskaId !== spiskaId) return;
    el.dataset.id = '';
    el.innerHTML = '<div class="empty-state"><div class="empty-text">' + t("err_generic") + '</div></div>';
  }
}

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
// Ilova ichidagi ro'yxat uchun (tema ranglariga mos)
function spiskaCodeChip(item) {
  var c = spiskaItemCode(item);
  if (!c) return '';
  return '<div style="margin:3px 0 1px"><span style="display:inline-block;font-family:JetBrains Mono,monospace;font-size:.7rem;font-weight:600;letter-spacing:.03em;color:var(--text-primary);background:var(--bg-tertiary);border:1px solid var(--border);border-radius:5px;padding:1px 6px">' + htmlEscape(c) + '</span></div>';
}
// Spiska ko'rish (screenshot) oynasi uchun — u doim och rangda
function previewCodeChip(item) {
  var c = spiskaItemCode(item);
  if (!c) return '';
  return '<span style="display:inline-block;margin-top:4px;font-family:monospace;font-size:11.5px;font-weight:600;letter-spacing:.03em;color:#0F172A;background:#F6F8FC;border:1px solid #E2E8F0;border-radius:5px;padding:1px 6px">' + htmlEscape(c) + '</span>';
}

function renderSpiskaItemRow(item, idx, isOpen) {
  var removeBtn = isOpen
    ? '<button onclick="removeItem(\'' + item.id + '\')" style="width:24px;height:24px;border:none;background:transparent;color:var(--text-muted);opacity:.4;cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:6px;transition:all .15s" onmouseover="this.style.opacity=1;this.style.background=\'var(--danger-light)\';this.style.color=\'var(--danger)\'" onmouseout="this.style.opacity=.4;this.style.background=\'transparent\';this.style.color=\'var(--text-muted)\'" title="O\'chirish">' +
        '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
      '</button>'
    : '';
  return '<div class="spiska-item-row">' +
    '<div class="spiska-item-num">' + idx + '</div>' +
    '<div style="flex:1;min-width:0">' +
      '<div class="spiska-item-name">' + htmlEscape(item.product_name) + '</div>' +
      spiskaCodeChip(item) +
      '<div class="spiska-item-detail">' + item.quantity + ' × ' + fmt(item.unit_price) + " so'm</div>" +
    '</div>' +
    '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0">' +
      '<div style="font-weight:700;color:var(--accent);font-family:JetBrains Mono,monospace;font-size:.85rem">' + fmt(item.total_price) + '</div>' +
      removeBtn +
    '</div>' +
  '</div>';
}

function renderSpiskaDetail(s) {
  currentSpiskaData = s;
  var el = document.getElementById('spiska-detail-content');
  var isOpen = s.status === 'open';
  var items = s.items || [];
  var extraDebt = s.extra_debt || 0; // spiska ichidagi qo'shimcha qarz

  // Mahsulotlar summasi
  var productTotal = items.reduce(function(sum, i){ return sum + (i.total_price||0); }, 0);
  // Umumiy jami = mahsulotlar + qo'shimcha qarz
  var grandTotal = productTotal + extraDebt;

  // Mahsulotlar jadval — kategoriya bo'yicha guruhlash
  var itemsHtml = '';
  if (items.length) {
    // Kategoriya bo'yicha guruhlash
    var hasCategories = allCategories.length > 0 && items.some(function(i){ return i.category_id; });
    if (hasCategories) {
      var groups = {};
      var noCatItems = [];
      var catOrder = [];
      allCategories.forEach(function(c) { groups[c.id] = { cat: c, items: [] }; catOrder.push(c.id); });
      items.forEach(function(item) {
        if (item.category_id && groups[item.category_id]) groups[item.category_id].items.push(item);
        else noCatItems.push(item);
      });
      var globalIdx = 0;
      var catColors = ['var(--warning)','var(--accent)','var(--success)','var(--danger)','#7C3AED','#DB2777','#0891B2','#D97706'];
      var colorIdx = 0;
      itemsHtml = '<div class="spiska-items-table">';
      catOrder.forEach(function(cid) {
        var g = groups[cid];
        if (!g.items.length) return;
        var color = catColors[colorIdx % catColors.length];
        colorIdx++;
        itemsHtml += '<div style="border-left:2px solid ' + color + ';margin:4px 0 4px 4px;padding-left:8px;border-radius:0">';
        itemsHtml += '<div style="font-size:.8rem;font-weight:700;color:var(--text-primary);padding:3px 0 2px;display:flex;align-items:center;gap:4px">' +
          (g.cat.icon||'') + ' ' + htmlEscape(g.cat.name) + '</div>';
        g.items.forEach(function(item) {
          globalIdx++;
          itemsHtml += renderSpiskaItemRow(item, globalIdx, isOpen);
        });
        itemsHtml += '</div>';
      });
      if (noCatItems.length) {
        itemsHtml += '<div style="border-left:2px solid var(--text-muted);margin:4px 0 4px 4px;padding-left:8px;border-radius:0;opacity:.85">';
        itemsHtml += '<div style="font-size:.8rem;font-weight:700;color:var(--text-primary);padding:3px 0 2px">' + t('cat_other') + '</div>';
        noCatItems.forEach(function(item) {
          globalIdx++;
          itemsHtml += renderSpiskaItemRow(item, globalIdx, isOpen);
        });
        itemsHtml += '</div>';
      }
      itemsHtml += '</div>';
    } else {
      // Kategoriya yo'q — oddiy ro'yxat
      itemsHtml = '<div class="spiska-items-table">' +
        items.map(function(item, i) {
          return renderSpiskaItemRow(item, i+1, isOpen);
        }).join('') + '</div>';
    }
  } else {
    itemsHtml = renderEmpty(
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>',
      t('spiska_add_item'), t('spiska_add_item')
    );
  }

  // Hisob bloki: mahsulot + qarz(yoki kredit) = jami
  var calcHtml = '';
  if (items.length || extraDebt !== 0) {
    calcHtml =
      '<div style="border:1px solid var(--border);border-radius:var(--radius-md);overflow:hidden;margin-top:4px;margin-bottom:4px">' +
        // Mahsulotlar summasi
        '<div style="display:flex;justify-content:space-between;padding:10px 14px;background:var(--bg-card)">' +
          '<span style="font-size:.82rem;color:var(--text-muted)">📦 Mahsulotlar</span>' +
          '<span style="font-weight:700;font-family:JetBrains Mono,monospace;font-size:.88rem">' + fmt(productTotal) + " so'm</span>" +
        '</div>' +
        // Qarz yoki kredit qatori (agar bor bo'lsa)
        (extraDebt > 0
          ? '<div style="display:flex;justify-content:space-between;padding:10px 14px;background:var(--danger-light);border-top:1px solid var(--border)">' +
              '<span style="font-size:.82rem;color:var(--danger);display:flex;align-items:center;gap:4px">' +
                '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>' +
                ' Oldingi qarz (ko\'rsatish uchun)' +
              '</span>' +
              '<span style="font-weight:700;color:var(--danger);font-family:JetBrains Mono,monospace;font-size:.88rem">+' + fmt(extraDebt) + " so'm</span>" +
            '</div>'
          : extraDebt < 0
          ? '<div style="display:flex;justify-content:space-between;padding:10px 14px;background:var(--accent-light);border-top:1px solid var(--border)">' +
              '<span style="font-size:.82rem;color:var(--accent);display:flex;align-items:center;gap:4px">' +
                '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M9.5 10.5 12 8l2.5 2.5"/><line x1="8" y1="16" x2="16" y2="16"/></svg>' +
                ' 🔵 ' + t('spiska_extra_credit_row_label') +
              '</span>' +
              '<span style="font-weight:700;color:var(--accent);font-family:JetBrains Mono,monospace;font-size:.88rem">-' + fmt(Math.abs(extraDebt)) + " so'm</span>" +
            '</div>'
          : '') +
        // JAMI
        '<div class="spiska-total-row" style="border-radius:0;margin:0">' +
          '<span class="spiska-total-label">' + t('spiska_grand_total') + '</span>' +
          '<span class="spiska-total-value">' + fmt(grandTotal) + " so'm</span>" +
        '</div>' +
      '</div>';
  }

  // Tugmalar — VARIANT 3 (Pro):
  // Yuqorida 2 ta asosiy tugma yon-yon: Mahsulot (ko'k) + Yakunlash (yashil)
  // Pastda 2 ta yordamchi matn link: Qarz qo'shish (sariq) va O'chirish (sust)
  var actionHtml = isOpen
    ? '<div style="display:flex;flex-direction:column;margin-top:12px">' +
        // ASOSIY 2 ta tugma — yon-yon
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">' +
          // 1) Mahsulot qo'shish — ko'k, asosiy
          '<button class="btn btn-full" onclick="openAddItemSheet()" style="height:50px;background:var(--accent);color:#fff;border:none;border-radius:var(--radius-md);font-size:.88rem;font-weight:700;box-shadow:0 1px 2px rgba(59,130,246,.15);gap:6px">' +
            '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>' +
            ' ' + t('spiska_add_item') +
          '</button>' +
          // 2) Yakunlash — yashil, asosiy maqsad
          '<button class="btn btn-success btn-full" onclick="confirmCloseSpiska(\'' + s.id + '\',this)"' + (items.length ? '' : ' disabled') + ' style="height:50px;font-size:.88rem;font-weight:700;border-radius:var(--radius-md);box-shadow:0 1px 2px rgba(16,185,129,.15);gap:6px">' +
            '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' +
            ' ' + t('spiska_close_btn') +
          '</button>' +
        '</div>' +
        // YORDAMCHI 2 ta — pastda matn shaklida, sust
        '<div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding-top:10px;margin-top:4px">' +
          // Qarz qo'shish — sariq matn
          '<button onclick="openSpiskaDebtSheet()" style="display:flex;align-items:center;gap:6px;background:transparent;border:none;color:var(--warning);cursor:pointer;font-family:inherit;font-size:.78rem;font-weight:600;padding:6px 8px;border-radius:var(--radius-sm)" onmouseover="this.style.background=\'var(--warning-light)\'" onmouseout="this.style.background=\'transparent\'">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>' +
            (extraDebt > 0 ? ' ' + t('spiska_edit_debt', fmt(extraDebt)) : extraDebt < 0 ? ' ' + t('spiska_edit_credit', fmt(Math.abs(extraDebt))) : ' ' + t('spiska_add_debt')) +
          '</button>' +
          // O'chirish — eng sust, kurinar-kurinmas
          '<button onclick="confirmDeleteSpiska(\'' + s.id + '\')" style="display:flex;align-items:center;gap:6px;background:transparent;border:none;color:var(--text-muted);cursor:pointer;font-family:inherit;font-size:.78rem;font-weight:500;padding:6px 8px;border-radius:var(--radius-sm);opacity:.65" onmouseover="this.style.opacity=1;this.style.color=\'var(--danger)\'" onmouseout="this.style.opacity=.65;this.style.color=\'var(--text-muted)\'">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>' +
            ' ' + t('spiska_delete_btn') +
          '</button>' +
        '</div>' +
      '</div>'
    : '<div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">' +
        '<div class="info-banner">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>' +
          ' ' + t('spiska_closed_banner') +
        '</div>' +
        (items.length
          ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
              '<button class="btn btn-full" onclick="openSpiskaPreview()" style="height:58px;background:var(--accent);color:#fff;border:none;flex-direction:column;gap:3px;border-radius:var(--radius-md)">' +
                '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>' +
                '<span style="font-size:.72rem;font-weight:700;line-height:1.2">Ko\'rish</span>' +
                '<span style="font-size:.62rem;opacity:.8;font-weight:500">Screenshot → Telegram</span>' +
              '</button>' +
              '<button class="btn btn-full" onclick="copySpiskaText()" style="height:58px;background:var(--success);color:#fff;border:none;flex-direction:column;gap:3px;border-radius:var(--radius-md)">' +
                '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
                '<span style="font-size:.72rem;font-weight:700;line-height:1.2">Matn nusxa</span>' +
                '<span style="font-size:.62rem;opacity:.8;font-weight:500">Clipboard → Yuborish</span>' +
              '</button>' +
            '</div>'
          : '') +
        // O'chirish — sust matn shaklida (yopilgan holatda ham)
        '<div style="display:flex;justify-content:flex-end;border-top:1px solid var(--border);padding-top:10px;margin-top:8px">' +
          '<button onclick="confirmDeleteSpiska(\'' + s.id + '\')" style="display:flex;align-items:center;gap:6px;background:transparent;border:none;color:var(--text-muted);cursor:pointer;font-family:inherit;font-size:.78rem;font-weight:500;padding:6px 8px;border-radius:var(--radius-sm);opacity:.65" onmouseover="this.style.opacity=1;this.style.color=\'var(--danger)\'" onmouseout="this.style.opacity=.65;this.style.color=\'var(--text-muted)\'">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>' +
            ' ' + t('spiska_delete_btn') +
          '</button>' +
        '</div>' +
      '</div>';

  var customerName = (s.customers && s.customers.full_name) || '—';
  var customerPhone = (s.customers && s.customers.phone) || null;

  el.innerHTML =
    '<button class="back-btn" onclick="navigate(\'spiska\')">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>' +
      ' ' + t('spiska_back') +
    '</button>' +
    '<div class="card" style="margin-bottom:12px">' +
      '<div class="card-row">' +
        '<span class="card-row-label"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg> ' + t('spiska_customer') + '</span>' +
        '<strong>' + customerName + '</strong>' +
      '</div>' +
      (customerPhone ? '<div class="card-row"><span class="card-row-label"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.89 12 19.79 19.79 0 0 1 1.92 3.32C1.88 2.18 2.73 1 3.92 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg> Telefon</span><span>' + customerPhone + '</span></div>' : '') +
      '<div class="card-row">' +
        '<span class="card-row-label"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ' + t('spiska_date') + '</span>' +
        '<span>' + fmtDate(s.created_at) + '</span>' +
      '</div>' +
      '<div class="card-row" style="border:none">' +
        '<span class="card-row-label"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> ' + t('spiska_status') + '</span>' +
        (isOpen ? '<span class="badge badge-open">' + t('badge_open') + '</span>' : '<span class="badge badge-closed">' + t('badge_closed') + '</span>') +
      '</div>' +
    '</div>' +
    '<div class="section-label">' + t('spiska_items_label') + ' (' + items.length + ')' +
      (items.length ? ' · <span style="color:var(--accent);font-weight:800">' + t('jami') + ' ' + Math.round(items.reduce(function(s,i){return s+(i.quantity||0);},0)) + ' dona</span>' : '') +
    '</div>' +
    itemsHtml +
    calcHtml +
    actionHtml;
}

// ===================== PDF / PRINT EKSPORT =====================

// ===================== SPISKA KO'RISH (SCREENSHOT UCHUN) =====================
function openSpiskaPreview() {
  var s = currentSpiskaData;
  if (!s || !s.items || !s.items.length) { showToast(t('toast_error_retry'), 'error'); return; }

  var d = LANGS[getLang()] || LANGS['uz_latin'];
  var items     = s.items || [];
  var extraDebt = s.extra_debt || 0;
  var prodTotal = items.reduce(function(sum,i){ return sum+(i.total_price||0); }, 0);
  var grandTotal = prodTotal + extraDebt;
  var custName  = (s.customers && s.customers.full_name) || '—';
  var custPhone = (s.customers && s.customers.phone) || '';
  var totalDona = items.reduce(function(sum,i){ return sum+(i.quantity||0); }, 0);
  var som = d.som || "so'm";

  // Kategoriya bo'yicha guruhlash
  var hasCategories = allCategories.length > 0 && items.some(function(i){ return i.category_id; });
  var catColors = ['#D97706','#2563EB','#059669','#DC2626','#7C3AED','#DB2777','#0891B2','#EA580C'];
  var rowsHtml = '';
  var globalIdx = 0;

  if (hasCategories) {
    var groups = {};
    var noCatItems = [];
    var catOrder = [];
    allCategories.forEach(function(c) { groups[c.id] = { cat: c, items: [] }; catOrder.push(c.id); });
    items.forEach(function(item) {
      if (item.category_id && groups[item.category_id]) groups[item.category_id].items.push(item);
      else noCatItems.push(item);
    });
    var colorIdx = 0;
    catOrder.forEach(function(cid) {
      var g = groups[cid];
      if (!g.items.length) return;
      var color = catColors[colorIdx % catColors.length];
      colorIdx++;
      rowsHtml += '<tr><td colspan="5" style="padding:10px 10px 6px;background:#F1F5F9;border-top:1px solid #E2E8F0;border-bottom:1px solid #E2E8F0">' +
        '<div style="display:flex;align-items:center;gap:5px;font-size:13px;font-weight:800;color:' + color + '">' +
          '<span style="display:inline-block;width:3px;height:16px;border-radius:2px;background:' + color + '"></span>' +
          (g.cat.icon || '') + ' ' + g.cat.name +
        '</div></td></tr>';
      g.items.forEach(function(item) {
        globalIdx++;
        rowsHtml += '<tr style="background:' + (globalIdx%2===0?'#ffffff':'#FAFBFC') + '">' +
          '<td style="padding:8px 10px;text-align:center;color:#64748B;font-size:12px;font-family:monospace;border-bottom:1px solid #F1F5F9">' + globalIdx + '</td>' +
          '<td style="padding:8px 10px;border-bottom:1px solid #F1F5F9"><div style="font-weight:600;font-size:13px;color:#0F172A">' + item.product_name + '</div>' + previewCodeChip(item) + '</td>' +
          '<td style="padding:8px 10px;text-align:center;font-size:13px;font-weight:700;color:#0F172A;border-bottom:1px solid #F1F5F9;font-family:monospace">' + item.quantity + '</td>' +
          '<td style="padding:8px 10px;text-align:right;font-size:11px;color:#64748B;border-bottom:1px solid #F1F5F9;font-family:monospace">' + fmt(item.unit_price) + '</td>' +
          '<td style="padding:8px 10px;text-align:right;font-weight:700;font-size:13px;color:#1D4ED8;border-bottom:1px solid #F1F5F9;font-family:monospace">' + fmt(item.total_price) + '</td>' +
        '</tr>';
      });
    });
    if (noCatItems.length) {
      rowsHtml += '<tr><td colspan="5" style="padding:10px 10px 6px;background:#F1F5F9;border-top:1px solid #E2E8F0;border-bottom:1px solid #E2E8F0">' +
        '<div style="display:flex;align-items:center;gap:5px;font-size:13px;font-weight:800;color:#64748B">' +
          '<span style="display:inline-block;width:3px;height:16px;border-radius:2px;background:#94A3B8"></span>' +
          (d.cat_other || 'Boshqa') +
        '</div></td></tr>';
      noCatItems.forEach(function(item) {
        globalIdx++;
        rowsHtml += '<tr style="background:' + (globalIdx%2===0?'#ffffff':'#FAFBFC') + '">' +
          '<td style="padding:8px 10px;text-align:center;color:#64748B;font-size:12px;font-family:monospace;border-bottom:1px solid #F1F5F9">' + globalIdx + '</td>' +
          '<td style="padding:8px 10px;border-bottom:1px solid #F1F5F9"><div style="font-weight:600;font-size:13px;color:#0F172A">' + item.product_name + '</div>' + previewCodeChip(item) + '</td>' +
          '<td style="padding:8px 10px;text-align:center;font-size:13px;font-weight:700;color:#0F172A;border-bottom:1px solid #F1F5F9;font-family:monospace">' + item.quantity + '</td>' +
          '<td style="padding:8px 10px;text-align:right;font-size:11px;color:#64748B;border-bottom:1px solid #F1F5F9;font-family:monospace">' + fmt(item.unit_price) + '</td>' +
          '<td style="padding:8px 10px;text-align:right;font-weight:700;font-size:13px;color:#1D4ED8;border-bottom:1px solid #F1F5F9;font-family:monospace">' + fmt(item.total_price) + '</td>' +
        '</tr>';
      });
    }
  } else {
    items.forEach(function(item, idx) {
      globalIdx++;
      rowsHtml += '<tr style="background:' + (idx%2===0?'#ffffff':'#F8FAFC') + '">' +
        '<td style="padding:8px 10px;text-align:center;color:#64748B;font-size:12px;font-family:monospace;border-bottom:1px solid #F1F5F9">' + globalIdx + '</td>' +
        '<td style="padding:8px 10px;border-bottom:1px solid #F1F5F9"><div style="font-weight:600;font-size:13px;color:#0F172A">' + item.product_name + '</div>' + previewCodeChip(item) + '</td>' +
        '<td style="padding:8px 10px;text-align:center;font-size:13px;font-weight:700;color:#0F172A;border-bottom:1px solid #F1F5F9;font-family:monospace">' + item.quantity + '</td>' +
        '<td style="padding:8px 10px;text-align:right;font-size:11px;color:#64748B;border-bottom:1px solid #F1F5F9;font-family:monospace">' + fmt(item.unit_price) + '</td>' +
        '<td style="padding:8px 10px;text-align:right;font-weight:700;font-size:13px;color:#1D4ED8;border-bottom:1px solid #F1F5F9;font-family:monospace">' + fmt(item.total_price) + '</td>' +
      '</tr>';
    });
  }

  var extraDebtRow = extraDebt > 0
    ? '<tr style="background:#FEF2F2">' +
        '<td colspan="4" style="padding:9px 10px;text-align:right;color:#EF4444;font-weight:600;font-size:12px">' + d.preview_prev_debt + ':</td>' +
        '<td style="padding:9px 10px;text-align:right;font-weight:700;color:#EF4444;font-size:13px;font-family:monospace">+' + fmt(extraDebt) + '</td>' +
      '</tr>'
    : extraDebt < 0
    ? '<tr style="background:#EFF6FF">' +
        '<td colspan="4" style="padding:9px 10px;text-align:right;color:#2563EB;font-weight:600;font-size:12px">🔵 ' + d.preview_prev_credit + ':</td>' +
        '<td style="padding:9px 10px;text-align:right;font-weight:700;color:#2563EB;font-size:13px;font-family:monospace">-' + fmt(Math.abs(extraDebt)) + '</td>' +
      '</tr>'
    : '';

  var noteHtml = s.note
    ? '<div style="margin:0 0 12px;padding:10px 12px;background:#EFF6FF;border-radius:10px;border-left:3px solid #2563EB">' +
        '<div style="font-size:9px;color:#93C5FD;font-weight:700;text-transform:uppercase;letter-spacing:.06em;margin-bottom:2px">' + d.preview_note_label + '</div>' +
        '<div style="font-size:12px;color:#1E40AF">' + s.note + '</div>' +
      '</div>'
    : '';

  var overlay = document.createElement('div');
  overlay.id = 'spiska-preview-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#EFF6FF;overflow-y:auto;-webkit-overflow-scrolling:touch';

  overlay.innerHTML =
    '<div style="max-width:480px;margin:0 auto;background:#EFF6FF;min-height:100vh;display:flex;flex-direction:column">' +

      // ===== SCREENSHOT ZONA =====
      '<div id="preview-screenshot-zone">' +

        // HEADER — ixcham
        '<div style="background:linear-gradient(135deg,#1D4ED8 0%,#2563EB 100%);padding:14px 16px 11px;color:#fff">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
            '<div style="flex:1;min-width:0">' +
              '<div style="font-size:19px;font-weight:800;letter-spacing:-.03em;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + custName + '</div>' +
              (custPhone ? '<div style="font-size:12px;color:rgba(255,255,255,.7);margin-top:2px">' + custPhone + '</div>' : '') +
            '</div>' +
            '<div style="text-align:right;flex-shrink:0;margin-left:12px">' +
              '<div style="font-size:11px;color:rgba(255,255,255,.5)">' + fmtDateShort(s.created_at) + '</div>' +
              '<div style="display:inline-flex;align-items:center;background:rgba(255,255,255,.15);border-radius:10px;padding:2px 7px;font-size:8px;font-weight:700;letter-spacing:.03em;margin-top:3px">NINA SPISKA</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div style="padding:10px 12px 0">' +

          // JADVAL
          '<div style="background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06);margin-bottom:10px">' +
            '<table style="width:100%;border-collapse:collapse">' +
              '<thead><tr style="background:#1E40AF">' +
                '<th style="padding:7px 10px;color:#fff;font-size:10px;font-weight:700;text-align:center;width:24px">#</th>' +
                '<th style="padding:7px 10px;color:#fff;font-size:10px;font-weight:700;text-align:left">' + d.preview_product + '</th>' +
                '<th style="padding:7px 10px;color:#fff;font-size:10px;font-weight:700;text-align:center;width:40px">' + d.preview_qty + '</th>' +
                '<th style="padding:7px 10px;color:#fff;font-size:10px;font-weight:700;text-align:right;width:62px">' + d.preview_price + '</th>' +
                '<th style="padding:7px 10px;color:#fff;font-size:10px;font-weight:700;text-align:right;width:72px">' + d.preview_total + '</th>' +
              '</tr></thead>' +
              '<tbody>' + rowsHtml + extraDebtRow + '</tbody>' +
            '</table>' +
          '</div>' +

          // IZOH
          noteHtml +

          // STAT KARTALAR — soni va mahsulotlar summasi
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">' +
            // VSEGO EDINITS — chap karta
            '<div style="background:#fff;border-radius:10px;padding:12px 14px;box-shadow:0 1px 3px rgba(0,0,0,.06);border:1px solid #F1F5F9">' +
              '<div style="font-size:9px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">' + d.preview_total_units + '</div>' +
              '<div style="font-size:22px;font-weight:800;color:#0F172A;font-family:monospace;letter-spacing:-.02em;line-height:1">' + Math.round(totalDona) + '</div>' +
              '<div style="font-size:10px;color:#94A3B8;margin-top:2px">' + d.preview_units_label + '</div>' +
            '</div>' +
            // TOVARY — o'ng karta
            '<div style="background:#fff;border-radius:10px;padding:12px 14px;box-shadow:0 1px 3px rgba(0,0,0,.06);border:1px solid #F1F5F9">' +
              '<div style="font-size:9px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">' + d.preview_products_label + '</div>' +
              '<div style="font-size:22px;font-weight:800;color:#0F172A;font-family:monospace;letter-spacing:-.02em;line-height:1">' + fmt(prodTotal) + '</div>' +
              '<div style="font-size:10px;color:#94A3B8;margin-top:2px">' + som + '</div>' +
            '</div>' +
          '</div>' +

          // JAMI — katta va aniq
          '<div style="background:linear-gradient(135deg,#1D4ED8,#2563EB);border-radius:10px;padding:14px 16px;margin-bottom:12px;box-shadow:0 3px 10px rgba(37,99,235,.3)">' +
            '<div style="display:flex;justify-content:space-between;align-items:center">' +
              '<div style="font-size:13px;color:rgba(255,255,255,.85);font-weight:700">' + d.preview_grand + '</div>' +
              '<div style="display:flex;align-items:baseline;gap:8px">' +
                '<div style="font-size:24px;font-weight:800;color:#fff;font-family:monospace;letter-spacing:-.02em;line-height:1">' + fmt(grandTotal) + '</div>' +
                '<div style="font-size:13px;color:rgba(255,255,255,.65);font-weight:600">' + som + '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

        '</div>' +

      '</div>' +
      // ===== SCREENSHOT ZONA TUGADI =====

      // ORQAGA TUGMA — screenshot zonadan tashqarida
      '<div style="padding:0 12px 16px;margin-top:auto">' +
        '<button id="preview-back-btn" style="width:100%;padding:13px;background:#F1F5F9;color:#475569;border:none;border-radius:10px;font-size:15px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:background .15s">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>' +
          d.preview_back +
        '</button>' +
      '</div>' +

    '</div>';

  document.body.appendChild(overlay);

  document.getElementById('preview-back-btn').addEventListener('click', function() {
    var el = document.getElementById('spiska-preview-overlay');
    if (el) el.parentNode.removeChild(el);
  });

  if (window.Telegram && window.Telegram.WebApp) {
    try {
      Telegram.WebApp.BackButton.show();
      Telegram.WebApp.BackButton.onClick(function() {
        var el = document.getElementById('spiska-preview-overlay');
        if (el) {
          el.parentNode.removeChild(el);
          Telegram.WebApp.BackButton.hide();
        }
      });
    } catch(e) {}
  }
}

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
  lines.push(custName + ' | ' + fmtDateShort(s.created_at));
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

async function confirmCloseSpiska(sid, btnEl) {
  var ok = await showConfirm(t('confirm_close_spiska_title'), t('confirm_close_spiska_msg'), t('confirm_close_yes'), false);
  if (!ok) return;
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
  } catch(e) {
    showToast(errText(e), 'error');
    if (/already_closed|total_changed|spiska_not_found/.test(e.message || '')) loadSpiskaDetail(sid);
    if (btnEl) { btnEl.disabled = false; btnEl.style.opacity = ''; }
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

// ===================== ADD ITEM TO SPISKA =====================
async function openAddItemSheet() {
  currentItemCatFilter = 'all';
  renderProductCatPills(document.getElementById('item-cat-pills'), allProducts, 'item');
  if (allProducts.length) renderProductSelectList(allProducts);
  else document.getElementById('product-select-list').innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';
  document.getElementById('item-product-search').value = '';
  document.getElementById('selected-product-id').value = '';
  var qtyInput = document.getElementById('item-quantity');
  qtyInput.value = '1';
  qtyInput.dataset.rawValue = '1';
  document.getElementById('selected-product-preview').classList.add('hidden');
  showSheet('add-item-sheet');

  // Yangi mahsulot yoki narx o'zgargan bo'lsa, ro'yxat orqa fonda yangilanadi. Saqlashda narx baribir bazadan olinadi
  try {
    await fetchActiveProducts();
    renderProductCatPills(document.getElementById('item-cat-pills'), allProducts, 'item');
    if (!document.getElementById('selected-product-id').value) filterProductsInSheet(document.getElementById('item-product-search').value);
  } catch(e) { showToast(errText(e), 'error'); }
}

function filterProductsInSheet(q) {
  var filtered = allProducts;
  if (currentItemCatFilter !== 'all') {
    filtered = filtered.filter(function(p) {
      if (currentItemCatFilter === 'none') return !p.category_id;
      return p.category_id === currentItemCatFilter;
    });
  }
  if (q && q.trim()) {
    var ql = q.toLowerCase();
    filtered = filtered.filter(function(p) {
      return p.name.toLowerCase().indexOf(ql) >= 0 || p.code.toLowerCase().indexOf(ql) >= 0;
    });
  }
  renderProductSelectList(filtered);
}

function renderProductSelectList(products) {
  var el = document.getElementById('product-select-list');
  if (!products.length) {
    el.innerHTML = '<div style="padding:16px;text-align:center;color:var(--text-muted);font-size:.82rem">' + t('search_not_found_title') + '</div>';
    return;
  }
  el.innerHTML = products.map(function(p) {
    return '<div class="product-select-item" onclick="selectProduct(\'' + p.id + '\',\'' + p.name.replace(/'/g,"\\'") + '\',' + p.price + ')">' +
      '<div><div class="product-select-item-name">' + p.name + '</div>' +
      '<div class="product-select-item-code">' + p.code + '</div></div>' +
      '<div class="product-select-item-price">' + fmt(p.price) + '</div>' +
    '</div>';
  }).join('');
}

function selectProduct(id, name, price) {
  document.getElementById('selected-product-id').value = id;
  document.getElementById('selected-product-id').dataset.price = price;
  document.getElementById('selected-product-id').dataset.name = name;
  document.getElementById('selected-product-text').textContent = name + ' — ' + fmt(price) + " so'm";
  document.getElementById('selected-product-preview').classList.remove('hidden');
  document.getElementById('item-product-search').value = name;
  document.getElementById('product-select-list').innerHTML = '';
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

async function addItemToSpiska() {
  var productId = document.getElementById('selected-product-id').value;
  var quantity = getRawNumber(document.getElementById('item-quantity'));
  if (!productId) { showToast(t('add_item_select_err'), 'error'); return; }
  if (!quantity || quantity <= 0) { showToast(t('err_quantity_empty'), 'error'); return; }

  // Tugmani bloklash — qayta bosilmasin
  var btn = document.getElementById('add-item-btn');
  if (btn) {
    if (btn.disabled) return; // allaqachon ketayapti — chiqib ketamiz
    btn.disabled = true;
    btn.innerHTML =
      '<svg style="animation:spin .7s linear infinite" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>' +
      ' Saqlanmoqda...';
  }

  try {
    // Narx va "bu mahsulot spiskada bormi" bir vaqtda so'raladi
    var both = await Promise.all([
      db.from('products').select('*').eq('id', productId).single(),
      db.from('spiska_items').select('*').eq('spiska_id', currentSpiskaId).eq('product_id', productId).maybeSingle()
    ]);
    var product = must(both[0]).data;
    var existing = must(both[1]);
    var unitPrice = product.sell_price || product.price || 0;
    var addedName = product.name;

    if (existing.data) {
      var newQty = (existing.data.quantity || 0) + quantity;
      var newTotal = unitPrice * newQty;
      must(await db.from('spiska_items').update({
        quantity: newQty,
        unit_price: unitPrice,
        total_price: newTotal
      }).eq('id', existing.data.id).select('id').single());
    } else {
      must(await db.from('spiska_items').insert({
        spiska_id: currentSpiskaId, product_id: productId,
        product_name: product.name, product_code: product.code,
        unit_price: unitPrice, quantity: quantity, total_price: unitPrice * quantity,
        category_id: product.category_id || null
      }));
    }

    // Spiska jami summasini bazadagi trigger o'zi yangilaydi

    // ✅ SHEET YOPILMASIN — formani tozalab davom etamiz
    showToast('✓ ' + addedName + ' × ' + Math.round(quantity) + ' ' + t('item_added_suffix'));

    // Formani tozalash — keyingi mahsulot uchun tayyor
    document.getElementById('selected-product-id').value = '';
    document.getElementById('selected-product-id').dataset.price = '';
    document.getElementById('selected-product-id').dataset.name = '';
    document.getElementById('selected-product-preview').classList.add('hidden');
    document.getElementById('item-product-search').value = '';
    var qtyInput = document.getElementById('item-quantity');
    qtyInput.value = '1';
    qtyInput.dataset.rawValue = '1';
    // Mahsulotlar ro'yxatini qayta ko'rsatish
    renderProductSelectList(allProducts);

    // Orqa fonda spiska detailni yangilash
    loadSpiskaDetail(currentSpiskaId);
  } catch(e) {
    showToast(errText(e), 'error');
  } finally {
    // Xato bo'lsa ham tugmani qayta yoqamiz
    if (btn) {
      btn.disabled = false;
      btn.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>' +
        ' ' + t('add_item_btn');
    }
  }
}



