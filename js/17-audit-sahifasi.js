// ===================== AMALLAR: qo'ng'iroq va audit bitta joyda =====================
function isMainAdmin() {
  return !!(currentAdmin && currentAdmin.is_owner);
}
(function() {
  var K = Korinish, h = htmlEscape, el = document.getElementById('bl-audit');
  var U = { l: null, f: 'all', son: 40 };
  var muhim = function(a) { return a.action === 'delete' || a.action === 'price_change' || a.module === 'debt' && a.action !== 'payment' || a.module === 'admin' || a.module === 'davr'; };
  // Nima bo'lgani: [belgi, rang, o'zbekcha, ruscha]
  var NIMA = {
    'spiska.update': ['ok', 'tl', 'Spiska yopildi', 'Список закрыт'], 'spiska.delete': ['xa', 'qzb', "Spiska o'chirildi", 'Список удалён'],
    'product.create': ['pl', '', "Mahsulot qo'shildi", 'Товар добавлен'], 'product.update': ['qa', '', "Mahsulot o'zgartirildi", 'Товар изменён'], 'product.price_change': ['to', 'sar', "Narxi o'zgardi", 'Цена изменена'], 'product.delete': ['xa', 'qzb', "Mahsulot o'chirildi", 'Товар удалён'],
    'customer.create': ['mq', '', "Mijoz qo'shildi", 'Клиент добавлен'], 'customer.update': ['qa', '', "Mijoz ma'lumoti o'zgartirildi", 'Данные клиента изменены'], 'customer.delete': ['xa', 'qzb', "Mijoz o'chirildi", 'Клиент удалён'],
    'debt.payment': ['to', 'tl', "To'lov olindi", 'Оплата принята'], 'debt.update': ['hi', 'sar', 'Qarzi tuzatildi', 'Долг исправлен'],
    'admin.create': ['ki', 'sar', "Admin qo'shildi", 'Админ добавлен'], 'admin.update': ['ki', 'sar', 'Admin yoqildi', 'Админ включён'], 'admin.delete': ['ki', 'qzb', "Admin to'xtatildi", 'Админ отключён'],
    'our_debt.create': ['hi', 'sar', "Bizning qarz qo'shildi", 'Наш долг добавлен'], 'our_debt.debt': ['hi', 'sar', "Bizning qarz ko'paydi", 'Наш долг вырос'], 'our_debt.payment': ['to', 'tl', "Bizning qarz to'landi", 'Наш долг оплачен'], 'our_debt.delete': ['xa', 'qzb', "Bizning qarz o'chirildi", 'Наш долг удалён'],
    'expense.create': ['ham', 'sar', 'Xarajat yozildi', 'Расход записан'], 'expense.update': ['ham', 'sar', 'Xarajat tuzatildi', 'Расход изменён'], 'expense.delete': ['xa', 'qzb', "Xarajat o'chirildi", 'Расход удалён'],
    'davr.yop': ['qu', 'tl', 'Chorak yopildi', 'Квартал закрыт'], 'davr.och': ['qu', 'qzb', 'Chorak 1 soatga ochildi', 'Квартал открыт на 1 час'],
    'warehouse.create': ['ma', '', "Ombor o'zgardi", 'Изменение склада'],
    'ai_agent.expense_added': ['to', 'sar', "Botdan xarajat qo'shildi", 'Расход добавлен через бот'], 'ai_agent.payment_recorded': ['to', 'tl', "Botdan to'lov yozildi", 'Оплата записана через бот'],
    'ai_agent.spiska_created': ['bo', '', 'Botdan spiska ochildi', 'Список открыт через бот'], 'ai_agent.spiska_items_added': ['bo', '', "Botdan spiskaga qo'shildi", 'Товары добавлены через бот'], 'ai_agent.spiska_closed': ['ok', 'tl', 'Botdan spiska yopildi', 'Список закрыт через бот']
  };
  var TUR = { spiska: ['Spiska', 'Списки'], debt: ['Qarz', 'Долги'], product: ['Mahsulot', 'Товары'], customer: ['Mijoz', 'Клиенты'], admin: ['Admin', 'Админы'], expense: ['Xarajat', 'Расходы'], our_debt: ['Bizning qarz', 'Наши долги'], davr: ['Chorak', 'Кварталы'], ai_agent: ['Bot', 'Бот'] };

  // Yozuvdagi qiymat matn, son yoki botdan kelgan to'plam bo'lishi mumkin
  function qiymat(v) {
    if (v == null) return '';
    if (Array.isArray(v)) return K.xil(v.length);
    if (typeof v === 'object') { var s = v.total != null ? v.total : v.amount; return s == null ? '' : fmt(s) + ' ' + t('som'); }
    return K.turkum(String(v).replace(/ ?(so'm|сум)$/, ' ' + t('som')));
  }
  window.loadAudit = async function() {
    if (!U.l) el.innerHTML = K.orqa() + K.kut;
    try { U.l = must(await db.from('audit_log').select('*').order('created_at', { ascending: false }).limit(500)).data; chiz(); }
    catch(e) { if (U.l) showToast(errText(e), 'error'); else el.innerHTML = K.orqa() + K.xato(e); }
  };
  function chiz() {
    var kunK = function(x) { return K.tosh(x).toISOString().slice(0, 10); }, bugun = kunK(new Date()), kecha = kunK(Date.now() - 864e5);
    var yangi = U.l.filter(function(a) { return !a.is_read; }).length, soni = {}, kun = '', html = '';
    U.l.forEach(function(a) { soni[a.module] = (soni[a.module] || 0) + 1; });
    var l = U.l.filter(function(a) { return U.f === 'all' || (U.f === 'muhim' ? muhim(a) : a.module === U.f); });
    l.slice(0, U.son).forEach(function(a) {
      var k = kunK(a.created_at), n = NIMA[a.module + '.' + a.action] || ['sp', '', a.module + ' ' + a.action, a.module + ' ' + a.action], e = qiymat(a.old_value), y = qiymat(a.new_value);
      if (k !== kun) { html += (kun ? '</div>' : '') + '<h2>' + (k === bugun ? L('Bugun', 'Сегодня') : k === kecha ? L('Kecha', 'Вчера') : K.sana(a.created_at)) + '</h2><div class="gr">'; kun = k; }
      var oz = y ? (e ? h(e) + ' → ' : '') + '<strong class="nb">' + h(y) + '</strong>' : e ? '<strong class="nb">' + h(e) + '</strong>' : '', nom = h(L(n[2], n[3]));
      html += '<div class="q uq"><i class="ico ' + n[1] + '">' + K.ic(n[0]) + '</i><span><b>' + (h(/expense/.test(a.module + a.action) ? K.turkum(a.entity_name || '') : a.entity_name || '') || nom) + '</b><small>' + nom + (oz ? ': ' + oz : '') + '</small><small>' + h(a.admin_name || '—') + ', ' + K.tosh(a.created_at).toISOString().slice(11, 16) + '</small></span>' + (a.is_read ? '' : '<u class="nq2" role="img" aria-label="' + L('Yangi', 'Новое') + '"></u>') + '</div>';
    });
    var cp = el.querySelector('.cp'), sx = cp ? cp.scrollLeft : 0;
    el.innerHTML = K.orqa(yangi ? 'uoqi' : '', L("Hammasini o'qidim", 'Всё прочитано')) + '<div class="bt"><div><h1>' + L('Amallar', 'Действия') + '</h1><p>' + (yangi ? L(yangi + ' ta yangi', 'Новых: ' + yangi) : L("Yangisi yo'q", 'Нового нет')) + L(', kim nima qilgani', ', кто что сделал') + '</p></div></div>' +
      '<div class="cp" role="group" aria-label="' + L('Saralash', 'Фильтр') + '">' + [['all', L('Hammasi', 'Все')], ['muhim', L('Muhimlari', 'Важные'), U.l.filter(muhim).length]].concat(Object.keys(TUR).filter(function(k) { return soni[k]; }).map(function(k) { return [k, L(TUR[k][0], TUR[k][1]), soni[k]]; })).map(function(x) {
        return '<button data-f="' + x[0] + '" aria-pressed="' + (U.f === x[0]) + '">' + x[1] + (x[2] == null ? '' : ' <small>' + x[2] + '</small>') + '</button>';
      }).join('') + '</div>' + (html ? html + '</div>' : '<div class="gr bsh"><span class="bm">' + L("Bunday yozuv yo'q", 'Таких записей нет') + '</span></div>') +
      (l.length > U.son ? '<div class="gr yq"><button class="q yan" data-yana="1">' + L("Yana ko'rsatish", 'Показать ещё') + '</button></div>' : '');
    el.querySelector('.cp').scrollLeft = sx;
  }
  K.A.uoqi = async function() {
    try {
      // Faqat ekranga kelganlari: shu orada tushgan yangi yozuv ko'rilmay "o'qilgan" bo'lib qolmasin
      must(await db.from('audit_log').update({ is_read: true }).eq('is_read', false).lte('created_at', U.l[0].created_at));
      await loadAudit();
    } catch(e) { showToast(errText(e), 'error'); }
  };
  el.addEventListener('click', function(e) {
    var b = e.target.closest('[data-f],[data-yana]'); if (!b) return;
    if (b.dataset.yana) U.son += 40; else { U.f = b.dataset.f; U.son = 40; }
    chiz();
  });
  K.tilda.push(function() { el.innerHTML = ''; U.l = null; });
})();
