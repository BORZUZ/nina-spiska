// ===================== PRODUCTS =====================
async function loadCategories() {
  var res = await db.from('categories').select('*').eq('is_active', true).order('sort_order');
  allCategories = res.data || [];
  return allCategories;
}

async function fetchActiveProducts() {
  var both = await Promise.all([db.from('products').select('*').eq('is_active',true).order('name'), loadCategories()]);
  allProducts = must(both[0]).data;
}

async function loadProducts() {
  var el = document.getElementById('products-list');
  showLoading(el);
  try { await fetchActiveProducts(); }
  catch(e) { el.innerHTML = '<div class="empty-state"><div class="empty-text">' + errText(e) + '</div></div>'; return; }
  currentProductCatFilter = 'all';
  renderProductCatPills(document.getElementById('product-cat-pills'), allProducts, 'product');
  renderProductsGrouped(allProducts, el);
}

function renderProductCatPills(container, products, mode) {
  if (!container || !allCategories.length) { if (container) container.innerHTML = ''; return; }
  var counts = {};
  products.forEach(function(p) { var cid = p.category_id || 'none'; counts[cid] = (counts[cid] || 0) + 1; });
  var currentFilter = mode === 'product' ? currentProductCatFilter : currentItemCatFilter;
  var html = '<div class="cat-pill' + (currentFilter === 'all' ? ' active' : '') + '" onclick="filterByCat(\'all\',\'' + mode + '\')">' +
    t('cat_all') + ' <span class="cat-pill-count">' + products.length + '</span></div>';
  allCategories.forEach(function(c) {
    if (!counts[c.id]) return;
    html += '<div class="cat-pill' + (currentFilter === c.id ? ' active' : '') + '" onclick="filterByCat(\'' + c.id + '\',\'' + mode + '\')">' +
      (c.icon || '📦') + ' ' + htmlEscape(c.name) + ' <span class="cat-pill-count">' + (counts[c.id] || 0) + '</span></div>';
  });
  if (counts['none']) {
    html += '<div class="cat-pill' + (currentFilter === 'none' ? ' active' : '') + '" onclick="filterByCat(\'none\',\'' + mode + '\')">' +
      t('cat_other') + ' <span class="cat-pill-count">' + counts['none'] + '</span></div>';
  }
  container.innerHTML = html;
}

function filterByCat(catId, mode) {
  if (mode === 'product') {
    currentProductCatFilter = catId;
    var q = document.getElementById('product-search').value.trim();
    if (q) { searchProducts(q); return; }
    renderProductCatPills(document.getElementById('product-cat-pills'), allProducts, 'product');
    var filtered = catId === 'all' ? allProducts : catId === 'none' ? allProducts.filter(function(p){ return !p.category_id; }) : allProducts.filter(function(p){ return p.category_id === catId; });
    renderProductsGrouped(filtered, document.getElementById('products-list'));
  } else if (mode === 'item') {
    currentItemCatFilter = catId;
    renderProductCatPills(document.getElementById('item-cat-pills'), allProducts, 'item');
    var q = document.getElementById('item-product-search').value.trim();
    filterProductsInSheet(q);
  } else if (mode === 'warehouse') {
    whCatFilter = catId;
    renderProductCatPills(document.getElementById('wh-cat-pills'), whAllProducts, 'warehouse');
    applyWhFilter();
  }
}

function renderProductsGrouped(list, el) {
  if (!list.length) {
    el.innerHTML = renderEmpty(
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>',
      t('product_empty_title'), t('product_empty_sub')
    );
    return;
  }
  // Kategoriya bo'yicha guruhlash
  if (allCategories.length && currentProductCatFilter === 'all') {
    var groups = {};
    var noCat = [];
    allCategories.forEach(function(c) { groups[c.id] = { cat: c, items: [] }; });
    list.forEach(function(p) {
      if (p.category_id && groups[p.category_id]) groups[p.category_id].items.push(p);
      else noCat.push(p);
    });
    var html = '';
    allCategories.forEach(function(c) {
      var g = groups[c.id];
      if (!g.items.length) return;
      html += '<div class="acc-header open" onclick="toggleProductAcc(this)">' +
        '<div class="acc-header-left">' +
          '<span class="acc-header-emoji">' + (c.icon || '📦') + '</span>' +
          '<span class="acc-header-title">' + htmlEscape(c.name) + '</span>' +
          '<span class="acc-header-count">' + g.items.length + '</span>' +
        '</div>' +
        '<svg class="acc-header-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>' +
      '</div>';
      html += '<div class="acc-body open">';
      g.items.forEach(function(p) { html += renderProductItem(p); });
      html += '</div>';
    });
    if (noCat.length) {
      html += '<div class="acc-header open" onclick="toggleProductAcc(this)">' +
        '<div class="acc-header-left">' +
          '<span class="acc-header-emoji">📋</span>' +
          '<span class="acc-header-title">' + t('cat_other') + '</span>' +
          '<span class="acc-header-count">' + noCat.length + '</span>' +
        '</div>' +
        '<svg class="acc-header-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>' +
      '</div>';
      html += '<div class="acc-body open">';
      noCat.forEach(function(p) { html += renderProductItem(p); });
      html += '</div>';
    }
    el.innerHTML = html;
  } else {
    el.innerHTML = list.map(function(p) { return renderProductItem(p); }).join('');
  }
}

function toggleProductAcc(el) {
  var body = el.nextElementSibling;
  el.classList.toggle('open');
  body.classList.toggle('open');
}

function renderProductItem(p) {
  var sellPrice = p.sell_price || p.price || 0;
  var costPrice = p.cost_price || 0;
  var margin = costPrice > 0 ? Math.round(((sellPrice - costPrice) / costPrice) * 100) : 0;
  var safeName = htmlEscape(p.name);
  var safeCode = htmlEscape(p.code);
  var attrName = attrEscape(p.name);
  var attrCode = attrEscape(p.code);
  return '<div class="list-item" onclick="loadProductDetail(\'' + p.id + '\')">' +
    '<div class="list-item-avatar amber">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>' +
    '</div>' +
    '<div class="list-item-info">' +
      '<div class="list-item-title">' + safeName + '</div>' +
      '<div style="display:flex;align-items:center;gap:5px;margin-top:3px">' +
        '<span style="font-family:JetBrains Mono,monospace;background:var(--bg-tertiary);padding:1px 6px;border-radius:4px;font-size:.68rem">' + safeCode + '</span>' +
        (margin > 0 ? '<span style="font-size:.68rem;font-weight:700;background:var(--success-light);color:var(--success);padding:1px 6px;border-radius:4px">+' + margin + '%</span>' : '') +
      '</div>' +
    '</div>' +
    '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px">' +
      '<div class="list-item-amount">' + fmt(sellPrice) + " so\'m</div>" +
      '<div style="display:flex;gap:4px">' +
        '<button class="btn-icon" style="width:30px;height:30px" onclick="event.stopPropagation();openProductSheet(\'' + p.id + '\',\'' + attrName + '\',\'' + attrCode + '\',' + costPrice + ',' + sellPrice + ',\'' + (p.category_id||'') + '\')">' +
          '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>' +
        '</button>' +
        '<button class="btn-icon btn-icon-danger" style="width:30px;height:30px" onclick="event.stopPropagation();deleteProduct(\'' + p.id + '\')">' +
          '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>' +
        '</button>' +
      '</div>' +
    '</div>' +
  '</div>';
}

var searchProducts = debounce(function(q) {
  if (!q.trim()) { filterByCat(currentProductCatFilter, 'product'); return; }
  var ql = q.trim().toLowerCase();
  var list = allProducts.filter(function(p) {
    return p.name.toLowerCase().indexOf(ql) >= 0 || String(p.code || '').toLowerCase().indexOf(ql) >= 0;
  });
  if (currentProductCatFilter !== 'all') {
    list = list.filter(function(p) {
      if (currentProductCatFilter === 'none') return !p.category_id;
      return p.category_id === currentProductCatFilter;
    });
  }
  renderProductsGrouped(list, document.getElementById('products-list'));
}, 100);

function calcProductMargin() {
  var cost = getRawNumber(document.getElementById('product-cost-input')) || 0;
  var sell = getRawNumber(document.getElementById('product-sell-input')) || 0;
  var preview = document.getElementById('product-margin-preview');
  var marginVal = document.getElementById('product-margin-value');
  var marginPct = document.getElementById('product-margin-pct');
  if (sell > 0 && cost > 0) {
    var profit = sell - cost;
    var pct = Math.round((profit / cost) * 100);
    if (marginVal) marginVal.textContent = fmt(profit) + " so'm";
    if (marginPct) marginPct.textContent = (pct >= 0 ? '+' : '') + pct + '%';
    if (preview) {
      preview.style.display = 'block';
      preview.style.background = profit >= 0 ? 'var(--success-light)' : 'var(--danger-light)';
      if (marginVal) marginVal.style.color = profit >= 0 ? 'var(--success)' : 'var(--danger)';
      if (marginPct) marginPct.style.color = profit >= 0 ? 'var(--success)' : 'var(--danger)';
    }
  } else {
    if (preview) preview.style.display = 'none';
  }
}

function openProductSheet(id, name, code, costPrice, sellPrice, categoryId) {
  id=id||''; name=name||''; code=code||''; costPrice=costPrice||''; sellPrice=sellPrice||''; categoryId=categoryId||'';
  document.getElementById('product-edit-id').value = id;
  document.getElementById('product-name-input').value = name;
  document.getElementById('product-code-input').value = code;
  document.getElementById('product-cost-input').value = costPrice;
  document.getElementById('product-sell-input').value = sellPrice;
  document.getElementById('product-sheet-title').textContent = id ? t('product_sheet_edit') : t('product_sheet_title');
  document.getElementById('product-margin-preview').style.display = 'none';
  // Kategoriya select
  var sel = document.getElementById('product-category-select');
  sel.innerHTML = '<option value="">— ' + t('cat_none') + ' —</option>';
  allCategories.forEach(function(c) {
    sel.innerHTML += '<option value="' + c.id + '"' + (categoryId === c.id ? ' selected' : '') + '>' + (c.icon||'📦') + ' ' + htmlEscape(c.name) + '</option>';
  });
  sel.value = categoryId;
  if (costPrice && sellPrice) setTimeout(calcProductMargin, 50);
  showSheet('product-sheet');
}

async function saveProduct() {
  var id = document.getElementById('product-edit-id').value;
  var name = document.getElementById('product-name-input').value.trim();
  var code = document.getElementById('product-code-input').value.trim();
  var costPrice = getRawNumber(document.getElementById('product-cost-input'));
  var sellPrice = getRawNumber(document.getElementById('product-sell-input'));
  if (!name) { showToast(t('product_name_err'), 'error'); return; }
  if (!code) { showToast(t('product_code_err'), 'error'); return; }
  if (isNaN(costPrice) || costPrice < 0) { showToast(t('product_cost_label').replace(' *',''), 'error'); return; }
  if (isNaN(sellPrice) || sellPrice <= 0) { showToast(t('product_sell_err'), 'error'); return; }
  var categoryId = document.getElementById('product-category-select').value || null;
  var saveData = { name:name, code:code, cost_price:costPrice, sell_price:sellPrice, price:sellPrice, category_id:categoryId };
  var btn = btnStart('product-save-btn', t('saving'));
  if (!btn) return;
  try {
    // ═══ KOD TEKSHIRUVI ═══
    // 1. Aktiv mahsulotlarda bu kod bormi? (o'zidan tashqari)
    var activeCheck = db.from('products').select('id,name').eq('code', code).eq('is_active', true);
    if (id) activeCheck = activeCheck.neq('id', id); // tahrirlashda o'zini chiqarib tashlaymiz
    var activeRes = await activeCheck;
    if (activeRes.data && activeRes.data.length > 0) {
      soundError();
      showToast(t('product_code_duplicate_err', [code, activeRes.data[0].name]), 'error');
      btnEnd(btn);
      return;
    }

    if (id) {
      // ═══ TAHRIRLASH ═══
      var oldRes = await db.from('products').select('name, sell_price, cost_price').eq('id', id).single();
      var oldData = oldRes.data || {};
      var updateRes = await db.from('products').update(saveData).eq('id', id).select();
      if (updateRes.error) throw updateRes.error;
      showToast(t('product_saved') + ' ✅');

      // AUDIT: narx o'zgargan bo'lsa alohida log
      if (oldData.sell_price !== sellPrice) {
        logAudit('product', 'price_change', name, {
          entityId: id,
          oldValue: fmt(oldData.sell_price || 0) + " so'm",
          newValue: fmt(sellPrice) + " so'm",
          meta: { type: 'sell_price' }
        });
      } else if (oldData.cost_price !== costPrice || oldData.name !== name) {
        logAudit('product', 'update', name, {
          entityId: id,
          meta: { changes: 'name/cost' }
        });
      }
    } else {
      // ═══ YANGI MAHSULOT ═══
      // 2. O'chirilgan (is_active:false) mahsulotda bu kod bormi?
      var deletedCheck = await db.from('products').select('id,name').eq('code', code).eq('is_active', false);
      if (deletedCheck.data && deletedCheck.data.length > 0) {
        // O'chirilgan mahsulotni qayta faollashtirish
        var reactivateId = deletedCheck.data[0].id;
        saveData.is_active = true;
        saveData.created_by = currentAdmin.id;
        var reactivateRes = await db.from('products').update(saveData).eq('id', reactivateId).select().single();
        if (reactivateRes.error) throw reactivateRes.error;
        showToast(t('product_saved') + ' ✅ (qayta tiklandi)');

        logAudit('product', 'create', name, {
          entityId: reactivateId,
          newValue: fmt(sellPrice) + " so'm",
          meta: { code: code, reactivated: true }
        });
      } else {
        // Butunlay yangi mahsulot
        saveData.created_by = currentAdmin.id;
        var insertRes = await db.from('products').insert(saveData).select().single();
        if (insertRes.error) throw insertRes.error;
        showToast(t('product_saved') + ' ✅');

        logAudit('product', 'create', name, {
          entityId: insertRes.data && insertRes.data.id,
          newValue: fmt(sellPrice) + " so'm",
          meta: { code: code }
        });
      }
    }
    hideSheet('product-sheet');
    loadProducts();
  } catch(e) { showToast(e.message, 'error'); }
  finally { btnEnd(btn); }
}

async function deleteProduct(id) {
  var ok = await showConfirm(t('confirm_delete_product_title'), t('confirm_delete_product_msg'), t('confirm_delete_btn'));
  if (!ok) return;
  // Eski ma'lumotni olamiz (audit uchun)
  var oldRes = await db.from('products').select('name, sell_price').eq('id', id).single();
  var oldData = oldRes.data || {};
  var pdRes = await db.from('products').update({is_active:false}).eq('id', id);
  if (pdRes.error) { showToast(errText(pdRes.error), 'error'); return; }
  showToast(t('product_deleted'));

  // AUDIT
  logAudit('product', 'delete', oldData.name || '—', {
    entityId: id,
    oldValue: fmt(oldData.sell_price || 0) + " so'm"
  });

  loadProducts();
}

// ===================== KATEGORIYA BOSHQARUVI =====================
async function openCategoryManageSheet() {
  await loadCategories();
  renderCategoryManageList();
  showSheet('category-manage-sheet');
}

async function renderCategoryManageList() {
  var el = document.getElementById('category-manage-list');
  if (!allCategories.length) {
    el.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-muted);font-size:.85rem">' + t('cat_empty') + '</div>';
    return;
  }
  // Har bir kategoriya uchun mahsulot sonini olish
  var pRes = await db.from('products').select('id,category_id').eq('is_active', true);
  var products = pRes.data || [];
  var counts = {};
  products.forEach(function(p) { if (p.category_id) counts[p.category_id] = (counts[p.category_id]||0)+1; });

  el.innerHTML = allCategories.map(function(c) {
    var cnt = counts[c.id] || 0;
    return '<div class="cat-manage-item">' +
      '<div class="cat-manage-left">' +
        '<span class="cat-manage-emoji">' + (c.icon||'📦') + '</span>' +
        '<div class="cat-manage-info">' +
          '<div class="cat-manage-name">' + htmlEscape(c.name) + '</div>' +
          '<div class="cat-manage-count">' + cnt + ' ' + t('cat_products_count') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="cat-manage-actions">' +
        '<button class="btn-icon" onclick="openCategoryEditSheet(\'' + c.id + '\')" title="' + t('btn_edit') + '">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>' +
        '</button>' +
        '<button class="btn-icon btn-icon-danger" onclick="deleteCategory(\'' + c.id + '\')" title="' + t('btn_delete') + '">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>' +
        '</button>' +
      '</div>' +
    '</div>';
  }).join('');
}

async function openCategoryEditSheet(catId) {
  catId = catId || '';
  document.getElementById('category-edit-id').value = catId;
  document.getElementById('category-edit-title').textContent = catId ? t('cat_edit_title') : t('cat_new_title');
  document.getElementById('category-emoji-input').value = '';
  document.getElementById('category-name-input').value = '';
  document.getElementById('category-sort-input').value = allCategories.length + 1;

  // Mahsulotlar checklist
  var section = document.getElementById('category-products-section');
  var checklist = document.getElementById('category-products-checklist');

  // Tahrirlash bo'lsa — ma'lumotni olish
  var catProducts = [];
  if (catId) {
    var cat = allCategories.find(function(c) { return c.id === catId; });
    if (cat) {
      document.getElementById('category-emoji-input').value = cat.icon || '';
      document.getElementById('category-name-input').value = cat.name || '';
      document.getElementById('category-sort-input').value = cat.sort_order || 1;
    }
    var cpRes = await db.from('products').select('id').eq('is_active',true).eq('category_id', catId);
    catProducts = (cpRes.data || []).map(function(p) { return p.id; });
  }

  // Barcha mahsulotlarni olish
  var pRes = await db.from('products').select('id,name,code,category_id').eq('is_active', true).order('name');
  var allProds = pRes.data || [];
  section.style.display = 'block';

  checklist.innerHTML = allProds.map(function(p) {
    var isChecked = catProducts.indexOf(p.id) >= 0;
    var isOther = p.category_id && p.category_id !== catId;
    var otherCat = isOther ? allCategories.find(function(c){ return c.id === p.category_id; }) : null;
    return '<div class="product-select-item" style="cursor:pointer;' + (isOther ? 'opacity:.5' : '') + '" onclick="toggleCatProduct(this,\'' + p.id + '\')">' +
      '<div style="display:flex;align-items:center;gap:8px;flex:1">' +
        '<div style="width:20px;height:20px;border:1.5px solid ' + (isChecked ? 'var(--accent)' : 'var(--border)') + ';border-radius:4px;display:flex;align-items:center;justify-content:center;flex-shrink:0;background:' + (isChecked ? 'var(--accent-light)' : 'transparent') + ';transition:all .15s" data-check="' + (isChecked?1:0) + '">' +
          (isChecked ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : '') +
        '</div>' +
        '<div><div class="product-select-item-name">' + htmlEscape(p.name) + '</div>' +
        '<div class="product-select-item-code">' + htmlEscape(p.code) +
        (otherCat ? ' · ' + (otherCat.icon||'') + ' ' + htmlEscape(otherCat.name) : '') +
        '</div></div>' +
      '</div>' +
    '</div>';
  }).join('');

  showSheet('category-edit-sheet');
}

function toggleCatProduct(el, productId) {
  var cb = el.querySelector('[data-check]');
  var isChecked = cb.dataset.check === '1';
  cb.dataset.check = isChecked ? '0' : '1';
  cb.style.borderColor = isChecked ? 'var(--border)' : 'var(--accent)';
  cb.style.background = isChecked ? 'transparent' : 'var(--accent-light)';
  cb.innerHTML = isChecked ? '' : '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>';
  el.style.opacity = '1';
}

async function saveCategory() {
  var id = document.getElementById('category-edit-id').value;
  var icon = document.getElementById('category-emoji-input').value.trim();
  var name = document.getElementById('category-name-input').value.trim();
  var sortOrder = parseInt(document.getElementById('category-sort-input').value) || 1;
  if (!name) { showToast(t('cat_name_err'), 'error'); return; }

  var btn = btnStart('category-save-btn', t('saving'));
  if (!btn) return;
  try {
    var catId = id;
    if (id) {
      await db.from('categories').update({ name:name, icon:icon, sort_order:sortOrder }).eq('id', id);
    } else {
      var res = await db.from('categories').insert({ name:name, icon:icon, sort_order:sortOrder, is_active:true }).select().single();
      catId = res.data.id;
    }

    // Mahsulotlarni yangilash — belgilangan mahsulotlarni bu kategoriyaga biriktirish
    var checkboxes = document.querySelectorAll('#category-products-checklist [data-check]');
    var items = document.querySelectorAll('#category-products-checklist .product-select-item');
    var checkedIds = [];
    var uncheckedIds = [];
    items.forEach(function(item, i) {
      var pId = item.getAttribute('onclick').match(/'([^']+)'\)$/);
      if (!pId) return;
      pId = pId[1];
      var cb = item.querySelector('[data-check]');
      if (cb.dataset.check === '1') checkedIds.push(pId);
      else uncheckedIds.push(pId);
    });

    // Belgilangan mahsulotlarga category_id qo'yish
    if (checkedIds.length) {
      await db.from('products').update({ category_id: catId }).in('id', checkedIds);
    }
    // Belgisi olib tashlangan mahsulotlardan category_id ni olib tashlash (faqat bu kategoriyaga tegishli bo'lganlar)
    if (uncheckedIds.length) {
      await db.from('products').update({ category_id: null }).in('id', uncheckedIds).eq('category_id', catId);
    }

    showToast(t('cat_saved'));
    hideSheet('category-edit-sheet');
    await loadCategories();
    renderCategoryManageList();
    loadProducts();
  } catch(e) { showToast(e.message, 'error'); }
  finally { btnEnd(btn); }
}

async function deleteCategory(catId) {
  var ok = await showConfirm(t('cat_delete_title'), t('cat_delete_msg'), t('confirm_delete_btn'));
  if (!ok) return;
  try {
    // Mahsulotlardan category_id ni olib tashlash
    await db.from('products').update({ category_id: null }).eq('category_id', catId);
    // Kategoriyani o'chirish (soft delete)
    await db.from('categories').update({ is_active: false }).eq('id', catId);
    showToast(t('cat_deleted'));
    await loadCategories();
    renderCategoryManageList();
    loadProducts();
  } catch(e) { showToast(e.message, 'error'); }
}

// ===================== MAHSULOT ANALIZI =====================
async function loadProductDetail(productId) {
  document.querySelectorAll('.page').forEach(function(p){ p.classList.remove('active'); });
  document.getElementById('page-product-detail').classList.add('active');
  document.getElementById('page-title').textContent = t('page_product_detail');
  var el = document.getElementById('product-detail-content');
  el.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';
  try {
    var results = await Promise.all([
      db.from('products').select('*').eq('id', productId).single(),
      db.from('spiska_items')
        .select('*, spiska(status, created_at, customers(full_name))')
        .eq('product_id', productId)
        .order('created_at', {ascending:false}),
    ]);
    var p = results[0].data;
    var items = results[1].data || [];
    var soldItems = items.filter(function(i){ return i.spiska && i.spiska.status === 'closed'; });
    var totalQty = soldItems.reduce(function(s,i){ return s+(i.quantity||0); }, 0);
    var totalRevenue = soldItems.reduce(function(s,i){ return s+(i.total_price||0); }, 0);
    var sellPrice = p.sell_price || p.price || 0;
    var costPrice = p.cost_price || 0;
    var totalCost = soldItems.reduce(function(s,i){ return s + (Number(i.cost_price != null ? i.cost_price : costPrice)||0) * (i.quantity||0); }, 0);
    var totalProfit = totalRevenue - totalCost;
    var marginPct = costPrice > 0 ? Math.round(((sellPrice-costPrice)/costPrice)*100) : 0;
    renderProductDetail(p, soldItems, totalQty, totalRevenue, totalCost, totalProfit, marginPct);
  } catch(e) {
    el.innerHTML = '<div class="empty-state"><div class="empty-text">' + t("err_generic") + ': ' + e.message + '</div></div>';
  }
}

function renderProductDetail(p, soldItems, totalQty, totalRevenue, totalCost, totalProfit, marginPct) {
  var el = document.getElementById('product-detail-content');
  var sellPrice = p.sell_price || p.price || 0;
  var costPrice = p.cost_price || 0;

  // Oylik grafik
  var monthlyData = {};
  soldItems.forEach(function(item) {
    var d = new Date(item.created_at);
    var key = d.getFullYear() + '-' + (d.getMonth()+1);
    if (!monthlyData[key]) monthlyData[key] = { revenue:0, profit:0, label:d.toLocaleDateString('uz-UZ',{month:'short'}) };
    monthlyData[key].revenue += item.total_price || 0;
    monthlyData[key].profit += (item.total_price||0) - (costPrice*(item.quantity||0));
  });
  var months = Object.values(monthlyData).slice(-6);
  var maxRev = Math.max.apply(null, months.map(function(m){ return m.revenue; })) || 1;
  var barHtml = months.length
    ? '<div style="display:flex;align-items:flex-end;gap:6px;height:80px;margin-top:8px">' +
        months.map(function(m) {
          var h = Math.max((m.revenue/maxRev)*100, m.revenue>0?8:0);
          return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px">' +
            '<div style="font-size:.55rem;color:var(--text-muted);font-weight:600">' + (m.revenue>0 ? fmt(Math.round(m.revenue/1000))+'K' : '') + '</div>' +
            '<div style="width:100%;height:'+h+'%;background:var(--accent);border-radius:4px 4px 0 0;min-height:'+(m.revenue>0?'4px':'0')+'"></div>' +
            '<div style="font-size:.6rem;color:var(--text-muted)">' + m.label + '</div>' +
          '</div>';
        }).join('') + '</div>'
    : '<div style="text-align:center;padding:16px;color:var(--text-muted);font-size:.82rem">' + t('prod_detail_no_sales') + '</div>';

  var recentHtml = soldItems.slice(0,8).map(function(item) {
    var custName = (item.spiska&&item.spiska.customers&&item.spiska.customers.full_name)||'—';
    var itemProfit = (item.total_price||0) - (costPrice*(item.quantity||0));
    return '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border)">' +
      '<div style="flex:1">' +
        '<div style="font-size:.82rem;font-weight:600">' + custName + '</div>' +
        '<div style="font-size:.72rem;color:var(--text-muted)">' + fmtDateShort(item.created_at) + ' · ' + item.quantity + ' ' + t('pieces') + '</div>' +
      '</div>' +
      '<div style="text-align:right">' +
        '<div style="font-size:.82rem;font-weight:700;color:var(--accent);font-family:JetBrains Mono,monospace">' + fmt(item.total_price) + " so\'m</div>" +
        (costPrice>0 ? '<div style="font-size:.7rem;color:var(--success);font-weight:600">+' + fmt(itemProfit) + " so\'m</div>" : '') +
      '</div>' +
    '</div>';
  }).join('');

  el.innerHTML =
    '<button class="back-btn" onclick="navigate(\'products\')">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg> ' + t('spiska_back') +
    '</button>' +
    '<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">' +
      '<div class="list-item-avatar amber" style="width:52px;height:52px;border-radius:14px">' +
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>' +
      '</div>' +
      '<div style="flex:1">' +
        '<div style="font-size:1.1rem;font-weight:800">' + htmlEscape(p.name) + '</div>' +
        '<span style="font-family:JetBrains Mono,monospace;background:var(--bg-tertiary);padding:1px 6px;border-radius:4px;font-size:.72rem">' + htmlEscape(p.code) + '</span>' +
      '</div>' +
      '<button class="btn-icon" onclick="openProductSheet(\'' + p.id + '\',\'' + attrEscape(p.name) + '\',\'' + attrEscape(p.code) + '\',' + costPrice + ',' + sellPrice + ',\'' + (p.category_id||'') + '\')">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>' +
      '</button>' +
    '</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">' +
      '<div style="background:var(--danger-light);border-radius:var(--radius-md);padding:14px">' +
        '<div style="font-size:.62rem;font-weight:700;color:var(--danger);text-transform:uppercase;margin-bottom:4px">' + t('prod_detail_cost_price') + '</div>' +
        '<div style="font-size:1.05rem;font-weight:800;color:var(--danger);font-family:JetBrains Mono,monospace">' + fmt(costPrice) + " so\'m</div>" +
      '</div>' +
      '<div style="background:var(--accent-light);border-radius:var(--radius-md);padding:14px">' +
        '<div style="font-size:.62rem;font-weight:700;color:var(--accent);text-transform:uppercase;margin-bottom:4px">' + t('prod_detail_sell_price') + '</div>' +
        '<div style="font-size:1.05rem;font-weight:800;color:var(--accent);font-family:JetBrains Mono,monospace">' + fmt(sellPrice) + " so\'m</div>" +
        '<div style="font-size:.68rem;color:var(--text-muted)">+' + marginPct + '% ' + t('prod_detail_markup').replace('%','').trim() + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="stats-grid" style="grid-template-columns:repeat(2,1fr);margin-bottom:16px">' +
      '<div class="stat-card" style="padding:14px"><div class="stat-label">' + t('prod_detail_sold') + '</div><div class="stat-value" style="font-size:1.4rem">' + Math.round(totalQty) + '</div><div class="stat-trend">' + t('pieces') + '</div></div>' +
      '<div class="stat-card" style="padding:14px"><div class="stat-label">' + t('prod_detail_revenue') + '</div><div class="stat-value" style="font-size:.9rem;color:var(--accent)">' + fmt(totalRevenue) + '</div><div class="stat-trend">' + t('som') + '</div></div>' +
      '<div class="stat-card" style="padding:14px"><div class="stat-label">' + t('prod_detail_cost_total') + '</div><div class="stat-value" style="font-size:.9rem;color:var(--danger)">' + fmt(totalCost) + '</div><div class="stat-trend">' + t('som') + '</div></div>' +
      '<div class="stat-card" style="padding:14px"><div class="stat-label">' + t('prod_detail_profit') + '</div><div class="stat-value" style="font-size:.9rem;color:var(--success)">' + fmt(totalProfit) + '</div><div class="stat-trend">' + t('som') + '</div></div>' +
    '</div>' +
    '<div class="chart-wrap"><div class="chart-title">' + t('prod_detail_monthly') + '</div>' + barHtml + '</div>' +
    '<div class="section-label">' + t('prod_detail_recent') + '</div>' +
    '<div class="card">' + (recentHtml || '<div style="text-align:center;padding:16px;color:var(--text-muted);font-size:.82rem">' + t('prod_detail_no_sales') + '</div>') + '</div>';
}

