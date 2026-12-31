// ===================== HISTORY =====================
async function loadHistory() {
  var el = document.getElementById('history-list');
  showLoading(el);
  var res = await db.from('spiska').select('*, customers(full_name)')
    .eq('status','closed').order('created_at',{ascending:false}).limit(100);
  var list = res.data || [];
  if (!list.length) {
    el.innerHTML = renderEmpty(
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
      t('history_empty'), t('spiska_closed_banner')
    );
    return;
  }
  el.innerHTML = list.map(function(s) { return createSpiskaItem(s); }).join('');
}

// ===================== SETTINGS =====================
function loadSettings() {
  updateAdminUI();
  var theme = getTheme();
  var tToggle = document.getElementById('theme-toggle');
  if (tToggle) tToggle.checked = theme === 'dark';
  updateThemeUI(theme);
  var lang = localStorage.getItem('nina_lang') || 'uz_latin';
  document.querySelectorAll('input[name="lang"]').forEach(function(r) {
    r.checked = r.value === lang;
  });
  // Audit tugmasi — faqat asosiy admin
  var auditItem = document.getElementById('settings-audit-item');
  if (auditItem && currentAdmin) {
    var isMain = isMainAdmin();
    var botItem = document.getElementById('settings-bot-item');
    if (botItem) botItem.style.display = isMain ? 'flex' : 'none';
    var zaxiraItem = document.getElementById('settings-backup-item');
    if (zaxiraItem) zaxiraItem.style.display = isMain ? 'flex' : 'none';
    auditItem.style.display = isMain ? 'flex' : 'none';
    // Audit tugmasi tarjimasi
    var aLbl = document.getElementById('s-audit-nav-label');
    var aSub = document.getElementById('s-audit-nav-sub');
    if (aLbl) aLbl.textContent = t('audit_menu_btn');
    if (aSub) aSub.textContent = t('audit_menu_sub');
  }
  // Ovoz toggle holatini ko'rsatish
  var sToggle = document.getElementById('sound-toggle');
  if (sToggle) sToggle.checked = _soundEnabled;
}

