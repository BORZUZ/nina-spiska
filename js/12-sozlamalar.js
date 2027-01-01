// ===================== SOZLAMALAR =====================
(function() {
  var K = Korinish, ic = K.ic, h = htmlEscape, el = document.getElementById('bl-settings');
  window.loadSettings = function() {
    updateAdminUI();
    var ega = isMainAdmin(), a = currentAdmin;
    var q = function(b, rang, nom, izoh, f) { return '<button class="q" data-' + f + '><i class="ico ' + rang + '">' + ic(b) + '</i><span><b>' + nom + '</b><small>' + izoh + '</small></span>' + ic('on') + '</button>'; };
    el.innerHTML = K.orqa() + '<div class="bt"><div><h1>' + L('Sozlamalar', 'Настройки') + '</h1></div></div><div class="ikki"><div class="kol"><div class="gr"><div class="q pr">' + K.av(a.full_name) + '<span><b>' + h(a.full_name || '—') + '</b><small>' + (ega ? L('Ega', 'Владелец') : L('Admin', 'Админ')) + (a.username ? ', @' + h(a.username) : '') + '</small></span></div></div>' +
      '<h2>' + L('Hisobotlar', 'Отчёты') + '</h2><div class="gr">' + q('st', '', L('Statistika', 'Статистика'), L('Savdo, foyda, mijozlar, mahsulotlar', 'Продажи, прибыль, клиенты, товары'), 'n="stats"') + q('qu', 'tl', L('Yil va choraklar', 'Годы и кварталы'), L('Solishtirish, yopilgan davrlar', 'Сравнение, закрытые периоды'), 'n="choraklar"') + q('ham', 'sar', L('Xarajatlar', 'Расходы'), L('Yozish, nimaga ketgani', 'Записать, на что ушло'), 'n="expenses"') + q('ta', 'tl', L('Yopilgan spiskalar', 'Закрытые списки'), L("Oylar bo'yicha tarix", 'История по месяцам'), 'n="history"') +
      q('ko', 'sar', L('Amallar', 'Действия'), L('Kim, qachon, nima qildi', 'Кто, когда и что сделал'), 'n="audit"') + '</div>' +
      '<h2>' + L('Til', 'Язык') + '</h2>' + K.seg([['uz_latin', "O'zbekcha"], ['ru', 'Русский']], getLang() === 'ru' ? 'ru' : 'uz_latin', L('Til', 'Язык')) + '</div>' +
      '<div class="kol"><h2>' + L('Boshqarish', 'Управление') + '</h2><div class="gr">' + q('tu', 'sar', L('Mahsulot turkumlari', 'Категории товаров'), allCategories.length ? L(allCategories.length + ' ta turkum', 'Всего: ' + allCategories.length) : L("Qo'shish, nomini o'zgartirish", 'Добавить, переименовать'), 'a="turkum"') +
      q('ki', '', L('Adminlar', 'Админы'), ega ? L("Ruxsat berish, qo'shish, olib tashlash", 'Разрешить, добавить, убрать') : L("Kim kira oladi", 'У кого есть доступ'), 'a="adminlar"') + '</div>' +
      (ega ? '<h2>' + L('Xavfsizlik', 'Безопасность') + '</h2><div class="gr">' + q('za', 'tl', L('Zaxira nusxa', 'Резервная копия'), '<span id="settings-backup-sub">' + L("Har kuni botga o'zi keladi. Hozir olish uchun bosing", 'Каждый день приходит в бот. Нажмите, чтобы скачать сейчас') + '</span>', 'a="zaxira"') + q('bo', '', L('Telegram bot', 'Telegram-бот'), L('Bot kalitini almashtirish', 'Заменить ключ бота'), 'a="bot"') + '</div>' : '') + '</div></div>';
  };
  el.addEventListener('click', function(e) { var b = e.target.closest('[data-f]'); if (b) changeLang(b.dataset.f); });
  Object.assign(K.A, { turkum: openCategoryManageSheet, adminlar: openAdminListSheet, zaxira: function() { zaxiraOl(); }, bot: function() { openBotSheet(); } });
})();
