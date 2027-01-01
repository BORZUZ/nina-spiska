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
      .eq('telegram_id', telegramId).eq('is_active', true).single();
    if (!adminRes.data) { showLoginError(t('login_err_notfound')); return; }
    kirildi(token, adminRes.data);

  } catch(e) {
    console.error('Login xato:', e);
    showLoginError(t('login_err_conn') + errText(e));
  } finally {
    btn.disabled = false;
    btn.textContent = t('login_btn');
  }
}

function showLoginError(msg) {
  var el = document.getElementById('login-error');
  document.getElementById('login-error-text').textContent = msg;
  el.classList.remove('hidden');
}

function kirildi(token, admin) {
  attachSessionToken(token);
  currentAdmin = admin;
  localStorage.setItem(SESSION_KEY, token);
  localStorage.setItem('nina_admin', JSON.stringify(admin));
  localStorage.removeItem('nina_kirish');
  Kirish.toxta();
  showMainApp();
}

// ===================== PAROLSIZ KIRISH =====================
// Kimligini Telegram tasdiqlaydi, ruxsatni ega beradi. Ruxsat berilishi bilan ilova o'zi ochiladi.
var Kirish = (function() {
  var KALIT = 'nina_kirish', taymer = null, tgData = '', band = false, tugadi = false;
  var el = function() { return document.getElementById('kirish-blok'); };
  var tugma = function(a, matn) { return '<button class="login-btn-main" data-k="' + a + '">' + matn + '</button>'; };
  var TG = function() { return L('Telegram orqali kirish', 'Войти через Telegram'); };
  function chiz(h) { var e = el(); if (e) e.innerHTML = h; }
  async function server(body) {
    var r = await db.functions.invoke('kirish', { body: body });
    if (r.error) throw r.error;
    return r.data;
  }
  function kut(f) { clearTimeout(taymer); if (!tugadi) taymer = setTimeout(function() { if (document.hidden) kut(f); else f(); }, 2500); }
  function toxta() { tugadi = true; clearTimeout(taymer); }
  function unut() { localStorage.removeItem(KALIT); }
  var kutish = function() { return '<div class="kr-kut"><div class="spinner"></div><b>' + L("So'rov egaga yuborildi", 'Запрос отправлен владельцу') + '</b><p>' + L("Ruxsat berishi bilan ilova o'zi ochiladi. Shu oynani yopmang.", 'Как только он разрешит, приложение откроется само. Не закрывайте это окно.') + '</p></div>'; };
  var xabar = function(b, m, a, k) { return '<div class="kr-kut"><b>' + b + '</b><p>' + m + '</p></div>' + tugma(a, k); };
  function xato(e, a) { chiz(xabar(L("Ulanib bo'lmadi", 'Нет связи'), htmlEscape(/non-2xx|Failed to send/i.test(e.message || '') ? L("Birozdan so'ng qayta urinib ko'ring.", 'Попробуйте чуть позже.') : errText(e)), a, L('Qayta urinish', 'Повторить'))); }
  var kop = function(a) { return xabar(L("Juda ko'p so'rov", 'Слишком много запросов'), L("Keyinroq qayta urinib ko'ring yoki egaga ayting.", 'Попробуйте позже или сообщите владельцу.'), a, L('Qayta urinish', 'Повторить')); };

  // ----- Telegram ichida: ruxsati borlar darrov kiradi
  async function tg(sora, jim) {
    if (band || tugadi) return;
    band = true;
    try {
      if (!jim) chiz('<div class="kr-kut"><div class="spinner"></div></div>');
      var r = await server({ action: 'tg', init_data: tgData, sora: !!sora });
      if (r.holat === 'kirdi') return kirildi(r.token, r.admin);
      if (r.holat === 'kutmoqda') { chiz(kutish()); band = false; return kut(function() { tg(false, true); }); }
      if (r.holat === 'imzo') { tgData = ''; return brauzerBosh(); }
      if (r.holat === 'kop') return chiz(kop('tg'));
      var u = ((Telegram.WebApp.initDataUnsafe || {}).user) || {};
      if (r.holat === 'rad') return chiz(xabar(L("So'rovingiz rad etildi", 'Запрос отклонён'), L("Xato bo'lsa, ega bilan gaplashib, qayta so'rang.", 'Если это ошибка, свяжитесь с владельцем и запросите снова.'), 'sora', L("Qayta so'rash", 'Запросить снова')));
      chiz(xabar(L('Salom, ', 'Здравствуйте, ') + htmlEscape(u.first_name || ''), L("Ilovaga kirish uchun egadan ruxsat kerak.", 'Для входа нужно разрешение владельца.'), 'sora', L("Ruxsat so'rash", 'Запросить доступ')));
    } catch(e) { if (jim) { band = false; kut(function() { tg(false, true); }); } else xato(e, 'tg'); }
    finally { band = false; }
  }

  // ----- Brauzerda: ekrandagi raqam botda tanlanadi
  function brauzerBosh() { chiz(tugma('bosh', TG()) + '<p class="kr-izoh">' + L('Parol kerak emas', 'Пароль не нужен') + '</p>'); }
  function raqam(r) {
    chiz('<div class="kr-kut"><p>' + L('Sizning raqamingiz', 'Ваш номер') + '</p><div class="kr-raqam">' + Number(r.raqam) + '</div><p>' + L("Botni oching, <b>START</b> ni bosing va shu raqamni tanlang. Keyin shu yerga qayting.", 'Откройте бот, нажмите <b>START</b> и выберите этот номер. Потом вернитесь сюда.') + '</p></div>' +
      '<a class="login-btn-main" target="_blank" rel="noopener" href="' + htmlEscape(r.havola) + '">' + L('Telegram botni ochish', 'Открыть бот в Telegram') + '</a><button class="kr-izoh" data-k="qayta">' + L('Boshqatdan', 'Начать заново') + '</button>');
  }
  async function bosh() {
    if (band) return;
    band = true;
    try {
      chiz('<div class="kr-kut"><div class="spinner"></div></div>');
      var r = await server({ action: 'brauzer' });
      if (r.holat !== 'yangi') return chiz(kop('bosh'));
      localStorage.setItem(KALIT, r.kalit);
      raqam(r); band = false;
      kut(tekshir);
    } catch(e) { xato(e, 'bosh'); }
    finally { band = false; }
  }
  var oxirgi = '';
  async function tekshir() {
    var k = localStorage.getItem(KALIT);
    if (!k || band || tugadi) return;
    band = true;
    try {
      var r = await server({ action: 'ol', kalit: k });
      if (localStorage.getItem(KALIT) !== k) return;
      if (r.holat === 'kirdi') return kirildi(r.token, r.admin);
      if (r.holat === 'eskirgan') { unut(); return chiz(xabar(L("Vaqti o'tdi", 'Время истекло'), L('Qaytadan boshlang.', 'Начните заново.'), 'bosh', TG())); }
      if (r.holat === 'rad') { unut(); return chiz(xabar(L('Ruxsat berilmadi', 'Доступ не разрешён'), L("Xato bo'lsa, ega bilan gaplashing.", 'Если это ошибка, свяжитесь с владельцем.'), 'bosh', L('Qaytadan boshlash', 'Начать заново'))); }
      if (r.holat !== oxirgi || !el().querySelector('.kr-kut')) { if (r.holat === 'yangi') raqam(r); else chiz(kutish()); }
      oxirgi = r.holat;
    } catch(e) { /* internet uzildi: kutish davom etadi */ }
    finally { band = false; }
    kut(tekshir);
  }
  function ochil() {
    var w = window.Telegram && Telegram.WebApp;
    tgData = (w && w.initData) || '';
    el().addEventListener('click', function(e) {
      var b = e.target.closest('[data-k]'); if (!b) return;
      if (b.dataset.k === 'sora') tg(true); else if (b.dataset.k === 'tg') tg(false);
      else if (b.dataset.k === 'qayta') { clearTimeout(taymer); unut(); brauzerBosh(); } else bosh();
    });
    if (tgData) tg(false);
    else if (localStorage.getItem(KALIT)) { chiz('<div class="kr-kut"><div class="spinner"></div></div>'); tekshir(); }
    else brauzerBosh();
    document.addEventListener('visibilitychange', function() { if (!document.hidden && !tugadi) { if (tgData) { if (el().querySelector('.kr-kut .spinner')) tg(false, true); } else tekshir(); } });
  }
  return { ochil: ochil, toxta: toxta, server: server };
})();

function showManualLoginForm() {
  document.getElementById('parol-blok').classList.toggle('hidden');
}

function showMainApp() {
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('main-app').classList.remove('hidden');
  updateAdminUI();
  applyLang();
  initNumberFormatting();

  navigate('dashboard');

  // Tour — faqat birinchi kirganida
  if (!localStorage.getItem('nina_tour_done') && !localStorage.getItem('onboarding_seen')) {
    setTimeout(function() { tourStart(); }, 700);
  }
}

function updateAdminUI() {
  if (!currentAdmin) return;
  var name = currentAdmin.full_name || '—';
  var ini = initials(name);
  var color = randomColor(name);

  // header
  var sName = document.getElementById('sidebar-name');
  var sAvatar = document.getElementById('sidebar-avatar');

  if (sName) sName.textContent = name;
  if (sAvatar) { sAvatar.textContent = ini; sAvatar.style.background = color; }
}

