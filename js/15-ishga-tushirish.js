// ===================== SHEET HELPERS =====================
function showSheet(id) {
  soundSheetOpen(); hapticLight();
  var sheet = document.getElementById(id);
  sheet.classList.add('show');
  sheet.onclick = function(e) { if (e.target === sheet) hideSheet(id); };
}
function hideSheet(id) {
  soundSheetClose(); hapticSelect();
  var sheet = document.getElementById(id);
  sheet.classList.remove('show');
}

// ===================== EMPTY STATE HELPER =====================
function renderEmpty(iconSvg, title, text) {
  return '<div class="empty-state">' +
    '<div class="empty-icon">' + iconSvg + '</div>' +
    '<div class="empty-title">' + title + '</div>' +
    '<div class="empty-text">' + text + '</div>' +
  '</div>';
}

// ===================== KEYBOARD SHORTCUTS =====================
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    document.querySelectorAll('.sheet-overlay.show').forEach(function(s) {
      s.classList.remove('show');
    });
  }
});

// Telegram to'liq ekran rejimida tepadagi tizim tugmalari ustiga tushmaslik uchun xavfsiz chegara.
// Eski Telegram versiyalarida bu qiymatlar yo'q — u holda 0 qoladi va hech narsa o'zgarmaydi.
function applyTgSafeArea() {
  try {
    var tg = window.Telegram && Telegram.WebApp;
    if (!tg) return;
    var a = tg.safeAreaInset || {};
    var c = tg.contentSafeAreaInset || {};
    var top = (a.top || 0) + (c.top || 0);
    var root = document.documentElement.style;
    root.setProperty('--app-safe-top', top + 'px');
  } catch(e) {}
}

// ===================== INIT =====================
document.addEventListener('DOMContentLoaded', function() {
  // Har bir oynaning burchagida yopish tugmasi
  document.querySelectorAll('.sheet-overlay > .sheet').forEach(function(s) {
    var b = document.createElement('button');
    b.className = 'yop'; b.type = 'button'; b.textContent = '✕'; b.setAttribute('aria-label', L('Yopish', 'Закрыть'));
    b.onclick = function() { hideSheet(s.parentNode.id); };
    s.insertBefore(b, s.firstChild);
  });
  applyLang();

  // Telegram WebApp
  if (window.Telegram && window.Telegram.WebApp) {
    var tg = Telegram.WebApp;
    tg.ready();
    tg.expand();
    applyTgSafeArea();
    try {
      ['safeAreaChanged','contentSafeAreaChanged','fullscreenChanged','viewportChanged'].forEach(function(ev) { tg.onEvent(ev, applyTgSafeArea); });
    } catch(e) {}
    // Telegram header rangini sozlash
    try {
      tg.setHeaderColor('#F2F2F7');
      tg.setBackgroundColor('#F2F2F7');
    } catch(e) {}
    // Back button
    tg.BackButton.onClick(Korinish.tgOrqaBosildi);
    var tgUser = tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (tgUser && tgUser.id) {
      document.getElementById('manual-telegram-id').value = tgUser.id;
      document.getElementById('telegram-id-group').style.display = 'none';
      window._detectedTgUser = tgUser;

      // MUHIM: Telegram orqali avtomatik aniqlangan ID'ni bazadagi
      // adminlar bilan tekshiramiz. Agar bu ID hali ro'yxatdan
      // o'tmagan bo'lsa — parol so'rash o'rniga, aniq (xatosiz)
      // ID'ni ko'rsatib, asosiy adminga "kirish so'rovi" yuborish
      // imkonini beramiz. Shu orqali ID hech qachon qo'lda
      // kiritilmaydi/yozilmaydi — xato ehtimoli butunlay yo'qoladi.
      // Agar allaqachon saqlangan sessiya bo'lsa (currentAdmin), bu
      // tekshiruv shart emas — showMainApp() darhol ishga tushadi.
      if (!currentAdmin && db) {
        db.rpc('admin_exists', { p_telegram_id: tgUser.id })
          .then(function(res) {
            if (!res.error && res.data === false) showAccessRequestPanel(tgUser);
          })
          .catch(function() { /* Xato bo'lsa — oddiy parol formasi ko'rinishida qoladi */ });
      }
    }
  }

  // Enter key on login
  document.getElementById('login-password').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') handleLogin();
  });

  // Login tugmasini bog'lash
  var loginBtn = document.getElementById('login-btn');
  if (loginBtn) loginBtn.addEventListener('click', handleLogin);

  if (currentAdmin) {
    showMainApp();
  }
});



