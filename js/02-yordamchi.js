// ===================== THEME =====================
function getTheme() { return 'light'; } // tungi rejim olib tashlangan: doim kunduz
function setTheme(t) {
  t = 'light'; // bazadan 'dark' kelsa ham, doim kunduz
  localStorage.setItem('nina_theme', t);
  document.documentElement.setAttribute('data-theme', t);
  updateThemeUI(t);
}
function updateThemeUI(t) {
  var isDark = t === 'dark';
  // header icon
  var hIcon = document.getElementById('theme-icon-header');
  if (hIcon) {
    hIcon.innerHTML = isDark
      ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
      : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>';
  }
  // settings icons
  var sIcon = document.getElementById('theme-settings-icon');
  if (sIcon) sIcon.innerHTML = hIcon ? hIcon.innerHTML : '';
  var tLabel = document.getElementById('theme-label');
  if (tLabel) tLabel.textContent = isDark ? 'Tun rejimi' : 'Kunduz rejimi';
  var tToggle = document.getElementById('theme-toggle');
  if (tToggle) tToggle.checked = isDark;
}
function toggleTheme() {
  var current = getTheme();
  var next = current === 'dark' ? 'light' : 'dark';
  setTheme(next);
  if (currentAdmin) db.rpc('update_my_prefs', { p_admin_id: currentAdmin.id, p_theme: next, p_language: null });
}
function changeTheme(isDark) {
  soundToggle();
  var theme = isDark ? 'dark' : 'light';
  setTheme(theme);
  if (currentAdmin) db.rpc('update_my_prefs', { p_admin_id: currentAdmin.id, p_theme: theme, p_language: null });
}
document.documentElement.setAttribute('data-theme', getTheme());

// ===================== UTILS =====================
function fmt(n) {
  return Math.round(n || 0).toLocaleString('uz-UZ').replace(/,/g, ' ');
}

// Raqam inputlarini avto-formatlash (5000000 → 5 000 000)
function fmtInputNumber(input) {
  var raw = input.value.replace(/[^0-9.,]/g, '').replace(',', '.');
  if (!raw) { input.dataset.rawValue = ''; return; }
  input.dataset.rawValue = raw;
  var parts = raw.split('.');
  var intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  input.value = parts.length > 1 ? intPart + '.' + parts[1] : intPart;
}
function getRawNumber(input) {
  // MUHIM (jiddiy xato tuzatildi): oldin bu funksiya dataset.rawValue'ga
  // ustunlik berardi. Lekin sheet qayta ochilganda (masalan boshqa
  // mahsulotni tahrirlashda) inputning .value'si to'g'ri yangilanadi-yu,
  // lekin dataset.rawValue ESKI yozuvdan qolib ketaveradi (chunki
  // avto-formatlash faqat input hali type="number" bo'lgandagina ishga
  // tushadi, ikkinchi marotaba ochilganda esa u allaqachon type="text").
  // Natijada, agar admin bitta maydonni (masalan faqat tan narxini)
  // o'zgartirib, boshqasiga (sotish narxiga) tegmasa — saqlashda o'sha
  // boshqa maydonga OLDINGI, ALOQASIZ mahsulotning narxi yozilib
  // ketaverardi. Endi har doim EKRANDA KO'RINAYOTGAN (.value) qiymatdan
  // hisoblanadi — bu har doim to'g'ri va yangilangan holatni aks
  // ettiradi, xoh admin uni qo'lda yozgan bo'lsin, xoh kod orqali
  // o'rnatilgan bo'lsin.
  if (!input) return 0;
  var displayVal = String(input.value || '').replace(/\s/g, '').replace(',', '.');
  return parseFloat(displayVal) || 0;
}
// Sahifa yuklanganda barcha number inputlarga avto-format qo'shish
function initNumberFormatting() {
  document.addEventListener('input', function(e) {
    var el = e.target;
    if (el.tagName === 'INPUT' && el.closest('.sheet, .form-group')) {
      if (el.type === 'number') {
        el.type = 'text';
        el.inputMode = 'decimal';
        fmtInputNumber(el);
      } else if (el.type === 'text' && el.inputMode === 'decimal') {
        // Allaqachon text ga o'zgartirilgan — faqat raw qiymatni yangilash
        fmtInputNumber(el);
      }
    }
  });
  // Sheet ochilganda number → text ga o'zgartirish
  var origShowSheet = window._origShowSheet || showSheet;
  window._origShowSheet = origShowSheet;
  window.showSheet = function(id) {
    origShowSheet(id);
    setTimeout(function() {
      var sheet = document.getElementById(id);
      if (!sheet) return;
      // MUHIM: faqat hali type="number" bo'lgan emas, balki avvalroq
      // type="text"ga aylantirilgan (va endi yangi yozuv uchun qayta
      // to'ldirilgan) inputlarni ham qamrab olamiz — aks holda ekranda
      // raqam formatlanmasdan (bo'shliqsiz, masalan "20000") ko'rinib
      // qolishi mumkin edi, garchi saqlanadigan qiymatning o'zi endi
      // getRawNumber() tuzatilgani tufayli har doim to'g'ri bo'lsa ham.
      sheet.querySelectorAll('input[type="number"], input[inputmode="decimal"]').forEach(function(inp) {
        if (inp.type === 'number') {
          inp.type = 'text';
          inp.inputMode = 'decimal';
        }
        if (inp.value && inp.value !== '0') fmtInputNumber(inp);
        else inp.dataset.rawValue = '';
      });
    }, 50);
  };
}
function fmtDate(s) {
  if (!s) return '—';
  return new Date(s).toLocaleDateString('uz-UZ', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent'
  });
}
function fmtDateShort(s) {
  if (!s) return '—';
  return new Date(s).toLocaleDateString('uz-UZ', {
    day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Tashkent'
  });
}
function initials(name) {
  if (!name) return '?';
  return name.trim().split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}
function randomColor(str) {
  var colors = ['#2563EB','#7C3AED','#DB2777','#059669','#D97706','#DC2626','#0891B2'];
  var idx = 0;
  for (var i = 0; i < (str||'').length; i++) idx += str.charCodeAt(i);
  return colors[idx % colors.length];
}

function debounce(fn, delay) {
  var timer;
  return function() {
    var args = arguments;
    clearTimeout(timer);
    timer = setTimeout(function() { fn.apply(null, args); }, delay || 300);
  };
}

// ===================== TOAST =====================
function showToast(msg, type) {
  type = type || 'success';
  if (type === 'success') { soundSuccess(); hapticSuccess(); }
  else if (type === 'error') { soundError(); hapticError(); }
  var old = document.querySelector('.toast');
  if (old) { clearTimeout(old._timeout); old.remove(); }
  var t = document.createElement('div');
  t.className = 'toast toast-' + type;
  var iconSvg = type === 'success'
    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  t.innerHTML = '<div class="toast-icon">' + iconSvg + '</div><span>' + msg + '</span>';
  document.body.appendChild(t);
  requestAnimationFrame(function() { t.classList.add('show'); });
  t._timeout = setTimeout(function() {
    t.classList.remove('show');
    setTimeout(function() { if (t.parentNode) t.remove(); }, 350);
  }, 3000);
}

// Oldingi ro'yxat turgan bo'lsa, uni o'chirmaymiz: xiralashib turadi va yangisi kelishi bilan almashadi
function showLoading(el) {
  if (el.children.length && !el.querySelector('.skeleton, .spinner')) {
    Array.from(el.children).forEach(function(c) { c.style.opacity = '.55'; });
    return;
  }
  el.innerHTML = [1,2,3].map(function() {
    return '<div class="skeleton-item"><div class="skeleton skeleton-avatar"></div><div style="flex:1"><div class="skeleton skeleton-line" style="width:60%"></div><div class="skeleton skeleton-line-sm" style="width:40%"></div></div></div>';
  }).join('');
}

