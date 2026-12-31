// ===================== TO'LOV CHEKI =====================
// Joriy chek ma'lumotlari (matn nusxa olish uchun)
var currentReceiptData = null;

function openReceiptSheet(paymentId, amount, dateStr, customerName, customerPhone, note, balanceAfter) {
  var isDebtAdd = Number(amount) < 0; // manfiy summa = qo'lda "qarz qo'shildi" yozuvi, haqiqiy to'lov emas

  // Sheet ichidagi ma'lumotlarni to'ldirish
  var titleEl = document.getElementById('receipt-sheet-title');
  if (titleEl) titleEl.textContent = t('receipt_title');

  // Status label + banner rangi (to'lov = yashil, qarz qo'shildi = amber)
  var statusEl = document.getElementById('receipt-status-label');
  var bannerEl = document.getElementById('receipt-banner');
  var iconBoxEl = document.getElementById('receipt-icon-box');
  var amountElColor = document.getElementById('receipt-amount');
  if (isDebtAdd) {
    if (statusEl)  statusEl.textContent = t('receipt_status_debt');
    if (statusEl)  statusEl.style.color = '#B45309';
    if (bannerEl)  bannerEl.style.background = '#FEF3E2';
    if (iconBoxEl) iconBoxEl.style.background = '#B45309';
    if (amountElColor) amountElColor.style.color = '#7C2D12';
  } else {
    if (statusEl)  statusEl.textContent = t('receipt_status');
    if (statusEl)  statusEl.style.color = '#3B6D11';
    if (bannerEl)  bannerEl.style.background = '#EAF3DE';
    if (iconBoxEl) iconBoxEl.style.background = '#3B6D11';
    if (amountElColor) amountElColor.style.color = '#173404';
  }

  // Label tarjimalari
  var lblName  = document.getElementById('receipt-lbl-name');
  var lblPhone = document.getElementById('receipt-lbl-phone');
  var lblDate  = document.getElementById('receipt-lbl-date');
  var lblNote  = document.getElementById('receipt-lbl-note');
  if (lblName)  lblName.textContent  = t('receipt_lbl_name');
  if (lblPhone) lblPhone.textContent = t('receipt_lbl_phone');
  if (lblDate)  lblDate.textContent  = t('receipt_lbl_date');
  if (lblNote)  lblNote.textContent  = t('receipt_lbl_note');

  // Tugma label
  var imgLbl  = document.getElementById('receipt-img-btn-label');
  var textLbl = document.getElementById('receipt-text-btn-label');
  if (imgLbl)  imgLbl.textContent  = t('receipt_img_copy');
  if (textLbl) textLbl.textContent = t('receipt_text_copy');

  // Asosiy ma'lumotlar
  var amountEl = document.getElementById('receipt-amount');
  var nameEl   = document.getElementById('receipt-name');
  var phoneEl  = document.getElementById('receipt-phone');
  var dateEl   = document.getElementById('receipt-date');
  var noteEl   = document.getElementById('receipt-note');
  var rowNote  = document.getElementById('receipt-row-note');
  var rowPhone = document.getElementById('receipt-row-phone');

  if (amountEl) amountEl.textContent = '+ ' + fmt(Math.abs(amount)) + " so'm";
  if (nameEl)   nameEl.textContent   = customerName || '—';
  if (phoneEl)  phoneEl.textContent  = customerPhone || '—';

  // Qoldiq — faqat aniq bo'lsa (eski yozuvlarda bo'lmasligi mumkin) ko'rsatiladi.
  // 3 holat, tizimdagi mavjud rang/belgi konvensiyasiga mos:
  //   musbat  -> mijoz hali qarzdor       (qizil,  "Qoldiq qarz")
  //   manfiy  -> BIZ mijozga qarzdormiz   (ko'k 🔵, "Biz mijozga qarzdormiz" — ortiqcha to'lov)
  //   nol/yo'q -> hisob toza, qator ko'rsatilmaydi
  var remWrap = document.getElementById('receipt-remaining-wrap');
  var remLbl  = document.getElementById('receipt-lbl-remaining');
  var remVal  = document.getElementById('receipt-remaining');
  var hasBalanceAfter = (balanceAfter !== null && balanceAfter !== undefined && balanceAfter !== 'null' && !isNaN(Number(balanceAfter)));
  var balanceAfterNum = hasBalanceAfter ? Number(balanceAfter) : null;
  if (hasBalanceAfter && balanceAfterNum > 0) {
    // Mijoz hali qarzdor — qizil (tizimdagi .debt-badge.has-debt bilan bir xil)
    if (remLbl) { remLbl.textContent = t('receipt_remaining_debt'); remLbl.style.color = '#6b7280'; }
    if (remVal) { remVal.textContent = fmt(balanceAfterNum) + " so'm"; remVal.style.color = '#DC2626'; }
    if (remWrap) remWrap.style.display = 'block';
  } else if (hasBalanceAfter && balanceAfterNum < 0) {
    // BIZ mijozga qarzdormiz (ortiqcha to'lov) — ko'k (tizimdagi .debt-badge.credit bilan bir xil)
    if (remLbl) { remLbl.textContent = '🔵 ' + t('customer_credit_full'); remLbl.style.color = '#007AFF'; }
    if (remVal) { remVal.textContent = fmt(Math.abs(balanceAfterNum)) + " so'm"; remVal.style.color = '#007AFF'; }
    if (remWrap) remWrap.style.display = 'block';
  } else {
    // Hisob toza (0) yoki eski yozuv — qo'shimcha qator kerak emas
    if (remWrap) remWrap.style.display = 'none';
  }

  // Sana — kun va vaqt birga
  var d = new Date(dateStr);
  var locale = (getLang() === 'ru') ? 'ru-RU' : 'uz-UZ';
  var pad = function(n) { return n < 10 ? '0' + n : n; };
  var fmtDateTime = pad(d.getDate()) + '/' + pad(d.getMonth()+1) + '/' + d.getFullYear() +
                    ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  if (dateEl) dateEl.textContent = fmtDateTime;

  // Izoh: agar bo'sh bo'lsa, qatorni yashiraman
  if (note && note.trim()) {
    if (noteEl)  noteEl.textContent = note;
    if (rowNote) rowNote.style.display = 'flex';
  } else {
    if (rowNote) rowNote.style.display = 'none';
  }

  // Telefon bo'sh bo'lsa yashirish
  if (!customerPhone || customerPhone.trim() === '' || customerPhone === '—') {
    if (rowPhone) rowPhone.style.display = 'none';
  } else {
    if (rowPhone) rowPhone.style.display = 'flex';
  }

  // Joriy chek ma'lumotlarini saqlash (matn nusxa uchun)
  currentReceiptData = {
    id: paymentId,
    amount: amount,
    date: fmtDateTime,
    name: customerName,
    phone: customerPhone,
    note: note,
    isDebtAdd: isDebtAdd,
    balanceAfter: (hasBalanceAfter && balanceAfterNum !== 0) ? balanceAfterNum : null
  };

  showSheet('receipt-sheet');
}

// Chekni rasm sifatida nusxa olish (clipboard'ga PNG)
async function copyReceiptAsImage() {
  var card = document.getElementById('receipt-card');
  if (!card) return;

  var btn = document.getElementById('receipt-img-btn');
  var origText = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.style.opacity = '.6';
  }

  try {
    // html2canvas kutubxonasini dynamicly yuklash (bir marta)
    if (typeof html2canvas === 'undefined') {
      await new Promise(function(resolve, reject) {
        var script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }

    // Karta rasmga aylantirish (yuqori sifat uchun scale 2)
    var canvas = await html2canvas(card, {
      backgroundColor: '#ffffff',
      scale: 2,
      logging: false,
      useCORS: true
    });

    // Canvas → Blob → PNG yuklab olish
    canvas.toBlob(function(blob) {
      if (!blob) {
        showToast(t('err_generic'), 'error');
        if (btn) { btn.disabled = false; btn.style.opacity = ''; btn.innerHTML = origText; }
        return;
      }
      try {
        // PNG fayl sifatida yuklab olish
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        // Fayl nomi: chek-mijozIsmi-sana.png
        var safeName = (currentReceiptData && currentReceiptData.name)
          ? currentReceiptData.name.replace(/[^a-zA-Z0-9а-яА-Я\u0400-\u04FF]/g, '_').substring(0, 20)
          : 'mijoz';
        a.download = 'chek-' + safeName + '-' + Date.now() + '.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
        showToast(t('receipt_img_downloaded'));
      } catch(e) {
        console.error('Yuklab olishda xato:', e);
        showToast(t('err_generic') + ': ' + e.message, 'error');
      }
      if (btn) { btn.disabled = false; btn.style.opacity = ''; btn.innerHTML = origText; }
    }, 'image/png');
  } catch(e) {
    console.error('Rasm yaratishda xato:', e);
    showToast(t('err_generic') + ': ' + e.message, 'error');
    if (btn) { btn.disabled = false; btn.style.opacity = ''; btn.innerHTML = origText; }
  }
}

// Chekni matn shaklida nusxa olish
async function copyReceiptAsText() {
  if (!currentReceiptData) return;
  var d = currentReceiptData;
  var lines = [];
  if (d.isDebtAdd) {
    lines.push('🔶 ' + t('receipt_status_debt'));
  } else {
    lines.push('✅ ' + t('receipt_status'));
  }
  lines.push('');
  lines.push('💰 + ' + fmt(Math.abs(d.amount)) + " so'm");
  if (d.balanceAfter !== null && d.balanceAfter !== undefined) {
    if (d.balanceAfter > 0) {
      lines.push(t('receipt_remaining_debt') + ': ' + fmt(d.balanceAfter) + " so'm");
    } else {
      lines.push('🔵 ' + t('customer_credit_full') + ': ' + fmt(Math.abs(d.balanceAfter)) + " so'm");
    }
  }
  lines.push('');
  lines.push(t('receipt_lbl_name') + ': ' + (d.name || '—'));
  if (d.phone && d.phone.trim() && d.phone !== '—') {
    lines.push(t('receipt_lbl_phone') + ': ' + d.phone);
  }
  lines.push(t('receipt_lbl_date') + ': ' + d.date);
  if (d.note && d.note.trim()) {
    lines.push(t('receipt_lbl_note') + ': ' + d.note);
  }

  var text = lines.join('\n');
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      showToast(t('receipt_text_copied'));
    } else {
      // Fallback
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(t('receipt_text_copied'));
    }
  } catch(e) {
    showToast(t('err_copy_fail'), 'error');
  }
}

window.openReceiptSheet = openReceiptSheet;
window.copyReceiptAsImage = copyReceiptAsImage;
window.copyReceiptAsText = copyReceiptAsText;

async function loadOurDebtDetail(debtId) {
  currentOdDebtId = debtId;
  var el = document.getElementById('our-debt-detail-content');
  if (!el) return;
  el.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';
  try {
    var uch = await Promise.all([
      db.from('our_debts')
        .select('id, creditor_name, phone, note, amount, currency, amount_sum, rate, status, created_at, admin_id')
        .eq('id', debtId).single(),
      db.from('debt_transactions')
        .select('id, debt_id, type, amount, currency, amount_sum, rate, note, created_at, admin_id')
        .eq('debt_id', debtId)
        .order('created_at', { ascending: false }),
      db.from('admins_public').select('id, full_name')
    ]);
    var dr = uch[0], tr = uch[1], allAdmins = uch[2];

    if (dr.error) throw dr.error;
    if (tr.error) {
      console.error('Tranzaksiyalar olinmadi:', tr.error);
    }

    // Admin nomlarini alohida olish
    var adminMap = {};
    (allAdmins.data || []).forEach(function(a){ adminMap[a.id] = a.full_name; });

    // Admin nomlarini biriktirish
    if (dr.data && dr.data.admin_id) {
      dr.data.admins = { full_name: adminMap[dr.data.admin_id] || '—' };
    }
    (tr.data || []).forEach(function(tx){
      tx.admins = { full_name: adminMap[tx.admin_id] || '—' };
    });

    renderOurDebtDetail(dr.data, tr.data || []);
  } catch(e) {
    console.error('loadOurDebtDetail xato:', e);
    el.innerHTML = '<div class="empty-state"><div class="empty-text">' + t("err_generic") + ': ' + e.message + '</div></div>';
  }
}

function renderOurDebtDetail(debt, txns) {
  var el = document.getElementById('our-debt-detail-content');
  if (!el) return;

  txns = txns || [];
  var bal    = odCalcBalance(debt, txns);
  var isOpen = debt.status === 'open';

  // Jami qarz va to'lovlar — FAQAT debt_transactions dan
  var totalDebtSum = 0, totalPaySum = 0;
  var totalDebtUsdOrig = 0, totalPayUsdOrig = 0;

  txns.forEach(function(tx) {
    var val = 0;
    if (tx.amount_sum != null && Number(tx.amount_sum) > 0) {
      val = Number(tx.amount_sum);
    } else if (tx.currency === 'usd' && Number(tx.amount) > 0 && Number(tx.rate) > 0) {
      val = Math.round(Number(tx.amount) * Number(tx.rate));
    } else {
      val = Number(tx.amount) || 0;
    }
    if (tx.type === 'debt') {
      totalDebtSum += val;
      if (tx.currency === 'usd') totalDebtUsdOrig += Number(tx.amount) || 0;
    } else {
      totalPaySum += val;
      if (tx.currency === 'usd') totalPayUsdOrig += Number(tx.amount) || 0;
    }
  });

  // Ko'rsatish satrlari
  var origStr, paidStr;
  if (debt.currency === 'usd' && totalDebtUsdOrig > 0) {
    origStr = '$' + totalDebtUsdOrig.toFixed(2) + ' ≈ ' + fmt(totalDebtSum) + " so'm";
    var paidUsdDisplay = totalPayUsdOrig > 0 ? '$' + totalPayUsdOrig.toFixed(2) + ' ≈ ' : '';
    paidStr = paidUsdDisplay + fmt(totalPaySum) + " so'm";
  } else {
    origStr = totalDebtSum > 0 ? fmt(totalDebtSum) + " so'm" : "0 so'm";
    paidStr = fmt(totalPaySum) + " so'm";
  }

  // Progress foizi
  var pct = totalDebtSum > 0 ? Math.min(100, Math.round((totalPaySum / totalDebtSum) * 100)) : 0;

  var adminName = (debt.admins && debt.admins.full_name) || '—';
  var bgColor   = randomColor(debt.creditor_name || '');
  var ini       = (debt.creditor_name || '?').charAt(0).toUpperCase();

  // ─ Tarix HTML ─────────────────────────────────────
  // Faqat haqiqiy tranzaksiyalar — eng yangi birinchi
  var displayTxns = txns.slice().sort(function(a,b){
    return new Date(b.created_at) - new Date(a.created_at);
  });

  var histHtml = '';
  if (displayTxns.length) {
    histHtml = displayTxns.map(function(tx) {
      var isDebt   = tx.type === 'debt';
      var isReturn = tx.type === 'return';
      var isPay    = tx.type === 'payment';
      var txAdmin  = (tx.admins && tx.admins.full_name) || '—';

      // Summa ko'rsatish
      var txAmountSum = 0;
      if (tx.amount_sum != null && Number(tx.amount_sum) > 0) {
        txAmountSum = Number(tx.amount_sum);
      } else if (tx.currency === 'usd' && Number(tx.amount) > 0 && Number(tx.rate) > 0) {
        txAmountSum = Math.round(Number(tx.amount) * Number(tx.rate));
      } else {
        txAmountSum = Number(tx.amount) || 0;
      }

      var sign = isDebt ? '+' : '−';
      var amt;
      if (tx.currency === 'usd' && Number(tx.amount) > 0) {
        amt = sign + '$' + Number(tx.amount).toFixed(2) +
          (txAmountSum > 0 ? ' ≈ ' + fmt(txAmountSum) + " so'm" : '');
      } else {
        amt = sign + fmt(txAmountSum) + " so'm";
      }

      var col, bgCol, iconSvg, labelText;
      if (isDebt) {
        col       = 'var(--danger)';
        bgCol     = 'var(--danger-light)';
        labelText = t('debt_add_btn');
        iconSvg   = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
      } else if (isReturn) {
        col       = '#F97316';
        bgCol     = '#FFF7ED';
        labelText = t('debt_return_btn');
        iconSvg   = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
      } else {
        col       = 'var(--success)';
        bgCol     = 'var(--success-light)';
        labelText = t('debt_pay_btn');
        iconSvg   = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>';
      }

      return (
        '<div style="display:flex;align-items:center;gap:10px;padding:13px 0;border-bottom:0.5px solid rgba(60,60,67,.1)">' +
          '<div style="width:36px;height:36px;border-radius:11px;background:' + bgCol + ';color:' + col + ';display:flex;align-items:center;justify-content:center;flex-shrink:0">' +
            iconSvg +
          '</div>' +
          '<div style="flex:1;min-width:0">' +
            '<div style="font-size:.88rem;font-weight:700;color:' + col + ';font-family:JetBrains Mono,monospace;letter-spacing:-.02em">' + amt + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:3px">' +
              '<span style="font-size:.7rem;color:var(--text-muted);display:inline-flex;align-items:center;gap:3px">' +
                '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' +
                fmtDate(tx.created_at) +
              '</span>' +
              (tx.note
                ? '<span style="font-size:.7rem;color:var(--text-muted)">· ' + tx.note + '</span>'
                : '') +
              '<span style="font-size:.7rem;color:var(--text-muted);display:inline-flex;align-items:center;gap:3px">' +
                '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
                txAdmin +
              '</span>' +
            '</div>' +
          '</div>' +
          '<span style="font-size:.62rem;font-weight:700;color:' + col + ';background:' + bgCol + ';padding:3px 9px;border-radius:20px;white-space:nowrap;flex-shrink:0">' +
            labelText +
          '</span>' +
        '</div>'
      );
    }).join('');
  } else {
    histHtml =
      '<div style="display:flex;flex-direction:column;align-items:center;gap:10px;padding:32px 20px">' +
        '<div style="width:48px;height:48px;border-radius:14px;background:var(--bg-tertiary);display:flex;align-items:center;justify-content:center;color:var(--text-muted)">' +
          '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' +
        '</div>' +
        '<div style="font-size:.84rem;color:var(--text-muted);font-weight:500">' + t('debt_no_history') + '</div>' +
      '</div>';
  }

  el.innerHTML =
    // Orqaga tugma
    '<button class="back-btn" onclick="navigate(\'our-debts\')">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>' +
      ' ' + t('spiska_back') +
    '</button>' +

    // ── Header: Avatar + ism + badge ──
    '<div style="display:flex;align-items:center;gap:14px;margin-bottom:20px;padding:16px;background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-lg);box-shadow:var(--shadow-sm)">' +
      '<div style="width:56px;height:56px;border-radius:16px;background:' + bgColor + '18;color:' + bgColor + ';display:flex;align-items:center;justify-content:center;font-size:1.4rem;font-weight:800;flex-shrink:0;border:2px solid ' + bgColor + '30">' + ini + '</div>' +
      '<div style="flex:1;min-width:0">' +
        '<div style="font-size:1.2rem;font-weight:800;letter-spacing:-.02em;line-height:1.2">' + htmlEscape(debt.creditor_name || '—') + '</div>' +
        (debt.phone
          ? '<div style="display:inline-flex;align-items:center;gap:5px;font-size:.8rem;color:var(--text-muted);margin-top:4px">' +
              '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.89 12 19.79 19.79 0 0 1 1.92 3.32C1.88 2.18 2.73 1 3.92 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' +
              htmlEscape(debt.phone) +
            '</div>'
          : '') +
        (debt.note
          ? '<div style="display:inline-flex;align-items:center;gap:5px;font-size:.78rem;color:var(--text-muted);margin-top:4px">' +
              '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>' +
              htmlEscape(debt.note) +
            '</div>'
          : '') +
      '</div>' +
      '<div>' +
        '<div style="display:inline-flex;align-items:center;gap:4px;font-size:.7rem;color:var(--text-muted);white-space:nowrap">' +
          '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' +
          fmtDate(debt.created_at) +
        '</div>' +
      '</div>' +
    '</div>' +

    // ── 4 ta statistika kartasi ──
    '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:12px">' +
      // 1. Jami qarz — dollar
      '<div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-md);padding:12px;box-shadow:var(--shadow-sm)">' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
          '<div style="width:24px;height:24px;border-radius:7px;background:var(--danger-light);color:var(--danger);display:flex;align-items:center;justify-content:center">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>' +
          '</div>' +
          '<span style="font-size:.65rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.04em">' + t('debt_total_usd') + '</span>' +
        '</div>' +
        '<div style="font-size:1.1rem;font-weight:800;color:var(--danger);font-family:JetBrains Mono,monospace;letter-spacing:-.02em">' +
          (totalDebtUsdOrig > 0 ? '$' + totalDebtUsdOrig.toFixed(2) : '—') +
        '</div>' +
      '</div>' +
      // 2. Jami qarz — so'm
      '<div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-md);padding:12px;box-shadow:var(--shadow-sm)">' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
          '<div style="width:24px;height:24px;border-radius:7px;background:var(--danger-light);color:var(--danger);display:flex;align-items:center;justify-content:center">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>' +
          '</div>' +
          '<span style="font-size:.65rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.04em">' + t('debt_total_sum') + '</span>' +
        '</div>' +
        '<div style="font-size:1.1rem;font-weight:800;color:var(--danger);font-family:JetBrains Mono,monospace;letter-spacing:-.02em">' +
          fmt(totalDebtSum) +
        '</div>' +
      '</div>' +
      // 3. To'langan
      '<div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-md);padding:12px;box-shadow:var(--shadow-sm)">' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
          '<div style="width:24px;height:24px;border-radius:7px;background:var(--success-light);color:var(--success);display:flex;align-items:center;justify-content:center">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>' +
          '</div>' +
          '<span style="font-size:.65rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.04em">' + t('debt_paid') + '</span>' +
        '</div>' +
        '<div style="font-size:1.1rem;font-weight:800;color:var(--success);font-family:JetBrains Mono,monospace;letter-spacing:-.02em">' +
          (totalPayUsdOrig > 0 ? '$' + totalPayUsdOrig.toFixed(2) + ' / ' : '') +
          fmt(totalPaySum) +
        '</div>' +
      '</div>' +
      // 4. Hozirgi qarz (qoldiq)
      '<div style="background:' + (bal.remain > 0 ? '#FFF7ED' : 'var(--success-light)') + ';border:1px solid ' + (bal.remain > 0 ? 'rgba(249,115,22,.25)' : 'rgba(16,185,129,.2)') + ';border-radius:var(--radius-md);padding:12px;box-shadow:var(--shadow-sm)">' +
        '<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' +
          '<div style="width:24px;height:24px;border-radius:7px;background:' + (bal.remain > 0 ? '#fff' : '#fff') + ';color:' + (bal.remain > 0 ? '#F97316' : 'var(--success)') + ';display:flex;align-items:center;justify-content:center">' +
            (bal.remain > 0
              ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
              : '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>') +
          '</div>' +
          '<span style="font-size:.65rem;font-weight:700;color:' + (bal.remain > 0 ? '#F97316' : 'var(--success)') + ';text-transform:uppercase;letter-spacing:.04em">' + t('debt_current') + '</span>' +
        '</div>' +
        '<div style="font-size:1.1rem;font-weight:800;color:' + (bal.remain > 0 ? '#F97316' : 'var(--success)') + ';font-family:JetBrains Mono,monospace;letter-spacing:-.02em">' +
          (bal.remain > 0
            ? ((bal.remainUsd > 0 ? '$' + bal.remainUsd.toFixed(2) + ' / ' : '') + fmt(bal.remain))
            : '✓ ' + t('debt_closed_label')) +
        '</div>' +
      '</div>' +
    '</div>' +

    // ── Izoh karta ichida emas, header ostida bor ──

    // ── Action tugmalar (har doim 3 ta tugma) ──
    '<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:20px">' +
      // 1-qator: To'lash + Qaytarish
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<button class="btn btn-full" onclick="odOpenAddTxnSheet(\'payment\',\'' + debt.id + '\')" style="height:52px;background:var(--success);color:#fff;border:none;flex-direction:column;gap:3px;border-radius:var(--radius-md)">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>' +
          '<span style="font-size:.72rem;font-weight:700">' + t("debt_pay_btn") + '</span>' +
        '</button>' +
        '<button class="btn btn-full" onclick="odOpenAddTxnSheet(\'return\',\'' + debt.id + '\')" style="height:52px;background:#FFF7ED;color:#F97316;border:1.5px solid rgba(249,115,22,.25);flex-direction:column;gap:3px;border-radius:var(--radius-md)">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>' +
          '<span style="font-size:.72rem;font-weight:700">' + t("debt_return_btn") + '</span>' +
        '</button>' +
      '</div>' +
      // 2-qator: Qarz qo'sh + O'chir
      '<div style="display:flex;gap:8px">' +
        '<button class="btn btn-ghost btn-full" onclick="odOpenAddTxnSheet(\'debt\',\'' + debt.id + '\')" style="height:40px;flex:1;font-size:.82rem;gap:6px">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>' +
          t("debt_add_btn") +
        '</button>' +
        '<button class="btn" onclick="deleteOurDebt(\'' + debt.id + '\')" style="height:40px;width:40px;padding:0;background:var(--danger-light);color:var(--danger);border:1.5px solid rgba(239,68,68,.2);flex-shrink:0;border-radius:var(--radius-sm)">' +
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>' +
        '</button>' +
      '</div>' +
    '</div>' +

    // ── Tarix sarlavha ──
    '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="color:var(--text-muted)"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' +
      '<span class="section-label" style="margin:0">' + t("debt_history_title") + '</span>' +
      '<span style="font-size:.68rem;font-weight:700;background:var(--bg-tertiary);color:var(--text-muted);padding:2px 8px;border-radius:20px">' + displayTxns.length + '</span>' +
    '</div>' +
    '<div class="card">' + histHtml + '</div>';
}

// ── YANGI QARZ QO'SHISH SHEET ─────────────────────
function openOurDebtSheet() {
  document.getElementById('od-edit-id').value = '';
  document.getElementById('od-creditor').value = '';
  document.getElementById('od-phone').value = '';
  document.getElementById('od-note').value = '';
  document.getElementById('od-amount').value = '';
  document.getElementById('od-rate').value = '';
  document.getElementById('od-equiv').style.display = 'none';
  document.getElementById('od-rate-group').style.display = 'none';
  document.querySelector('input[name="od-currency"][value="sum"]').checked = true;
  applyLang();
  showSheet('our-debt-sheet');
}

function toggleOdCurrency() {
  var isUsd = document.querySelector('input[name="od-currency"]:checked').value === 'usd';
  document.getElementById('od-rate-group').style.display = isUsd ? 'block' : 'none';
  if (!isUsd) document.getElementById('od-equiv').style.display = 'none';
  calcOdEquiv();
}

function calcOdEquiv() {
  var isUsd = document.querySelector('input[name="od-currency"]:checked').value === 'usd';
  if (!isUsd) { document.getElementById('od-equiv').style.display = 'none'; return; }
  var amount = getRawNumber(document.getElementById('od-amount')) || 0;
  var rate   = getRawNumber(document.getElementById('od-rate')) || 0;
  var el     = document.getElementById('od-equiv');
  if (amount > 0 && rate > 0) {
    el.style.display = 'block';
    el.textContent = t('debt_equiv_label') + ': ' + fmt(Math.round(amount * rate)) + " so'm";
  } else {
    el.style.display = 'none';
  }
}

var _odSaving = false;
async function saveOurDebt() {
  if (_odSaving) return;
  var creditor = document.getElementById('od-creditor').value.trim();
  var phone    = document.getElementById('od-phone').value.trim();
  var note     = document.getElementById('od-note').value.trim();
  var amount   = getRawNumber(document.getElementById('od-amount'));
  var currency = document.querySelector('input[name="od-currency"]:checked').value;
  var rate     = getRawNumber(document.getElementById('od-rate')) || 0;

  if (!creditor)           { showToast(t('debt_creditor_label').replace(' *','') + ' kiritilmagan!', 'error'); return; }
  if (!amount || amount<=0){ showToast(t('payment_amount_err'), 'error'); return; }
  if (currency==='usd' && !rate){ showToast(t('debt_rate_label') + ' kiritilmagan!', 'error'); return; }

  _odSaving = true;
  var btn = btnStart('od-save-btn', t('saving'));
  if (!btn) { _odSaving = false; return; }
  try {
    // 1. our_debts jadvaliga qarz yaratiш
    var debtData = {
      creditor_name: creditor,
      phone:    phone    || null,
      note:     note     || null,
      amount:   amount,
      currency: currency,
      amount_sum: currency==='usd' ? Math.round(amount * rate) : amount,
      rate:     currency==='usd' ? rate : null,
      status:   'open',
      admin_id: currentAdmin.id
    };
    var dr = await db.from('our_debts').insert(debtData).select().single();
    if (dr.error) throw dr.error;
    var newDebtId = dr.data.id;

    // 2. debt_transactions ga birinchi "debt" tranzaksiyasi
    var txData = {
      debt_id:    newDebtId,
      type:       'debt',
      amount:     amount,
      currency:   currency,
      amount_sum: currency==='usd' ? Math.round(amount * rate) : amount,
      rate:       currency==='usd' ? rate : null,
      note:       note || null,
      admin_id:   currentAdmin.id
    };
    var tr = await db.from('debt_transactions').insert(txData);
    if (tr.error) throw tr.error;

    // 3. Telegram
    var amtStr = currency==='usd'
      ? '$' + amount.toFixed(2) + ' \u2248 ' + fmt(Math.round(amount*rate)) + ' ' + t('som')
      : fmt(amount) + ' ' + t('som');
    sendTelegramMessage(
      '\uD83D\uDFE0 <b>' + t('debt_tg_new') + '</b>\n\n' +
      '\uD83D\uDC64 <b>' + t('debt_tg_creditor') + ':</b> ' + tgEscape(creditor) + '\n' +
      (phone ? '\uD83D\uDCDE <b>' + t('tg_phone') + ':</b> ' + tgEscape(phone) + '\n' : '') +
      '\uD83D\uDCB0 <b>' + t('tg_amount') + ':</b> ' + amtStr + '\n' +
      (note ? '\uD83D\uDCDD <b>' + t('tg_note') + ':</b> ' + tgEscape(note) + '\n' : '') +
      '\uD83D\uDC68\u200D\uD83D\uDCBC <b>' + t('tg_admin') + ':</b> ' + tgEscape(currentAdmin.full_name||'—') + '\n' +
      '\uD83D\uDCC5 <b>' + t('tg_date') + ':</b> ' + fmtDate(new Date().toISOString()) + '\n\n' +
      '<i>' + t('tg_system') + '</i>'
    );

    hideSheet('our-debt-sheet');
    showToast(t('debt_saved'));

    // AUDIT
    logAudit('our_debt', 'create', creditor, {
      entityId: newDebtId,
      newValue: amtStr,
      meta: { phone: phone || null, note: note || null },
      telegram: false
    });

    loadOurDebts();
  } catch(e) {
    showToast(e.message, 'error');
  } finally {
    _odSaving = false;
    btnEnd(btn);
  }
}

// ── TRANZAKSIYA SHEET (ham to'lov, ham qarz qo'shish) ──
function odOpenAddTxnSheet(txnType, debtId) {
  // txnType: 'payment' | 'debt'
  var sheet = document.getElementById('our-debt-pay-sheet');
  if (!sheet) return;

  document.getElementById('od-pay-debt-id').value    = debtId;
  document.getElementById('od-pay-txn-type').value   = txnType;
  document.getElementById('od-pay-amount').value     = '';
  document.getElementById('od-pay-note').value       = '';
  document.getElementById('od-pay-rate').value       = '';
  document.getElementById('od-pay-equiv').style.display     = 'none';
  document.getElementById('od-pay-rate-group').style.display = 'none';
  document.querySelector('input[name="od-pay-currency"][value="sum"]').checked = true;

  // Sheet sarlavhasi va ikonasi
  var titleEl = document.getElementById('od-pay-sheet-title');
  var iconEl  = document.getElementById('od-pay-sheet-icon');
  if (titleEl) {
    if (txnType === 'payment') {
      titleEl.textContent = t('debt_pay_title');
      if (iconEl) { iconEl.style.background = 'var(--success-light)'; iconEl.style.color = 'var(--success)'; iconEl.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>'; }
    } else if (txnType === 'return') {
      titleEl.textContent = t('debt_return_title');
      if (iconEl) { iconEl.style.background = '#FFF7ED'; iconEl.style.color = '#F97316'; iconEl.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>'; }
    } else {
      titleEl.textContent = t('debt_add_btn');
      if (iconEl) { iconEl.style.background = 'var(--danger-light)'; iconEl.style.color = 'var(--danger)'; iconEl.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>'; }
    }
  }

  // Tugma rangi
  var saveBtn = document.getElementById('od-pay-save-btn');
  if (saveBtn) {
    if (txnType === 'payment') {
      saveBtn.style.background = 'var(--success)';
      saveBtn.textContent = t('debt_pay_save_btn');
    } else if (txnType === 'return') {
      saveBtn.style.background = '#F97316';
      saveBtn.textContent = t('debt_return_save_btn');
    } else {
      saveBtn.style.background = 'var(--warning)';
      saveBtn.textContent = t('debt_save_btn');
    }
    saveBtn.style.color = '#fff';
    saveBtn.style.border = 'none';
  }

  // Qolgan balansni ko'rsatish (to'lov va qaytarish uchun)
  var infoEl = document.getElementById('od-pay-info');
  if (infoEl && (txnType === 'payment' || txnType === 'return')) {
    infoEl.innerHTML = '<div style="background:var(--warning-light);border-radius:var(--radius-md);padding:8px 12px;font-size:.8rem;color:var(--warning)">⏳ ' + t('loading') + '</div>';
    // async balance olish
    db.from('our_debts').select('amount, currency, amount_sum').eq('id', debtId).single().then(function(dr) {
      db.from('debt_transactions').select('type, amount, currency, amount_sum').eq('debt_id', debtId).then(function(tr) {
        if (!dr.data) return;
        var bal = odCalcBalance(dr.data, tr.data || []);
        infoEl.innerHTML =
          '<div style="background:var(--warning-light);border-radius:var(--radius-md);padding:12px 14px;border:1px solid rgba(245,158,11,.2)">' +
            '<div style="font-size:.7rem;font-weight:700;color:var(--warning);text-transform:uppercase;margin-bottom:2px">' + t('debt_remaining') + '</div>' +
            '<div style="font-size:1.3rem;font-weight:800;color:var(--warning);font-family:JetBrains Mono,monospace">' + bal.remainStr + '</div>' +
          '</div>';
      });
    });
  } else if (infoEl) {
    infoEl.innerHTML = '';
  }

  // Note placeholder dinamik
  var noteEl = document.getElementById('od-pay-note');
  if (noteEl) {
    if (txnType === 'return') noteEl.placeholder = t('debt_return_note_ph');
    else noteEl.placeholder = t('debt_pay_note_ph');
  }

  applyLang();
  showSheet('our-debt-pay-sheet');
}

// (legacy — detail sahifasidan chaqirilishi mumkin)
function openOurDebtPaySheet(debtId) {
  odOpenAddTxnSheet('payment', debtId);
}

function toggleOdPayCurrency() {
  var isUsd = document.querySelector('input[name="od-pay-currency"]:checked').value === 'usd';
  document.getElementById('od-pay-rate-group').style.display = isUsd ? 'block' : 'none';
  if (!isUsd) document.getElementById('od-pay-equiv').style.display = 'none';
  calcOdPayEquiv();
}

function calcOdPayEquiv() {
  var isUsd = document.querySelector('input[name="od-pay-currency"]:checked').value === 'usd';
  if (!isUsd) { document.getElementById('od-pay-equiv').style.display = 'none'; return; }
  var amount = getRawNumber(document.getElementById('od-pay-amount')) || 0;
  var rate   = getRawNumber(document.getElementById('od-pay-rate')) || 0;
  var el     = document.getElementById('od-pay-equiv');
  if (amount > 0 && rate > 0) {
    el.style.display = 'block';
    el.textContent = t('debt_equiv_label') + ': ' + fmt(Math.round(amount * rate)) + " so'm";
  } else {
    el.style.display = 'none';
  }
}

var _odPaySaving = false;
async function saveOurDebtPayment() {
  if (_odPaySaving) return;
  var debtId   = document.getElementById('od-pay-debt-id').value;
  var txnType  = document.getElementById('od-pay-txn-type').value || 'payment';
  var amtRaw   = document.getElementById('od-pay-amount').value;
  var amount   = parseFloat(amtRaw);
  var currency = document.querySelector('input[name="od-pay-currency"]:checked').value;
  var rate     = getRawNumber(document.getElementById('od-pay-rate')) || 0;
  var note     = document.getElementById('od-pay-note').value.trim();

  // ── Validatsiya ──────────────────────────────────
  if (!debtId) {
    showToast(t('err_debt_not_found'), 'error'); return;
  }
  if (!amtRaw || isNaN(amount) || amount <= 0) {
    showToast(t('payment_amount_err'), 'error'); return;
  }
  if (currency === 'usd' && (!rate || rate <= 0)) {
    showToast(t('debt_rate_label') + ' kiritilmagan!', 'error'); return;
  }

  _odPaySaving = true;
  var btn = btnStart('od-pay-save-btn', t('saving'));
  if (!btn) { _odPaySaving = false; return; }

  try {
    // 1. Qarz ma'lumotlarini olish
    var dr = await db.from('our_debts')
      .select('id, amount, currency, amount_sum, creditor_name, status')
      .eq('id', debtId).single();
    if (dr.error) throw dr.error;
    var debt = dr.data;

    // 2. To'lov yoki qaytarish bo'lsa — balansni tekshirish
    if (txnType === 'payment' || txnType === 'return') {
      var tr0 = await db.from('debt_transactions')
        .select('type, amount, currency, amount_sum').eq('debt_id', debtId);
      var bal = odCalcBalance(debt, tr0.data || []);

      // Miqdor qolgan qarzdan oshmasligi kerak (amount_sum — so'm bazasida taqqoslash)
      // bal.remain = so'mdagi qoldiq
      var payAmountSum = currency === 'usd'
        ? Math.round(Number(amount) * Number(rate))
        : Number(amount);
      var errLabel = txnType === 'return' ? t('debt_return_btn') : t('debt_pay_btn');
      if (payAmountSum > bal.remain + 1) {
        showToast(errLabel + ': ' + t('err_amount_exceeds_debt').replace('{0}', bal.remainStr), 'error');
        btnEnd(btn); _odPaySaving = false; return;
      }
    }

    // 3. Tranzaksiyani saqlash
    var txData = {
      debt_id:    debtId,
      type:       txnType,
      amount:     amount,
      currency:   currency,
      amount_sum: currency === 'usd' ? Math.round(amount * rate) : amount,
      rate:       currency === 'usd' ? rate : null,
      note:       note || null,
      admin_id:   currentAdmin.id
    };
    var tr2 = await db.from('debt_transactions').insert(txData);
    if (tr2.error) throw tr2.error;

    // 4. To'lov yoki qaytarish — yangi balansni tekshirib status yangilash
    var isClosed = false;
    var wasReopened = false;
    if (txnType === 'payment' || txnType === 'return') {
      var tr3 = await db.from('debt_transactions')
        .select('type, amount, currency, amount_sum').eq('debt_id', debtId);
      var newBal = odCalcBalance(debt, tr3.data || []);
      isClosed = newBal.isClosed;
      if (isClosed) {
        await db.from('our_debts').update({ status: 'closed' }).eq('id', debtId);
      }
    } else if (txnType === 'debt') {
      // Yangi qarz qo'shildi — agar yopiq bo'lsa, qaytadan ochamiz
      if (debt.status === 'closed') {
        await db.from('our_debts').update({ status: 'open' }).eq('id', debtId);
        wasReopened = true;
      }
    }

    // 5. Telegram
    var amtStr = currency === 'usd'
      ? '$' + amount.toFixed(2) + ' \u2248 ' + fmt(Math.round(amount * rate)) + ' ' + t('som')
      : fmt(amount) + ' ' + t('som');
    var emoji, tgTitle;
    if (txnType === 'payment') {
      emoji = '\u2705'; tgTitle = t('debt_tg_pay');
    } else if (txnType === 'return') {
      emoji = '\uD83D\uDD01'; tgTitle = t('debt_tg_return');
    } else {
      emoji = '\uD83D\uDFE0'; tgTitle = t('debt_tg_new');
    }
    sendTelegramMessage(
      emoji + ' <b>' + tgTitle + '</b>\n\n' +
      '\uD83D\uDC64 <b>' + t('debt_tg_creditor') + ':</b> ' + tgEscape(debt.creditor_name || '—') + '\n' +
      '\uD83D\uDCB0 <b>' + t('tg_amount') + ':</b> ' + amtStr + '\n' +
      (note ? '\uD83D\uDCDD <b>' + t('tg_note') + ':</b> ' + tgEscape(note) + '\n' : '') +
      (isClosed ? '\uD83C\uDF89 <b>' + t('debt_tg_closed') + '</b>\n' : '') +
      '\uD83D\uDC68\u200D\uD83D\uDCBC <b>' + t('tg_admin') + ':</b> ' + tgEscape(currentAdmin.full_name || '—') + '\n' +
      '\uD83D\uDCC5 <b>' + t('tg_date') + ':</b> ' + fmtDate(new Date().toISOString()) + '\n\n' +
      '<i>' + t('tg_system') + '</i>'
    );

    // 6. UI yangilash — reload yo'q
    hideSheet('our-debt-pay-sheet');
    if (isClosed) showToast('\uD83C\uDF89 ' + t('debt_closed_toast'));
    else if (txnType === 'return') showToast('\uD83D\uDD01 ' + t('debt_return_saved'));
    else if (txnType === 'payment') showToast('\u2705 ' + t('debt_pay_saved'));
    else if (wasReopened) showToast('\u2795 ' + t('debt_saved'));
    else showToast(t('debt_saved'));

    // AUDIT
    logAudit('our_debt', txnType, debt.creditor_name || '—', {
      entityId: debtId,
      newValue: amtStr,
      meta: { note: note || null, closed: isClosed },
      telegram: false
    });

    // Detail + list reactive yangilansin
    loadOurDebtDetail(debtId);
    loadOurDebts();

  } catch(e) {
    showToast(e.message, 'error');
  } finally {
    _odPaySaving = false;
    btnEnd(btn);
  }
}

// ── O'CHIRISH ─────────────────────────────────────
async function deleteOurDebt(debtId) {
  var ok = await showConfirm(t('confirm_delete_debt_title'), t('confirm_delete_debt_msg'), t('confirm_delete_btn'));
  if (!ok) return;
  soundDelete(); hapticWarning();
  try {
    // Eski ma'lumotni audit uchun olamiz
    var oldRes = await db.from('our_debts').select('creditor_name, amount, currency').eq('id', debtId).single();
    var oldData = oldRes.data || {};

    await db.from('debt_transactions').delete().eq('debt_id', debtId);
    var res = await db.from('our_debts').delete().eq('id', debtId);
    if (res.error) throw res.error;
    showToast(t('debt_deleted'));

    // AUDIT
    logAudit('our_debt', 'delete', oldData.creditor_name || '—', {
      entityId: debtId,
      oldValue: (oldData.currency === 'usd' ? '$' : '') + (oldData.amount || 0)
    });

    navigate('our-debts');
  } catch(e) {
    showToast(e.message, 'error');
  }
}

