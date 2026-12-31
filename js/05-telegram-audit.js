// ===================== TELEGRAM BOT =====================
// Bot tokeni va chat ID lar faqat serverda (notify-telegram funksiyasida) turadi.
function sendTelegramMessage(text, target) {
  db.functions.invoke('notify-telegram', { body: { text: text, target: target || 'all' } })
    .then(function(r) {
      if (target === 'main') return;
      var d = r.data || {};
      if (r.error || (d.total && d.failed === d.total)) showToast(t('err_telegram_failed'), 'error');
      else if (d.failed) showToast(t('err_telegram_partial').replace('{0}', d.failed).replace('{1}', d.total), 'error');
    }).catch(function() {});
}

function tgEscape(str) {
  return (str || '—').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// XSS himoyasi — HTML ichiga matn qo'yishdan oldin "tozalaydi"
function htmlEscape(s) {
  return String(s == null ? '' : s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}
// onclick="..." ichidagi matn uchun (qo'shtirnoq xavfsiz qilish)
function attrEscape(s) {
  return String(s == null ? '' : s)
    .replace(/\\/g,'\\\\')
    .replace(/'/g,"\\'")
    .replace(/"/g,'&quot;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;');
}

// ===================== AUDIT LOG =====================
// Har bir muhim harakatni audit_log jadvaliga yozadi va Telegram'ga xabar yuboradi
// Parametrlar:
//   module: 'product', 'customer', 'debt', 'spiska', 'admin', 'our_debt'
//   action: 'create', 'update', 'delete', 'price_change', 'payment', 'return'
//   entityName: ko'rinadigan nom (mahsulot/mijoz nomi)
//   options: { entityId, oldValue, newValue, meta, telegram (default true) }
function logAudit(module, action, entityName, options) {
  options = options || {};
  var adminId   = (currentAdmin && currentAdmin.id) || null;
  var adminName = (currentAdmin && currentAdmin.full_name) || '—';

  // Hammasi fonda — UI kutmaydi
  (async function() {
    try {
      // 1. Bazaga yozish
      await db.from('audit_log').insert({
        admin_id:    adminId,
        admin_name:  adminName,
        module:      module,
        action:      action,
        entity_id:   options.entityId || null,
        entity_name: entityName || null,
        old_value:   options.oldValue !== undefined ? options.oldValue : null,
        new_value:   options.newValue !== undefined ? options.newValue : null,
        meta:        options.meta || null
      });
    } catch(e) { console.warn('Audit log xato:', e); }

    // 2. Telegram xabar — faqat asosiy adminga
    if (options.telegram !== false) {
      sendTelegramMessage(buildAuditTelegramMsg(module, action, entityName, adminName, options), 'main');
    }

    // 3. Bell badge yangilash
    if (typeof refreshBellBadge === 'function') {
      refreshBellBadge();
    }
  })();
}

// Telegram audit xabarini tuzish (tizim tilida)
function buildAuditTelegramMsg(module, action, entityName, adminName, options) {
  var icons = {
    create: '➕', update: '✏️', delete: '🗑',
    price_change: '💰', payment: '✅', return: '🔁'
  };
  var icon  = icons[action] || '📝';
  var modKey = 'audit_mod_' + module;
  var actKey = 'audit_act_' + action;
  var mod   = (t(modKey) === modKey) ? module : t(modKey);
  var act   = (t(actKey) === actKey) ? action : t(actKey);

  var lines = [];
  lines.push('🔔 <b>' + t('audit_title') + '</b>');
  lines.push('');
  lines.push(icon + ' <b>' + mod + ' ' + act + '</b>');
  if (entityName) lines.push('📦 ' + tgEscape(entityName));
  if (options.oldValue !== undefined && options.newValue !== undefined) {
    lines.push('📊 ' + tgEscape(String(options.oldValue)) + ' → ' + tgEscape(String(options.newValue)));
  } else if (options.newValue !== undefined) {
    lines.push('📊 ' + tgEscape(String(options.newValue)));
  } else if (options.oldValue !== undefined) {
    lines.push('📊 ' + tgEscape(String(options.oldValue)));
  }
  if (options.meta && options.meta.note) {
    lines.push('💬 ' + tgEscape(options.meta.note));
  }
  lines.push('');
  lines.push('👤 ' + tgEscape(adminName));
  var locale = (getLang() === 'ru') ? 'ru-RU' : 'uz-UZ';
  lines.push('🕐 ' + new Date().toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' }));
  return lines.join('\n');
}

