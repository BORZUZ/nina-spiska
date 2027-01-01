// ===================== SAHIFALAR ORASIDA YURISH, PASTKI TUGMALAR, BOSH SAHIFA =====================
var currentPage = null;
var lastNavData = null;
var spiskaCache = [];

// Ikki tildagi qisqa yozuv: L("o'zbekcha", 'русский')
function L(uz, ru) { return getLang() === 'ru' ? ru : uz; }

(function () {
  var $ = function (i) { return document.getElementById(i); }, h = htmlEscape, root = document.documentElement;
  // Belgilar
  var I = {
    uy: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>', sp: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>', mi: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    ma: '<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>', pl: '<path d="M12 5v14M5 12h14"/>', qi: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', qo: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a2 2 0 0 0 3.4 0"/>',
    to: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>', ko: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', yo: '<path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M3 3l18 18M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    st: '<path d="M6 20v-6M12 20V4M18 20V10"/>', ta: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l4 2"/>', or: '<path d="m15 5-7 7 7 7"/>', on: '<path d="m9 5 7 7-7 7"/>', tel: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    mq: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>', hi: '<path d="M4 7h16M4 12h10M4 17h7"/><path d="m16 18 2 2 4-5"/>', qa: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>', mn: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>', ok: '<path d="m5 12 5 5 9-10"/>',
    ra: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>', nu: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>', bo: '<path d="m21 4-18 7 6 3 2 6 3-4 5 4z"/>', za: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    qu: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', ham: '<path d="M3 7a2 2 0 0 1 2-2h13v4M3 7v10a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><path d="M16 14h.01"/>', tu: '<path d="M3 6h7v7H3zM14 6h7v7h-7zM3 17h7M14 17h7"/>', ki: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', xa: '<path d="M12 3 2 20h20zM12 10v4M12 17h.01"/>'
  };
  var ic = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + '</svg>'; };

  // ---------- Son va sana ----------
  var yashir = false; // ko'z tugmasi: summalar yashiriladi
  var som = function (n) { return yashir ? '••••••' : fmt(n); };
  var mln = function (n) { return yashir ? '••' : n >= 1e6 ? String(Math.round(n / 1e5) / 10).replace('.', ',') + L(' mln', ' млн') : fmt(n); };
  var OY = { uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], ru: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'], ruk: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'] };
  var KUN = { uz: ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'], ru: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'] };
  var tosh = function (x) { return new Date(new Date(x).getTime() + 5 * 36e5); }; // Toshkent vaqti UTC maydonlarida
  var sana = function (x) { var d = tosh(x); return L(d.getUTCDate() + '-' + OY.uz[d.getUTCMonth()], d.getUTCDate() + ' ' + OY.ruk[d.getUTCMonth()]) + (d.getUTCFullYear() === tosh(new Date()).getUTCFullYear() || tosh(new Date()) - d < 200 * 864e5 ? '' : ' ' + d.getUTCFullYear()); };
  var oyi = function (x) { return tosh(x).toISOString().slice(0, 7); };
  var oyNom = function (k) { var b = k.split('-'), o = L(OY.uz, OY.ru)[+b[1] - 1]; return o[0].toUpperCase() + o.slice(1) + ' ' + b[0]; };
  var oyQisqa = function (m) { return L(OY.uz, OY.ru)[m].slice(0, 3); };

  // Oy '2026-12' ko'rinishida; oyBoshi(oy, 1): keyingi oyning boshi, Toshkent vaqtida
  var oyBoshi = function (k, n) { var b = k.split('-'); return new Date(Date.UTC(+b[0], +b[1] - 1 + n, 1) - 5 * 36e5); };
  var oylar = function (n) { for (var l = [], i = n - 1; i >= 0; i--) { var k = oyi(oyBoshi(oyi(new Date()), -i)); l.push({ k: k, n: oyQisqa(+k.slice(5) - 1), v: 0 }); } return l; };

  // ---------- Umumiy bo'laklar ----------
  var av = function (n) { var c = String(n || '').trim().split(/\s+/).filter(function (x) { return /[a-zа-яёўқғҳ]/i.test(x[0] || ''); }); return '<i class="av2" aria-hidden="true">' + h(c.slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase() || '?') + '</i>'; };
  var tepa = function (nom, kichik, a, belgi, yozuv) { return '<div class="bt"><div><h1>' + nom + '</h1><p>' + kichik + '</p></div><button class="qos" data-a="' + a + '" aria-label="' + yozuv + '">' + ic(belgi) + '<span>' + yozuv + '</span></button></div>'; };
  var izlash = function (id, ph, v) { return '<label class="iz">' + ic('qi') + '<input id="' + id + '" type="search" autocomplete="off" placeholder="' + ph + '" value="' + h(v) + '" aria-label="' + ph + '"></label>'; };
  var seg = function (l, tan, nom) { return '<div class="sg" role="group" aria-label="' + nom + '">' + l.map(function (x) { return '<button data-f="' + x[0] + '" aria-pressed="' + (tan === x[0]) + '">' + x[1] + (x[2] == null ? '' : ' <small>' + x[2] + '</small>') + '</button>'; }).join('') + '</div>'; };
  var kut = '<div class="loading-spinner"><div class="spinner"></div></div>';
  var xato = function (e) { return '<div class="gr bsh"><span class="bm">' + h(errText(e)) + '</span></div>'; };
  var koz = function () { var n = yashir ? L("Summalarni ko'rsatish", 'Показать суммы') : L('Summalarni yashirish', 'Скрыть суммы'); return '<button data-a="koz" aria-label="' + n + '">' + ic(yashir ? 'yo' : 'ko') + '</button>'; };
  // Ruschada son oxiriga qarab so'z o'zgaradi: 1 вид, 2 вида, 5 видов
  var kop = function (n, bir, ikki, besh) { var y = Math.abs(n) % 100, b = y % 10; return y > 10 && y < 20 || b === 0 || b > 4 ? besh : b === 1 ? bir : ikki; };
  // Dastur o'zi yozgan izohlar bazada yozilgan paytdagi tilda turadi: ekranda tanlangan tilda chiqadi. Odam yozgan matnga tegilmaydi
  var IZOH = [[/^(?:Qarz -(.+?) ?so'm kamaydi|(?:Qarz kamaydi|Долг уменьшен): -(.+?) ?(?:so'm|сум))$/, 'Qarz kamaydi: -# so\'m', 'Долг уменьшен: -# сум'], [/^(?:Qarz qo'shish|Добавить долг): \+(.+?) ?(?:so'm|сум)$/, "Qarz qo'shish: +# so'm", 'Добавить долг: +# сум'],
    [/^(?:Nolga tushirish|Qarz nolga tushirildi|Обнулить)$/, 'Nolga tushirish', 'Обнулить'], [/^(?:To'lov qabul qilindi|Оплата принята)$/, "To'lov qabul qilindi", 'Оплата принята'], [/^(?:Naqd|Наличные)(?=,|$)/, 'Naqd', 'Наличные'],
    [/^(?:Karta orqali|Картой)(?=,|$)/, 'Karta orqali', 'Картой'], [/^(?:Karta|Карта)(?=,|$)/, 'Karta', 'Карта'], [/^(?:Payme orqali|Через Payme)(?=,|$)/, 'Payme orqali', 'Через Payme'], [/^(?:Click orqali|Через Click)(?=,|$)/, 'Click orqali', 'Через Click']];
  var izoh = function (s) { s = String(s || ''); for (var i = 0; i < IZOH.length; i++) { var m = s.match(IZOH[i][0]); if (m) { var son = m[1] || m[2] || ''; return s.replace(m[0], function () { return L(IZOH[i][1], IZOH[i][2]).replace('#', function () { return son; }); }); } } return s; };
  // Dastur bilan kelgan xarajat turkumlari. Foydalanuvchi o'zi ochgan turkum o'zi yozgan nomda turadi
  var TURKUM = { Material: 'Материалы', Maosh: 'Зарплата', Transport: 'Транспорт', Ijara: 'Аренда', Kommunal: 'Коммунальные', Ovqat: 'Питание', "Ta'mirlash": 'Ремонт', Soliq: 'Налоги', Boshqa: 'Другое' };
  var turkum = function (n) { return L(n, TURKUM[n] || n); };
  var xil = function (n) { return n + L(' xil', ' ' + kop(n, 'вид', 'вида', 'видов')); }, dona = function (n) { return fmt(n) + L(' dona', ' шт'); };
  var tel = function (p) { return p ? '<a href="tel:' + h(p.replace(/[^\d+]/g, '')) + '">' + ic('tel') + L("Qo'ng'iroq", 'Позвонить') + '</a>' : ''; };
  // Bitta javobga 1000 ta yozuv sig'adi: ko'p bo'lsa bo'lib-bo'lib hammasi olinadi
  async function hammasi(sorov) { for (var l = [], i = 0; ; i += 1000) { var r = must(await sorov().range(i, i + 999)).data; l = l.concat(r); if (r.length < 1000) return l; } }

  // ---------- Yurish: har bir ochilgan sahifa esda turadi, "orqaga" o'sha joyga qaytaradi ----------
  var TAB = ['dashboard', 'spiska', 'customers', 'products'], EGA = { 'customer-detail': 'customers', 'product-detail': 'products', 'spiska-detail': 'spiska' };
  var YANGI = TAB.concat(Object.keys(EGA), ['stats', 'settings', 'audit', 'expenses', 'choraklar']); // tepasida eski sarlavha turmaydigan sahifalar
  var yol = [], hoz = { p: '' }, orqada = false;
  function nomi(p) { return { dashboard: L('Bosh sahifa', 'Главная'), spiska: L('Spiskalar', 'Списки'), customers: L('Mijozlar', 'Клиенты'), products: L('Mahsulotlar', 'Товары'), stats: L('Statistika', 'Статистика'), settings: L('Sozlamalar', 'Настройки'), audit: L('Amallar', 'Действия'), expenses: L('Xarajatlar', 'Расходы'), choraklar: L('Yil va choraklar', 'Годы и кварталы'), 'our-debts': L('Bizning qarzlar', 'Наши долги'), 'customer-detail': L('Mijoz', 'Клиент'), 'product-detail': L('Mahsulot', 'Товар'), 'spiska-detail': L('Spiska', 'Список') }[p] || L('Orqaga', 'Назад'); }
  // Sahifani ko'rsatadi va yo'lga yozadi. Bosh bo'limlar yo'lni boshidan boshlaydi
  function och(p, id) {
    currentPage = p; lastNavData = id;
    if (hoz.p !== p || hoz.id !== id) {
      if (!orqada) { if (TAB.indexOf(p) >= 0) yol = []; else if (hoz.p) yol.push({ p: hoz.p, id: hoz.id, y: scrollY }); requestAnimationFrame(function () { scrollTo(0, 0); }); }
      hoz = { p: p, id: id };
    }
    document.querySelectorAll('.page').forEach(function (e) { e.classList.toggle('active', e.id === 'page-' + p); });
    var b = EGA[p] || p;
    document.querySelectorAll('.sidebar-nav-item').forEach(function (e) { e.classList.toggle('active', e.id === 'snav-' + b); });
    pn.querySelectorAll('.tb button').forEach(function (e) { if (e.dataset.n === b) e.setAttribute('aria-current', 'page'); else e.removeAttribute('aria-current'); });
    root.classList.toggle('bosda', YANGI.indexOf(p) >= 0); root.classList.toggle('spda', p === 'spiska-detail');
    var tt = $('page-title'); if (tt) tt.textContent = nomi(p);
    tgOrqa();
  }
  // Telegramning tepadagi "orqaga" tugmasi: qaytadigan joy bo'lsagina ko'rinadi
  function tgOrqa() { try { Telegram.WebApp.BackButton[yol.length || $('spiska-preview-overlay') ? 'show' : 'hide'](); } catch (e) { /* oddiy brauzer */ } }
  function tgOrqaBosildi() {
    var r = $('spiska-preview-overlay'), o = document.querySelectorAll('.sheet-overlay.show');
    if (r) { r.remove(); tgOrqa(); } else if (document.querySelector('.np.on')) return; // tanlash va tekshirish oynasining o'z tugmasi bor: adashib chiqib ketilmaydi
    else if (o.length) hideSheet(o[o.length - 1].id); else orqaga();
  }
  var oldingi = function () { return yol[yol.length - 1] || { p: EGA[hoz.p] || 'dashboard' }; };
  function orqa(a, yozuv) { return '<div class="or"><button data-a="orqaga">' + ic('or') + nomi(oldingi().p) + '</button>' + (a ? '<button data-a="' + a + '">' + yozuv + '</button>' : '') + '</div>'; }
  function orqaga() {
    var x = oldingi(), y = x.y || 0; yol.pop(); orqada = true;
    try { navigate(x.p, x.id); } finally { orqada = false; }
    requestAnimationFrame(function () { scrollTo(0, y); });
  }
  window.navigate = function (p, id) {
    soundTap(); hapticLight();
    if (p !== 'dashboard') checkSession(); // bosh sahifa sessiyani o'z so'rovida tekshiradi
    if (p === 'history') { p = 'spiska'; id = 'closed'; } // tarix: spiskalarning "Yopilgan" bo'limi
    if (p === 'spiska') { if (!orqada) K.spiskaFiltr(id || ''); id = undefined; }
    if (p === 'customer-detail') loadCustomerDetail(id);
    else if (p === 'product-detail') loadProductDetail(id);
    else if (p === 'spiska-detail') loadSpiskaDetail(id);
    else {
      och(p, id);
      ({ dashboard: loadDashboard, spiska: loadSpiskaList, customers: loadCustomers, products: loadProducts, stats: loadStats, settings: loadSettings, audit: loadAudit, expenses: loadExpenses, choraklar: loadChoraklar, 'our-debts': loadOurDebts, 'our-debt-detail': function () { if (id) loadOurDebtDetail(id); } }[p] || function () {})();
    }
  };
  // Pastga tortib yangilash va boshqa telefonda o'zgargan ma'lumot uchun
  window.sahifaniYangila = function () { if (hoz.p) { orqada = true; try { navigate(hoz.p, hoz.id); } finally { orqada = false; } } };

  // ---------- Bosh sahifa ----------
  var d = null;
  async function dashboard() {
    var el = $('bosh'); if (!d) el.innerHTML = kut;
    try {
      // Hammasi bitta so'rovda: baza uzoqda, har bir alohida so'rov vaqt oladi
      var r = must(await db.rpc('rpc_dashboard')).data;
      if (currentAdmin && r.admin_id !== currentAdmin.id) { forceLogin(); return; }
      d = r; chiz(); prefetchLists();
    } catch (e) { console.error(e); if (d) showToast(errText(e), 'error'); else el.innerHTML = xato(e); }
  }
  // Bosh sahifa chiqqach, ro'yxatlar orqa fonda tayyorlanadi: bo'limlar darrov ochiladi
  var tayyor = false;
  function prefetchLists() { if (tayyor) return; tayyor = true; loadSpiskaList(); loadCustomers(); loadProducts(); }
  function farq(a, b) {
    if (yashir || !+b) return L('oxirgi 30 kun', 'за 30 дней');
    var f = Math.round((a - b) / b * 100);
    return f ? L('oldingi 30 kundan ' + Math.abs(f) + '% ' + (f > 0 ? "ko'p" : 'kam'), 'на ' + Math.abs(f) + '% ' + (f > 0 ? 'больше' : 'меньше') + ', чем ранее') : L('oldingi 30 kun bilan teng', 'как за прошлые 30 дней');
  }
  function chiz() {
    if (!d) return;
    var z = tosh(new Date()), qarzdor = d.debts.filter(function (x) { return x.b > 0; }), jami = qarzdor.reduce(function (a, x) { return a + +x.b; }, 0), s = t('som');
    var tugma = function (a, yozuv) { return '<button data-a="' + a + '">' + yozuv + '</button>'; };
    $('bosh').innerHTML = '<div class="bt"><div><h1>' + L('Bosh sahifa', 'Главная') + '</h1><p>' + L(KUN.uz, KUN.ru)[z.getUTCDay()] + ', ' + sana(new Date()) + '</p></div><button class="ys" data-a="yangi">' + ic('pl') + L('Yangi spiska', 'Новый список') + '</button><button data-a="izla" aria-label="' + L('Qidirish', 'Поиск') + '">' + ic('qi') + '</button>' +
      ('<button data-a="qong" aria-label="' + L('Amallar', 'Действия') + '">' + ic('qo') + (d.unread ? '<i>' + (d.unread > 99 ? '99+' : d.unread) + '</i>' : '') + '</button>') + '<button class="av" id="bosh-sozla" data-a="sozla" aria-label="' + L('Sozlamalar', 'Настройки') + '">' + h((currentAdmin.full_name || 'A')[0].toUpperCase()) + '</button></div>' +
      '<div class="kol"><div class="pul"><div class="u">' + L('Mijozlar qarzi', 'Долг клиентов') + koz() + '</div><div class="s">' + som(jami) + '<small>' + s + '</small></div><p>' + (qarzdor.length ? L(qarzdor.length + ' ta mijozda qarz bor', 'Должников: ' + qarzdor.length) : L("Hech kimda qarz yo'q", 'Долгов нет')) + '</p><div class="a"><button data-a="tolov">' + ic('to') + L("To'lov olish", 'Принять оплату') + '</button>' + tugma('qarzlar', L('Kimda qancha', 'Кто сколько')) + '</div></div>' +
      '<h2>' + L('Ochiq spiska', 'Открытый список') + '</h2><div class="gr">' + (d.open_list.map(function (x) { return '<button class="q" data-s="' + x.id + '"><span><b>' + h(x.n) + '</b><small>' + xil(x.xil) + ', ' + dona(x.dona) + '</small><small>' + som(x.total) + ' ' + s + '</small></span><span class="dav">' + L('Davom etish', 'Продолжить') + '</span></button>'; }).join('') || '<button class="q" data-a="yangi"><span class="ico">' + ic('pl') + '</span><span><b>' + L('Yangi spiska ochish', 'Открыть новый список') + '</b><small>' + L("Hozir ochiq spiska yo'q", 'Сейчас нет открытых списков') + '</small></span></button>') + '</div></div>' +
      '<div class="kol"><h2>' + L('Oxirgi 30 kun', 'Последние 30 дней') + tugma('stat', L('Statistika', 'Статистика')) + '</h2><div class="ik"><div><small>' + L('Sotildi', 'Продано') + '</small><b>' + mln(+d.sot) + '</b><small>' + farq(d.sot, d.sot0) + '</small></div><div><small>' + L("To'lov keldi", 'Оплаты') + '</small><b>' + mln(+d.tol) + '</b><small>' + farq(d.tol, d.tol0) + '</small></div></div>' +
      '<h2>' + L('Xarajatlar', 'Расходы') + tugma('xyoz', L('Yozish', 'Записать')) + '</h2><div class="gr"><button class="q" data-n="expenses"><i class="ico sar">' + ic('ham') + '</i><span><b>' + L('Shu oy', 'Этот месяц') + '</b></span><em>' + som(d.xar) + '</em></button></div>' +
      '<h2>' + L('Oxirgi yopilganlar', 'Последние закрытые') + tugma('tarix', L('Hammasi', 'Все')) + '</h2><div class="gr">' + (d.last.map(function (x) { return '<button class="q" data-s="' + x.id + '"><span><b>' + h(x.n) + '</b><small>' + sana(x.t) + '</small></span><em>' + som(x.total) + '</em></button>'; }).join('') || '<span class="bm">' + L("Hali yopilgan spiska yo'q", 'Закрытых списков ещё нет') + '</span>') + '</div></div>';
  }
  window.loadDashboard = dashboard;
  function oyna(nom, ich) { $('bosh-oyna-nom').textContent = nom; $('bosh-oyna-ich').innerHTML = ich; showSheet('bosh-oyna'); }
  var holat = function (b) { return b > 0 ? L('Qarzi ', 'Долг ') + som(b) : b < 0 ? L('Haqqi ', 'Переплата ') + som(-b) : L("Qarzi yo'q", 'Долга нет'); };
  function qarzdorlar(tolov) {
    if (d) oyna(tolov ? L("Kim to'lov qildi?", 'Кто оплатил?') : L('Kimda qancha qarz', 'Кто сколько должен'), '<div class="nc">' + d.debts.map(function (x) { return '<button data-' + (tolov ? 't' : 'c') + '="' + x.id + '">' + av(x.n) + '<span>' + h(x.n) + '</span><small class="' + (x.b > 0 ? 'd' : '') + '">' + holat(+x.b) + '</small></button>'; }).join('') + '</div>');
  }
  function izla() {
    var ph = L('Mijoz, mahsulot yoki kod', 'Клиент, товар или код');
    oyna(L('Qidirish', 'Поиск'), izlash('bosh-izla', ph, '') + '<div class="nc"></div>');
    var i = $('bosh-izla'), b = $('bosh-oyna-ich').querySelector('.nc'); i.focus();
    i.oninput = function () {
      var v = qidiruvMatni(i.value).trim(); if (!v) { b.innerHTML = ''; return; }
      var bor = function (x) { return qidiruvMatni(x).indexOf(v) >= 0; };
      b.innerHTML = allCustomersCache.filter(function (c) { return bor(c.full_name + ' ' + (c.phone || '')); }).slice(0, 5).map(function (c) { var q = +allDebtsCache[c.id] || 0; return '<button data-c="' + c.id + '"><span>' + h(c.full_name) + '<small>' + L('Mijoz', 'Клиент') + '</small></span><small class="' + (q > 0 ? 'd' : '') + '">' + (q ? holat(q) : '') + '</small></button>'; }).join('') +
        allProducts.filter(function (p) { return bor(p.name + ' ' + p.code); }).sort(function (a, c) { return (qidiruvMatni(c.code) === v) - (qidiruvMatni(a.code) === v); }).slice(0, 20).map(function (p) { return '<button data-m="' + p.id + '"><span>' + h(p.name) + '<small>' + L('Kod ', 'Код ') + h(p.code) + '</small></span><small>' + fmt(p.sell_price || p.price) + '</small></button>'; }).join('') || '<p>' + L('Hech narsa topilmadi', 'Ничего не найдено') + '</p>';
    };
  }

  // ---------- Bosishlar: data-a amal, data-s spiska, data-c mijoz, data-m mahsulot, data-t to'lov, data-n sahifa ----------
  var A = {
    yangi: function () { openNewSpiskaSheet(); }, tolov: function () { qarzdorlar(true); }, qarzlar: function () { qarzdorlar(false); }, izla: izla, orqaga: orqaga, qong: function () { navigate('audit'); }, sozla: function () { navigate('settings'); }, stat: function () { navigate('stats'); }, tarix: function () { navigate('history'); }, mijoz: function () { openCustomerSheet(); }, mahsul: function () { openProductSheet(); },
    koz: function () { yashir = !yashir; chiz(); K.kozda.forEach(function (f) { f(); }); }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a],[data-s],[data-c],[data-t],[data-m],[data-n]'); if (!b || b.disabled || !b.closest('.bl,.bosh,.pn,#bosh-oyna')) return;
    var x = b.dataset; if (b.closest('#bosh-oyna')) hideSheet('bosh-oyna');
    if (x.a) A[x.a](); else if (x.n) navigate(x.n); else if (x.s) loadSpiskaDetail(x.s); else if (x.c) loadCustomerDetail(x.c); else if (x.m) loadProductDetail(x.m);
    else { var q = d.debts.find(function (y) { return y.id === x.t; }); openPaymentSheet(q.id, q.n, +q.b); }
  });

  // ---------- Pastki suzuvchi tugmalar ----------
  var pn = $('bottom-nav');
  function menyu() {
    var tab = function (p, i, n) { return '<button id="nav-' + p + '" data-n="' + p + '">' + ic(i) + '<span>' + n + '</span></button>'; }, y = L('Yangi spiska', 'Новый список');
    var b = pn.querySelector('[aria-current]');
    pn.setAttribute('aria-label', L('Asosiy menyu', 'Главное меню'));
    pn.innerHTML = '<div class="tb sh">' + tab('dashboard', 'uy', L('Bosh', 'Главная')) + tab('spiska', 'sp', L('Spiska', 'Списки')) + tab('customers', 'mi', L('Mijozlar', 'Клиенты')) + tab('products', 'ma', L('Mahsulot', 'Товары')) + '</div><button class="ps" id="nav-yangi" data-a="yangi" aria-label="' + y + '">' + ic('pl') + '</button>';
    if (b && (b = $(b.id))) b.setAttribute('aria-current', 'page');
  }

  // Til almashganda: menyu va bo'limlar yangi tilda qaytadan chiziladi
  function til() { K.tilda.forEach(function (f) { f(); }); if (hoz.p) sahifaniYangila(); }

  var K = window.Korinish = { ic: ic, som: som, mln: mln, sana: sana, tosh: tosh, oyi: oyi, oyNom: oyNom, oylar: oylar, oyBoshi: oyBoshi, av: av, tepa: tepa, izlash: izlash, seg: seg, kut: kut, xato: xato, koz: koz, kozda: [], tilda: [], xil: xil, kop: kop, izoh: izoh, turkum: turkum, dona: dona, tel: tel, tgOrqa: tgOrqa, tgOrqaBosildi: tgOrqaBosildi, holat: holat, hammasi: hammasi, och: och, orqa: orqa, A: A, til: til, menyu: menyu, spiskaFiltr: null, ochiqmi: function (p) { return hoz.p === p; }, yashirinmi: function () { return yashir; } };
})();

// Spiskaning haqiqiy vaqti. Bazada spiska.created_at Toshkent vaqti UTC deb yozilgan (5 soat oldinda), closed_at esa to'g'ri
function spiskaVaqti(s) { return s.closed_at || new Date(new Date(s.created_at).getTime() - 5 * 36e5).toISOString(); }
