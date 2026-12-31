// ===================== STATISTIKA =====================
// ===================== STATISTIKA PRO =====================
var currentStatsSub    = 'overview';
var currentStatsPeriod = 'month';

function statsSetPeriod(btn, period) {
  currentStatsPeriod = period;
  document.querySelectorAll('#stats-filter-row .filter-tab').forEach(function(t){ t.classList.remove('active'); });
  btn.classList.add('active');
  var customEl = document.getElementById('stats-custom-dates');
  if (customEl) customEl.style.display = period === 'custom' ? 'flex' : 'none';
  if (period !== 'custom') statsLoadCurrent();
}

function filterStats(btn, period) { statsSetPeriod(btn, period); }

function statsGetDateRange() {
  var now = new Date();
  var from = null, to = null;
  if (currentStatsPeriod === 'today') {
    from = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  } else if (currentStatsPeriod === 'week') {
    var d = new Date(now); d.setDate(d.getDate() - 7);
    from = d.toISOString();
  } else if (currentStatsPeriod === 'month') {
    var d2 = new Date(now); d2.setDate(d2.getDate() - 30);
    from = d2.toISOString();
  } else if (currentStatsPeriod === 'custom') {
    var f = document.getElementById('stats-date-from');
    var t2 = document.getElementById('stats-date-to');
    if (f && f.value) from = new Date(f.value).toISOString();
    if (t2 && t2.value) to = new Date(t2.value + 'T23:59:59').toISOString();
  }
  return { from: from, to: to };
}

function switchStatsSub(sub) {
  currentStatsSub = sub;
  document.querySelectorAll('.stats-sub-tab').forEach(function(t){ t.classList.remove('active'); });
  var activeTab = document.getElementById('stab-' + sub);
  if (activeTab) activeTab.classList.add('active');

  var sections = ['overview','customers','products','spiska','expenses','ourdebts'];
  sections.forEach(function(s) {
    var el = document.getElementById('stats-section-' + s);
    if (el) el.style.display = s === sub ? 'block' : 'none';
  });
  var topCust = document.getElementById('stats-section-topcust');
  if (topCust) topCust.style.display = sub === 'overview' ? 'block' : 'none';

  statsLoadCurrent();
}

function statsLoadCurrent() {
  if (currentStatsSub === 'overview')   loadStats();
  else if (currentStatsSub === 'customers') loadStatsCustomers();
  else if (currentStatsSub === 'products')  loadStatsProducts();
  else if (currentStatsSub === 'spiska')    loadStatsSpiska();
  else if (currentStatsSub === 'expenses')  loadStatsExpenses();
  else if (currentStatsSub === 'ourdebts')  loadStatsOurDebts();
}

// ── OVERVIEW ──────────────────────────────────────────
async function loadStats() {
  renderMonthlyChart();
  try {
    var range = statsGetDateRange();
    var q = db.from('spiska').select('*, customers(full_name)').eq('status','closed');
    if (range.from) q = q.gte('closed_at', range.from);
    if (range.to)   q = q.lte('closed_at', range.to);

    // Debt va expenses ni spiskalar bilan PARALLEL olamiz
    var eq = db.from('expenses').select('amount,currency,amount_sum');
    if (range.from) eq = eq.gte('created_at', range.from);
    if (range.to)   eq = eq.lte('created_at', range.to);

    // MUHIM: revenue, tan narx, top-mijoz va top-mahsulot hisoblari endi
    // Postgres RPC orqali serverning o'zida GROUP BY/SUM bilan hisoblanadi.
    // spiska_items jadvali to'g'ridan-to'g'ri tortib olinmaydi, shuning
    // uchun Supabase REST'ning standart 1000-qatorlik javob chegarasi
    // bu yerga endi ta'sir qilmaydi (hozir bazada 1043 ta spiska_items bor).
    var parallel1 = await Promise.all([
      q.order('closed_at', {ascending:false}),
      db.from('customer_debts').select('balance'),
      eq,
      db.rpc('rpc_sales_summary', { p_from: range.from, p_to: range.to }),
      db.rpc('rpc_product_sales_breakdown', { p_from: range.from, p_to: range.to }),
      db.rpc('rpc_customer_sales_breakdown', { p_from: range.from, p_to: range.to }),
      db.rpc('rpc_sales_cost', { p_from: range.from, p_to: range.to }),
    ]);
    parallel1.forEach(must); // bittasi kelmasa, chala hisob ko'rsatilmaydi

    var list = parallel1[0].data || [];
    // MUHIM: faqat musbat balanslar (mijozlar bizga qarzi) qo'shiladi.
    // Manfiy balanslar (biz mijozga qarzdor bo'lgan holatlar) bu yerga
    // qo'shilmaydi — aks holda ular "Jami qarz" ni chalg'ituvchi tarzda
    // kamaytirib ko'rsatgan bo'lardi.
    var totalDebt = (parallel1[1].data||[]).reduce(function(s,d){ return s + Math.max(0, d.balance||0); }, 0);
    var expSum = (parallel1[2].data||[]).reduce(function(s,e){ return s+(e.amount_sum||(e.currency==='sum'?e.amount:0)||0); },0);
    var summaryRow = (parallel1[3].data && parallel1[3].data[0]) || { revenue:0, qty:0, orders_count:0 };
    var productRows = parallel1[4].data || [];
    var customerRows = parallel1[5].data || [];

    var totalRevenue = Number(summaryRow.revenue) || 0;
    var totalOrders  = list.length;
    var uniqueC = {}; list.forEach(function(s){ if(s.customer_id) uniqueC[s.customer_id]=true; });

    _set('ov-revenue', fmt(totalRevenue));
    _set('ov-orders', totalOrders);
    _set('ov-customers', Object.keys(uniqueC).length);
    _set('ov-debt', fmt(totalDebt));

    // Tan narxi — sotilgan paytdagi narx bo'yicha (keyin o'zgartirilsa ham eski foyda buzilmaydi)
    var totalCost = Number(parallel1[6].data) || 0;
    var netProfit = totalRevenue - totalCost - expSum;
    var pct = totalRevenue > 0 ? Math.round((netProfit/totalRevenue)*100) : 0;

    _set('ov-net-profit', fmt(netProfit));
    _set('ov-pr-rev',  fmt(totalRevenue)+" so'm");
    _set('ov-pr-cost', fmt(totalCost)+" so'm");
    _set('ov-pr-exp',  fmt(expSum)+" so'm");
    _set('ov-pr-pct',  (pct>=0?'+':'')+pct+'%');

    // Top mijozlar — allaqachon serverda mijoz bo'yicha guruhlangan
    var topCustomers = customerRows
      .filter(function(c){ return c.customer_id; })
      .map(function(c){ return { name: c.customer_name || '—', total: Number(c.revenue)||0 }; })
      .sort(function(a,b){ return b.total-a.total; })
      .slice(0,5);
    renderTopCustomers(topCustomers);

    // Top mahsulotlar — allaqachon serverda mahsulot bo'yicha guruhlangan
    cachedTopProducts = productRows
      .map(function(p){ return { name: p.product_name, qty: Number(p.qty)||0, revenue: Number(p.revenue)||0 }; })
      .sort(function(a,b){ return b.qty-a.qty; })
      .slice(0,5);
    renderTopProducts(cachedTopProducts, currentProductSort);
  } catch(e){ console.error(e); }
}

// ── MIJOZLAR ──────────────────────────────────────────
async function loadStatsCustomers() {
  try {
    var range = statsGetDateRange();
    var uch = (await Promise.all([
      db.from('customers').select('id,full_name,is_active,created_at'),
      db.from('customer_debts').select('balance').gt('balance', 0),
      db.rpc('rpc_customer_sales_breakdown', { p_from: range.from, p_to: range.to })
    ])).map(must);
    var allCust = uch[0], dr = uch[1], cbRes = uch[2];
    var all = allCust.data || [];
    var total  = all.length;
    var active = all.filter(function(c){ return c.is_active; }).length;

    var debtors = 0;
    debtors = (dr.data||[]).length;

    // Davr ichida yangi mijozlar
    var newCount = all.filter(function(c){
      if (!range.from) return true;
      return new Date(c.created_at) >= new Date(range.from) && (!range.to || new Date(c.created_at) <= new Date(range.to));
    }).length;

    _set('sc-total', total);
    _set('sc-active', active);
    _set('sc-debtors', debtors);
    _set('sc-new', newCount);

    // Top 5 mijoz — mahsulot summasi bo'yicha (spiska.total_amount ISHLATILMAYDI,
    // chunki ba'zi eski yozuvlarda u extra_debt bilan qo'shib hisoblangan bo'lishi
    // mumkin; RPC esa faqat spiska_items.total_price yig'indisini beradi va
    // 1000-qatorlik javob chegarasidan ham xoli).
    var custRows = cbRes.data || [];
    var top5 = custRows
      .filter(function(c){ return c.customer_id; })
      .map(function(c){ return { name: c.customer_name || '—', total: Number(c.revenue)||0 }; })
      .sort(function(a,b){ return b.total-a.total; })
      .slice(0,5);
    _renderRankList('sc-top5-list', top5, function(c){ return fmt(c.total)+" so'm"; }, 'var(--accent)');

    // Oylik yangi mijozlar grafigi
    var months = _getMonths();
    months.forEach(function(m){
      m.val = all.filter(function(c){
        var d = new Date(c.created_at);
        return d >= new Date(m.from) && d <= new Date(m.to);
      }).length;
    });
    _renderBarChart('sc-bar-chart', months, 'var(--accent)', function(v){ return v>0?v+'':''; });
  } catch(e){ console.error(e); }
}

// ── MAHSULOTLAR ───────────────────────────────────────
async function loadStatsProducts() {
  try {
    var range = statsGetDateRange();
    var ikki = (await Promise.all([
      db.from('products').select('id,name,is_active,stock'),
      db.rpc('rpc_product_sales_breakdown', { p_from: range.from, p_to: range.to })
    ])).map(must);
    var pRes = ikki[0], pbRes = ikki[1];
    var allP = pRes.data || [];
    _set('sp-total', allP.length);
    _set('sp-active', allP.filter(function(p){ return p.is_active; }).length);

    // MUHIM: mahsulot bo'yicha sotuv yig'indisi endi Postgres RPC orqali
    // serverda GROUP BY bilan hisoblanadi — spiska_items ni to'g'ridan-to'g'ri
    // tortib olish shart emas, shuning uchun 1000-qatorlik javob chegarasi
    // bu yerga ta'sir qilmaydi.
    var productRows = pbRes.data || [];

    var totalQty = productRows.reduce(function(s,p){ return s+(Number(p.qty)||0); }, 0);
    var totalSum = productRows.reduce(function(s,p){ return s+(Number(p.revenue)||0); }, 0);
    _set('sp-sold-qty', Math.round(totalQty));
    _set('sp-sold-sum', fmt(totalSum));

    var psList = productRows.map(function(p){ return { name: p.product_name, qty: Number(p.qty)||0, revenue: Number(p.revenue)||0 }; });

    // Top 5
    cachedTopProducts = psList.slice().sort(function(a,b){ return b.qty-a.qty; }).slice(0,5);
    renderTopProducts(cachedTopProducts, currentProductSort);

    // Eng kam sotilgan
    var least = psList.slice().sort(function(a,b){ return a.qty-b.qty; }).slice(0,5);
    _renderRankList('sp-least-list', least, function(p){ return Math.round(p.qty)+' dona'; }, 'var(--warning)');
  } catch(e){ console.error(e); }
}

// ── SPISKA ────────────────────────────────────────────
async function loadStatsSpiska() {
  try {
    var range = statsGetDateRange();
    var q = db.from('spiska').select('id,status,created_at,closed_at,customers(full_name)');
    if (range.from) q = q.gte('created_at', range.from);
    if (range.to)   q = q.lte('created_at', range.to);
    var ikki = (await Promise.all([
      q,
      db.from('customer_debts').select('customer_id, balance, customers(full_name)').gt('balance',0).order('balance',{ascending:false}).limit(5)
    ])).map(must);
    var sr = ikki[0], dr = ikki[1];
    var all = sr.data || [];
    var open   = all.filter(function(s){ return s.status==='open'; });
    var closed = all.filter(function(s){ return s.status==='closed'; });

    // MUHIM: yopilgan spiskalar bo'yicha yig'indi va oylik taqsimot endi
    // Postgres RPC orqali serverda hisoblanadi (tanlangan spiska ID'lari
    // asosida) — spiska_items ni to'g'ridan-to'g'ri tortib olish shart
    // emas, shuning uchun 1000-qatorlik javob chegarasi ta'sir qilmaydi.
    var cIds = closed.map(function(s){ return s.id; });
    var totalSum = 0;
    var monthlyRowsById = [];
    if (cIds.length > 0) {
      var rpcResults = await Promise.all([
        db.rpc('rpc_sales_summary_by_ids', { p_ids: cIds }),
        db.rpc('rpc_monthly_sales_by_ids', { p_ids: cIds })
      ]);
      totalSum = Number((rpcResults[0].data && rpcResults[0].data[0] && rpcResults[0].data[0].revenue) || 0);
      monthlyRowsById = rpcResults[1].data || [];
    }

    _set('ss-total-sum', fmt(totalSum));
    _set('ss-total-cnt', all.length+' ta spiska');
    _set('ss-open', open.length);
    _set('ss-closed', closed.length);

    // Top 5 qarzdor — customer_debts
    var top5 = (dr.data||[]).map(function(d){ return {name:(d.customers&&d.customers.full_name)||'—', total:d.balance}; });
    _renderRankList('ss-top5-list', top5, function(c){ return fmt(c.total)+" so'm"; }, 'var(--danger)');

    // Pie chart — ochiq vs yopilgan
    _renderPieChart('ss-pie-chart', [
      {label:'Ochiq', value:open.length,   color:'#F59E0B'},
      {label:'Yopilgan', value:closed.length, color:'#10B981'}
    ]);

    // Oylik bar chart — RPC natijasidan "YYYY-MM-DD" satrni Date obyektiga
    // aylantirmasdan, mahalliy vaqt zonasi ta'siridan xoli holda o'qiymiz.
    var months = _getMonths();
    var monthlyMap = {};
    monthlyRowsById.forEach(function(row){
      var parts = String(row.month_start).split('-');
      var key = parts[0] + '-' + parseInt(parts[1], 10);
      monthlyMap[key] = Number(row.revenue) || 0;
    });
    months.forEach(function(m){
      var d = new Date(m.from);
      var key = d.getFullYear() + '-' + (d.getMonth() + 1);
      m.val = monthlyMap[key] || 0;
    });
    _renderBarChart('ss-bar-chart', months, 'var(--accent)', function(v){ return v>0?fmt(Math.round(v/1000))+'K':''; });
  } catch(e){ console.error(e); }
}

// ── XARAJATLAR ────────────────────────────────────────
async function loadStatsExpenses() {
  try {
    var range = statsGetDateRange();
    var q = db.from('expenses').select('*');
    if (range.from) q = q.gte('created_at', range.from);
    if (range.to)   q = q.lte('created_at', range.to);
    var er = await q.order('created_at', {ascending:false});
    if (er.error) throw er.error;
    var list = er.data || [];

    // Yagona _calcExpTotals — Xarajatlar sahifasi bilan bir xil hisoblash
    var totals = _calcExpTotals(list);
    var totalSum = totals.totalSum;
    var totalUsd = totals.totalUsd;

    _set('se-total-sum', fmt(totalSum));
    _set('se-total-usd', totalUsd > 0 ? '$ '+totalUsd.toFixed(2) : '');
    _set('se-count', list.length);
    _set('se-usd', totalUsd > 0 ? '$ '+totalUsd.toFixed(2) : '0');

    // Kategoriya bo'yicha
    var cats = {}; list.forEach(function(e){
      var c = e.category || e.note || 'Boshqa';
      if (!cats[c]) cats[c] = 0;
      cats[c] += e.amount_sum||(e.currency==='sum'||e.currency==='uzs'?e.amount:0)||0;
    });
    var catList = Object.keys(cats).map(function(c){ return {name:c, total:cats[c]}; }).sort(function(a,b){ return b.total-a.total; });
    var catEl = document.getElementById('se-cat-list');
    if (catEl) {
      if (!catList.length) { catEl.innerHTML = '<div style="text-align:center;padding:16px;color:var(--text-muted);font-size:.82rem">' + t('no_data') + '</div>'; }
      else {
        var maxC = catList[0].total||1;
        catEl.innerHTML = catList.map(function(c,i){
          var pct = Math.round((c.total/maxC)*100);
          var colors = ['var(--danger)','var(--warning)','var(--accent)','var(--success)','#7C3AED'];
          var col = colors[i%colors.length];
          return '<div style="margin-bottom:12px">'+
            '<div style="display:flex;justify-content:space-between;margin-bottom:4px">'+
              '<span style="font-size:.82rem;font-weight:600">'+c.name+'</span>'+
              '<span style="font-size:.82rem;font-weight:700;color:'+col+';font-family:JetBrains Mono,monospace">'+fmt(c.total)+" so'm"+'</span>'+
            '</div>'+
            '<div style="height:6px;background:var(--bg-tertiary);border-radius:3px;overflow:hidden">'+
              '<div style="height:100%;width:'+pct+'%;background:'+col+';border-radius:3px;transition:width .6s cubic-bezier(.22,1,.36,1)"></div>'+
            '</div></div>';
        }).join('');
      }
    }

    // Top xarajatlar
    var top = list.slice(0,5).map(function(e){ return {name:(e.note||e.category||'Xarajat'), total:e.amount_sum||(e.currency==='sum'||e.currency==='uzs'?e.amount:0)||0}; });
    _renderRankList('se-top-list', top, function(e){ return fmt(e.total)+" so'm"; }, 'var(--danger)');

    // Oylik bar chart
    var months = _getMonths();
    months.forEach(function(m){
      m.val = list.filter(function(e){
        return new Date(e.created_at) >= new Date(m.from) && new Date(e.created_at) <= new Date(m.to);
      }).reduce(function(s,e){ return s+(e.amount_sum||(e.currency==='sum'||e.currency==='uzs'?e.amount:0)||0); }, 0);
    });
    _renderBarChart('se-bar-chart', months, 'var(--danger)', function(v){ return v>0?fmt(Math.round(v/1000))+'K':''; });
  } catch(e){ console.error('loadStatsExpenses xato:', e); }
}

// ── BIZNING QARZLAR ───────────────────────────────────
async function loadStatsOurDebts() {
  try {
    // Faqat our_debts dan creditor_name va status kerak (hisob uchun emas)
    var ikki = (await Promise.all([
      db.from('our_debts').select('id,currency,status,creditor_name'),
      db.from('debt_transactions').select('debt_id,type,amount,currency,amount_sum')
    ])).map(must);
    var dr = ikki[0], tr = ikki[1];
    var all = dr.data || [];

    // BARCHA hisob faqat debt_transactions dan
    var txns = tr.data || [];

    // Har bir qarz uchun txns ni guruhlash
    var txnMap = {};
    txns.forEach(function(tx) { (txnMap[tx.debt_id] = txnMap[tx.debt_id] || []).push(tx); });

    var totalSumAll = 0, totalUsd = 0, paid = 0;
    var top5arr = [];

    // Barcha hisob amount_sum (so'm) bazasida
    var totalDebtAll = 0, totalPaidAll = 0;
    all.forEach(function(d) {
      var dTxns = txnMap[d.id] || [];
      var dDebt = 0, dPay = 0;
      var dDebtUsdOrig = 0;   // dollar ko'rsatish uchun
      dTxns.forEach(function(tx) {
        var val = tx.amount_sum != null ? tx.amount_sum
                : (tx.currency === 'usd' ? 0 : (tx.amount || 0));
        if (tx.type === 'debt') {
          dDebt += val;
          if (tx.currency === 'usd') dDebtUsdOrig += tx.amount || 0;
        } else {
          dPay += val;
        }
      });
      totalDebtAll += dDebt;
      totalPaidAll += dPay;
      top5arr.push({
        name: d.creditor_name || '—',
        total: dDebt,
        paid: dPay,
        remain: Math.max(0, dDebt - dPay),
        usdOrig: dDebtUsdOrig,
        currency: d.currency
      });
    });

    var remainAll = Math.max(0, totalDebtAll - totalPaidAll);

    _set('od-total-sum', fmt(totalDebtAll));
    _set('od-paid',      fmt(totalPaidAll));
    _set('od-remain',    fmt(remainAll));

    // Progress
    var pct = totalDebtAll > 0 ? Math.min(100, Math.round((totalPaidAll / totalDebtAll) * 100)) : 0;
    _set('od-progress-pct', pct + '%');
    var pb = document.getElementById('od-progress-bar');
    if (pb) setTimeout(function(){ pb.style.width = pct + '%'; }, 100);

    // Top 5 — eng katta qolgan qarzlar
    top5arr.sort(function(a, b){ return b.remain - a.remain; });
    var top5 = top5arr.slice(0, 5);
    _renderRankList('od-top5-list', top5, function(d){
      var str = fmt(d.remain) + " so'm";
      if (d.currency === 'usd' && d.usdOrig > 0) str = fmt(d.remain) + " so'm";
      return str;
    }, 'var(--danger)');

    // Pie chart
    _renderPieChart('od-pie-chart', [
      {label: "To'langan", value: totalPaidAll, color: '#10B981'},
      {label: 'Qolgan',    value: remainAll,    color: '#EF4444'}
    ]);
  } catch(e){ console.error(e); }
}

// ── HELPER FUNKSIYALAR ────────────────────────────────
function _set(id, val) {
  var el = document.getElementById(id);
  if (el) el.textContent = (val===null||val===undefined) ? '0' : val;
}

function _getMonths() {
  var now = new Date();
  var months = [];
  for (var i=5; i>=0; i--) {
    var d = new Date(now.getFullYear(), now.getMonth()-i, 1);
    months.push({
      label: d.toLocaleDateString('uz-UZ',{month:'short'}),
      from:  new Date(d.getFullYear(), d.getMonth(), 1).toISOString(),
      to:    new Date(d.getFullYear(), d.getMonth()+1, 0, 23, 59, 59).toISOString(),
      val:   0
    });
  }
  return months;
}

function _renderBarChart(elId, months, color, labelFn) {
  var el = document.getElementById(elId);
  if (!el) return;
  var vals = months.map(function(m){ return m.val||0; });
  var maxVal = Math.max.apply(null, vals)||1;
  el.innerHTML = months.map(function(m, i) {
    var h = Math.max(((m.val||0)/maxVal)*100, (m.val>0?5:0));
    var isCurrent = i === months.length-1;
    return '<div class="bar-wrap">'+
      '<div class="bar-val">'+(labelFn?labelFn(m.val||0):'')+'</div>'+
      '<div style="flex:1;display:flex;align-items:flex-end;width:100%">'+
        '<div class="bar" style="height:'+h+'%;background:'+(isCurrent?color:'rgba(37,99,235,.2)')+'">'+
          '<span class="bar-label">'+m.label+'</span>'+
        '</div>'+
      '</div></div>';
  }).join('');
}

function _renderRankList(elId, list, valFn, color) {
  var el = document.getElementById(elId);
  if (!el) return;
  if (!list.length) { el.innerHTML = '<div style="text-align:center;padding:16px;color:var(--text-muted);font-size:.82rem">' + t('no_data') + '</div>'; return; }
  var maxV = list[0]?list[0].total:1;
  var medals = ['🥇','🥈','🥉','4.','5.'];
  el.innerHTML = list.map(function(item, i){
    var pct = maxV>0 ? Math.round((item.total/maxV)*100) : 0;
    return '<div style="margin-bottom:12px">'+
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:4px">'+
        '<span style="font-size:.88rem;width:20px;text-align:center">'+medals[i]+'</span>'+
        '<span style="font-size:.85rem;font-weight:600;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+item.name+'</span>'+
        '<span style="font-size:.82rem;font-weight:700;font-family:JetBrains Mono,monospace;color:'+color+';flex-shrink:0">'+(valFn?valFn(item):item.total)+'</span>'+
      '</div>'+
      '<div style="height:4px;background:var(--bg-tertiary);border-radius:4px;overflow:hidden">'+
        '<div style="height:100%;width:'+pct+'%;background:'+color+';border-radius:4px;transition:width .6s cubic-bezier(.22,1,.36,1)"></div>'+
      '</div></div>';
  }).join('');
}

function _renderPieChart(elId, segments) {
  var el = document.getElementById(elId);
  if (!el) return;
  var total = segments.reduce(function(s,seg){ return s+(seg.value||0); }, 0);
  if (!total) { el.innerHTML = '<div style="text-align:center;padding:16px;color:var(--text-muted);font-size:.82rem">' + t('no_data') + '</div>'; return; }
  var html = '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">';
  // SVG donut
  var size = 120, cx=60, cy=60, r=45, stroke=18;
  var circumference = 2*Math.PI*r;
  var offset = 0;
  var svgCircles = '';
  segments.forEach(function(seg){
    if (!seg.value) return;
    var pct = seg.value/total;
    var dash = pct*circumference;
    var gap  = circumference - dash;
    var rotation = (offset/total)*360 - 90;
    svgCircles += '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+seg.color+'" stroke-width="'+stroke+'" stroke-dasharray="'+dash+' '+gap+'" transform="rotate('+rotation+' '+cx+' '+cy+')" stroke-linecap="butt"/>';
    offset += seg.value;
  });
  html += '<svg width="'+size+'" height="'+size+'" viewBox="0 0 120 120">'+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="var(--bg-tertiary)" stroke-width="'+stroke+'"/>'+
    svgCircles+
    '<text x="'+cx+'" y="'+cy+'" text-anchor="middle" dominant-baseline="middle" style="font-size:14px;font-weight:700;fill:var(--text-primary)">'+total+'</text>'+
  '</svg>';
  // Legend
  html += '<div style="display:flex;flex-direction:column;gap:8px">';
  segments.forEach(function(seg){
    var pct = total>0 ? Math.round((seg.value/total)*100) : 0;
    html += '<div style="display:flex;align-items:center;gap:8px">'+
      '<div style="width:12px;height:12px;border-radius:50%;background:'+seg.color+';flex-shrink:0"></div>'+
      '<span style="font-size:.82rem;color:var(--text-secondary)">'+seg.label+'</span>'+
      '<span style="font-size:.82rem;font-weight:700;font-family:JetBrains Mono,monospace">'+seg.value+' ('+pct+'%)</span>'+
    '</div>';
  });
  html += '</div></div>';
  el.innerHTML = html;
}

var currentChartMode = 'sum'; // 'sum' | 'dona'
var currentProductSort = 'dona'; // 'dona' | 'sum'
var cachedTopProducts = []; // toggle uchun cache

function switchChartMode(mode) {
  currentChartMode = mode;
  var btnSum = document.getElementById('chart-toggle-sum');
  var btnDona = document.getElementById('chart-toggle-dona');
  if (btnSum) { btnSum.style.background = mode === 'sum' ? 'var(--accent)' : 'var(--bg-tertiary)'; btnSum.style.color = mode === 'sum' ? '#fff' : 'var(--text-muted)'; }
  if (btnDona) { btnDona.style.background = mode === 'dona' ? 'var(--accent)' : 'var(--bg-tertiary)'; btnDona.style.color = mode === 'dona' ? '#fff' : 'var(--text-muted)'; }
  renderMonthlyChart();
}

function switchProductSort(sort) {
  currentProductSort = sort;
  var btnDona = document.getElementById('prod-toggle-dona');
  var btnSum = document.getElementById('prod-toggle-sum');
  if (btnDona) { btnDona.style.background = sort === 'dona' ? 'var(--success)' : 'var(--bg-tertiary)'; btnDona.style.color = sort === 'dona' ? '#fff' : 'var(--text-muted)'; }
  if (btnSum) { btnSum.style.background = sort === 'sum' ? 'var(--success)' : 'var(--bg-tertiary)'; btnSum.style.color = sort === 'sum' ? '#fff' : 'var(--text-muted)'; }
  // Cached ma'lumotni qayta render qilish
  var sorted = cachedTopProducts.slice().sort(function(a, b){
    return sort === 'dona' ? b.qty - a.qty : b.revenue - a.revenue;
  });
  renderTopProducts(sorted, sort);
}

async function renderMonthlyChart() {
  var chartEl = document.getElementById('monthly-bar-chart');
  if (!chartEl) return;

  var months = [];
  var now = new Date();
  for (var i = 5; i >= 0; i--) {
    var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      label: d.toLocaleDateString('uz-UZ', {month:'short'}),
      key: d.getFullYear() + '-' + (d.getMonth() + 1),
      from: new Date(d.getFullYear(), d.getMonth(), 1).toISOString(),
      to: new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).toISOString(),
      total: 0,
      dona: 0
    });
  }

  var isDona = currentChartMode === 'dona';

  // MUHIM: oy bo'yicha yig'indi endi Postgres RPC ichida GROUP BY bilan
  // hisoblanadi — bitta-bitta spiska_items qatorini tortib olish shart emas.
  // Shu sababli qatorlar soni 1000 dan oshib ketgan taqdirda ham
  // (hozir bazada 1043 ta spiska_items bor) natija to'liq va to'g'ri bo'ladi.
  var res = await db.rpc('rpc_monthly_sales', { p_from: months[0].from, p_to: months[5].to });
  var monthlyRows = res.data || [];

  monthlyRows.forEach(function(row) {
    // row.month_start "YYYY-MM-DD" ko'rinishida keladi — Date obyektiga
    // aylantirmasdan, mahalliy vaqt zonasi ta'siridan xoli holda o'qiymiz.
    var parts = String(row.month_start).split('-');
    var key = parts[0] + '-' + parseInt(parts[1], 10);
    var m = months.filter(function(mm){ return mm.key === key; })[0];
    if (m) {
      m.total = Number(row.revenue) || 0;
      m.dona  = Number(row.qty) || 0;
    }
  });

  var vals = months.map(function(m){ return isDona ? m.dona : m.total; });
  var maxVal = Math.max.apply(null, vals) || 1;
  var color = isDona ? 'var(--success)' : 'var(--accent)';
  var colorLight = isDona ? 'rgba(16,185,129,.2)' : 'var(--accent-light)';

  chartEl.innerHTML = months.map(function(m, i) {
    var val = isDona ? m.dona : m.total;
    var heightPct = Math.max((val / maxVal) * 100, val > 0 ? 5 : 0);
    var isCurrentMonth = i === 5;
    var displayVal = isDona
      ? (val > 0 ? Math.round(val) + '' : '')
      : (val > 0 ? (fmt(Math.round(val/1000)) + 'K') : '');
    return '<div class="bar-wrap">' +
      '<div class="bar-val">' + displayVal + '</div>' +
      '<div style="flex:1;display:flex;align-items:flex-end;width:100%">' +
        '<div class="bar" style="height:' + heightPct + '%;background:' + (isCurrentMonth ? color : colorLight) + '">' +
          '<span class="bar-label">' + m.label + '</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function renderTopCustomers(list) {
  var el = document.getElementById('top-customers-list');
  if (!el) return;
  if (!list.length) {
    el.innerHTML = '<div style="text-align:center;padding:16px;color:var(--text-muted);font-size:.82rem">' + t('no_data') + '</div>';
    return;
  }
  var rankClasses = ['gold', 'silver', 'bronze', '', ''];
  var maxTotal = list[0] ? list[0].total : 1;
  el.innerHTML = list.map(function(c, i) {
    var barPct = Math.round((c.total / maxTotal) * 100);
    return '<div class="top-customers-item" style="flex-direction:column;align-items:stretch;gap:6px">' +
      '<div style="display:flex;align-items:center;gap:10px">' +
        '<div class="top-rank ' + (rankClasses[i]||'') + '">' + (i+1) + '</div>' +
        '<div style="flex:1;min-width:0">' +
          '<div style="font-size:.88rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + c.name + '</div>' +
        '</div>' +
        '<div style="font-weight:700;color:var(--accent);font-family:JetBrains Mono,monospace;font-size:.85rem;flex-shrink:0">' + fmt(c.total) + " so'm</div>" +
      '</div>' +
      '<div style="height:4px;background:var(--bg-tertiary);border-radius:4px;overflow:hidden">' +
        '<div style="height:100%;width:' + barPct + '%;background:var(--accent);border-radius:4px;transition:width .6s cubic-bezier(.22,1,.36,1)"></div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function renderTopProducts(list, sortMode) {
  var el = document.getElementById('top-products-list');
  if (!el) return;
  if (!list.length) {
    el.innerHTML = '<div style="text-align:center;padding:16px;color:var(--text-muted);font-size:.82rem">' + t('no_data') + '</div>';
    return;
  }
  sortMode = sortMode || currentProductSort;
  var rankClasses = ['gold', 'silver', 'bronze', '', ''];
  var isDona = sortMode === 'dona';
  var maxVal = isDona ? (list[0] ? list[0].qty : 1) : (list[0] ? list[0].revenue : 1);

  el.innerHTML = list.map(function(p, i) {
    var val = isDona ? p.qty : p.revenue;
    var barPct = maxVal > 0 ? Math.round((val / maxVal) * 100) : 0;
    return '<div class="top-customers-item" style="flex-direction:column;align-items:stretch;gap:6px">' +
      '<div style="display:flex;align-items:center;gap:10px">' +
        '<div class="top-rank ' + (rankClasses[i]||'') + '">' + (i+1) + '</div>' +
        '<div style="flex:1;min-width:0">' +
          '<div style="font-size:.88rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + p.name + '</div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex-shrink:0">' +
          '<span style="font-weight:800;color:var(--success);font-family:JetBrains Mono,monospace;font-size:.88rem">' +
            (isDona ? Math.round(p.qty) + ' dona' : fmt(p.revenue) + " so'm") +
          '</span>' +
          '<span style="font-size:.7rem;color:var(--text-muted);font-family:JetBrains Mono,monospace">' +
            (isDona ? fmt(p.revenue) + " so'm" : Math.round(p.qty) + ' dona') +
          '</span>' +
        '</div>' +
      '</div>' +
      '<div style="height:4px;background:var(--bg-tertiary);border-radius:4px;overflow:hidden">' +
        '<div style="height:100%;width:' + barPct + '%;background:var(--success);border-radius:4px;transition:width .6s cubic-bezier(.22,1,.36,1)"></div>' +
      '</div>' +
    '</div>';
  }).join('');
}

var searchCustomers = debounce(applyCustomerFilter, 100);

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
  } catch(e) { showToast(e.message, 'error'); }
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
    var absAmt = fmt(Math.abs(balance)) + " so'm";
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

