// ===================== ADMIN BOSHQARUVI =====================
var _ownerConfirmCallback = null;
function requestOwnerConfirm(title, callback) {
  var titleEl = document.getElementById('owner-confirm-title');
  var pwEl = document.getElementById('owner-confirm-password');
  if (titleEl) titleEl.textContent = title || 'Tasdiqlash';
  if (pwEl) pwEl.value = '';
  _ownerConfirmCallback = callback;
  showSheet('owner-confirm-sheet');
}
function ownerConfirmCancel() {
  _ownerConfirmCallback = null;
  hideSheet('owner-confirm-sheet');
}
function ownerConfirmSubmit() {
  var pwEl = document.getElementById('owner-confirm-password');
  var pw = pwEl ? pwEl.value : '';
  if (!pw) { showToast("Parolni kiriting!", 'error'); return; }
  var cb = _ownerConfirmCallback;
  _ownerConfirmCallback = null;
  hideSheet('owner-confirm-sheet');
  if (cb) cb(pw);
}

function openAdminSheet(id, fullname, username, telegramId) {
  id=id||''; fullname=fullname||''; username=username||''; telegramId=telegramId||'';
  document.getElementById('admin-edit-id').value = id;
  document.getElementById('admin-fullname-input').value = fullname;
  document.getElementById('admin-username-input').value = username;
  document.getElementById('admin-telegram-id-input').value = telegramId;
  document.getElementById('admin-password-input').value = '';
  document.getElementById('admin-owner-password-input').value = '';
  document.getElementById('admin-sheet-title').textContent = id ? t('admin_sheet_edit') : t('admin_sheet_title');
  showSheet('admin-sheet');
}

async function saveAdmin() {
  var id = document.getElementById('admin-edit-id').value;
  var fullName = document.getElementById('admin-fullname-input').value.trim();
  var username = document.getElementById('admin-username-input').value.trim().replace('@','');
  var telegramId = parseInt(document.getElementById('admin-telegram-id-input').value);
  var password = document.getElementById('admin-password-input').value;
  var ownerPassword = document.getElementById('admin-owner-password-input').value;

  if (!fullName) { showToast(t('admin_fullname_label').replace(' *','') + ' ' + t('customer_name_err').toLowerCase(), 'error'); return; }
  if (!telegramId) { showToast(t('admin_tg_label').replace(' *','') + ': ' + t('customer_name_err').toLowerCase(), 'error'); return; }
  if (!id && !password) { showToast(t('admin_pass_label').replace(' *','') + ': ' + t('customer_name_err').toLowerCase(), 'error'); return; }
  if (!id && password.length < 6) { showToast(t('admin_pass_ph'), 'error'); return; }
  if (!ownerPassword) { showToast("Ega parolini kiriting (tasdiqlash uchun)!", 'error'); return; }

  // Btn loading
  var saveBtn = document.querySelector('#admin-sheet .btn-primary');
  if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = t('saving'); }

  try {
    if (id) {
      // Asosiy ma'lumotlarni yangilash
      var updRes = await db.rpc('update_admin_profile', {
        p_admin_id: id,
        p_full_name: fullName,
        p_username: username || null,
        p_telegram_id: telegramId,
        p_owner_password: ownerPassword
      });
      if (updRes.error) throw updRes.error;

      // Parol o'zgartirilgan bo'lsa — hash qilib saqlash
      if (password && password.length >= 6) {
        var pwRes = await db.rpc('update_admin_password', {
          p_admin_id: id,
          p_new_password: password,
          p_owner_password: ownerPassword
        });
        if (pwRes.error) throw pwRes.error;
      }
      showToast(t('admin_save_btn') + ' ✅');

    } else {
      // Yangi admin — parolni hash qilib saqlash
      var createRes = await db.rpc('create_admin', {
        p_full_name: fullName,
        p_username: username || null,
        p_telegram_id: telegramId,
        p_password: password,
        p_owner_password: ownerPassword
      });
      if (createRes.error) throw createRes.error;

      // Telegram xabar
      sendTelegramMessage(
        '👨‍💼 <b>' + t('tg_new_admin') + '</b>\n\n' +
        '👤 <b>' + t('tg_name') + ':</b> ' + tgEscape(fullName) + '\n' +
        (username ? '🔹 <b>Username:</b> @' + tgEscape(username) + '\n' : '') +
        '🔑 <b>Telegram ID:</b> ' + telegramId + '\n' +
        '🔐 <b>' + t('tg_password') + ':</b> ' + password.replace(/./g, '●') + '\n' +
        '👨‍💼 <b>' + t('tg_added_by') + ':</b> ' + tgEscape(currentAdmin.full_name || '—') + '\n' +
        '📅 <b>Sana:</b> ' + fmtDate(new Date().toISOString()) + '\n\n' +
        '<i>Nina Spiska tizimi</i>'
      );
      showToast(t('settings_add_admin') + ' ✅');

      // AUDIT
      logAudit('admin', 'create', fullName, {
        meta: { telegram_id: telegramId, username: username || null },
        telegram: false
      });
    }

    hideSheet('admin-sheet');
    // Admin ro'yxatini yangilash
    setTimeout(function(){ openAdminListSheet(); }, 300);

  } catch(e) {
    console.error(e);
    var msg = (e.message || String(e));
    if (msg.indexOf('not_authorized') >= 0) {
      showToast("Ega paroli noto'g'ri — amal bekor qilindi!", 'error');
    } else {
      showToast(t('err_generic') + ': ' + msg, 'error');
    }
  } finally {
    if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = t('admin_save_btn'); }
  }
}

async function openAdminListSheet() {
  showSheet('admin-list-sheet');
  var el = document.getElementById('admin-list-content');
  el.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';
  try {
    var res = await db.from('admins_public').select('id, telegram_id, username, full_name, is_active, is_owner, created_at').order('is_owner', {ascending:false}).order('full_name');
    var list = res.data || [];
    if (!list.length) { el.innerHTML = '<div style="text-align:center;padding:24px;color:var(--text-muted)">' + t('admin_list_title') + '</div>'; return; }
    el.innerHTML = list.map(function(a) {
      var isMe = currentAdmin && currentAdmin.id === a.id;
      var ini = initials(a.full_name);
      var color = randomColor(a.full_name);
      return '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border)">' +
        '<div style="width:38px;height:38px;border-radius:10px;background:' + color + '20;color:' + color + ';display:flex;align-items:center;justify-content:center;font-weight:700;font-size:.78rem;flex-shrink:0">' + ini + '</div>' +
        '<div style="flex:1;min-width:0">' +
          '<div style="font-weight:600;font-size:.88rem">' + a.full_name + (a.is_owner ? ' <span style="font-size:.6rem;background:var(--warning-light);color:var(--warning);padding:1px 5px;border-radius:8px;font-weight:700">EGA</span>' : '') + (isMe ? ' <span style="font-size:.6rem;background:var(--accent-light);color:var(--accent);padding:1px 5px;border-radius:8px;font-weight:700">SIZ</span>' : '') + (a.is_active ? '' : ' <span style="font-size:.6rem;background:var(--danger-light);color:var(--danger);padding:1px 5px;border-radius:8px">o\'chirilgan</span>') + '</div>' +
          '<div style="font-size:.7rem;color:var(--text-muted)">' + (a.username ? '@'+a.username+' · ' : '') + 'ID: ' + a.telegram_id + '</div>' +
        '</div>' +
        '<div style="display:flex;gap:4px">' +
          '<button class="btn-icon" style="width:28px;height:28px" onclick="openAdminSheet(\'' + a.id + '\',\'' + a.full_name.replace(/'/g,"\\'") + '\',\'' + (a.username||'') + '\',' + a.telegram_id + ')">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>' +
          '</button>' +
          (!isMe && !a.is_owner ? '<button class="btn-icon ' + (a.is_active ? 'btn-icon-danger' : '') + '" style="width:28px;height:28px" onclick="toggleAdminStatus(\'' + a.id + '\',' + a.is_active + ')">' +
            (a.is_active ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' : '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>') +
          '</button>' : '') +
        '</div>' +
      '</div>';
    }).join('');
  } catch(e) { el.innerHTML = '<div style="color:var(--danger);padding:16px">' + t('err_generic') + ': ' + e.message + '</div>'; }
}

function openBotSheet() {
  document.getElementById('bot-token-input').value = '';
  document.getElementById('bot-owner-password').value = '';
  showSheet('bot-sheet');
}
async function saveBotToken() {
  var token = document.getElementById('bot-token-input').value.trim();
  var pw = document.getElementById('bot-owner-password').value;
  if (!token || !pw) { showToast('Token va ega parolini kiriting!', 'error'); return; }
  var btn = btnStart('bot-save-btn', t('saving'));
  if (!btn) return;
  try {
    var r = await db.functions.invoke('notify-telegram', { body: { action: 'set_token', token: token, owner_password: pw } });
    if (r.error) throw r.error;
    if (!r.data.ok) throw new Error(r.data.error);
    hideSheet('bot-sheet');
    showToast('✅ @' + r.data.username + ' ulandi');
  } catch(e) { showToast(errText(e), 'error'); }
  finally { btnEnd(btn); }
}

async function toggleAdminStatus(adminId, isActive) {
  var title = isActive ? "Adminni o'chirish" : "Adminni faollashtirish";
  var msg   = isActive ? "Bu admin tizimga kira olmay qoladi." : "Bu admin tizimga qayta kira oladi.";
  var ok = await showConfirm(title, msg, isActive ? "O'chirish" : 'Faollashtirish', isActive);
  if (!ok) return;
  requestOwnerConfirm("Ega paroli (tasdiqlash uchun)", async function(ownerPassword) {
    try {
      // Eski ma'lumotni olamiz
      var oldRes = await db.from('admins_public').select('full_name').eq('id', adminId).single();
      var adminName = (oldRes.data && oldRes.data.full_name) || '—';

      var res = await db.rpc('set_admin_active', {
        p_admin_id: adminId,
        p_is_active: !isActive,
        p_owner_password: ownerPassword
      });
      if (res.error) throw res.error;

      showToast(isActive ? t('admin_deactivated') : t('admin_activated'));

      // AUDIT
      logAudit('admin', isActive ? 'delete' : 'update', adminName, {
        entityId: adminId,
        meta: { active: !isActive }
      });

      openAdminListSheet();
    } catch(e) {
      var msg2 = (e.message || String(e));
      showToast(msg2.indexOf('not_authorized') >= 0 ? "Ega paroli noto'g'ri!" : (t('err_generic') + ': ' + msg2), 'error');
    }
  });
}

