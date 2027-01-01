// ===================== ADMINLAR: ruxsat berish, olib tashlash, havola (faqat ega) =====================
async function openAdminListSheet() {
  var el = document.getElementById('admin-list-content'), h = htmlEscape, ega = isMainAdmin();
  if (!document.getElementById('admin-list-sheet').classList.contains('show')) { showSheet('admin-list-sheet'); el.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>'; }
  try {
    var r = await Promise.all([db.from('admins_public').select('id, username, full_name, is_owner').eq('is_active', true).order('is_owner', { ascending: false }).order('full_name'), ega ? Kirish.server({ action: 'royxat' }) : { sorovlar: [] }]);
    var list = must(r[0]).data, S = r[1].sorovlar || [], bot = r[1].bot;
    window._adminNomlari = {};
    var qator = function(x, nom, izoh, tugma) { _adminNomlari[x.id] = nom; return '<div class="adq">' + Korinish.av(nom) + '<span><b>' + h(nom) + '</b><small>' + izoh + '</small></span>' + tugma + '</div>'; };
    el.innerHTML = (S.length ? '<h2>' + L("Ruxsat so'rayapti", 'Просят доступ') + '</h2><div class="gr">' + S.map(function(x) {
        return qator(x, x.ism, (x.username ? '@' + h(x.username) : 'ID ' + x.telegram_id) + ', ' + h(x.qurilma || ''), '<div class="adt"><button class="btn btn-ghost" data-rad="' + x.id + '">' + L('Rad etish', 'Отклонить') + '</button><button class="btn btn-primary" data-ruxsat="' + x.id + '">' + L('Ruxsat berish', 'Разрешить') + '</button></div>');
      }).join('') + '</div>' : '') +
      '<h2>' + L('Kira oladiganlar', 'Имеют доступ') + '</h2><div class="gr">' + list.map(function(a) {
        var men = currentAdmin && currentAdmin.id === a.id;
        return qator(a, a.full_name, (a.is_owner ? L('Ega', 'Владелец') : L('Admin', 'Админ')) + (men ? L(', siz', ', вы') : '') + (a.username ? ', @' + h(a.username) : ''), ega && !men && !a.is_owner ? '<button class="btn btn-ghost qzl" data-olib="' + a.id + '">' + L('Olib tashlash', 'Убрать') + '</button>' : '');
      }).join('') + '</div>' +
      (ega && bot ? '<h2>' + L("Yangi admin qo'shish", 'Добавить админа') + '</h2><p class="adi">' + L("Unga shu havolani yuboring. U START bosib ruxsat so'raydi, sizga botda ✅ tugmasi keladi.", 'Отправьте ему эту ссылку. Он нажмёт START и запросит доступ, а вам в бот придёт кнопка ✅.') + '</p><div class="adh"><span>t.me/' + h(bot) + '</span><button class="btn btn-primary" data-nusxa="https://t.me/' + h(bot) + '">' + L('Nusxa olish', 'Скопировать') + '</button></div>' : '');
  } catch(e) { el.innerHTML = '<p class="adi">' + h(errText(e)) + '</p>'; }
}
document.getElementById('admin-list-content').addEventListener('click', async function(e) {
  var b = e.target.closest('button'); if (!b || b.disabled) return;
  var d = b.dataset, id = d.ruxsat || d.rad || d.olib;
  if (d.nusxa) {
    try { await navigator.clipboard.writeText(d.nusxa); showToast(L('Havola nusxalandi', 'Ссылка скопирована')); } catch(x) { showToast(d.nusxa, 'info'); }
    return;
  }
  if (!id) return;
  var nom = _adminNomlari[id] || '';
  if (d.olib && !(await showConfirm(L('Adminni olib tashlash', 'Убрать админа'), nom + L(' shu zahoti ilova va botdan chiqariladi. Uning eski yozuvlari saqlanadi.', ': доступ к приложению и боту сразу закроется. Его записи сохранятся.'), L('Olib tashlash', 'Убрать'), true))) return;
  b.disabled = true;
  try {
    var r = await Kirish.server(d.olib ? { action: 'olib_tashla', id: id } : { action: 'hal', id: id, ha: !!d.ruxsat });
    var ok = r.holat === 'ok' || r.holat === 'ruxsat' || r.holat === 'rad';
    showToast(r.holat === 'ok' ? L('Olib tashlandi', 'Доступ закрыт') : r.holat === 'ruxsat' ? L('Ruxsat berildi', 'Доступ открыт') : r.holat === 'rad' ? L('Rad etildi', 'Отклонено') : L('Bu allaqachon hal qilingan', 'Уже решено'), ok ? 'success' : 'error');
    openAdminListSheet();
  } catch(x) { b.disabled = false; showToast(errText(x), 'error'); }
});

function openBotSheet() {
  document.getElementById('bot-token-input').value = '';
  document.getElementById('bot-owner-password').value = '';
  showSheet('bot-sheet');
}
async function saveBotToken() {
  var token = document.getElementById('bot-token-input').value.trim();
  var pw = document.getElementById('bot-owner-password').value;
  if (!token || !pw) { showToast(L('Token va ega parolini kiriting!', 'Введите токен и пароль владельца!'), 'error'); return; }
  var btn = btnStart('bot-save-btn', t('saving'));
  if (!btn) return;
  try {
    var r = await db.functions.invoke('notify-telegram', { body: { action: 'set_token', token: token, owner_password: pw } });
    if (r.error) throw r.error;
    if (!r.data.ok) throw new Error(r.data.error);
    hideSheet('bot-sheet');
    showToast('✅ @' + r.data.username + L(' ulandi', ' подключён'));
  } catch(e) { showToast(errText(e), 'error'); }
  finally { btnEnd(btn); }
}
