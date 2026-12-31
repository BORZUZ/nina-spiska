// ===================== AUDIT SAHIFA =====================
var auditAllData = [];
var auditCurrentFilter = 'all';

async function loadAudit() {
  // Sarlavhalarni tarjima qilish
  var titleEl = document.getElementById('audit-page-title');
  if (titleEl) titleEl.textContent = t('audit_page_title');
  var backEl = document.getElementById('audit-back-label');
  if (backEl) backEl.textContent = t('back');
  // Filtrlar tarjima
  document.querySelectorAll('[data-audit-filter]').forEach(function(b) {
    var f = b.getAttribute('data-audit-filter');
    if (f === 'all') b.textContent = t('audit_filter_all');
    else b.textContent = t('audit_mod_' + f) || f;
  });
  // Stat label
  var st1 = document.getElementById('audit-stat-today-label');
  var st1s = document.getElementById('audit-stat-today-sub');
  var st2 = document.getElementById('audit-stat-week-label');
  var st2s = document.getElementById('audit-stat-week-sub');
  if (st1) st1.textContent  = t('audit_stat_today');
  if (st1s) st1s.textContent = t('audit_records');
  if (st2) st2.textContent  = t('audit_stat_week');
  if (st2s) st2s.textContent = t('audit_records');

  var el = document.getElementById('audit-list');
  if (!el) return;
  el.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';
  try {
    var res = await db.from('audit_log')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500);
    if (res.error) throw res.error;
    auditAllData = res.data || [];

    // Statistika
    var now = new Date();
    var todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var weekStart  = new Date(now.getTime() - 7*24*60*60*1000);
    var todayCount = 0, weekCount = 0;
    auditAllData.forEach(function(a) {
      var d = new Date(a.created_at);
      if (d >= todayStart) todayCount++;
      if (d >= weekStart)  weekCount++;
    });
    var st1v = document.getElementById('audit-stat-today');
    var st2v = document.getElementById('audit-stat-week');
    if (st1v) st1v.textContent = todayCount;
    if (st2v) st2v.textContent = weekCount;

    renderAuditList();
  } catch(e) {
    console.error('Audit yuklash xatosi:', e);
    el.innerHTML = '<div class="empty-state"><div class="empty-text">' + t('err_generic') + ': ' + e.message + '</div></div>';
  }
}

function filterAudit(btn, filter) {
  document.querySelectorAll('[data-audit-filter]').forEach(function(b) { b.classList.remove('active'); });
  if (btn) btn.classList.add('active');
  auditCurrentFilter = filter;
  renderAuditList();
}

function renderAuditList() {
  var el = document.getElementById('audit-list');
  if (!el) return;
  var list = auditCurrentFilter === 'all'
    ? auditAllData
    : auditAllData.filter(function(a) { return a.module === auditCurrentFilter; });

  if (!list.length) {
    el.innerHTML = '<div class="empty-state" style="padding:40px 20px">' +
      '<div style="width:48px;height:48px;margin:0 auto 12px;border-radius:14px;background:var(--bg-tertiary);display:flex;align-items:center;justify-content:center;color:var(--text-muted)">' +
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' +
      '</div>' +
      '<div class="empty-text">' + t('audit_empty') + '</div>' +
    '</div>';
    return;
  }

  // Action ranglari va ikonlar
  var actionStyles = {
    create:       { bg: 'var(--success-light)', color: 'var(--success)', icon: '+' },
    update:       { bg: 'var(--accent-light)',  color: 'var(--accent)',  icon: '✎' },
    delete:       { bg: 'var(--danger-light)',  color: 'var(--danger)',  icon: '×' },
    price_change: { bg: '#FFF7ED',              color: '#F97316',        icon: '$' },
    payment:      { bg: 'var(--success-light)', color: 'var(--success)', icon: '✓' },
    return:       { bg: '#FFF7ED',              color: '#F97316',        icon: '↺' },
    debt:         { bg: 'var(--warning-light)', color: 'var(--warning)', icon: '+' }
  };

  el.innerHTML = list.map(function(a) {
    var st = actionStyles[a.action] || { bg: 'var(--bg-tertiary)', color: 'var(--text-muted)', icon: '•' };
    var modKey = 'audit_mod_' + a.module;
    var actKey = 'audit_act_' + a.action;
    var modName = (t(modKey) === modKey) ? a.module : t(modKey);
    var actName = (t(actKey) === actKey) ? a.action : t(actKey);
    var dateStr = fmtDate(a.created_at);
    var timeStr = new Date(a.created_at).toLocaleTimeString((getLang()==='ru'?'ru-RU':'uz-UZ'), { hour:'2-digit', minute:'2-digit' });

    var changeStr = '';
    if (a.old_value != null && a.new_value != null) {
      changeStr = '<span style="color:var(--text-muted)">' + htmlEscape(String(a.old_value)) + '</span>' +
                  ' <span style="color:var(--text-muted);margin:0 4px">→</span> ' +
                  '<span style="font-weight:700;color:' + st.color + '">' + htmlEscape(String(a.new_value)) + '</span>';
    } else if (a.new_value != null) {
      changeStr = '<span style="font-weight:700;color:' + st.color + '">' + htmlEscape(String(a.new_value)) + '</span>';
    } else if (a.old_value != null) {
      changeStr = '<span style="color:var(--text-muted)">' + htmlEscape(String(a.old_value)) + '</span>';
    }

    return '<div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-md);padding:10px 12px;display:flex;gap:10px;align-items:flex-start">' +
      // Ikon
      '<div style="width:32px;height:32px;border-radius:9px;background:' + st.bg + ';color:' + st.color + ';display:flex;align-items:center;justify-content:center;font-size:1rem;font-weight:800;flex-shrink:0">' + st.icon + '</div>' +
      // Tafsilotlar
      '<div style="flex:1;min-width:0">' +
        '<div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap">' +
          '<span style="font-size:.8rem;font-weight:700;color:var(--text-primary)">' + htmlEscape(modName) + ' ' + htmlEscape(actName) + '</span>' +
          (a.entity_name ? '<span style="font-size:.78rem;color:var(--text-secondary)">· ' + htmlEscape(a.entity_name) + '</span>' : '') +
        '</div>' +
        (changeStr ? '<div style="font-size:.78rem;margin-top:3px;font-family:JetBrains Mono,monospace">' + changeStr + '</div>' : '') +
        '<div style="display:flex;align-items:center;gap:8px;margin-top:5px;font-size:.7rem;color:var(--text-muted)">' +
          '<span style="display:inline-flex;align-items:center;gap:3px">' +
            '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
            htmlEscape(a.admin_name || '—') +
          '</span>' +
          '<span>·</span>' +
          '<span>' + dateStr + ' ' + timeStr + '</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

window.filterAudit = filterAudit;

// ===================== BILDIRISHNOMA =====================
// Notif faqat asosiy admin uchun
function isMainAdmin() {
  return !!(currentAdmin && currentAdmin.is_owner);
}

// Belgini ko'rsatish va o'qilmagan sonni yangilash
async function refreshBellBadge() {
  var bell = document.getElementById('bell-btn');
  if (!bell) return;
  if (!isMainAdmin()) {
    bell.style.display = 'none';
    return;
  }
  bell.style.display = 'flex';

  try {
    // O'qilmagan sonni olamiz
    var res = await db.from('audit_log')
      .select('id', { count: 'exact', head: true })
      .eq('is_read', false);
    showBellCount(res.count || 0);
  } catch(e) { console.warn('Bell badge xato:', e); }
}
function showBellCount(count) {
  var bell = document.getElementById('bell-btn');
  if (!bell) return;
  bell.style.display = isMainAdmin() ? 'flex' : 'none';
  var badge = document.getElementById('bell-badge');
  if (badge) {
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : String(count);
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }
}

// Bildirishnoma sheet'ini ochish
async function openNotifSheet() {
  if (!isMainAdmin()) return;
  // Sarlavhalarni tarjima qilish
  var ttl = document.getElementById('notif-sheet-title');
  var btn = document.getElementById('notif-mark-all-btn');
  if (ttl) ttl.textContent = t('notif_title');
  if (btn) btn.textContent = t('notif_mark_all');

  showSheet('notif-sheet');
  await renderNotifList();
}

// Ro'yxatni chizish
async function renderNotifList() {
  var el = document.getElementById('notif-list');
  if (!el) return;
  el.innerHTML = '<div style="padding:30px;text-align:center"><div class="spinner"></div></div>';
  try {
    var res = await db.from('audit_log')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (res.error) throw res.error;
    var list = res.data || [];

    if (!list.length) {
      el.innerHTML = '<div style="padding:40px 20px;text-align:center;color:var(--text-muted)">' +
        '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom:8px;opacity:.5"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>' +
        '<div style="font-size:.85rem">' + t('notif_empty') + '</div>' +
      '</div>';
      return;
    }

    var actionStyles = {
      create:       { bg: 'var(--success-light)', color: 'var(--success)', icon: '+' },
      update:       { bg: 'var(--accent-light)',  color: 'var(--accent)',  icon: '✎' },
      delete:       { bg: 'var(--danger-light)',  color: 'var(--danger)',  icon: '×' },
      price_change: { bg: '#FFF7ED',              color: '#F97316',        icon: '$' },
      payment:      { bg: 'var(--success-light)', color: 'var(--success)', icon: '✓' },
      return:       { bg: '#FFF7ED',              color: '#F97316',        icon: '↺' },
      debt:         { bg: 'var(--warning-light)', color: 'var(--warning)', icon: '+' }
    };

    el.innerHTML = list.map(function(a) {
      var st = actionStyles[a.action] || { bg: 'var(--bg-tertiary)', color: 'var(--text-muted)', icon: '•' };
      var modKey = 'audit_mod_' + a.module;
      var actKey = 'audit_act_' + a.action;
      var modName = (t(modKey) === modKey) ? a.module : t(modKey);
      var actName = (t(actKey) === actKey) ? a.action : t(actKey);
      var timeStr = fmtRelativeTime(a.created_at);
      var unread = !a.is_read;

      // O'qilmagan — yorqinroq, o'qilgan — kulrang
      var bgColor = unread ? 'var(--bg-card)' : 'var(--bg-tertiary)';
      var opacity = unread ? '1' : '.65';
      var unreadDot = unread
        ? '<div style="position:absolute;top:14px;right:12px;width:8px;height:8px;border-radius:50%;background:var(--accent)"></div>'
        : '';

      return '<div onclick="markNotifRead(\'' + a.id + '\',this)" style="position:relative;background:' + bgColor + ';border:1px solid var(--border);border-radius:var(--radius-md);padding:10px 28px 10px 10px;display:flex;gap:10px;align-items:flex-start;cursor:pointer;opacity:' + opacity + ';transition:opacity .15s">' +
        unreadDot +
        '<div style="width:30px;height:30px;border-radius:8px;background:' + st.bg + ';color:' + st.color + ';display:flex;align-items:center;justify-content:center;font-size:.95rem;font-weight:800;flex-shrink:0">' + st.icon + '</div>' +
        '<div style="flex:1;min-width:0">' +
          '<div style="font-size:.78rem;font-weight:700;color:var(--text-primary);line-height:1.3">' +
            htmlEscape(modName) + ' ' + htmlEscape(actName) +
            (a.entity_name ? ' <span style="color:var(--text-secondary);font-weight:500">· ' + htmlEscape(a.entity_name) + '</span>' : '') +
          '</div>' +
          (a.new_value != null
            ? '<div style="font-size:.72rem;color:' + st.color + ';margin-top:2px;font-family:JetBrains Mono,monospace;font-weight:600">' + htmlEscape(String(a.new_value)) + '</div>'
            : '') +
          '<div style="font-size:.68rem;color:var(--text-muted);margin-top:3px">' +
            htmlEscape(a.admin_name || '—') + ' · ' + timeStr +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  } catch(e) {
    el.innerHTML = '<div style="padding:20px;color:var(--danger);font-size:.85rem">' + t('err_generic') + ': ' + e.message + '</div>';
  }
}

// Vaqtni "5 min oldin" ko'rinishida formatlash
function fmtRelativeTime(iso) {
  var now = new Date();
  var then = new Date(iso);
  var diffSec = Math.floor((now - then) / 1000);
  if (diffSec < 60)    return t('notif_time_now');
  if (diffSec < 3600)  return Math.floor(diffSec/60) + ' ' + t('notif_time_min');
  if (diffSec < 86400) return Math.floor(diffSec/3600) + ' ' + t('notif_time_hour');
  if (diffSec < 604800) return Math.floor(diffSec/86400) + ' ' + t('notif_time_day');
  // 1 haftadan keyin oddiy sana
  return fmtDate(iso);
}

// Bittasini o'qildi belgilash
async function markNotifRead(notifId, el) {
  try {
    await db.from('audit_log').update({ is_read: true }).eq('id', notifId);
    if (el) {
      el.style.opacity = '.65';
      el.style.background = 'var(--bg-tertiary)';
      // Yashil nuqtani olib tashlash
      var dot = el.querySelector('div[style*="background:var(--accent)"]');
      if (dot && dot.style.position === 'absolute') dot.remove();
    }
    refreshBellBadge();
  } catch(e) { console.warn('Notif read xato:', e); }
}

// Hammasini o'qildi belgilash
async function markAllNotifsRead() {
  try {
    await db.from('audit_log').update({ is_read: true }).eq('is_read', false);
    showToast(t('notif_all_read'));
    await renderNotifList();
    refreshBellBadge();
  } catch(e) { showToast(e.message, 'error'); }
}

window.openNotifSheet = openNotifSheet;
window.markNotifRead = markNotifRead;
window.markAllNotifsRead = markAllNotifsRead;

