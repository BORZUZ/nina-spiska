// ===================== SPOTLIGHT TOUR =====================
var tourCurrentStep = 0;
var tourActive = false;
var tourSteps = [];   // joriy sessiya uchun hisoblangan steplar

// Device aniqlanadi
function tourIsMobile() { return window.innerWidth < 768; }

// Aktiv steplar ro'yxati — device ga qarab
function tourGetSteps() {
  if (tourIsMobile()) {
    return [
      { id: 'page-dashboard',  selector: '.stats-grid',   pos: 'bottom' },
      { id: 'pg-dash-newbtn',                             pos: 'bottom' },
      { id: 'nav-spiska',                                 pos: 'top'    },
      { id: 'nav-customers',                              pos: 'top'    },
      { id: 'nav-products',                               pos: 'top'    },
      { id: 'nav-spiska',      selector: '.nav-spiska-fab', pos: 'top'  },
      { id: 'nav-settings',                               pos: 'top'    },
    ];
  } else {
    return [
      { id: 'sidebar',                                    pos: 'right'  },
      { id: 'page-dashboard',  selector: '.stats-grid',   pos: 'bottom' },
      { id: 'snav-spiska',                                pos: 'right'  },
      { id: 'snav-stats',                                 pos: 'right'  },
      { id: 'snav-settings',                              pos: 'right'  },
    ];
  }
}

// Til + device ga qarab to'g'ri steplar
function tourGetLangSteps() {
  var d = LANGS[getLang()] || LANGS['uz_latin'];
  var isMobile = tourIsMobile();
  return isMobile
    ? (d.tour_steps_mobile || d.tour_steps)
    : (d.tour_steps_desktop || d.tour_steps);
}

function tourStart() {
  if (tourActive) return;
  var steps = tourGetLangSteps();
  if (!steps || !steps.length) return;

  tourActive = true;
  tourCurrentStep = 0;
  tourSteps = tourGetSteps();

  // Dots
  var dotsEl = document.getElementById('tour-dots');
  if (dotsEl) {
    dotsEl.innerHTML = steps.map(function(_, i) {
      return '<div class="tour-dot' + (i === 0 ? ' active' : '') + '" id="tour-dot-' + i + '"></div>';
    }).join('');
  }

  var overlay = document.getElementById('tour-overlay');
  if (overlay) overlay.classList.add('active');

  tourShowStep(0);
}

function tourShowStep(step) {
  var d = LANGS[getLang()] || LANGS['uz_latin'];
  var steps = tourGetLangSteps();
  var targets = tourSteps;
  if (!steps || step >= steps.length || step >= targets.length) { tourFinish(); return; }

  tourCurrentStep = step;
  var info = steps[step];
  var target = targets[step];

  // Dots
  document.querySelectorAll('.tour-dot').forEach(function(dot, i) {
    dot.classList.toggle('active', i === step);
  });

  // Step badge
  var stepLabel = document.getElementById('tour-step-label');
  if (stepLabel) stepLabel.textContent = d.tour_step.replace('{0}', step + 1).replace('{1}', steps.length);

  // Matn
  var titleEl = document.getElementById('tour-card-title');
  var descEl  = document.getElementById('tour-card-desc');
  if (titleEl) titleEl.textContent = info.title;
  if (descEl)  descEl.textContent  = info.desc;

  // Tugmalar
  var skipBtn = document.getElementById('tour-skip-btn');
  var nextBtn = document.getElementById('tour-next-btn');
  if (skipBtn) skipBtn.textContent = d.tour_skip;
  if (nextBtn) nextBtn.textContent = (step === steps.length - 1) ? d.tour_finish : d.tour_next;

  // Elementni topish
  var el = null;
  if (target.selector) {
    var parent = document.getElementById(target.id);
    if (parent) el = parent.querySelector(target.selector) || parent;
  } else {
    el = document.getElementById(target.id);
  }
  if (!el) { tourNext(); return; }

  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  setTimeout(function() { tourPositionSpotlight(el, target.pos); }, 200);
}

function tourPositionSpotlight(el, pos) {
  var r   = el.getBoundingClientRect();
  var pad = 8;
  var rTop    = Math.max(0, r.top    - pad);
  var rLeft   = Math.max(0, r.left   - pad);
  var rRight  = Math.min(window.innerWidth,  r.right  + pad);
  var rBottom = Math.min(window.innerHeight, r.bottom + pad);
  var rW = rRight - rLeft;
  var rH = rBottom - rTop;

  var setPanel = function(id, top, left, width, height) {
    var p = document.getElementById(id);
    if (!p) return;
    p.style.cssText = 'top:'+top+'px;left:'+left+'px;width:'+width+'px;height:'+height+'px;';
  };
  setPanel('tour-dark-top',    0,       0,      window.innerWidth,          rTop);
  setPanel('tour-dark-bottom', rBottom, 0,      window.innerWidth,          window.innerHeight - rBottom);
  setPanel('tour-dark-left',   rTop,    0,      rLeft,                      rH);
  setPanel('tour-dark-right',  rTop,    rRight, window.innerWidth - rRight, rH);

  var ring = document.getElementById('tour-highlight-ring');
  if (ring) {
    ring.style.cssText = 'top:'+rTop+'px;left:'+rLeft+'px;width:'+rW+'px;height:'+rH+'px;';
  }

  // Karta pozitsiyasi
  var card = document.getElementById('tour-card');
  if (!card) return;
  var cardW = 300;
  var cardH = card.offsetHeight || 170;
  var margin = 16;
  var cx, cy;

  if (pos === 'bottom') {
    cy = rBottom + margin;
    if (cy + cardH > window.innerHeight - 16) cy = rTop - cardH - margin;
  } else if (pos === 'right') {
    cx = rRight + margin;
    if (cx + cardW > window.innerWidth - 16) cx = rLeft - cardW - margin;
    cy = rTop + rH / 2 - cardH / 2;
    cy = Math.max(16, Math.min(cy, window.innerHeight - cardH - 16));
    card.style.left  = Math.max(16, cx) + 'px';
    card.style.top   = cy + 'px';
    card.style.width = cardW + 'px';
    return;
  } else {
    cy = rTop - cardH - margin;
    if (cy < 16) cy = rBottom + margin;
  }

  cx = rLeft + rW / 2 - cardW / 2;
  cx = Math.max(16, Math.min(cx, window.innerWidth - cardW - 16));
  card.style.left  = cx + 'px';
  card.style.top   = cy + 'px';
  card.style.width = cardW + 'px';
}

function tourNext() {
  var steps = tourGetLangSteps();
  var total = steps ? steps.length : 0;
  if (tourCurrentStep < total - 1) {
    tourShowStep(tourCurrentStep + 1);
  } else {
    tourFinish();
  }
}

function tourFinish() {
  tourActive = false;
  localStorage.setItem('nina_tour_done', '1');
  localStorage.setItem('onboarding_seen', '1');
  var overlay = document.getElementById('tour-overlay');
  if (overlay) {
    overlay.style.opacity = '0';
    setTimeout(function() {
      overlay.classList.remove('active');
      overlay.style.opacity = '';
    }, 300);
  }
}

// Resize — spotlight yangilansin
window.addEventListener('resize', function() {
  if (!tourActive) return;
  var targets = tourSteps;
  var target  = targets[tourCurrentStep];
  if (!target) return;
  var el = target.selector
    ? (document.getElementById(target.id) || { querySelector: function(){} }).querySelector(target.selector)
    : document.getElementById(target.id);
  if (el) tourPositionSpotlight(el, target.pos);
});

