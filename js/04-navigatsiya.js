// ===================== ROUTER =====================
var currentPage = null;
var lastNavData = null;

function navigate(page, data) {
  soundTap(); hapticLight();
  if (page !== 'dashboard') checkSession(); // bosh sahifa sessiyani o'z so'rovida tekshiradi
  currentPage = page;
  lastNavData = data;
  document.querySelectorAll('.page').forEach(function(p) { p.classList.remove('active'); });
  document.querySelectorAll('.nav-item').forEach(function(n) { n.classList.remove('active'); });
  document.querySelectorAll('.sidebar-nav-item').forEach(function(n) { n.classList.remove('active'); });

  var pageEl = document.getElementById('page-' + page);
  if (pageEl) pageEl.classList.add('active');
  var navEl = document.getElementById('nav-' + page);
  if (navEl) navEl.classList.add('active');
  var snavEl = document.getElementById('snav-' + page);
  if (snavEl) snavEl.classList.add('active');

  var titles = {
    dashboard: t('page_dashboard'), spiska: t('page_spiska'),
    customers: t('page_customers'), products: t('page_products'),
    history: t('page_history'), settings: t('page_settings'),
    stats: t('page_stats'), 'spiska-detail': t('page_spiska_detail'),
    'customer-detail': t('page_customer_detail'), 'product-detail': t('page_product_detail')
  };
  var headerTitle = document.getElementById('page-title');
  if (headerTitle) headerTitle.textContent = titles[page] || 'Nina';

  if (page === 'dashboard') loadDashboard();
  else if (page === 'spiska') {
    // Qidiruvni tozalash
    currentSpiskaSearch = '';
    var si = document.getElementById('spiska-search');
    if (si) si.value = '';
    loadSpiskaList();
  }
  else if (page === 'customers') loadCustomers();
  else if (page === 'products') loadProducts();
  else if (page === 'history') loadHistory();
  else if (page === 'settings') loadSettings();
  else if (page === 'expenses') loadExpenses();
  else if (page === 'our-debts') loadOurDebts();
  else if (page === 'our-debt-detail' && data) loadOurDebtDetail(data);
  else if (page === 'audit') loadAudit();
  else if (page === 'stats') { currentStatsSub='overview'; switchStatsSub('overview'); }
  else if (page === 'spiska-detail' && data) loadSpiskaDetail(data);
  else if (page === 'customer-detail' && data) loadCustomerDetail(data);
  else if (page === 'product-detail' && data) loadProductDetail(data);

  // Sahifani yuqoriga qaytarish
  var pageEl2 = document.getElementById('page-' + page);
  if (pageEl2) pageEl2.scrollTop = 0;
}

// ===================== DASHBOARD =====================
async function loadDashboard() {
  // Set today's date
  var today = new Date();
  var dateEl = document.getElementById('today-date');
  if (dateEl) {
    dateEl.textContent = today.toLocaleDateString('uz-UZ', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      timeZone: 'Asia/Tashkent'
    });
  }

  var ids = ['stat-open','stat-closed','stat-customers','stat-products','stat-total-items'];
  ids.forEach(function(id) { var el = document.getElementById(id); if (el) el.style.opacity = '.4'; });

  try {
    // Hammasi bitta so'rovda: baza uzoqda, har bir alohida so'rov vaqt oladi
    var d = must(await db.rpc('rpc_dashboard')).data;
    if (currentAdmin && d.admin_id !== currentAdmin.id) { forceLogin(); return; }
    [d.open, d.closed, d.customers, d.products, Math.round(d.qty)].forEach(function(v, i) { animateCount(ids[i], v); });
    showBellCount(d.unread);
    renderRecentSpiska(d.recent);
    prefetchLists();
  } catch(e) { console.error(e); showToast(errText(e), 'error'); }
}

// Bosh sahifa chiqqach, ro'yxatlarni orqa fonda tayyorlab qo'yamiz: sahifa va oynalar darrov ochiladi
var _prefetched = false;
function prefetchLists() {
  if (_prefetched) return;
  _prefetched = true;
  loadSpiskaList(); loadCustomers(); loadProducts();
}

function animateCount(id, target) {
  var el = document.getElementById(id);
  if (!el) return;
  el.style.opacity = '1';
  var start = Number(el.textContent) || 0;
  if (target === start) { el.textContent = target; return; }
  var duration = 250;
  var startTime = performance.now();
  function update(now) {
    var elapsed = now - startTime;
    var progress = Math.min(elapsed / duration, 1);
    var ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(start + (target - start) * ease);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function renderRecentSpiska(list) {
  var el = document.getElementById('recent-spiska-list');
  if (!list.length) {
    el.innerHTML = renderEmpty(
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
      t('spiska_empty_title'), t('spiska_empty_sub')
    );
    return;
  }
  el.innerHTML = list.map(function(s) { return createSpiskaItem(s); }).join('');
}

// ===================== SPISKA LIST =====================
var spiskaCache = [];
async function loadSpiskaList() {
  var el = document.getElementById('spiska-list');
  showLoading(el);
  try {
    // Ochiqlari birinchi keladi: bitta javobga 1000 ta yozuv sig'adi, ochiq spiska hech qachon tushib qolmaydi
    var res = must(await db.from('spiska').select('*, customers(full_name)')
      .order('status', {ascending:false}).order('created_at', {ascending:false}));
    spiskaCache = res.data.sort(function(a, b) { return a.created_at < b.created_at ? 1 : -1; });
    renderSpiskaList();
  } catch(e) { el.innerHTML = '<div class="empty-state"><div class="empty-text">' + errText(e) + '</div></div>'; }
}

// Filtr va qidiruv telefonning o'zida, bazaga qayta so'rov ketmaydi
function renderSpiskaList() {
  var el = document.getElementById('spiska-list');
  var search = currentSpiskaSearch.trim().toLowerCase();
  var list = spiskaCache.filter(function(s) {
    if (currentFilter && s.status !== currentFilter) return false;
    return !search || ((s.customers && s.customers.full_name) || '').toLowerCase().indexOf(search) >= 0;
  });
  if (!list.length) {
    el.innerHTML = renderEmpty(
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
      currentSpiskaSearch ? t('search_not_found_title') : t('spiska_empty_title'),
      currentSpiskaSearch ? t('search_not_found_spiska_sub', currentSpiskaSearch) : t('spiska_empty_sub')
    );
    return;
  }
  el.innerHTML = list.map(function(s) { return createSpiskaItem(s); }).join('');
}

var searchSpiska = debounce(function(q) {
  currentSpiskaSearch = q;
  renderSpiskaList();
}, 100);

function filterSpiska(btn, status) {
  currentFilter = status;
  document.querySelectorAll('#page-spiska .filter-tab').forEach(function(t) { t.classList.remove('active'); });
  btn.classList.add('active');
  renderSpiskaList();
}

function createSpiskaItem(s) {
  var customer = (s.customers && s.customers.full_name) || '—';
  var isOpen = s.status === 'open';
  var badge = isOpen
    ? '<span class="badge badge-open"><svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><circle cx="12" cy="12" r="8"/></svg>Ochiq</span>'
    : '<span class="badge badge-closed"><svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>Yopilgan</span>';

  var avatarSvg = isOpen
    ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>'
    : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

  return '<div class="list-item" style="position:relative" onclick="loadSpiskaDetail(\'' + s.id + '\')">' +
    '<div class="list-item-avatar ' + (isOpen ? '' : 'green') + '">' + avatarSvg + '</div>' +
    '<div class="list-item-info">' +
      '<div class="list-item-title">' + customer + '</div>' +
      '<div class="list-item-subtitle">' + fmtDateShort(s.created_at) + '</div>' +
    '</div>' +
    '<div class="list-item-right">' +
      '<div class="list-item-amount">' + fmt(s.total_amount) + ' so\'m</div>' +
      badge +
    '</div>' +
    '<button class="btn-icon btn-icon-danger" onclick="event.stopPropagation();confirmDeleteSpiska(\'' + s.id + '\')" ' +
      'style="position:absolute;top:50%;right:8px;transform:translateY(-50%);width:32px;height:32px;border-radius:8px;opacity:0;transition:opacity .2s" ' +
      'onmouseenter="this.style.opacity=\'1\'" onmouseleave="this.style.opacity=\'0\'" ' +
      'title="O\'chirish">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>' +
    '</button>' +
  '</div>';
}

