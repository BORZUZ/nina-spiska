// ===================== AUTH =====================
async function handleLogin() {
  var telegramId = parseInt(document.getElementById('manual-telegram-id').value);
  var password = document.getElementById('login-password').value.trim();
  if (!telegramId || !password) {
    showLoginError(t('login_err_empty'));
    return;
  }
  var btn = document.getElementById('login-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner" style="width:18px;height:18px;border-width:2px;border-color:rgba(255,255,255,.3);border-top-color:#fff;display:inline-block"></div>';
  document.getElementById('login-error').classList.add('hidden');
  try {
    // Parol serverda tekshiriladi va 30 kunlik sessiya kaliti qaytadi
    var res = await db.rpc('admin_login', { p_telegram_id: telegramId, p_password: password });
    if (res.error) {
      if (/too_many_attempts/.test(res.error.message || '')) { showLoginError(errText(res.error)); return; }
      throw res.error;
    }
    var token = res.data && res.data[0] && res.data[0].session_token;
    if (!token) { showLoginError(t('login_err_wrong')); return; }
    attachSessionToken(token);

    var adminRes = await db.from('admins_public')
      .select('id, telegram_id, username, full_name, is_active, created_at, last_login, theme, language, is_owner')
      .eq('telegram_id', telegramId)
      .eq('is_active', true)
      .single();
    if (!adminRes.data) { showLoginError(t('login_err_notfound')); return; }

    currentAdmin = adminRes.data;
    localStorage.setItem(SESSION_KEY, token);
    localStorage.setItem('nina_admin', JSON.stringify(currentAdmin));
    if (currentAdmin.theme) setTheme(currentAdmin.theme);
    showMainApp();
    return;

  } catch(e) {
    console.error('Login xato:', e);
    showLoginError(t('login_err_conn') + errText(e));
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg> Kirish';
  }
}

function showLoginError(msg) {
  var el = document.getElementById('login-error');
  document.getElementById('login-error-text').textContent = msg;
  el.classList.remove('hidden');
}

// ===================== KIRISH SO'ROVI (Access Request) =====================
// Telegram orqali avtomatik aniqlangan ID hali admin sifatida ro'yxatdan
// o'tmagan bo'lsa, shu panel orqali — XATOSIZ (Telegram'ning o'zidan
// olingan, hech kim qo'lda kiritmagan) ID bilan asosiy adminga so'rov
// yuboriladi. Shu tarzda "noto'g'ri kiritilgan ID" muammosi ildizidan
// bartaraf etiladi.
function showAccessRequestPanel(tgUser) {
  var panel = document.getElementById('access-request-panel');
  var pwGroup = document.getElementById('login-password-group');
  var btnWrap = document.getElementById('login-btn-wrap');
  if (!panel) return;
  panel.classList.remove('hidden');
  if (pwGroup) pwGroup.style.display = 'none';
  if (btnWrap) btnWrap.style.display = 'none';

  var idEl = document.getElementById('access-request-id');
  var nameEl = document.getElementById('access-request-name');
  if (idEl) idEl.textContent = tgUser.id;
  if (nameEl) {
    var fullName = ((tgUser.first_name||'') + ' ' + (tgUser.last_name||'')).trim();
    var uname = tgUser.username ? '@' + tgUser.username : '';
    nameEl.textContent = [fullName, uname].filter(Boolean).join(' · ');
  }
}

function showManualLoginForm() {
  var panel = document.getElementById('access-request-panel');
  var pwGroup = document.getElementById('login-password-group');
  var btnWrap = document.getElementById('login-btn-wrap');
  var tgGroup = document.getElementById('telegram-id-group');
  if (panel) panel.classList.add('hidden');
  if (pwGroup) pwGroup.style.display = '';
  if (btnWrap) btnWrap.style.display = '';
  // Avtomatik aniqlangan ID tizimda topilmagani uchun, kimdir boshqa
  // (masalan mavjud) ID/parol bilan kirmoqchi bo'lishi mumkin — shu
  // sabab qo'lda kiritish maydonini ham ochib qo'yamiz.
  if (tgGroup) tgGroup.style.display = '';
}

var _accessRequestSent = false;
function sendAdminAccessRequest() {
  if (_accessRequestSent) return;
  var tgUser = window._detectedTgUser;
  if (!tgUser || !tgUser.id) return;
  _accessRequestSent = true;

  var btn = document.getElementById('access-request-btn');
  var btnLabel = document.getElementById('access-request-btn-label');
  if (btn) btn.disabled = true;
  if (btnLabel) btnLabel.textContent = t('saving');

  // Xabarni server yozadi va foydalanuvchini Telegram imzosi orqali tekshiradi
  db.functions.invoke('notify-telegram', {
    body: { action: 'access_request', init_data: Telegram.WebApp.initData }
  }).then(function(r) {
    var resp = { ok: !r.error };
    if (resp.ok) {
      if (btnLabel) btnLabel.textContent = '✅ ' + t('access_req_sent');
    } else {
      if (btnLabel) btnLabel.textContent = t('access_req_failed');
      _accessRequestSent = false;
      if (btn) btn.disabled = false;
    }
  }).catch(function() {
    if (btnLabel) btnLabel.textContent = t('access_req_failed');
    _accessRequestSent = false;
    if (btn) btn.disabled = false;
  });
}


function showMainApp() {
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('main-app').classList.remove('hidden');
  updateAdminUI();
  applyLang();
  initNumberFormatting();

  // Til sozlamasini yangilash (settings radio)
  var langRadios = document.querySelectorAll('input[name="lang"]');
  var currentLang = getLang();
  langRadios.forEach(function(r) { r.checked = (r.value === currentLang); });

  checkSession();
  navigate('dashboard');

  // Tour — faqat birinchi kirganida
  if (!localStorage.getItem('nina_tour_done') && !localStorage.getItem('onboarding_seen')) {
    setTimeout(function() { tourStart(); }, 700);
  }
}

function updateAdminUI() {
  if (!currentAdmin) return;
  var name = currentAdmin.full_name || '—';
  var uname = currentAdmin.username ? '@' + currentAdmin.username : '—';
  var ini = initials(name);
  var color = randomColor(name);

  // header
  var sName = document.getElementById('sidebar-name');
  var sAvatar = document.getElementById('sidebar-avatar');
  var setName = document.getElementById('settings-admin-name');
  var setUser = document.getElementById('settings-admin-username');
  var setAvatar = document.getElementById('settings-avatar');

  if (sName) sName.textContent = name;
  if (sAvatar) { sAvatar.textContent = ini; sAvatar.style.background = color; }
  if (setName) setName.textContent = name;
  if (setUser) setUser.textContent = uname;
  if (setAvatar) { setAvatar.textContent = ini; setAvatar.style.background = color; }
}

