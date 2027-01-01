// Zaxira nusxa: bazadagi hamma ish ma'lumotlarini bitta faylga yuklab beradi (faqat bosh admin)
var ZAXIRA_JADVALLAR = ['customers', 'customer_debts', 'payments', 'spiska', 'spiska_items', 'products', 'categories',
  'warehouse_transactions', 'expenses', 'expense_categories', 'our_debts', 'debt_transactions', 'our_debt_payments', 'creditors', 'debt_history',
  'audit_log', 'admins_public'];

async function zaxiraJadval(nom) {
  var qatorlar = [], jami = null;
  // Baza bir so'rovda 1000 tagacha qator beradi, shuning uchun bo'lib olinadi
  while (jami === null || qatorlar.length < jami) {
    var r = must(await db.from(nom).select('*', { count: 'exact' }).order('id').range(qatorlar.length, qatorlar.length + 999));
    jami = r.count;
    if (!r.data.length) break;
    qatorlar = qatorlar.concat(r.data);
  }
  var idlar = new Set(qatorlar.map(function(x) { return x.id; }));
  if (jami === null || idlar.size !== jami || qatorlar.length !== jami) throw new Error(L("Zaxira to'liq chiqmadi. Qayta urinib ko'ring.", 'Копия получилась неполной. Попробуйте снова.') + ' (' + nom + ')');
  return qatorlar;
}

async function zaxiraOl() {
  if (!currentAdmin || !currentAdmin.is_owner || window._zaxiraKetyapti) return;
  var tg = window.Telegram && Telegram.WebApp;
  if (tg && tg.initData) { showToast(L('Zaxirani kompyuter brauzerida (Chrome) oling: ', 'Скачайте копию в браузере на компьютере (Chrome): ') + location.host, 'error'); return; }
  window._zaxiraKetyapti = true;
  var izoh = document.getElementById('settings-backup-sub'), eski = izoh.textContent;
  try {
    var nusxa = { ilova: 'Nina Spiska', vaqt: new Date().toISOString(), soni: {}, jadvallar: {} };
    // Kirish tugagan bo'lsa baza bo'sh javob beradi: bo'sh fayl "zaxira" bo'lib qolmasin
    var s = must(await db.rpc('current_session_admin_id'));
    if (s.data !== currentAdmin.id) { forceLogin(); return; }
    for (var i = 0; i < ZAXIRA_JADVALLAR.length; i++) {
      izoh.textContent = L('Tayyorlanmoqda: ', 'Готовится: ') + (i + 1) + ' / ' + ZAXIRA_JADVALLAR.length;
      var q = await zaxiraJadval(ZAXIRA_JADVALLAR[i]);
      nusxa.jadvallar[ZAXIRA_JADVALLAR[i]] = q;
      nusxa.soni[ZAXIRA_JADVALLAR[i]] = q.length;
    }
    var d = new Date(), p = function(n) { return ('0' + n).slice(-2); };
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(nusxa)], { type: 'application/json' }));
    a.download = 'nina-zaxira-' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '_' + p(d.getHours()) + '-' + p(d.getMinutes()) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function() { URL.revokeObjectURL(a.href); }, 60000);
    showToast(L('Zaxira yuklandi: ', 'Копия скачана: ') + a.download);
  } catch (e) {
    showToast(errText(e), 'error');
  } finally {
    izoh.textContent = eski;
    window._zaxiraKetyapti = false;
  }
}
