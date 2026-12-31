// ===================== CUSTOM CONFIRM =====================
var _ccResolve = null;
function showConfirm(title, msg, okLabel, okDanger) {
  return new Promise(function(resolve) {
    _ccResolve = resolve;
    document.getElementById('cc-title').textContent = title || 'Ishonchingiz komilmi?';
    document.getElementById('cc-msg').textContent = msg || '';
    var okBtn = document.getElementById('cc-ok-btn');
    okBtn.textContent = okLabel || 'Ha';
    okBtn.style.background = okDanger !== false ? 'var(--danger)' : 'var(--accent)';
    document.getElementById('custom-confirm-overlay').classList.add('active');
  });
}
function ccResolve(result) {
  document.getElementById('custom-confirm-overlay').classList.remove('active');
  if (_ccResolve) { _ccResolve(result); _ccResolve = null; }
}
// Overlay tashqarisiga bosib yopish
// (element shu skriptdan keyin turgani uchun sahifa yuklangach bog'lanadi; ilgari shu yerda
// xato chiqib, pastdagi ovoz/tebranish/yangilash kodlari umuman ishga tushmasdi)
document.addEventListener('DOMContentLoaded', function() {
  document.getElementById('custom-confirm-overlay').addEventListener('click', function(e) {
    if (e.target === this) ccResolve(false);
  });
});

// ===================== HAPTIC FEEDBACK =====================
var _tgHaptic = null;
(function(){
  try {
    if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.HapticFeedback) {
      _tgHaptic = window.Telegram.WebApp.HapticFeedback;
    }
  } catch(e) {}
})();

function hapticLight()   { try { if (_tgHaptic) _tgHaptic.impactOccurred('light'); } catch(e) {} }
function hapticMedium()  { try { if (_tgHaptic) _tgHaptic.impactOccurred('medium'); } catch(e) {} }
function hapticRigid()   { try { if (_tgHaptic) _tgHaptic.impactOccurred('rigid'); } catch(e) {} }
function hapticSuccess() { try { if (_tgHaptic) _tgHaptic.notificationOccurred('success'); } catch(e) {} }
function hapticWarning() { try { if (_tgHaptic) _tgHaptic.notificationOccurred('warning'); } catch(e) {} }
function hapticError()   { try { if (_tgHaptic) _tgHaptic.notificationOccurred('error'); } catch(e) {} }
function hapticSelect()  { try { if (_tgHaptic) _tgHaptic.selectionChanged(); } catch(e) {} }

// ===================== PULL TO REFRESH =====================
(function(){
  var _ptrStartY = 0;
  var _ptrDeltaY = 0;
  var _ptrActive = false;
  var _ptrLoading = false;
  var _ptrThreshold = 72;
  var _ptrEl = null;
  var _ptrHapticFired = false;

  // Hozirgi aktiv sahifani yangilash funksiyasi
  function _ptrReload() {
    var activePage = document.querySelector('.page.active');
    if (!activePage) return;
    var id = activePage.id;
    if (id === 'page-dashboard') loadDashboard();
    else if (id === 'page-spiska') loadSpiskaList();
    else if (id === 'page-customers') loadCustomers();
    else if (id === 'page-products') loadProducts();
    else if (id === 'page-history') loadHistory();
    else if (id === 'page-stats') statsLoadCurrent();
    else if (id === 'page-expenses') loadExpenses();
    else if (id === 'page-our-debts') loadOurDebts();
    else if (id === 'page-warehouse') loadWarehouse();
  }

  function _ptrInit() {
    _ptrEl = document.getElementById('ptr-indicator');
    if (!_ptrEl) return;
    var arrow = _ptrEl.querySelector('.ptr-arrow');

    document.addEventListener('touchstart', function(e) {
      if (_ptrLoading) return;
      // Faqat sahifa yuqorida bo'lganda ishlaydi
      var scrollEl = document.scrollingElement || document.documentElement;
      if (scrollEl.scrollTop > 4) return;
      _ptrStartY = e.touches[0].clientY;
      _ptrActive = true;
      _ptrHapticFired = false;
    }, { passive: true });

    document.addEventListener('touchmove', function(e) {
      if (!_ptrActive || _ptrLoading) return;
      var scrollEl = document.scrollingElement || document.documentElement;
      if (scrollEl.scrollTop > 4) { _ptrActive = false; return; }

      _ptrDeltaY = e.touches[0].clientY - _ptrStartY;
      if (_ptrDeltaY <= 0) { _ptrEl.classList.remove('ptr-visible'); return; }

      _ptrEl.classList.add('ptr-visible');
      // Arrow rotation: 0 → -180deg as we pull
      var progress = Math.min(_ptrDeltaY / _ptrThreshold, 1);
      if (arrow) arrow.style.transform = 'rotate(' + (-progress * 180) + 'deg)';

      // Haptic: threshold ga yetganda bir marta
      if (progress >= 1 && !_ptrHapticFired) {
        hapticMedium();
        _ptrHapticFired = true;
      }
    }, { passive: true });

    document.addEventListener('touchend', function() {
      if (!_ptrActive || _ptrLoading) { _ptrActive = false; return; }
      _ptrActive = false;

      if (_ptrDeltaY >= _ptrThreshold) {
        // Loading holatiga o'tish
        _ptrLoading = true;
        _ptrEl.classList.add('ptr-loading');
        hapticSuccess();
        soundSheetOpen();

        _ptrReload();

        // 1.6s dan keyin yopish
        setTimeout(function() {
          _ptrLoading = false;
          _ptrEl.classList.remove('ptr-visible', 'ptr-loading');
          if (arrow) arrow.style.transform = 'rotate(0deg)';
          _ptrDeltaY = 0;
        }, 1600);
      } else {
        // Yetmadi — orqaga
        _ptrEl.classList.remove('ptr-visible');
        if (arrow) arrow.style.transform = 'rotate(0deg)';
        _ptrDeltaY = 0;
      }
    });
  }

  // DOM tayyor bo'lgach init
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _ptrInit);
  } else {
    setTimeout(_ptrInit, 100);
  }
})();


var _audioCtx = null;
var _soundEnabled = true;

// localStorage dan ovoz holatini o'qish
(function(){
  try {
    var saved = localStorage.getItem('ns_sound_enabled');
    _soundEnabled = true; // doim yoqiq (yoqish/o'chirish olib tashlangan)
  } catch(e) {}
})();

function _getAudioCtx() {
  if (!_audioCtx) {
    try { _audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
  }
  // iOS: Context suspended bo'lishi mumkin, resume qilamiz
  if (_audioCtx && _audioCtx.state === 'suspended') {
    _audioCtx.resume();
  }
  return _audioCtx;
}

function _playTone(opts) {
  if (!_soundEnabled) return;
  var ctx = _getAudioCtx();
  if (!ctx) return;
  try {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.freq || 440, ctx.currentTime);
    if (opts.freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(opts.freqEnd, ctx.currentTime + (opts.dur || 0.08));
    }
    gain.gain.setValueAtTime(opts.vol || 0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (opts.dur || 0.08));
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + (opts.dur || 0.08));
  } catch(e) {}
}

// --- Sound effektlari ---

// Oddiy tap — nav bosish, tugma bosish
function soundTap() {
  _playTone({ freq:640, freqEnd:480, type:'sine', vol:0.10, dur:0.055 });
}

// Sheet ochilishi — whoosh
function soundSheetOpen() {
  _playTone({ freq:280, freqEnd:520, type:'sine', vol:0.12, dur:0.18 });
}

// Sheet yopilishi — reverse whoosh
function soundSheetClose() {
  _playTone({ freq:480, freqEnd:260, type:'sine', vol:0.09, dur:0.14 });
}

// Muvaffaqiyat — ding-ding
function soundSuccess() {
  _playTone({ freq:783, freqEnd:880, type:'sine', vol:0.15, dur:0.10 });
  setTimeout(function(){
    _playTone({ freq:1046, freqEnd:1174, type:'sine', vol:0.12, dur:0.14 });
  }, 100);
}

// Xatolik — buzz
function soundError() {
  _playTone({ freq:180, freqEnd:120, type:'sawtooth', vol:0.14, dur:0.18 });
}

// O'chirish — pastga tushish
function soundDelete() {
  _playTone({ freq:420, freqEnd:180, type:'sine', vol:0.13, dur:0.22 });
}

// Yangi element qo'shish — pop
function soundAdd() {
  _playTone({ freq:520, freqEnd:680, type:'sine', vol:0.13, dur:0.09 });
}

// Toggle switch
function soundToggle() {
  _playTone({ freq:560, freqEnd:480, type:'sine', vol:0.09, dur:0.06 });
}

// Ovozni yoqish/o'chirish
function toggleSoundEnabled(val) {
  _soundEnabled = true; val = true; // doim yoqiq
  try { localStorage.setItem('ns_sound_enabled', val ? 'true' : 'false'); } catch(e) {}
  // toggle holatini yangilash
  var toggle = document.getElementById('sound-toggle');
  if (toggle) toggle.checked = val;
  if (val) soundSuccess();
}

window.toggleSoundEnabled = toggleSoundEnabled;

