const SURL = 'https://khxdzqrxrbrzvqntyjzw.supabase.co';
const SKEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtoeGR6cXJ4cmJyenZxbnR5anp3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI5ODYwNjUsImV4cCI6MjA4ODU2MjA2NX0.kYK0gSjd4DKEqx67ikA_n4YxYc2XR5fg1IdMAju-v70';
const _supabaseLib = window.supabase || (typeof supabase !== 'undefined' ? supabase : null);
if (!_supabaseLib) { console.error('Supabase yuklanmadi!'); }
let db = _supabaseLib ? _supabaseLib.createClient(SURL, SKEY) : null;
var SESSION_KEY = 'nina_session';

// Login qilingandan keyin sessiya tokenini har bir so'rovga qo'shib yuboradigan
// yangi client bilan almashtiramiz — shu orqali server "bu so'rov haqiqatan
// kirgan admindan" ekanini biladi.
function attachSessionToken(token) {
  if (!token || !_supabaseLib) return;
  try {
    db = _supabaseLib.createClient(SURL, SKEY, { global: { headers: { 'x-session-token': token } } });
  } catch(e) { console.error('Sessiya tokenini bog\'lashda xato:', e); }
}

// ===================== STATE =====================
let currentAdmin = JSON.parse(localStorage.getItem('nina_admin') || 'null');
(function() {
  var savedToken = localStorage.getItem(SESSION_KEY);
  if (currentAdmin && savedToken) attachSessionToken(savedToken);
  else { currentAdmin = null; localStorage.removeItem('nina_admin'); localStorage.removeItem(SESSION_KEY); }
})();

// Sessiya tugagan bo'lsa kirish oynasiga qaytaramiz. Aks holda baza bo'sh javob
// beradi va qarzlar "0" bo'lib ko'rinib, chalg'itishi mumkin edi.
function forceLogin() {
  localStorage.removeItem('nina_admin');
  localStorage.removeItem(SESSION_KEY);
  location.reload();
}
async function checkSession() {
  if (!currentAdmin || !db) return;
  try {
    var r = await db.rpc('current_session_admin_id');
    if (!r.error && r.data !== currentAdmin.id) forceLogin();
  } catch(e) { /* internet yo'q — keyingi safar tekshiriladi */ }
}
document.addEventListener('visibilitychange', function() { if (!document.hidden) checkSession(); });

// Supabase xatoni "throw" qilmaydi, natijada qaytaradi — shu yordamchi uni ushlab beradi
function must(res) {
  if (res && res.error) throw res.error;
  return res;
}
var ERR_TEXT = {
  uz_latin: {
    already_closed: "Bu spiska allaqachon yopilgan. Sahifa yangilandi.",
    total_changed: "Spiska boshqa joyda o'zgargan. Yangilandi, summani tekshirib qayta yoping.",
    balance_changed: "Mijozning qarzi hozirgina o'zgardi. Qaytadan urinib ko'ring.",
    request_conflict: "Oldingi urinish saqlangan bo'lishi mumkin. Mijoz tarixini tekshiring.",
    session_required: "Kirish muddati tugagan. Qaytadan kiring.",
    too_many_attempts: "Juda ko'p urinish bo'ldi. Birozdan keyin qayta urinib ko'ring.",
    spiska_not_found: "Spiska topilmadi (o'chirilgan bo'lishi mumkin).",
    spiska_empty: "Spiskada mahsulot yo'q.",
    bad_amount: "Summa noto'g'ri yozilgan.",
    bad_rate: "Dollar kursi noto'g'ri yozilgan.",
    bad_category: "Bunday turkum yo'q. Qaytadan tanlang.",
    bad_name: "Nomi 2 dan 40 tagacha harf bo'lsin.",
    name_taken: "Bunday turkum bor.",
    bad_date: "Bu kunga yozib bo'lmaydi. Kunni tekshiring.",
    davr_yopiq: "Bu chorak hisobi yopilgan, o'zgartirib bo'lmaydi. Kerak bo'lsa, ega Sozlamalar, \"Yil va choraklar\" da ochadi.",
    davr_tugamagan: "Bu chorak hali tugamagan.",
    faqat_ega: "Buni faqat ega qila oladi.",
    not_found: "Yozuv topilmadi (o'chirilgan bo'lishi mumkin).",
    network: "Internet uzildi. Amal saqlangan-saqlanmaganini tekshirib, keyin qayta urinib ko'ring.",
    "non-2xx": "Server javob bermadi. Birozdan keyin qayta urinib ko'ring."
  },
  ru: {
    already_closed: "Этот список уже закрыт. Страница обновлена.",
    total_changed: "Список изменён в другом месте. Обновлено, проверьте сумму и закройте снова.",
    balance_changed: "Долг клиента только что изменился. Попробуйте ещё раз.",
    request_conflict: "Предыдущая попытка могла сохраниться. Проверьте историю клиента.",
    session_required: "Срок входа истёк. Войдите снова.",
    too_many_attempts: "Слишком много попыток. Попробуйте позже.",
    spiska_not_found: "Список не найден (возможно, удалён).",
    spiska_empty: "В списке нет товаров.",
    bad_amount: "Сумма указана неверно.",
    bad_rate: "Курс доллара указан неверно.",
    bad_category: "Такой категории нет. Выберите заново.",
    bad_name: "Название: от 2 до 40 букв.",
    name_taken: "Такая категория уже есть.",
    bad_date: "На этот день записать нельзя. Проверьте дату.",
    davr_yopiq: "Этот квартал закрыт, изменить нельзя. Если нужно, владелец откроет его: «Настройки», «Годы и кварталы».",
    davr_tugamagan: "Этот квартал ещё не закончился.",
    faqat_ega: "Это может только владелец.",
    not_found: "Запись не найдена (возможно, удалена).",
    network: "Нет связи. Проверьте, сохранилась ли операция, и повторите.",
    "non-2xx": "Сервер не ответил. Попробуйте чуть позже.",
    "Faqat ega o'zgartira oladi": "Изменить может только владелец.",
    "Token ko'rinishi noto'g'ri": "Токен указан неверно.",
    "Ega paroli noto'g'ri": "Неверный пароль владельца.",
    "Telegram bu tokenni qabul qilmadi": "Telegram не принял этот токен.",
    "Bu bot boshqa xizmatga ulangan": "Этот бот подключён к другому сервису.",
    "Token saqlandi, lekin AI bot ulanmadi": "Токен сохранён, но ИИ-бот не подключился. Попробуйте снова.",
    "Saqlanmadi": "Не сохранено."
  }
};
function errText(e) {
  var m = (e && e.message) || String(e);
  var d = ERR_TEXT[localStorage.getItem('nina_lang')] || ERR_TEXT.uz_latin;
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return d.network;
  for (var k in d) if (m.indexOf(k) >= 0) return d[k];
  return m;
}
function newRequestId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  var b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  var h = Array.from(b, function(x) { return ('0' + x.toString(16)).slice(-2); }).join('');
  return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
}
// Bitta to'lov oynasi = bitta raqam: qayta bosilsa ham to'lov ikki marta yozilmaydi
var payRequestId = null, debtRequestId = null;
let currentSpiskaId = null;
let currentSpiskaData = null;
let allProducts = [];
let allCategories = [];

