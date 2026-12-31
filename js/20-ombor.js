// ===================== OMBOR TIZIMI =====================
var whFilter = 'all';
var whCatFilter = 'all';
var whAllProducts = [];

async function loadWarehouse() {
  var el = document.getElementById('warehouse-list');
  showLoading(el);
  try {
    var results = await Promise.all([
      db.from('products').select('id,name,code,stock,min_stock,unit,category_id,sell_price,is_active').eq('is_active',true).order('name'),
      loadCategories(),
      db.from('warehouse_transactions').select('*').order('created_at',{ascending:false}).limit(20)
    ]);
    whAllProducts = results[0].data || [];
    var history = results[2].data || [];

    // Statistikalar
    var totalProducts = whAllProducts.length;
    var totalStock = whAllProducts.reduce(function(s,p){ return s+(p.stock||0); },0);
    var lowStock = whAllProducts.filter(function(p){ return (p.stock||0) > 0 && (p.min_stock||0) > 0 && (p.stock||0) <= (p.min_stock||0); }).length;
    var zeroStock = whAllProducts.filter(function(p){ return (p.stock||0) <= 0; }).length;

    _set('wh-stat-total', totalProducts);
    _set('wh-stat-stock', Math.round(totalStock));
    _set('wh-stat-low', lowStock);
    _set('wh-stat-zero', zeroStock);

    // Kategoriya pills
    renderProductCatPills(document.getElementById('wh-cat-pills'), whAllProducts, 'warehouse');

    // Ro'yxat
    renderWarehouseList(whAllProducts, el);

    // Tarix
    renderWhHistory(history);
  } catch(e) { el.innerHTML = '<div class="empty-state"><div class="empty-text">' + t('err_generic') + ': '+e.message+'</div></div>'; }
}

function filterWarehouse(btn, type) {
  whFilter = type;
  document.querySelectorAll('#page-warehouse .filter-tab').forEach(function(t){ t.classList.remove('active'); });
  btn.classList.add('active');
  applyWhFilter();
}

function searchWarehouse(q) {
  applyWhFilter(q);
}

function applyWhFilter(q) {
  q = q || (document.getElementById('wh-search') ? document.getElementById('wh-search').value : '');
  var list = whAllProducts;

  // Kategoriya filter
  if (whCatFilter !== 'all') {
    list = list.filter(function(p) {
      if (whCatFilter === 'none') return !p.category_id;
      return p.category_id === whCatFilter;
    });
  }

  // Status filter
  if (whFilter === 'low') list = list.filter(function(p){ return (p.stock||0) > 0 && (p.min_stock||0) > 0 && (p.stock||0) <= (p.min_stock||0); });
  else if (whFilter === 'zero') list = list.filter(function(p){ return (p.stock||0) <= 0; });
  else if (whFilter === 'instock') list = list.filter(function(p){ return (p.stock||0) > 0; });

  // Qidiruv
  if (q && q.trim()) {
    var ql = q.toLowerCase();
    list = list.filter(function(p){ return p.name.toLowerCase().indexOf(ql)>=0 || p.code.toLowerCase().indexOf(ql)>=0; });
  }

  renderWarehouseList(list, document.getElementById('warehouse-list'));
}

function renderWarehouseList(list, el) {
  if (!list.length) {
    el.innerHTML = renderEmpty(
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>',
      t('wh_empty_title'), t('wh_empty_sub')
    );
    return;
  }
  el.innerHTML = list.map(function(p) {
    var stock = p.stock || 0;
    var minStock = p.min_stock || 0;
    var isLow = stock > 0 && minStock > 0 && stock <= minStock;
    var isZero = stock <= 0;
    var statusColor = isZero ? 'var(--danger)' : isLow ? 'var(--warning)' : 'var(--success)';
    var statusBg = isZero ? 'var(--danger-light)' : isLow ? 'var(--warning-light)' : 'var(--success-light)';
    var statusText = isZero ? t('wh_status_out') : isLow ? t('wh_status_low') : t('wh_status_ok');
    var unit = p.unit || t('wh_unit_default');

    return '<div class="list-item" onclick="openWhDetailSheet(\''+p.id+'\')">' +
      '<div class="list-item-avatar" style="background:'+statusBg+';color:'+statusColor+'">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>' +
      '</div>' +
      '<div class="list-item-info">' +
        '<div class="list-item-title">' + htmlEscape(p.name) + '</div>' +
        '<div style="display:flex;align-items:center;gap:5px;margin-top:3px">' +
          '<span style="font-family:JetBrains Mono,monospace;background:var(--bg-tertiary);padding:1px 6px;border-radius:4px;font-size:.68rem">' + htmlEscape(p.code) + '</span>' +
          '<span style="font-size:.65rem;font-weight:700;background:'+statusBg+';color:'+statusColor+';padding:1px 6px;border-radius:4px">'+statusText+'</span>' +
        '</div>' +
      '</div>' +
      '<div style="text-align:right">' +
        '<div style="font-size:1.1rem;font-weight:800;color:'+statusColor+';font-family:JetBrains Mono,monospace">' + Math.round(stock) + '</div>' +
        '<div style="font-size:.65rem;color:var(--text-muted)">' + unit + '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function renderWhHistory(history) {
  var el = document.getElementById('wh-history');
  if (!history || !history.length) {
    el.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-muted);font-size:.82rem">' + t('wh_no_history') + '</div>';
    return;
  }
  el.innerHTML = history.map(function(h) {
    var isIn = h.type === 'in';
    var isSpiska = h.type === 'spiska_out';
    var icon = isIn ? '📥' : isSpiska ? '📋' : '📤';
    var color = isIn ? 'var(--success)' : 'var(--danger)';
    var sign = isIn ? '+' : '-';
    var typeLabel = isIn ? t('wh_hist_in') : isSpiska ? t('wh_hist_spiska') : h.type === 'adjust' ? t('wh_hist_adjust') : t('wh_hist_out');
    return '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border)">' +
      '<div style="font-size:1.2rem">' + icon + '</div>' +
      '<div style="flex:1;min-width:0">' +
        '<div style="font-size:.82rem;font-weight:600">' + htmlEscape(h.product_name) + '</div>' +
        '<div style="font-size:.7rem;color:var(--text-muted)">' + typeLabel + (h.note ? ' · '+htmlEscape(h.note) : '') + '</div>' +
        '<div style="font-size:.65rem;color:var(--text-muted)">' + fmtDateShort(h.created_at) + (h.admin_name ? ' · '+htmlEscape(h.admin_name) : '') + '</div>' +
      '</div>' +
      '<div style="text-align:right">' +
        '<div style="font-weight:800;color:'+color+';font-family:JetBrains Mono,monospace;font-size:.9rem">' + sign + Math.round(h.quantity) + '</div>' +
        '<div style="font-size:.65rem;color:var(--text-muted)">' + Math.round(h.stock_before) + ' → ' + Math.round(h.stock_after) + '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

// Kirim/Chiqim sheetlar
async function openWarehouseInSheet() {
  var res = await db.from('products').select('id,name,code,stock,unit').eq('is_active',true).order('name');
  whAllProducts = res.data || [];
  document.getElementById('wh-in-search').value = '';
  document.getElementById('wh-in-product-id').value = '';
  document.getElementById('wh-in-qty').value = '1';
  document.getElementById('wh-in-qty').dataset.rawValue = '1';
  document.getElementById('wh-in-note').value = '';
  document.getElementById('wh-in-selected').classList.add('hidden');
  renderWhProductList('in', whAllProducts);
  showSheet('wh-in-sheet');
}

async function openWarehouseOutSheet() {
  var res = await db.from('products').select('id,name,code,stock,unit').eq('is_active',true).order('name');
  whAllProducts = res.data || [];
  document.getElementById('wh-out-search').value = '';
  document.getElementById('wh-out-product-id').value = '';
  document.getElementById('wh-out-qty').value = '1';
  document.getElementById('wh-out-qty').dataset.rawValue = '1';
  document.getElementById('wh-out-note').value = '';
  document.getElementById('wh-out-selected').classList.add('hidden');
  document.getElementById('wh-out-stock-hint').textContent = '';
  renderWhProductList('out', whAllProducts);
  showSheet('wh-out-sheet');
}

function filterWhProducts(mode, q) {
  var list = whAllProducts;
  if (q && q.trim()) {
    var ql = q.toLowerCase();
    list = list.filter(function(p){ return p.name.toLowerCase().indexOf(ql)>=0 || p.code.toLowerCase().indexOf(ql)>=0; });
  }
  renderWhProductList(mode, list);
}

function renderWhProductList(mode, list) {
  var el = document.getElementById('wh-'+mode+'-product-list');
  if (!list.length) { el.innerHTML = '<div style="padding:12px;text-align:center;color:var(--text-muted);font-size:.82rem">' + t('wh_not_found') + '</div>'; return; }
  el.innerHTML = list.map(function(p) {
    var stock = p.stock || 0;
    return '<div class="product-select-item" onclick="selectWhProduct(\''+mode+'\',\''+p.id+'\',\''+attrEscape(p.name)+'\','+stock+',\''+attrEscape(p.unit||t('wh_unit_default'))+'\')">' +
      '<div><div class="product-select-item-name">'+htmlEscape(p.name)+'</div>' +
      '<div class="product-select-item-code">'+htmlEscape(p.code)+' · ' + t('wh_store_prefix') + ' '+Math.round(stock)+'</div></div>' +
      '<div style="font-weight:700;font-family:JetBrains Mono,monospace;font-size:.85rem;color:'+(stock>0?'var(--success)':'var(--danger)')+'">'+Math.round(stock)+'</div>' +
    '</div>';
  }).join('');
}

function selectWhProduct(mode, id, name, stock, unit) {
  document.getElementById('wh-'+mode+'-product-id').value = id;
  document.getElementById('wh-'+mode+'-product-id').dataset.stock = stock;
  document.getElementById('wh-'+mode+'-product-id').dataset.name = name;
  document.getElementById('wh-'+mode+'-selected-text').textContent = name + ' (' + t('wh_store_prefix').replace(':','').toLowerCase() + ': '+Math.round(stock)+' '+unit+')';
  document.getElementById('wh-'+mode+'-selected').classList.remove('hidden');
  document.getElementById('wh-'+mode+'-search').value = name;
  document.getElementById('wh-'+mode+'-product-list').innerHTML = '';
  if (mode === 'out') {
    document.getElementById('wh-out-stock-hint').textContent = t('wh_in_store_prefix') + ' ' + Math.round(stock) + ' ' + unit;
  }
}

async function saveWarehouseMove(mode) {
  var productId = document.getElementById('wh-'+mode+'-product-id').value;
  var qty = getRawNumber(document.getElementById('wh-'+mode+'-qty'));
  var note = document.getElementById('wh-'+mode+'-note').value.trim();

  if (!productId) { showToast(t('wh_select_product_err'), 'error'); return; }
  if (!qty || qty <= 0) { showToast(t('wh_enter_qty_err'), 'error'); return; }

  // Chiqimda ombordagidan ko'p bo'lsa ogohlantirish
  if (mode === 'out') {
    var currentStock = parseFloat(document.getElementById('wh-out-product-id').dataset.stock) || 0;
    if (qty > currentStock) {
      var ok = await showConfirm(t('wh_not_enough_title'), t('wh_not_enough_msg', [Math.round(currentStock), Math.round(qty)]), t('wh_continue_btn'));
      if (!ok) return;
    }
  }

  var btnId = 'wh-'+mode+'-save-btn';
  var btn = btnStart(btnId, t('saving'));
  if (!btn) return;

  try {
    var type = mode === 'in' ? 'in' : 'out';
    var res = await db.rpc('warehouse_manual', { p_product_id: productId, p_type: type, p_quantity: qty, p_note: note || null });

    if (res.error) throw res.error;
    var result = res.data;
    if (result && !result.success) throw new Error(result.error || t('wh_error_generic'));

    soundSuccess(); hapticSuccess();
    var productName = document.getElementById('wh-'+mode+'-product-id').dataset.name || '';
    hideSheet('wh-'+mode+'-sheet');
    showToast((mode === 'in' ? '📥 ' + t('wh_in_toast') : '📤 ' + t('wh_out_toast')) + ': ' + productName + ' ' + (mode==='in'?'+':'-') + Math.round(qty));

    // AUDIT
    logAudit('warehouse', mode === 'in' ? 'create' : 'update', productName, {
      entityId: productId,
      newValue: (mode==='in'?'+':'-') + Math.round(qty),
      meta: { type: type, note: note, stock_after: result ? result.stock_after : null }
    });

    loadWarehouse();
  } catch(e) { showToast(e.message, 'error'); }
  finally { btnEnd(btn); }
}

// Ombor detail — tezkor kirim/chiqim
async function openWhDetailSheet(productId) {
  // Hozircha tezkor kirim sheet ochib, mahsulotni avval tanlangan holda ko'rsatamiz
  var p = whAllProducts.find(function(x){ return x.id === productId; });
  if (!p) return;
  // Kirim sheetni ochish va mahsulotni avto-tanlash
  await openWarehouseInSheet();
  selectWhProduct('in', p.id, p.name, p.stock||0, p.unit||'dona');
}

