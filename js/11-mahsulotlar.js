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

// ===================== MAHSULOTLAR RO'YXATI =====================
function mahsulotNarxi(p) { return Number(p.sell_price || p.price) || 0; }
(function() {
  var K = Korinish, h = htmlEscape, el = document.getElementById('bl-products');
  var P = { bor: false, tur: 'all', izla: '', sot: {} };

  window.loadProducts = async function() {
    if (!P.bor) el.innerHTML = K.kut; else chiz();
    try {
      var r = await Promise.all([fetchActiveProducts(), db.rpc('rpc_product_sales_breakdown', { p_from: new Date(Date.now() - 90 * 864e5).toISOString(), p_to: null })]);
      // Sotuv soni faqat "Ko'p sotilgan" uchun: kelmasa ham ro'yxat ishlayveradi. Nomi o'zgargan mahsulot bir necha qator bo'lib keladi
      P.sot = {}; (r[1].data || []).forEach(function(x) { P.sot[x.product_id] = (P.sot[x.product_id] || 0) + Number(x.qty); });
      P.bor = true; chiz();
    } catch(e) { if (P.bor) showToast(errText(e), 'error'); else el.innerHTML = K.xato(e); }
  };
  function chiz() {
    if (!el.querySelector('.ich')) {
      el.innerHTML = '<div class="tp"></div>' + K.izlash('p-izla', L('Nomi yoki kodi', 'Название или код'), P.izla) + '<div class="cp" role="group" aria-label="' + L('Turkumlar', 'Категории') + '"></div><div class="ich"></div>';
      document.getElementById('p-izla').oninput = function() { P.izla = this.value; royxat(); };
    }
    el.querySelector('.tp').innerHTML = K.tepa(L('Mahsulotlar', 'Товары'), L(allProducts.length + " ta mahsulot, narxi so'm", 'Всего: ' + allProducts.length + ', цены в сумах'), 'mahsul', 'pl', L('Yangi mahsulot', 'Новый товар'));
    var soni = {}; allProducts.forEach(function(p) { var k = p.category_id || 'yoq'; soni[k] = (soni[k] || 0) + 1; });
    var l = [['all', L('Hammasi', 'Все')]].concat(allProducts.some(function(p) { return P.sot[p.id]; }) ? [['top', L("Ko'p sotilgan", 'Популярные')]] : [], allCategories.filter(function(c) { return soni[c.id]; }).map(function(c) { return [c.id, h(c.name), soni[c.id]]; }), soni.yoq ? [['yoq', t('cat_other'), soni.yoq]] : []);
    if (!l.some(function(x) { return x[0] === P.tur; })) P.tur = 'all';
    var cp = el.querySelector('.cp'), sx = cp.scrollLeft;
    cp.innerHTML = l.map(function(x) { return '<button data-f="' + x[0] + '" aria-pressed="' + (P.tur === x[0]) + '">' + x[1] + (x[2] ? ' <small>' + x[2] + '</small>' : '') + '</button>'; }).join(''); cp.scrollLeft = sx;
    royxat();
  }
  function royxat() {
    var iz = qidiruvMatni(P.izla).trim(), html, l;
    var q = function(p) { return '<button class="q" data-m="' + p.id + '"><span><b>' + h(p.name) + '</b><small>' + L('Kod', 'Код') + ' <strong>' + h(p.code) + '</strong>' + (P.tur === 'top' && !iz ? ', ' + L(K.dona(P.sot[p.id]) + ' sotilgan', 'продано ' + K.dona(P.sot[p.id])) : '') + '</small></span><em>' + fmt(mahsulotNarxi(p)) + '</em></button>'; };
    var gr = function(l) { return '<div class="gr">' + l.map(q).join('') + '</div>'; }, tur = function(k) { return function(p) { return (p.category_id || 'yoq') === k; }; };
    var yoq = function(m) { return '<div class="gr bsh"><span class="bm">' + m + '</span></div>'; };
    if (iz) {
      // Kodi aynan shu bo'lgani birinchi turadi
      var ball = function(p) { var k = qidiruvMatni(p.code); return k === iz ? 0 : k.indexOf(iz) === 0 ? 1 : 2; };
      l = allProducts.filter(function(p) { return qidiruvMatni(p.name + ' ' + p.code).indexOf(iz) >= 0; }).sort(function(a, b) { return ball(a) - ball(b) || a.name.localeCompare(b.name); });
      html = l.length ? '<h2>' + L('Topildi: ', 'Найдено: ') + l.length + '</h2>' + gr(l) : yoq(L('Bunday mahsulot topilmadi', 'Такой товар не найден'));
    } else if (P.tur === 'top') html = '<h2>' + L('Oxirgi 90 kunda', 'За последние 90 дней') + '</h2>' + gr(allProducts.filter(function(p) { return P.sot[p.id]; }).sort(function(a, b) { return P.sot[b.id] - P.sot[a.id]; }).slice(0, 30));
    else if (P.tur !== 'all') html = '<div class="bsh">' + gr(allProducts.filter(tur(P.tur))) + '</div>';
    else html = allCategories.concat([{ id: 'yoq', name: t('cat_other') }]).map(function(c) { l = allProducts.filter(tur(c.id)); return l.length ? '<h2>' + h(c.name) + '</h2>' + gr(l) : ''; }).join('') || yoq(L("Hali mahsulot yo'q", 'Товаров ещё нет'));
    el.querySelector('.ich').innerHTML = html; el.querySelector('.cp').hidden = !!iz;
  }
  el.addEventListener('click', function(e) { var b = e.target.closest('[data-f]'); if (b) { P.tur = b.dataset.f; chiz(); } });
  K.tilda.push(function() { el.innerHTML = ''; });
})();

// ===================== MAHSULOT QO'SHISH, TAHRIRLASH, O'CHIRISH =====================
function calcProductMargin() {
  var cost = getRawNumber(document.getElementById('product-cost-input')) || 0;
  var sell = getRawNumber(document.getElementById('product-sell-input')) || 0;
  var preview = document.getElementById('product-margin-preview');
  var marginVal = document.getElementById('product-margin-value');
  var marginPct = document.getElementById('product-margin-pct');
  if (sell > 0 && cost > 0) {
    var profit = sell - cost;
    var pct = Math.round((profit / cost) * 100);
    if (marginVal) marginVal.textContent = fmt(profit) + ' ' + t('som');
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
    if (id && Korinish.ochiqmi('product-detail')) loadProductDetail(id);
  } catch(e) { showToast(errText(e), 'error'); }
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

  navigate('products');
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
          '<div class="cat-manage-count">' + L(cnt + ' ta mahsulot', 'Товаров: ' + cnt) + '</div>' +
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

// ===================== BITTA MAHSULOT SAHIFASI =====================
(function() {
  var K = Korinish, h = htmlEscape, el = document.getElementById('product-detail-content'), P = null, soralgan = null;

  window.loadProductDetail = async function(id) {
    soralgan = id; K.och('product-detail', id);
    if (!P || P.p.id !== id) { P = null; el.innerHTML = bosh() + K.kut; }
    try {
      var r = await Promise.all([
        db.from('products').select('*').eq('id', id).single(),
        K.hammasi(function() { return db.from('spiska_items').select('quantity,total_price,cost_price,spiska!inner(created_at,closed_at,customer_id,customers(full_name))').eq('product_id', id).eq('spiska.status', 'closed').order('id'); })
      ]);
      if (soralgan !== id) return;
      P = { p: must(r[0]).data, l: r[1], foyda: false }; chiz();
    } catch(e) { if (soralgan === id) { P = null; el.innerHTML = bosh() + K.xato(e); } }
  };
  function bosh() { return K.orqa(P && P.p.is_active !== false ? 'ptahrir' : '', L("O'zgartirish", 'Изменить')); }

  function chiz() {
    var p = P.p, u = mahsulotNarxi(p), tn0 = Number(p.cost_price) || 0, kim = {}, dona = 0, tush = 0, tan = 0, oy = K.oylar(6);
    P.l.forEach(function(i) {
      var s = i.spiska, v = spiskaVaqti(s), q = Number(i.quantity), x = kim[s.customer_id] = kim[s.customer_id] || { id: s.customer_id, n: (s.customers || {}).full_name || '—', q: 0, v: v }, o = oy.find(function(y) { return y.k === K.oyi(v); });
      x.q += q; if (v > x.v) x.v = v; if (o) o.v += q;
      dona += q; tush += Number(i.total_price); tan += q * Number(i.cost_price != null ? i.cost_price : tn0); // tannarx sotilgan paytdagi narxda
    });
    var eng = Math.max.apply(null, oy.map(function(o) { return o.v; })) || 1, kl = Object.keys(kim).map(function(k) { return kim[k]; }).sort(function(a, b) { return b.q - a.q; }), tur = allCategories.find(function(c) { return c.id === p.category_id; });
    var qt = function(a, b, s) { return '<div class="q"><span>' + a + '</span><em class="' + (s || '') + '">' + b + '</em></div>'; }, ft = function(y) { return '<button class="q yan" data-foyda="1">' + y + '</button>'; };
    el.innerHTML = bosh() + '<div class="mh"><p>' + L('Kod ', 'Код ') + h(p.code) + (tur ? ', ' + h(tur.name) : '') + (p.is_active === false ? ', ' + L("o'chirilgan", 'удалён') : '') + '</p><h1>' + h(p.name) + '</h1><div class="s">' + fmt(u) + '<small>' + t('som') + '</small></div></div>' +
      '<div class="ikki"><div class="kol"><h2>' + L('Sotilgan, dona', 'Продано, шт') + '</h2><div class="gr"><div class="qa"><small>' + L('Jami', 'Всего') + '</small><b>' + K.dona(dona) + '</b></div><div class="ch">' + oy.map(function(o, i) { return '<div class="' + (i === 5 ? 'hz' : '') + '"><span>' + fmt(o.v) + '</span><u style="height:' + Math.round(o.v / eng * 72) + '%"></u>' + o.n + '</div>'; }).join('') + '</div></div>' +
      '<h2>' + L('Tannarx va foyda', 'Себестоимость и прибыль') + '</h2><div class="gr">' + (P.foyda ? qt(L('Tannarxi', 'Себестоимость'), fmt(tn0)) + qt(L('Bittasidan foyda', 'Прибыль с 1 шт'), fmt(u - tn0) + (tn0 ? ' (' + Math.round((u - tn0) / tn0 * 100) + '%)' : ''), u < tn0 ? 'qz' : 'hq') + qt(L('Jami tushum', 'Вся выручка'), fmt(tush)) + qt(L('Jami foyda', 'Вся прибыль'), fmt(tush - tan), tush < tan ? 'qz' : 'hq') + ft(L('Yashirish', 'Скрыть')) : ft(L("Ko'rsatish", 'Показать'))) + '</div></div>' +
      '<div class="kol"><h2>' + L('Kim olgan', 'Кто покупал') + '</h2><div class="gr">' + (kl.map(function(x) { return '<button class="q" data-c="' + x.id + '">' + K.av(x.n) + '<span><b>' + h(x.n) + '</b><small>' + L('Oxirgi marta ', 'Последний раз ') + K.sana(x.v) + '</small></span><em>' + K.dona(x.q) + '</em></button>'; }).join('') || '<span class="bm">' + L('Hali sotilmagan', 'Ещё не продавался') + '</span>') + '</div>' +
      (p.is_active === false ? '' : '<div class="gr xv"><button class="q" data-a="pochir">' + L("Mahsulotni o'chirish", 'Удалить товар') + '</button></div>') + '</div></div>';
  }
  Object.assign(K.A, {
    ptahrir: function() { var p = P.p; openProductSheet(p.id, p.name, p.code, p.cost_price, mahsulotNarxi(p), p.category_id || ''); },
    pochir: function() { deleteProduct(P.p.id); }
  });
  el.addEventListener('click', function(e) { if (P && e.target.closest('[data-foyda]')) { P.foyda = !P.foyda; chiz(); } });
  K.tilda.push(function() { P = null; });
})();
