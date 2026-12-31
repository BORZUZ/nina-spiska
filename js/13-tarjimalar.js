// ===================== I18N — TO'LIQ TARJIMA TIZIMI =====================
var LANGS = {
  uz_latin: {
    login_title: 'Admin hisobingizga kiring',
    login_tg_label: 'TELEGRAM ID',
    login_tg_hint: "/myid buyrug'i orqali oling",
    login_tg_placeholder: 'Masalan: 123456789',
    login_pass_label: 'PAROL',
    login_pass_placeholder: 'Parolni kiriting',
    login_btn: 'Kirish',
    login_err_empty: 'Telegram ID va parol kiriting',
    login_err_wrong: "Noto'g'ri parol yoki admin topilmadi",
    login_err_notfound: 'Admin topilmadi yoki faol emas',
    login_err_conn: 'Ulanishda xato: ',
    nav_home: 'Bosh', nav_customers: 'Mijozlar', nav_spiska: 'Spiska',
    nav_products: 'Mahsulot', nav_settings: 'Sozlama',
    sidebar_main: 'ASOSIY', sidebar_data: "MA'LUMOTLAR",
    sidebar_home: 'Bosh sahifa', sidebar_spiska: 'Spiskalar',
    sidebar_customers: 'Mijozlar', sidebar_products: 'Mahsulotlar',
    sidebar_history: 'Tarix', sidebar_stats: 'Statistika', sidebar_settings: 'Sozlamalar',
    dash_title: 'Bosh sahifa', dash_new_spiska: 'Yangi spiska',
    stat_open: 'Ochiq', stat_open_sub: 'Faol spiskalar',
    stat_closed: 'Yopilgan', stat_closed_sub: 'Yakunlangan',
    stat_customers: 'Mijozlar', stat_customers_sub: 'Faol mijozlar',
    stat_products: 'Mahsulotlar', stat_products_sub: 'Faol mahsulotlar',
    dash_recent: "SO'NGGI SPISKALAR",
    dash_debt_title: 'Umumiy qarzlar', dash_debt_sub: "Barcha mijozlar bo'yicha",
    spiska_title: 'Spiskalar', spiska_all: 'Hammasi',
    spiska_open: 'Ochiq', spiska_closed: 'Yopilgan',
    spiska_empty_title: "Spiska yo'q", spiska_empty_sub: 'Yangi spiska yarating',
    badge_open: 'Ochiq', badge_closed: 'Yopilgan',
    spiska_back: 'Orqaga', spiska_customer: 'Mijoz', spiska_phone: 'Telefon',
    spiska_date: 'Sana', spiska_status: 'Holat',
    spiska_items_label: 'MAHSULOTLAR', spiska_products_sum: 'Mahsulotlar', jami: 'Jami',
    spiska_extra_debt: "Qo'shimcha qarz", spiska_grand_total: "JAMI TO'LASH",
    spiska_add_item: "Mahsulot qo'shish", spiska_add_debt: "Qarz qo'shish",
    spiska_edit_debt: "Qarz: {0} so'm (o'zgartirish)",
    spiska_edit_credit: "🔵 Kredit: {0} so'm (o'zgartirish)",
    spiska_close_btn: 'Spiskani yakunlash', spiska_closed_banner: 'Spiska yakunlangan',
    spiska_delete_btn: "Spiskani o'chirish",
    spiska_confirm1: "Spiskani O'CHIRMOQCHIMISIZ?\n\nBarcha mahsulotlar va ma'lumotlar bazadan butunlay o'chib ketadi!",
    spiska_confirm2: "Tasdiqlang: Bu amalni QAYTARIB BO'LMAYDI. Davom etasizmi?",
    spiska_deleting: "O'chirilmoqda...", spiska_deleted: "Spiska muvaffaqiyatli o'chirildi!",
    spiska_delete_err: "O'chirishda xato: ",
    spiska_close_confirm: "Spiskani yakunlaysizmi? Bu amalni qaytarib bo'lmaydi.",
    spiska_closed_toast: 'Spiska yakunlandi!', spiska_created_toast: 'Spiska yaratildi',
    new_spiska_title: 'Yangi Spiska Yaratish',
    new_spiska_customer_label: 'MIJOZ *', new_spiska_customer_ph: '— Mijoz tanlang —',
    new_spiska_note_label: 'IZOH (IXTIYORIY)', new_spiska_note_ph: "Qo'shimcha izoh...",
    new_spiska_btn: 'Spiska yaratish', new_spiska_select_err: 'Mijoz tanlang',
    add_item_title: "Mahsulot Qo'shish", add_item_search_label: 'MAHSULOT QIDIRISH',
    add_item_search_ph: 'Nom yoki kod...', add_item_qty_label: 'MIQDOR',
    add_item_btn: "Qo'shish", add_item_select_err: 'Mahsulot tanlang',
    customers_title: 'Mijozlar', customers_search_ph: 'Ism yoki telefon...',
    customers_add_btn: "Mijoz qo'shish",
    customer_empty_title: "Mijoz yo'q", customer_empty_sub: "Mijoz qo'shing",
    customer_debt_label: 'Qarz:', customer_no_debt: "Qarz yo'q",
    customer_credit_label: 'Biz qarzmiz:', customer_credit_full: 'Biz mijozga qarzdormiz',
    customer_credit_sub: "Ortiqcha to'lov qilingan", ft_cust_credit: 'Biz qarzmiz',
    payment_btn_full: "To'lov qabul qilish",
    customer_sheet_title: 'Yangi Mijoz', customer_sheet_edit: 'Mijozni Tahrirlash',
    customer_name_label: 'ISM *', customer_name_ph: "To'liq ism",
    customer_phone_label: 'TELEFON', customer_phone_ph: '+998 XX XXX XX XX',
    customer_note_label: 'IZOH', customer_note_ph: "Qo'shimcha ma'lumot",
    customer_save_btn: 'Saqlash', customer_name_err: 'Ism kiriting',
    customer_saved: 'Mijoz saqlandi', customer_deleted: "Mijoz o'chirildi",
    customer_delete_confirm: "Mijozni o'chirasizmi?",
    cust_detail_spiska: 'Spiskalar', cust_detail_debt: 'Jami qarz',
    cust_detail_payments: "To'lovlar", cust_detail_no_spiska: "Spiska yo'q",
    cust_detail_no_payments: "To'lovlar yo'q",
    payment_title: "To'lov qabul qilish",
    payment_amount_label: "TO'LOV SUMMASI (SO'M)",
    payment_note_label: 'IZOH (IXTIYORIY)', payment_note_ph: 'Naqd, karta...',
    payment_btn: "To'lovni saqlash", payment_amount_err: "To'lov summasini kiriting",
    payment_saved: "To'lov saqlandi",
    debt_title: 'Qarz boshqaruvi', debt_add_tab: "+ Qarz qo'shish",
    debt_reduce_tab: '− Kamaytirish', debt_zero_tab: '✓ Nolga',
    debt_amount_add_label: "QO'SHILAYOTGAN SUMMA (SO'M)",
    debt_amount_reduce_label: "KAMAYTIRILAYOTGAN SUMMA (SO'M)",
    debt_amount_zero_label: "JORIY QARZ (SO'M)",
    debt_note_label: 'IZOH (IXTIYORIY)', debt_note_ph: 'Sabab...',
    debt_save_btn: 'Saqlash', debt_add_btn: "Qarz qo'shish",
    debt_reduce_btn: 'Kamaytirish', debt_zero_btn: 'Nolga tushirish',
    debt_saved: 'Qarz yangilandi',
    spiska_debt_sheet_title: "Spiskaga Qarz Qo'shish",
    spiska_debt_hint: "Bu mijozning <strong>oldingi qarzi</strong> — bu spiskaga qo'shiladi va jami summa avtomatik hisoblanadi",
    spiska_debt_amount_label: "QARZ SUMMASI (SO'M)",
    spiska_debt_note_label: 'IZOH (IXTIYORIY)',
    spiska_debt_note_ph: "Masalan: o'tgan oyning qarzi",
    spiska_debt_remove_btn: 'Qarzni olib tashlash', spiska_debt_save_btn: 'Saqlash',
    products_title: 'Mahsulotlar', products_search_ph: 'Nom yoki kod...',
    products_add_btn: "Mahsulot qo'shish",
    product_empty_title: "Mahsulot yo'q", product_empty_sub: "Mahsulot qo'shing",
    product_sheet_title: 'Yangi Mahsulot', product_sheet_edit: 'Mahsulotni Tahrirlash',
    product_name_label: 'NOMI *', product_name_ph: 'Mahsulot nomi',
    product_code_label: 'KOD *', product_code_ph: 'NON001',
    product_price_section: "NARX MA'LUMOTLARI",
    product_cost_label: "TAN NARXI (SO'M) *",
    product_cost_hint: "Sotib olish narxi — mijozga ko'rinmaydi",
    product_sell_label: "SOTISH NARXI (SO'M) *",
    product_margin_label: 'Foyda (1 dona)', product_margin_pct: 'Ustama foizi',
    product_save_btn: 'Saqlash', product_name_err: 'Nom kiriting',
    product_code_err: 'Kod kiriting', product_sell_err: 'Sotish narxini kiriting',
    product_saved: 'Mahsulot saqlandi', product_deleted: "Mahsulot o'chirildi",
    product_delete_confirm: "Mahsulotni o'chirasizmi?",
    cat_all: 'Barchasi', cat_other: 'Boshqa', cat_none: 'Kategoriyasiz',
    cat_empty: "Kategoriya yo'q — qo'shish uchun «Qo'shish» tugmasini bosing",
    cat_new_title: 'Yangi Kategoriya', cat_edit_title: 'Kategoriyani Tahrirlash',
    cat_name_err: 'Kategoriya nomini kiriting', cat_saved: 'Kategoriya saqlandi',
    cat_deleted: "Kategoriya o'chirildi", cat_products_count: 'mahsulot',
    cat_delete_title: "Kategoriyani o'chirish", cat_delete_msg: "Kategoriya o'chiriladi. Mahsulotlar «Boshqa» guruhga o'tadi. Davom etasizmi?",
    btn_edit: 'Tahrirlash', btn_delete: "O'chirish",
    history_title: 'Tarix', history_empty: "Tarix yo'q",
    stats_title: 'Statistika', stats_revenue: 'Daromad',
    stats_cost: 'Tan narx jami', stats_profit: 'Sof foyda',
    stats_sold: 'Sotilgan', stats_monthly: 'Oylik sotuv',
    stats_recent: "SO'NGGI SOTUVLAR", stats_no_sales: "Sotuvlar yo'q",
    settings_title: 'Sozlamalar', settings_profile: 'PROFIL',
    settings_theme_section: "KO'RINISH", settings_lang_section: 'TIL',
    settings_app_section: 'ILOVA', settings_export_section: 'EXCEL — EKSPORT',
    settings_import_section: 'EXCEL — IMPORT', settings_system_section: 'TIZIM',
    settings_admin_section: 'ADMINLAR', settings_theme_label: 'Kunduz rejimi',
    settings_theme_dark: 'Tun rejimi',
    settings_install_label: "Ilovani o'rnatish",
    settings_install_sub: "Telefonga ilova sifatida qo'shish",
    settings_install_btn: "O'rnatish", settings_installed: "O'rnatilgan",
    settings_export_products: 'Mahsulotlar', settings_export_customers: 'Mijozlar',
    settings_export_spiska: 'Barcha spiskalar',
    settings_export_sub: 'Excel (.xlsx) yuklab olish', settings_export_btn: 'Yuklab olish',
    settings_export_history_sub: 'Tarix va natijalar',
    settings_import_products: 'Mahsulotlar import', settings_import_customers: 'Mijozlar import',
    settings_import_sub: 'Excel dan yuklash', settings_import_btn: 'Yuklash',
    settings_import_hint: "Import uchun avval shablon yuklab oling, to'ldirib qayta yuklang",
    settings_logout_label: 'Chiqish', settings_logout_btn: 'Chiqish',
    settings_add_admin: "Admin qo'shish", settings_list_admins: "Adminlar ro'yxati",
    settings_logout_confirm: 'Tizimdan chiqasizmi?',
    admin_sheet_title: "Yangi Admin Qo'shish", admin_sheet_edit: 'Adminni Tahrirlash',
    admin_fullname_label: "TO'LIQ ISM *", admin_fullname_ph: 'Ism Familiya',
    admin_username_label: 'USERNAME', admin_username_ph: 'username (@ siz)',
    admin_tg_label: 'TELEGRAM ID *', admin_tg_hint: "/myid buyrug'i orqali oling",
    admin_pass_label: 'PAROL *', admin_pass_ph: 'Kamida 6 belgi',
    admin_save_btn: 'Saqlash', admin_list_title: "Adminlar Ro'yxati",
    ob_skip: "O'tkazib yuborish", ob_next: 'Keyingisi ->', ob_start: 'Boshlash',
    toast_error_retry: "Qayta urinib ko'ring", loading: 'Yuklanmoqda...', saving: 'Saqlanmoqda...',
    som: "so'm", pieces: 'dona',
    page_dashboard: 'Bosh sahifa', page_spiska: 'Spiskalar',
    page_customers: 'Mijozlar', page_products: 'Mahsulotlar',
    page_history: 'Tarix', page_settings: 'Sozlamalar',
    page_stats: 'Statistika', page_spiska_detail: 'Spiska',
    page_customer_detail: 'Mijoz', page_product_detail: 'Mahsulot analizi',
    prod_detail_sold: 'Sotilgan', prod_detail_revenue: 'Daromad',
    prod_detail_cost_total: 'Tan narx jami', prod_detail_profit: 'SOF FOYDA',
    prod_detail_cost_price: 'TAN NARXI', prod_detail_sell_price: 'SOTISH NARXI',
    prod_detail_markup: '% ustama', prod_detail_monthly: 'Oylik sotuv',
    prod_detail_recent: "SO'NGGI SOTUVLAR", prod_detail_no_sales: "Sotuvlar yo'q",
    // PDF
    pdf_doc_title: 'Buyurtma hujjati',
    pdf_status_open: 'OCHIQ', pdf_status_closed: 'YOPILGAN',
    pdf_col_client: 'MIJOZ', pdf_col_date: 'SANA',
    pdf_col_phone: 'TELEFON', pdf_col_admin: 'ADMIN',
    pdf_col_products: 'MAHSULOTLAR',
    pdf_tbl_name: 'Mahsulot nomi', pdf_tbl_code: 'Kod',
    pdf_tbl_qty: 'Miqdor', pdf_tbl_price: 'Narx', pdf_tbl_total: 'Jami',
    pdf_grand_total: "JAMI SUMMA",
    pdf_note: 'IZOH:',
    pdf_page: 'Sahifa',
    pdf_saved: 'PDF yuklandi!',
    pdf_error: 'PDF xatosi: ',
    // Telegram
    tg_closed: 'SPISKA YAKUNLANDI',
    tg_new: 'YANGI SPISKA YARATILDI',
    tg_client: 'Mijoz',
    tg_phone: 'Telefon',
    tg_admin: 'Admin',
    tg_date: 'Sana',
    tg_products: 'Mahsulotlar',
    tg_products_total: 'Mahsulotlar jami',
    tg_extra_debt: "Qo'shimcha qarz",
    tg_extra_credit: "Kredit qo'llanildi",
    tg_grand_total: "JAMI TO'LASH",
    tg_note: 'Izoh',
    tg_system: 'Nina Spiska tizimi',
    tg_debt_changed: "QARZ O'ZGARDI",
    tg_prev: 'Avvalgi',
    tg_change: "O'zgarish",
    tg_new_debt: 'Yangi qarz',
    tg_payment: "TO'LOV QABUL QILINDI",
    tg_amount: 'Summa',
    tg_new_admin: "YANGI ADMIN QO'SHILDI",
    tg_name: 'Ism',
    tg_added_by: "Qo'shgan",
    tg_password: 'Parol',
    preview_closed: '✅ YOPILGAN · NINA SPISKA',
    preview_product: 'Mahsulot', preview_qty: 'Dona',
    preview_price: 'Narx', preview_total: 'Jami',
    preview_total_qty: 'Jami dona', preview_products_sum: 'Mahsulotlar',
    preview_pieces: 'dona mahsulot',
    preview_total_units: 'JAMI DONA', preview_units_label: 'dona mahsulot',
    preview_products_label: 'MAHSULOTLAR',
    preview_prev_debt: 'Oldingi qarz',
    preview_prev_credit: 'Kredit qo\'llanildi',
    preview_grand: "JAMI TO'LASH",
    preview_note_label: 'IZOH',
    preview_back: 'Orqaga',
    copy_success: 'Matn nusxalandi! 📋 Telegramga joylashtiring',
    exp_title: 'Xarajatlar', exp_add_btn: "Xarajat qo'shish",
    exp_edit_title: 'Xarajatni tahrirlash',
    exp_empty: "Xarajatlar yo'q", exp_empty_sub: "Yangi xarajat qo'shing",
    exp_total_sum: "Jami (so'm)", exp_total_usd: 'Jami ($)',
    exp_count_label: 'Yozuvlar soni', exp_count_sub: 'ta xarajat',
    exp_avg_label: "O'rtacha",
    exp_chart_title: 'Oylik xarajatlar',
    exp_cat_breakdown_title: "Kategoriya bo'yicha",
    exp_list_label: 'XARAJATLAR TARIXI',
    exp_sort_newest: 'Yangi', exp_sort_oldest: 'Eski',
    exp_sort_highest: 'Katta ↓', exp_sort_lowest: 'Kichik ↑',
    exp_cat_label: 'KATEGORIYA *', exp_note_label: 'IZOH (NIMA UCHUN, KIMGA)',
    exp_note_ph: "Masalan: material sotib olindi, Vася ga maosh...",
    exp_amount_label: 'SUMMA *', exp_currency_label: 'VALYUTA',
    exp_rate_label: "DOLLAR KURSI (so'm)",
    exp_rate_ph: "Masalan: 12800", exp_equiv_label: "So'mdagi ekvivalent",
    exp_save_btn: 'Saqlash',
    exp_edit_btn: 'Tahrirlash', exp_delete_btn: "O'chirish",
    exp_edited_badge: 'Tahrirlangan',
    exp_created_by: "Qo'shgan", exp_edited_by: 'Tahrirlagan',
    exp_edited_unknown: 'Admin',
    exp_delete_confirm_title: "Xarajatni o'chirish",
    exp_delete_confirm_msg: "Bu xarajat butunlay o'chiriladi. Bekor qilib bo'lmaydi!",
    exp_delete_confirm_btn: "O'chirish",
    exp_delete_confirm: "Xarajatni o'chirasizmi?",
    exp_cat_err: "Kategoriya kiriting yoki tanlang!",
    exp_rate_err: "Dollar kursini kiriting!",
    exp_load_err: "Xarajat yuklanmadi",
    exp_saved: "Xarajat saqlandi", exp_updated: "Xarajat tahrirlandi ✅",
    exp_deleted: "Xarajat o'chirildi",
    exp_delete_err: "O'chirishda xato",
    exp_cat_material: 'Material', exp_cat_transport: 'Transport',
    exp_cat_salary: 'Maosh', exp_cat_utility: 'Kommunal',
    exp_cat_rent: 'Ijara', exp_cat_other: 'Boshqa',
    exp_tg_new: "YANGI XARAJAT", exp_tg_edited: "XARAJAT TAHRIRLANDI",
    tg_category: 'Kategoriya',
    exp_stats_label: 'Xarajatlar', exp_stats_sub: "Jami xarajat (so'm)",
    exp_net_label: "SOF FOYDA (xarajatlar chegirilgan)",
    debt_title: "Bizning qarzlarimiz", debt_add_btn: "Qarz qo'shish",
    debt_open: 'Ochiq', debt_closed_status: 'Yopilgan',
    debt_all: 'Barchasi',
    debt_stat_sum: "Jami qarz (so'm)", debt_stat_usd: 'Jami qarz ($)',
    debt_stat_open: 'Ochiq qarzlar', debt_stat_closed: 'Yopilgan',
    debt_creditor_label: "QARZ BERUVCHI ISMI *",
    debt_creditor_ph: "Ism yoki tashkilot nomi",
    debt_phone_label: 'TELEFON (IXTIYORIY)',
    debt_note_label: 'IZOH (NIMA UCHUN OLINDI)',
    debt_note_ph: "Masalan: material uchun, do'stdan...",
    debt_amount_label: 'SUMMA *',
    debt_currency_label: 'VALYUTA',
    debt_rate_label: "DOLLAR KURSI (so'm)",
    debt_rate_ph: 'Masalan: 12800',
    debt_equiv_label: "So'mdagi ekvivalent",
    debt_save_btn: 'Saqlash',
    debt_pay_btn: "To'lov qo'shish",
    debt_pay_title: "To'lov kiritish",
    debt_pay_amount_label: "TO'LOV SUMMASI *",
    debt_pay_note_label: 'IZOH (IXTIYORIY)',
    debt_pay_note_ph: 'Naqd, karta...',
    debt_pay_save_btn: "To'lovni saqlash",
    debt_remaining: 'Qoldi',
    debt_paid: "To'langan",
    debt_history_title: "To'lov tarixi",
    debt_total_usd: "Jami qarz ($)",
    debt_total_sum: "Jami qarz (so'm)",
    debt_current: "Hozirgi qarz",
    debt_records: 'yozuv',
    debt_closed_label: 'Yopiq',
    err_copy_fail: "Nusxalab bo'lmadi",
    err_quantity_empty: 'Miqdor kiriting',
    err_generic: 'Xato',
    err_debt_not_found: 'Qarz topilmadi!',
    confirm_delete_spiska_title: "Spiskani o'chirish",
    confirm_delete_spiska_msg: "Bu spiska va uning barcha mahsulotlari butunlay o'chiriladi. Bu amalni bekor qilib bo'lmaydi!",
    confirm_delete_customer_title: "Mijozni o'chirish",
    confirm_delete_customer_msg: "Bu mijoz ro'yxatdan o'chiriladi. Uning spiskalari saqlanib qoladi.",
    confirm_delete_product_title: "Mahsulotni o'chirish",
    confirm_delete_product_msg: "Bu mahsulot ro'yxatdan o'chiriladi.",
    confirm_delete_debt_title: "Qarzni o'chirish",
    confirm_delete_debt_msg: "Bu qarz va uning barcha to'lov tarixi o'chiriladi. Bu amalni bekor qilib bo'lmaydi!",
    confirm_close_spiska_title: 'Spiskani yopish',
    confirm_close_spiska_msg: "Yopilgan spiska o'zgartirib bo'lmaydi. Davom etasizmi?",
    confirm_close_yes: 'Ha, yopish',
    confirm_delete_btn: "O'chirish",
    err_telegram_failed: '⚠️ Telegram xabar yuborilmadi (internet?)',
    err_telegram_partial: '⚠️ {0}/{1} Telegram xabar yetmadi',
    admin_deactivated: "Admin o'chirildi",
    admin_activated: 'Admin faollashtirildi ✅',
    err_amount_exceeds_debt: "qolgan qarzdan ({0}) ko'p bo'lishi mumkin emas!",
    confirm_remove_item_title: "Mahsulotni o'chirish",
    confirm_remove_item_msg: "Bu mahsulot spiskadan o'chiriladi. Davom etasizmi?",
    audit_title: 'Audit',
    audit_mod_product: 'Mahsulot',
    audit_mod_customer: 'Mijoz',
    audit_mod_debt: 'Mijoz qarz',
    audit_mod_spiska: 'Spiska',
    audit_mod_admin: 'Admin',
    audit_mod_our_debt: 'Bizning qarz',
    audit_act_create: "qo'shildi",
    audit_act_update: "o'zgartirildi",
    audit_act_delete: "o'chirildi",
    audit_act_price_change: "narxi o'zgardi",
    audit_act_payment: "to'lov qilindi",
    audit_act_return: 'qaytarish qilindi',
    audit_page_title: 'Audit tarix',
    audit_filter_all: 'Barchasi',
    audit_stat_today: 'Bugungi harakatlar',
    audit_stat_week: 'Bu hafta',
    audit_records: 'ta yozuv',
    audit_empty: 'Hali audit yozuvi yo\'q',
    audit_menu_btn: 'Audit tarix',
    audit_menu_sub: 'Kim, qachon, nima qildi',
    back: 'Orqaga',
    notif_title: 'Bildirishnomalar',
    notif_mark_all: "Hammasini o'qildi",
    notif_all_read: "Hammasi o'qildi deb belgilandi",
    notif_empty: 'Bildirishnoma yo\'q',
    notif_time_now: 'hozir',
    notif_time_min: 'min oldin',
    notif_time_hour: 'soat oldin',
    notif_time_day: 'kun oldin',
    receipt_title: "To'lov cheki",
    receipt_status: "To'lov qabul qilindi",
    receipt_status_debt: "Qarz qo'shildi",
    receipt_remaining_debt: 'Qoldiq qarz',
    receipt_lbl_name: 'Mijoz',
    receipt_lbl_phone: 'Telefon',
    receipt_lbl_date: 'Sana',
    receipt_lbl_note: 'Izoh',
    receipt_img_copy: 'Rasm nusxa',
    receipt_text_copy: 'Matn nusxa',
    receipt_img_copied: '🖼 Rasm nusxalandi',
    receipt_img_downloaded: '🖼 Rasm yuklab olindi',
    receipt_text_copied: '📋 Matn nusxalandi',
    debt_no_history: "To'lovlar yo'q",
    debt_empty: "Qarzlar yo'q", debt_empty_sub: "Yangi qarz qo'shing",
    debt_delete_confirm: "Qarzni o'chirasizmi? Barcha to'lovlar ham o'chadi!",
    debt_deleted: "Qarz o'chirildi",
    debt_saved: "Qarz saqlandi",
    debt_pay_saved: "To'lov saqlandi",
    debt_closed_toast: "Qarz to'liq yopildi! ✅",
    debt_tg_new: "YANGI QARZ QO'SHILDI",
    debt_tg_pay: "QARZGA TO'LOV QILINDI",
    debt_tg_return: "MAHSULOT QAYTARILDI",
    debt_tg_creditor: "Qarz beruvchi",
    debt_tg_remaining: "Qolgan qarz",
    debt_tg_closed: "Qarz to'liq yopildi",
    debt_return_btn: "Qaytarish",
    debt_return_title: "Mahsulot qaytarish",
    debt_return_save_btn: "Qaytarishni saqlash",
    debt_return_saved: "Qaytarish saqlandi",
    debt_return_note_ph: "Masalan: mahsulot qaytdi...",
    debt_nav_sub: "Yetkazib beruvchi, do'st, bank...",
    ft_stats_month: 'Oy', ft_stats_week: 'Hafta',
    ft_cust_debt: 'Qarzlilar', ft_cust_clean: 'Tozalar',
    stats_unpaid: "to'lanmagan",
    settings_listadmin_btn: "Ko'rish",
    settings_listadmin_sub: "Barcha adminlar ro'yxati",
    // OMBOR (Warehouse)
    wh_back: 'Orqaga', wh_in_tooltip: 'Kirim', wh_out_tooltip: 'Chiqim',
    wh_stat_total_label: 'JAMI MAHSULOT', wh_stat_total_sub: 'omborda',
    wh_stat_stock_label: 'JAMI QOLDIQ', wh_stat_stock_sub: 'dona',
    wh_stat_low_label: 'KAM QOLGAN', wh_stat_low_sub: 'mahsulot',
    wh_stat_zero_label: 'TUGAGAN', wh_stat_zero_sub: 'mahsulot',
    wh_search_ph: 'Mahsulot qidirish (nom yoki kod)...',
    wh_filter_all: 'Barchasi', wh_filter_low: '⚠️ Kam',
    wh_filter_zero: 'Tugagan', wh_filter_instock: 'Mavjud',
    wh_recent_moves: "SO'NGGI HARAKATLAR",
    wh_empty_title: 'Mahsulot topilmadi', wh_empty_sub: "Qidiruv yoki filtrni o'zgartiring",
    wh_status_out: 'Tugagan', wh_status_low: 'Kam', wh_status_ok: 'Mavjud',
    wh_unit_default: 'dona', wh_no_history: "Harakatlar yo'q",
    wh_hist_in: 'Kirim', wh_hist_spiska: 'Spiska', wh_hist_adjust: 'Tuzatish', wh_hist_out: 'Chiqim',
    wh_not_found: 'Topilmadi', wh_store_prefix: 'Ombor:', wh_in_store_prefix: 'Omborda:',
    wh_select_product_err: 'Mahsulot tanlang!', wh_enter_qty_err: 'Miqdorni kiriting!',
    wh_not_enough_title: 'Omborda yetarli emas!',
    wh_not_enough_msg: "Omborda {0} dona bor, siz {1} dona chiqim qilmoqchisiz. Davom etilsinmi?",
    wh_continue_btn: 'Ha, davom et', wh_error_generic: 'Xatolik',
    wh_in_toast: 'Kirim', wh_out_toast: 'Chiqim',
    wh_in_sheet_title: '📦 Omborga kirim', wh_out_sheet_title: '📤 Ombordan chiqim',
    wh_product_label: 'MAHSULOT *', wh_search_name_code_ph: 'Nom yoki kod...',
    wh_qty_label: 'MIQDOR *', wh_note_label: 'IZOH',
    wh_in_note_ph: 'Masalan: yetkazib beruvchidan keldi...',
    wh_out_note_ph: 'Masalan: ishchiga berildi...',
    wh_in_save_btn: 'Kirim saqlash', wh_out_save_btn: 'Chiqim saqlash',
    item_added_suffix: "qo'shildi",
    product_code_duplicate_err: '⚠️ "{0}" kodi allaqachon "{1}" mahsulotida mavjud!',
    search_not_found_title: 'Topilmadi',
    search_not_found_spiska_sub: "'{0}' bo'yicha spiska yo'q",
    search_no_results: "Qidiruv natijasi yo'q",
    product_admin_only: 'FAQAT ADMIN',
    no_data: "Ma'lumot yo'q",
    delete_customer_debt_warn_title: 'Mijozning qarzi bor!',
    delete_customer_debt_warn_msg: "Bu mijozning {0} qarzi bor. Mijozni o'chirsangiz, bu qarz nolga tushiriladi (yozib tashlanadi) va buni orqaga qaytarib bo'lmaydi. Davom etasizmi?",
    delete_customer_credit_warn_title: 'Biz mijozga qarzdormiz!',
    delete_customer_credit_warn_msg: "Biz bu mijozga {0} qarzmiz. Mijozni o'chirsangiz, bu qarz yopiladi (yozib tashlanadi) va buni orqaga qaytarib bo'lmaydi. Davom etasizmi?",
    delete_customer_writeoff_btn: 'Ha, nolga tushirib davom etish',
    delete_customer_writeoff_note: "Mijoz o'chirilganda balans yozib tashlandi (write-off)",
    access_req_title: "Siz hali admin sifatida ro'yxatdan o'tmagansiz",
    access_req_sub: "Quyidagi ID Telegram'ning o'zidan avtomatik olindi — bu aniq, xatosiz raqam:",
    access_req_btn: "So'rov yuborish",
    access_req_already: 'Allaqachon adminsiz va parolingiz bormi?',
    access_req_manual_link: 'Parol bilan kirish',
    access_req_tg_title: "YANGI KIRISH SO'ROVI",
    access_req_tg_hint: "Bu ID Telegram'ning o'zidan olindi — xato bo'lishi mumkin emas. \"Adminlar ro'yxati\" bo'limidan qo'shishingiz mumkin.",
    access_req_sent: 'So\'rov yuborildi!',
    access_req_failed: "Yuborilmadi, qayta urinib ko'ring",
    spiska_debt_hint_debt: "💡 Bu mijozning <strong>oldingi qarzi</strong> — bu spiskaga qo'shiladi va jami summa avtomatik hisoblanadi",
    spiska_debt_hint_credit: "🔵 Bu mijozning <strong>mavjud krediti</strong> (biz unga qarzmiz) — shu summani ushbu buyurtmadan ayirib ko'rsatishingiz mumkin, jami to'lov shuncha kamayadi",
    spiska_debt_amount_label_debt: "QARZ SUMMASI (SO'M)",
    spiska_debt_amount_label_credit: "AYRILADIGAN KREDIT SUMMASI (SO'M)",
    spiska_credit_apply_btn: 'Shu kreditni qo\'llash',
    spiska_extra_credit_row_label: 'Oldingi kredit qo\'llanildi',
    spiska_credit_applied_toast: 'Kredit qo\'llanildi',
    spiska_credit_exceeds_err: "Kredit summasi mahsulotlar summasidan ({0} so'm) katta bo'lishi mumkin emas!",
    spiska_credit_real_exceeds_err: "Mijozning haqiqiy krediti bor-yo'g'i {0} so'm — undan ortiq kredit qo'llab bo'lmaydi!",
    // Sub-tabs
    stab_overview: 'Umumiy', stab_customers: 'Mijozlar',
    stab_products: 'Mahsulotlar', stab_spiska: 'Spiska',
    stab_expenses: 'Xarajatlar', stab_ourdebts: 'Bizning qarz',
    // Stats filter
    ft_stats_today: 'Bugun', ft_stats_custom: 'Maxsus',
    // Chart toggle buttons
    som_btn: "So'm", dona_btn: 'Dona', summa_btn: 'Summa',
    // Overview section
    sl_ov_revenue: 'Jami daromad', sl_ov_orders: 'Spiskalar',
    sl_ov_customers: 'Aktiv mijozlar', sl_ov_debt: 'Jami qarz',
    sl_ov_profit: 'SOF FOYDA', sl_ov_monthly: 'Oylik statistika',
    sl_ov_pr_rev: 'Daromad:', sl_ov_pr_cost: 'Tan narxi:',
    sl_ov_pr_exp: 'Xarajatlar:', sl_ov_pr_pct: 'Foyda %:',
    ov_orders_t: 'yopilgan', ov_ordered: 'buyurtma bergan', ov_unpaid: "to'lanmagan",
    // Customers section
    sl_sc_total: 'Jami mijozlar', sl_sc_active: 'Aktiv mijozlar',
    sl_sc_debtors: 'Qarzdor mijozlar', sl_sc_new: 'Davr yangi',
    sl_sc_top5: 'TOP 5 mijoz (xarid bo\'yicha)', sl_sc_monthly: 'Yangi mijozlar (oylik)',
    // Products section
    sl_sp_total: 'Jami mahsulotlar', sl_sp_sold_qty: 'Sotilgan (dona)',
    sl_sp_sold_sum: 'Sotilgan (summa)', sl_sp_active: 'Aktiv turlar',
    sl_sp_top5: 'TOP 5 mahsulot', sl_sp_least: 'Eng kam sotilgan',
    // Spiska section
    sl_ss_total: "Jami berilgan qarz (so'm)", sl_ss_open: 'Ochiq qarzlar',
    sl_ss_closed: 'Yopilgan qarzlar', sl_ss_top5: 'TOP 5 qarzdor',
    sl_ss_pie: 'Ochiq vs Yopilgan', sl_ss_bar: "Vaqt bo'yicha (oylik)",
    // Expenses section
    sl_se_total: "Jami xarajat (so'm)", sl_se_count: 'Xarajatlar soni',
    sl_se_usd: 'USD xarajat', sl_se_cat: "Kategoriya bo'yicha",
    sl_se_monthly: 'Oylik xarajatlar', sl_se_top: 'Eng katta xarajatlar',
    // Our debts section
    sl_od_total: "Jami qarzimiz (so'm)", sl_od_paid: "To'langan (so'm)",
    sl_od_remain: "Qolgan qarz (so'm)", sl_od_progress: "To'lov holati",
    sl_od_paid_label: "To'langan", sl_od_top5: 'Kimga qarzdormiz (TOP 5)',
    sl_od_pie: "To'langan vs Qolgan",
    // Loading
    loading_text: 'Yuklanmoqda...',
    // TOUR
    tour_skip: "O'tkazib yuborish",
    tour_next: "Keyingisi →",
    tour_finish: "Boshlash",
    tour_step: "{0} / {1}",
    tour_steps_mobile: [
      { title: "Bosh sahifa",       desc: "Bu yerda barcha muhim ko'rsatkichlar — ochiq spiskalar, mijozlar soni va so'nggi faoliyat ko'rinadi." },
      { title: "Yangi spiska",      desc: "Bu tugma orqali yangi spiska yaratasiz. Mijoz tanlang va mahsulotlarni qo'shing." },
      { title: "Spiskalar",         desc: "Barcha spiskalar ro'yxati. Filter va qidiruv yordamida tez topasiz." },
      { title: "Mijozlar",          desc: "Mijozlarni qo'shing, qarzlarini ko'ring va to'lovlarni kuzating." },
      { title: "Mahsulotlar",       desc: "Mahsulotlar katalogi — narx, kod, sotilgan miqdor va foyda tahlili." },
      { title: "Tezkor qo'shish",   desc: "Istalgan sahifadan markaziy tugma orqali bir zumda yangi spiska yarating." },
      { title: "Sozlamalar",        desc: "Til va mavzuni o'zgartiring, adminlarni boshqaring, ma'lumotlarni eksport qiling." },
    ],
    tour_steps_desktop: [
      { title: "Chap menyu",        desc: "Sidebar — barcha bo'limlarga tez o'tish uchun asosiy navigatsiya paneli." },
      { title: "Bosh sahifa",       desc: "Bu yerda umumiy ko'rsatkichlar va so'nggi spiskalar ko'rinadi." },
      { title: "Spiskalar",         desc: "Barcha spiskalarni ko'ring, filter qiling va yangilarini yarating." },
      { title: "Statistika",        desc: "Daromad, foyda, eng aktiv mijozlar va mahsulotlar bo'yicha to'liq tahlil." },
      { title: "Sozlamalar",        desc: "Til, mavzu, admin boshqaruvi va Excel eksport/import — hammasi shu yerda." },
    ],
    // fallback
    tour_steps: [
      { title: "Bosh sahifa",       desc: "Bu yerda barcha muhim ko'rsatkichlar ko'rinadi." },
      { title: "Yangi spiska",      desc: "Bu tugma orqali yangi spiska yaratasiz." },
      { title: "Spiskalar",         desc: "Barcha spiskalar ro'yxati." },
      { title: "Mijozlar",          desc: "Mijozlarni qo'shing va qarzlarini kuzating." },
      { title: "Mahsulotlar",       desc: "Mahsulotlar katalogi va tahlili." },
      { title: "Tezkor qo'shish",   desc: "Markaziy tugma — yangi spiska." },
      { title: "Sozlamalar",        desc: "Til, mavzu va admin boshqaruvi." },
    ],
  },

  ru: {
    login_title: 'Войдите в аккаунт администратора',
    login_tg_label: 'TELEGRAM ID', login_tg_hint: 'Получите через команду /myid',
    login_tg_placeholder: 'Например: 123456789',
    login_pass_label: 'ПАРОЛЬ', login_pass_placeholder: 'Введите пароль',
    login_btn: 'Войти', login_err_empty: 'Введите Telegram ID и пароль',
    login_err_wrong: 'Неверный пароль или администратор не найден',
    login_err_notfound: 'Администратор не найден или неактивен',
    login_err_conn: 'Ошибка подключения: ',
    nav_home: 'Главная', nav_customers: 'Клиенты', nav_spiska: 'Список',
    nav_products: 'Товары', nav_settings: 'Настройки',
    sidebar_main: 'ГЛАВНОЕ', sidebar_data: 'ДАННЫЕ',
    sidebar_home: 'Главная', sidebar_spiska: 'Списки',
    sidebar_customers: 'Клиенты', sidebar_products: 'Товары',
    sidebar_history: 'История', sidebar_stats: 'Статистика', sidebar_settings: 'Настройки',
    dash_title: 'Главная', dash_new_spiska: 'Новый список',
    stat_open: 'Открытые', stat_open_sub: 'Активные списки',
    stat_closed: 'Закрытые', stat_closed_sub: 'Завершённые',
    stat_customers: 'Клиенты', stat_customers_sub: 'Активных клиентов',
    stat_products: 'Товары', stat_products_sub: 'Активных товаров',
    dash_recent: 'ПОСЛЕДНИЕ СПИСКИ',
    dash_debt_title: 'Общие долги', dash_debt_sub: 'По всем клиентам',
    spiska_title: 'Списки', spiska_all: 'Все',
    spiska_open: 'Открытые', spiska_closed: 'Закрытые',
    spiska_empty_title: 'Нет списков', spiska_empty_sub: 'Создайте новый список',
    badge_open: 'Открыт', badge_closed: 'Закрыт',
    spiska_back: 'Назад', spiska_customer: 'Клиент', spiska_phone: 'Телефон',
    spiska_date: 'Дата', spiska_status: 'Статус',
    spiska_items_label: 'ТОВАРЫ', spiska_products_sum: 'Товары', jami: 'Итого',
    spiska_extra_debt: 'Доп. долг', spiska_grand_total: 'ИТОГО К ОПЛАТЕ',
    spiska_add_item: 'Добавить товар', spiska_add_debt: 'Добавить долг',
    spiska_edit_debt: 'Долг: {0} сум (изменить)',
    spiska_edit_credit: '🔵 Кредит: {0} сум (изменить)',
    spiska_close_btn: 'Завершить список', spiska_closed_banner: 'Список завершён',
    spiska_delete_btn: 'Удалить список',
    spiska_confirm1: 'УДАЛИТЬ СПИСОК?\n\nВсе товары и данные будут полностью удалены из базы!',
    spiska_confirm2: 'Подтвердите: Это действие нельзя отменить. Продолжить?',
    spiska_deleting: 'Удаление...', spiska_deleted: 'Список успешно удалён!',
    spiska_delete_err: 'Ошибка удаления: ',
    spiska_close_confirm: 'Завершить список? Это действие нельзя отменить.',
    spiska_closed_toast: 'Список завершён!', spiska_created_toast: 'Список создан',
    new_spiska_title: 'Создать новый список',
    new_spiska_customer_label: 'КЛИЕНТ *', new_spiska_customer_ph: '— Выберите клиента —',
    new_spiska_note_label: 'ПРИМЕЧАНИЕ (НЕОБЯЗАТЕЛЬНО)', new_spiska_note_ph: 'Доп. примечание...',
    new_spiska_btn: 'Создать список', new_spiska_select_err: 'Выберите клиента',
    add_item_title: 'Добавить товар', add_item_search_label: 'ПОИСК ТОВАРА',
    add_item_search_ph: 'Название или код...', add_item_qty_label: 'КОЛИЧЕСТВО',
    add_item_btn: 'Добавить', add_item_select_err: 'Выберите товар',
    customers_title: 'Клиенты', customers_search_ph: 'Имя или телефон...',
    customers_add_btn: 'Добавить клиента',
    customer_empty_title: 'Нет клиентов', customer_empty_sub: 'Добавьте клиента',
    customer_debt_label: 'Долг:', customer_no_debt: 'Долгов нет',
    customer_credit_label: 'Мы должны:', customer_credit_full: 'Мы должны клиенту',
    customer_credit_sub: 'Излишне оплачено', ft_cust_credit: 'Мы должны',
    payment_btn_full: 'Принять оплату',
    customer_sheet_title: 'Новый клиент', customer_sheet_edit: 'Редактировать клиента',
    customer_name_label: 'ИМЯ *', customer_name_ph: 'Полное имя',
    customer_phone_label: 'ТЕЛЕФОН', customer_phone_ph: '+998 XX XXX XX XX',
    customer_note_label: 'ПРИМЕЧАНИЕ', customer_note_ph: 'Доп. информация',
    customer_save_btn: 'Сохранить', customer_name_err: 'Введите имя',
    customer_saved: 'Клиент сохранён', customer_deleted: 'Клиент удалён',
    customer_delete_confirm: 'Удалить клиента?',
    cust_detail_spiska: 'Списки', cust_detail_debt: 'Общий долг',
    cust_detail_payments: 'Платежи', cust_detail_no_spiska: 'Нет списков',
    cust_detail_no_payments: 'Нет платежей',
    payment_title: 'Принять оплату', payment_amount_label: 'СУММА ОПЛАТЫ (СУМ)',
    payment_note_label: 'ПРИМЕЧАНИЕ (НЕОБЯЗАТЕЛЬНО)', payment_note_ph: 'Наличные, карта...',
    payment_btn: 'Сохранить платёж', payment_amount_err: 'Введите сумму оплаты',
    payment_saved: 'Платёж сохранён',
    debt_title: 'Управление долгом', debt_add_tab: '+ Добавить долг',
    debt_reduce_tab: '− Уменьшить', debt_zero_tab: '✓ Обнулить',
    debt_amount_add_label: 'ДОБАВЛЯЕМАЯ СУММА (СУМ)',
    debt_amount_reduce_label: 'УМЕНЬШАЕМАЯ СУММА (СУМ)',
    debt_amount_zero_label: 'ТЕКУЩИЙ ДОЛГ (СУМ)',
    debt_note_label: 'ПРИМЕЧАНИЕ (НЕОБЯЗАТЕЛЬНО)', debt_note_ph: 'Причина...',
    debt_save_btn: 'Сохранить', debt_add_btn: 'Добавить долг',
    debt_reduce_btn: 'Уменьшить', debt_zero_btn: 'Обнулить',
    debt_saved: 'Долг обновлён',
    spiska_debt_sheet_title: 'Добавить долг в список',
    spiska_debt_hint: 'Это <strong>предыдущий долг</strong> клиента — добавляется в список, итог рассчитывается автоматически',
    spiska_debt_amount_label: 'СУММА ДОЛГА (СУМ)',
    spiska_debt_note_label: 'ПРИМЕЧАНИЕ (НЕОБЯЗАТЕЛЬНО)', spiska_debt_note_ph: 'Например: долг прошлого месяца',
    spiska_debt_remove_btn: 'Убрать долг', spiska_debt_save_btn: 'Сохранить',
    products_title: 'Товары', products_search_ph: 'Название или код...',
    products_add_btn: 'Добавить товар',
    product_empty_title: 'Нет товаров', product_empty_sub: 'Добавьте товар',
    product_sheet_title: 'Новый товар', product_sheet_edit: 'Редактировать товар',
    product_name_label: 'НАЗВАНИЕ *', product_name_ph: 'Название товара',
    product_code_label: 'КОД *', product_code_ph: 'NON001',
    product_price_section: 'ИНФОРМАЦИЯ О ЦЕНЕ',
    product_cost_label: 'СЕБЕСТОИМОСТЬ (СУМ) *',
    product_cost_hint: 'Закупочная цена — не видна клиенту',
    product_sell_label: 'ЦЕНА ПРОДАЖИ (СУМ) *',
    product_margin_label: 'Прибыль (1 шт.)', product_margin_pct: 'Наценка',
    product_save_btn: 'Сохранить', product_name_err: 'Введите название',
    product_code_err: 'Введите код', product_sell_err: 'Введите цену продажи',
    product_saved: 'Товар сохранён', product_deleted: 'Товар удалён',
    product_delete_confirm: 'Удалить товар?',
    cat_all: 'Все', cat_other: 'Другое', cat_none: 'Без категории',
    cat_empty: 'Нет категорий — нажмите «Добавить»',
    cat_new_title: 'Новая категория', cat_edit_title: 'Редактировать категорию',
    cat_name_err: 'Введите название категории', cat_saved: 'Категория сохранена',
    cat_deleted: 'Категория удалена', cat_products_count: 'товаров',
    cat_delete_title: 'Удалить категорию', cat_delete_msg: 'Категория будет удалена. Товары переместятся в «Другое». Продолжить?',
    btn_edit: 'Редактировать', btn_delete: 'Удалить',
    history_title: 'История', history_empty: 'Нет истории',
    stats_title: 'Статистика', stats_revenue: 'Выручка',
    stats_cost: 'Себестоимость', stats_profit: 'Чистая прибыль',
    stats_sold: 'Продано', stats_monthly: 'Продажи по месяцам',
    stats_recent: 'ПОСЛЕДНИЕ ПРОДАЖИ', stats_no_sales: 'Нет продаж',
    settings_title: 'Настройки', settings_profile: 'ПРОФИЛЬ',
    settings_theme_section: 'ВНЕШНИЙ ВИД', settings_lang_section: 'ЯЗЫК',
    settings_app_section: 'ПРИЛОЖЕНИЕ', settings_export_section: 'EXCEL — ЭКСПОРТ',
    settings_import_section: 'EXCEL — ИМПОРТ', settings_system_section: 'СИСТЕМА',
    settings_admin_section: 'АДМИНИСТРАТОРЫ', settings_theme_label: 'Дневной режим',
    settings_theme_dark: 'Ночной режим',
    settings_install_label: 'Установить приложение',
    settings_install_sub: 'Добавить как приложение на телефон',
    settings_install_btn: 'Установить', settings_installed: 'Установлено',
    settings_export_products: 'Товары', settings_export_customers: 'Клиенты',
    settings_export_spiska: 'Все списки',
    settings_export_sub: 'Скачать Excel (.xlsx)', settings_export_btn: 'Скачать',
    settings_export_history_sub: 'История и результаты',
    settings_import_products: 'Импорт товаров', settings_import_customers: 'Импорт клиентов',
    settings_import_sub: 'Загрузить из Excel', settings_import_btn: 'Загрузить',
    settings_import_hint: 'Сначала скачайте шаблон, заполните и загрузите обратно',
    settings_logout_label: 'Выход', settings_logout_btn: 'Выйти',
    settings_add_admin: 'Добавить администратора', settings_list_admins: 'Список администраторов',
    settings_logout_confirm: 'Выйти из системы?',
    admin_sheet_title: 'Добавить администратора', admin_sheet_edit: 'Редактировать администратора',
    admin_fullname_label: 'ПОЛНОЕ ИМЯ *', admin_fullname_ph: 'Имя Фамилия',
    admin_username_label: 'USERNAME', admin_username_ph: 'username (без @)',
    admin_tg_label: 'TELEGRAM ID *', admin_tg_hint: 'Получите через команду /myid',
    admin_pass_label: 'ПАРОЛЬ *', admin_pass_ph: 'Минимум 6 символов',
    admin_save_btn: 'Сохранить', admin_list_title: 'Список администраторов',
    ob_skip: 'Пропустить', ob_next: 'Далее ->', ob_start: 'Начать',
    toast_error_retry: 'Попробуйте снова', loading: 'Загрузка...', saving: 'Сохранение...',
    som: 'сум', pieces: 'шт.',
    page_dashboard: 'Главная', page_spiska: 'Списки',
    page_customers: 'Клиенты', page_products: 'Товары',
    page_history: 'История', page_settings: 'Настройки',
    page_stats: 'Статистика', page_spiska_detail: 'Список',
    page_customer_detail: 'Клиент', page_product_detail: 'Анализ товара',
    prod_detail_sold: 'Продано', prod_detail_revenue: 'Выручка',
    prod_detail_cost_total: 'Себестоимость', prod_detail_profit: 'ЧИСТАЯ ПРИБЫЛЬ',
    prod_detail_cost_price: 'СЕБЕСТОИМОСТЬ', prod_detail_sell_price: 'ЦЕНА ПРОДАЖИ',
    prod_detail_markup: '% наценки', prod_detail_monthly: 'Продажи по месяцам',
    prod_detail_recent: 'ПОСЛЕДНИЕ ПРОДАЖИ', prod_detail_no_sales: 'Нет продаж',
    pdf_doc_title: 'Документ заказа',
    pdf_status_open: 'ОТКРЫТ', pdf_status_closed: 'ЗАКРЫТ',
    pdf_col_client: 'КЛИЕНТ', pdf_col_date: 'ДАТА',
    pdf_col_phone: 'ТЕЛЕФОН', pdf_col_admin: 'АДМИНИСТРАТОР',
    pdf_col_products: 'ТОВАРЫ',
    pdf_tbl_name: 'Название товара', pdf_tbl_code: 'Код',
    pdf_tbl_qty: 'Кол-во', pdf_tbl_price: 'Цена', pdf_tbl_total: 'Итого',
    pdf_grand_total: 'ИТОГО К ОПЛАТЕ',
    pdf_note: 'ПРИМЕЧАНИЕ:',
    pdf_page: 'Страница',
    pdf_saved: 'PDF скачан!',
    pdf_error: 'Ошибка PDF: ',
    tg_closed: 'СПИСОК ЗАВЕРШЁН',
    tg_new: 'НОВЫЙ СПИСОК СОЗДАН',
    tg_client: 'Клиент',
    tg_phone: 'Телефон',
    tg_admin: 'Администратор',
    tg_date: 'Дата',
    tg_products: 'Товары',
    tg_products_total: 'Итого по товарам',
    tg_extra_debt: 'Доп. долг',
    tg_extra_credit: 'Кредит применён',
    tg_grand_total: 'ИТОГО К ОПЛАТЕ',
    tg_note: 'Примечание',
    tg_system: 'Nina Spiska система',
    tg_debt_changed: 'ДОЛГ ИЗМЕНЁН',
    tg_prev: 'Предыдущий',
    tg_change: 'Изменение',
    tg_new_debt: 'Новый долг',
    tg_payment: 'ПЛАТЁЖ ПРИНЯТ',
    tg_amount: 'Сумма',
    tg_new_admin: 'НОВЫЙ АДМИНИСТРАТОР ДОБАВЛЕН',
    tg_name: 'Имя',
    tg_added_by: 'Добавил',
    tg_password: 'Пароль',
    preview_closed: '✅ ЗАКРЫТ · NINA SPISKA',
    preview_product: 'Товар', preview_qty: 'Кол-во',
    preview_price: 'Цена', preview_total: 'Итого',
    preview_total_qty: 'Всего единиц', preview_products_sum: 'Товары',
    preview_pieces: 'ед. товара',
    preview_total_units: 'ВСЕГО ЕДИНИЦ', preview_units_label: 'ед. товара',
    preview_products_label: 'ТОВАРЫ',
    preview_prev_debt: 'Предыдущий долг',
    preview_prev_credit: 'Кредит применён',
    preview_grand: 'ИТОГО К ОПЛАТЕ',
    preview_note_label: 'ПРИМЕЧАНИЕ',
    preview_back: 'Назад',
    copy_success: 'Текст скопирован! 📋 Вставьте в Telegram',
    exp_title: 'Расходы', exp_add_btn: 'Добавить расход',
    exp_edit_title: 'Редактировать расход',
    exp_empty: 'Нет расходов', exp_empty_sub: 'Добавьте новый расход',
    exp_total_sum: 'Итого (сум)', exp_total_usd: 'Итого ($)',
    exp_count_label: 'Количество', exp_count_sub: 'записей',
    exp_avg_label: 'Среднее',
    exp_chart_title: 'Расходы по месяцам',
    exp_cat_breakdown_title: 'По категориям',
    exp_list_label: 'ИСТОРИЯ РАСХОДОВ',
    exp_sort_newest: 'Новые', exp_sort_oldest: 'Старые',
    exp_sort_highest: 'Большие ↓', exp_sort_lowest: 'Малые ↑',
    exp_cat_label: 'КАТЕГОРИЯ *', exp_note_label: 'ПРИМЕЧАНИЕ (НА ЧТО, КОМУ)',
    exp_note_ph: 'Напр: куплен материал, зарплата Васе...',
    exp_amount_label: 'СУММА *', exp_currency_label: 'ВАЛЮТА',
    exp_rate_label: 'КУРС ДОЛЛАРА (сум)',
    exp_rate_ph: 'Напр: 12800', exp_equiv_label: 'Эквивалент в сумах',
    exp_save_btn: 'Сохранить',
    exp_edit_btn: 'Редактировать', exp_delete_btn: 'Удалить',
    exp_edited_badge: 'Изменено',
    exp_created_by: 'Добавил', exp_edited_by: 'Изменил',
    exp_edited_unknown: 'Администратор',
    exp_delete_confirm_title: 'Удалить расход',
    exp_delete_confirm_msg: 'Запись будет удалена навсегда. Это действие нельзя отменить!',
    exp_delete_confirm_btn: 'Удалить',
    exp_delete_confirm: 'Удалить расход?',
    exp_cat_err: 'Введите или выберите категорию!',
    exp_rate_err: 'Введите курс доллара!',
    exp_load_err: 'Расход не загружен',
    exp_saved: 'Расход сохранён', exp_updated: 'Расход изменён ✅',
    exp_deleted: 'Расход удалён',
    exp_delete_err: 'Ошибка удаления',
    exp_cat_material: 'Материал', exp_cat_transport: 'Транспорт',
    exp_cat_salary: 'Зарплата', exp_cat_utility: 'Коммунальные',
    exp_cat_rent: 'Аренда', exp_cat_other: 'Другое',
    exp_tg_new: 'НОВЫЙ РАСХОД', exp_tg_edited: 'РАСХОД ИЗМЕНЁН',
    tg_category: 'Категория',
    exp_stats_label: 'Расходы', exp_stats_sub: 'Итого расходов (сум)',
    exp_net_label: 'ЧИСТАЯ ПРИБЫЛЬ (с учётом расходов)',
    debt_title: 'Наши долги', debt_add_btn: 'Добавить долг',
    debt_open: 'Открытые', debt_closed_status: 'Закрытые',
    debt_all: 'Все',
    debt_stat_sum: 'Итого долг (сум)', debt_stat_usd: 'Итого долг ($)',
    debt_stat_open: 'Открытых долгов', debt_stat_closed: 'Закрытых',
    debt_creditor_label: 'ИМЯ КРЕДИТОРА *',
    debt_creditor_ph: 'Имя или название организации',
    debt_phone_label: 'ТЕЛЕФОН (НЕОБЯЗАТЕЛЬНО)',
    debt_note_label: 'ПРИМЕЧАНИЕ (ЗАЧЕМ ВЗЯЛИ)',
    debt_note_ph: 'Напр: за материал, у друга...',
    debt_amount_label: 'СУММА *',
    debt_currency_label: 'ВАЛЮТА',
    debt_rate_label: 'КУРС ДОЛЛАРА (сум)',
    debt_rate_ph: 'Напр: 12800',
    debt_equiv_label: 'Эквивалент в сумах',
    debt_save_btn: 'Сохранить',
    debt_pay_btn: 'Добавить платёж',
    debt_pay_title: 'Внести платёж',
    debt_pay_amount_label: 'СУММА ПЛАТЕЖА *',
    debt_pay_note_label: 'ПРИМЕЧАНИЕ (НЕОБЯЗАТЕЛЬНО)',
    debt_pay_note_ph: 'Наличные, карта...',
    debt_pay_save_btn: 'Сохранить платёж',
    debt_remaining: 'Осталось',
    debt_paid: 'Оплачено',
    debt_history_title: 'История платежей',
    debt_total_usd: 'Всего долг ($)',
    debt_total_sum: 'Всего долг (сум)',
    debt_current: 'Текущий долг',
    debt_records: 'записей',
    debt_closed_label: 'Закрыт',
    err_copy_fail: 'Не удалось скопировать',
    err_quantity_empty: 'Введите количество',
    err_generic: 'Ошибка',
    err_debt_not_found: 'Долг не найден!',
    confirm_delete_spiska_title: 'Удалить список',
    confirm_delete_spiska_msg: 'Этот список и все его товары будут полностью удалены. Действие нельзя отменить!',
    confirm_delete_customer_title: 'Удалить клиента',
    confirm_delete_customer_msg: 'Клиент будет удалён из списка. Его записи сохранятся.',
    confirm_delete_product_title: 'Удалить товар',
    confirm_delete_product_msg: 'Товар будет удалён из каталога.',
    confirm_delete_debt_title: 'Удалить долг',
    confirm_delete_debt_msg: 'Этот долг и вся история платежей будут удалены. Действие нельзя отменить!',
    confirm_close_spiska_title: 'Закрыть список',
    confirm_close_spiska_msg: 'Закрытый список нельзя изменить. Продолжить?',
    confirm_close_yes: 'Да, закрыть',
    confirm_delete_btn: 'Удалить',
    err_telegram_failed: '⚠️ Telegram сообщение не отправлено (интернет?)',
    err_telegram_partial: '⚠️ {0}/{1} Telegram сообщений не дошли',
    admin_deactivated: 'Администратор отключён',
    admin_activated: 'Администратор активирован ✅',
    err_amount_exceeds_debt: 'не может превышать остаток долга ({0})!',
    confirm_remove_item_title: 'Удалить товар',
    confirm_remove_item_msg: 'Этот товар будет удалён из списка. Продолжить?',
    audit_title: 'Аудит',
    audit_mod_product: 'Товар',
    audit_mod_customer: 'Клиент',
    audit_mod_debt: 'Долг клиента',
    audit_mod_spiska: 'Список',
    audit_mod_admin: 'Администратор',
    audit_mod_our_debt: 'Наш долг',
    audit_act_create: 'добавлен',
    audit_act_update: 'изменён',
    audit_act_delete: 'удалён',
    audit_act_price_change: 'цена изменена',
    audit_act_payment: 'оплата принята',
    audit_act_return: 'возврат',
    audit_page_title: 'Журнал аудита',
    audit_filter_all: 'Все',
    audit_stat_today: 'Сегодня',
    audit_stat_week: 'Неделя',
    audit_records: 'записей',
    audit_empty: 'Пока нет записей аудита',
    audit_menu_btn: 'Журнал аудита',
    audit_menu_sub: 'Кто, когда, что сделал',
    back: 'Назад',
    notif_title: 'Уведомления',
    notif_mark_all: 'Прочитать все',
    notif_all_read: 'Все отмечены прочитанными',
    notif_empty: 'Нет уведомлений',
    notif_time_now: 'сейчас',
    notif_time_min: 'мин назад',
    notif_time_hour: 'ч назад',
    notif_time_day: 'дн назад',
    receipt_title: 'Чек об оплате',
    receipt_status: 'Оплата принята',
    receipt_status_debt: 'Долг добавлен',
    receipt_remaining_debt: 'Остаток долга',
    receipt_lbl_name: 'Клиент',
    receipt_lbl_phone: 'Телефон',
    receipt_lbl_date: 'Дата',
    receipt_lbl_note: 'Примечание',
    receipt_img_copy: 'Скопировать изображение',
    receipt_text_copy: 'Скопировать текст',
    receipt_img_copied: '🖼 Изображение скопировано',
    receipt_img_downloaded: '🖼 Изображение загружено',
    receipt_text_copied: '📋 Текст скопирован',
    debt_no_history: 'Нет платежей',
    debt_empty: 'Нет долгов', debt_empty_sub: 'Добавьте новый долг',
    debt_delete_confirm: 'Удалить долг? Все платежи тоже удалятся!',
    debt_deleted: 'Долг удалён',
    debt_saved: 'Долг сохранён',
    debt_pay_saved: 'Платёж сохранён',
    debt_closed_toast: 'Долг полностью погашен! ✅',
    debt_tg_new: 'НОВЫЙ ДОЛГ ДОБАВЛЕН',
    debt_tg_pay: 'ПЛАТЁЖ ПО ДОЛГУ',
    debt_tg_return: 'ТОВАР ВОЗВРАЩЁН',
    debt_tg_creditor: 'Кредитор',
    debt_tg_remaining: 'Остаток долга',
    debt_tg_closed: 'Долг полностью погашен',
    debt_return_btn: 'Возврат',
    debt_return_title: 'Возврат товара',
    debt_return_save_btn: 'Сохранить возврат',
    debt_return_saved: 'Возврат сохранён',
    debt_return_note_ph: 'Напр: товар возвращён...',
    debt_nav_sub: 'Поставщики, друзья, банк...',
    ft_stats_month: 'Месяц', ft_stats_week: 'Неделя',
    ft_cust_debt: 'Должники', ft_cust_clean: 'Без долгов',
    stats_unpaid: 'не оплачено',
    settings_listadmin_btn: 'Открыть',
    settings_listadmin_sub: 'Список всех администраторов',
    // СКЛАД (Warehouse)
    wh_back: 'Назад', wh_in_tooltip: 'Приход', wh_out_tooltip: 'Расход',
    wh_stat_total_label: 'ВСЕГО ТОВАРОВ', wh_stat_total_sub: 'на складе',
    wh_stat_stock_label: 'ОБЩИЙ ОСТАТОК', wh_stat_stock_sub: 'шт.',
    wh_stat_low_label: 'МАЛО ОСТАЛОСЬ', wh_stat_low_sub: 'товаров',
    wh_stat_zero_label: 'ЗАКОНЧИЛСЯ', wh_stat_zero_sub: 'товаров',
    wh_search_ph: 'Поиск товара (название или код)...',
    wh_filter_all: 'Все', wh_filter_low: '⚠️ Мало',
    wh_filter_zero: 'Закончился', wh_filter_instock: 'В наличии',
    wh_recent_moves: 'ПОСЛЕДНИЕ ДВИЖЕНИЯ',
    wh_empty_title: 'Товар не найден', wh_empty_sub: 'Измените поиск или фильтр',
    wh_status_out: 'Закончился', wh_status_low: 'Мало', wh_status_ok: 'В наличии',
    wh_unit_default: 'шт.', wh_no_history: 'Движений нет',
    wh_hist_in: 'Приход', wh_hist_spiska: 'Список', wh_hist_adjust: 'Корректировка', wh_hist_out: 'Расход',
    wh_not_found: 'Не найдено', wh_store_prefix: 'Склад:', wh_in_store_prefix: 'На складе:',
    wh_select_product_err: 'Выберите товар!', wh_enter_qty_err: 'Введите количество!',
    wh_not_enough_title: 'Недостаточно на складе!',
    wh_not_enough_msg: 'На складе {0} шт., вы хотите списать {1} шт. Продолжить?',
    wh_continue_btn: 'Да, продолжить', wh_error_generic: 'Ошибка',
    wh_in_toast: 'Приход', wh_out_toast: 'Расход',
    wh_in_sheet_title: '📦 Приход на склад', wh_out_sheet_title: '📤 Расход со склада',
    wh_product_label: 'ТОВАР *', wh_search_name_code_ph: 'Название или код...',
    wh_qty_label: 'КОЛИЧЕСТВО *', wh_note_label: 'ПРИМЕЧАНИЕ',
    wh_in_note_ph: 'Например: получено от поставщика...',
    wh_out_note_ph: 'Например: выдано работнику...',
    wh_in_save_btn: 'Сохранить приход', wh_out_save_btn: 'Сохранить расход',
    item_added_suffix: 'добавлено',
    product_code_duplicate_err: '⚠️ Код "{0}" уже используется товаром "{1}"!',
    search_not_found_title: 'Не найдено',
    search_not_found_spiska_sub: "Список по '{0}' не найден",
    search_no_results: 'Нет результатов поиска',
    product_admin_only: 'ТОЛЬКО АДМИН',
    no_data: 'Нет данных',
    delete_customer_debt_warn_title: 'У клиента есть долг!',
    delete_customer_debt_warn_msg: 'У этого клиента есть долг {0}. Если вы удалите клиента, этот долг будет списан (обнулён), и это действие нельзя отменить. Продолжить?',
    delete_customer_credit_warn_title: 'Мы должны клиенту!',
    delete_customer_credit_warn_msg: 'Мы должны этому клиенту {0}. Если вы удалите клиента, этот долг будет закрыт (списан), и это действие нельзя отменить. Продолжить?',
    delete_customer_writeoff_btn: 'Да, списать и продолжить',
    delete_customer_writeoff_note: 'Баланс списан при удалении клиента',
    access_req_title: 'Вы ещё не зарегистрированы как администратор',
    access_req_sub: 'ID ниже получен автоматически от самого Telegram — это точный номер без ошибок:',
    access_req_btn: 'Отправить запрос',
    access_req_already: 'Уже администратор и есть пароль?',
    access_req_manual_link: 'Войти с паролем',
    access_req_tg_title: 'НОВЫЙ ЗАПРОС НА ДОСТУП',
    access_req_tg_hint: 'Этот ID получен от самого Telegram — ошибка исключена. Вы можете добавить его в разделе «Список администраторов».',
    access_req_sent: 'Запрос отправлен!',
    access_req_failed: 'Не отправлено, попробуйте снова',
    spiska_debt_hint_debt: '💡 Это <strong>предыдущий долг</strong> клиента — добавляется в список, итог рассчитывается автоматически',
    spiska_debt_hint_credit: '🔵 Это <strong>текущий кредит</strong> клиента (мы должны ему) — можно вычесть эту сумму из данного заказа, итоговая оплата уменьшится на неё',
    spiska_debt_amount_label_debt: 'СУММА ДОЛГА (СУМ)',
    spiska_debt_amount_label_credit: 'СУММА ВЫЧИТАЕМОГО КРЕДИТА (СУМ)',
    spiska_credit_apply_btn: 'Применить этот кредит',
    spiska_extra_credit_row_label: 'Кредит применён',
    spiska_credit_applied_toast: 'Кредит применён',
    spiska_credit_exceeds_err: 'Сумма кредита не может превышать сумму товаров ({0} сум)!',
    spiska_credit_real_exceeds_err: 'У клиента реальный кредит всего {0} сум — нельзя применить больше!',
    // Sub-tabs
    stab_overview: 'Общий', stab_customers: 'Клиенты',
    stab_products: 'Товары', stab_spiska: 'Списки',
    stab_expenses: 'Расходы', stab_ourdebts: 'Наши долги',
    // Stats filter
    ft_stats_today: 'Сегодня', ft_stats_custom: 'Период',
    // Chart toggle buttons
    som_btn: 'Сум', dona_btn: 'Шт.', summa_btn: 'Сумма',
    // Overview section
    sl_ov_revenue: 'Общая выручка', sl_ov_orders: 'Списки',
    sl_ov_customers: 'Активных клиентов', sl_ov_debt: 'Общий долг',
    sl_ov_profit: 'ЧИСТАЯ ПРИБЫЛЬ', sl_ov_monthly: 'Статистика по месяцам',
    sl_ov_pr_rev: 'Выручка:', sl_ov_pr_cost: 'Себестоимость:',
    sl_ov_pr_exp: 'Расходы:', sl_ov_pr_pct: 'Прибыль %:',
    ov_orders_t: 'закрыто', ov_ordered: 'сделали заказ', ov_unpaid: 'не оплачено',
    // Customers section
    sl_sc_total: 'Всего клиентов', sl_sc_active: 'Активных клиентов',
    sl_sc_debtors: 'Должников', sl_sc_new: 'Новых за период',
    sl_sc_top5: 'ТОП 5 клиентов (по покупкам)', sl_sc_monthly: 'Новые клиенты (по месяцам)',
    // Products section
    sl_sp_total: 'Всего товаров', sl_sp_sold_qty: 'Продано (шт.)',
    sl_sp_sold_sum: 'Продано (сумма)', sl_sp_active: 'Активных видов',
    sl_sp_top5: 'ТОП 5 товаров', sl_sp_least: 'Меньше всего продано',
    // Spiska section
    sl_ss_total: 'Итого долгов (сум)', sl_ss_open: 'Открытых долгов',
    sl_ss_closed: 'Закрытых долгов', sl_ss_top5: 'ТОП 5 должников',
    sl_ss_pie: 'Открытые vs Закрытые', sl_ss_bar: 'По времени (помесячно)',
    // Expenses section
    sl_se_total: 'Итого расходов (сум)', sl_se_count: 'Количество расходов',
    sl_se_usd: 'Расходы в USD', sl_se_cat: 'По категориям',
    sl_se_monthly: 'Расходы по месяцам', sl_se_top: 'Крупнейшие расходы',
    // Our debts section
    sl_od_total: 'Наш долг итого (сум)', sl_od_paid: 'Оплачено (сум)',
    sl_od_remain: 'Остаток долга (сум)', sl_od_progress: 'Статус оплаты',
    sl_od_paid_label: 'Оплачено', sl_od_top5: 'Кому должны (ТОП 5)',
    sl_od_pie: 'Оплачено vs Остаток',
    // Loading
    loading_text: 'Загрузка...',
    tour_skip: 'Пропустить',
    tour_next: 'Далее →',
    tour_finish: 'Начать',
    tour_step: '{0} / {1}',
    tour_steps_mobile: [
      { title: 'Главная страница',     desc: 'Здесь отображаются ключевые показатели — открытые списки, клиенты и последние действия.' },
      { title: 'Новый список',         desc: 'Кнопка для создания нового списка. Выберите клиента и добавьте товары.' },
      { title: 'Списки',               desc: 'Все списки с фильтром и поиском — найдите нужный за секунды.' },
      { title: 'Клиенты',              desc: 'Добавляйте клиентов, следите за долгами и принимайте платежи.' },
      { title: 'Товары',               desc: 'Каталог товаров — цены, коды, статистика продаж и маржа.' },
      { title: 'Быстрое создание',     desc: 'Центральная кнопка создаёт новый список с любой страницы приложения.' },
      { title: 'Настройки',            desc: 'Язык, тема, управление администраторами и экспорт данных.' },
    ],
    tour_steps_desktop: [
      { title: 'Боковое меню',         desc: 'Sidebar — основная навигация для быстрого перехода между разделами.' },
      { title: 'Главная страница',     desc: 'Здесь отображаются общие показатели и последние списки.' },
      { title: 'Списки',               desc: 'Просмотр, фильтрация и создание новых списков.' },
      { title: 'Статистика',           desc: 'Полный анализ: выручка, прибыль, топ-клиенты и топ-товары.' },
      { title: 'Настройки',            desc: 'Язык, тема, администраторы и Excel экспорт/импорт.' },
    ],
    tour_steps: [
      { title: 'Главная страница',     desc: 'Ключевые показатели приложения.' },
      { title: 'Новый список',         desc: 'Создание нового списка.' },
      { title: 'Списки',               desc: 'Все списки с фильтром.' },
      { title: 'Клиенты',              desc: 'Управление клиентами и долгами.' },
      { title: 'Товары',               desc: 'Каталог товаров и аналитика.' },
      { title: 'Быстрое создание',     desc: 'Центральная кнопка — новый список.' },
      { title: 'Настройки',            desc: 'Язык, тема и администраторы.' },
    ],
  }
};

function getLang() { return localStorage.getItem('nina_lang') || 'uz_latin'; }

function t(key, param) {
  var lang = getLang();
  var dict = LANGS[lang] || LANGS['uz_latin'];
  var val = dict[key] !== undefined ? dict[key] : (LANGS['uz_latin'][key] || key);
  if (param !== undefined) {
    if (Array.isArray(param)) {
      param.forEach(function(p, i) { val = val.replace('{' + i + '}', p); });
    } else {
      val = val.replace('{0}', param);
    }
  }
  return val;
}

async function changeLang(lang) {
  localStorage.setItem('nina_lang', lang);
  if (currentAdmin) await db.rpc('update_my_prefs', { p_admin_id: currentAdmin.id, p_theme: null, p_language: lang });
  applyLang();
  // Joriy sahifani qayta render qilish — dynamic kontent uchun
  try {
    if (currentPage) {
      navigate(currentPage, lastNavData);
    }
  } catch(e) { console.warn('Re-render xato:', e); }
}

function applyLang() {
  var d = LANGS[getLang()] || LANGS['uz_latin'];

  // === LOGIN ===
  var ls = document.querySelector('.login-subtitle');
  if (ls) ls.textContent = d.login_title;
  var tgg = document.getElementById('telegram-id-group');
  if (tgg) {
    var tgLabel = tgg.querySelector('.form-label');
    var tgHint = tgg.querySelector('.form-hint');
    var tgInput = tgg.querySelector('input');
    if (tgLabel) tgLabel.textContent = d.login_tg_label;
    if (tgHint) tgHint.textContent = d.login_tg_hint;
    if (tgInput) tgInput.placeholder = d.login_tg_placeholder;
  }
  var passGroups = document.querySelectorAll('#login-page .form-group');
  if (passGroups[1]) {
    var pl = passGroups[1].querySelector('.form-label');
    var pi = passGroups[1].querySelector('input');
    if (pl) pl.textContent = d.login_pass_label;
    if (pi) pi.placeholder = d.login_pass_placeholder;
  }
  var lb = document.getElementById('login-btn');
  if (lb) lb.textContent = d.login_btn;

  // Kirish so'rovi paneli
  sid('access-request-title', d.access_req_title);
  sid('access-request-sub',   d.access_req_sub);
  sid('access-request-btn-label', d.access_req_btn);
  var arAlready = document.getElementById('access-request-already');
  if (arAlready) {
    arAlready.innerHTML = d.access_req_already + ' <a href="#" onclick="showManualLoginForm();return false;" style="color:var(--accent);font-weight:600;text-decoration:none">' + d.access_req_manual_link + '</a>';
  }

  // === BOTTOM NAV ===
  setNavLabel('nav-dashboard', d.nav_home);
  setNavLabel('nav-customers', d.nav_customers);
  setNavLabel('nav-spiska', d.nav_spiska);
  setNavLabel('nav-products', d.nav_products);
  setNavLabel('nav-settings', d.nav_settings);

  // === SIDEBAR ===
  var sls = document.querySelectorAll('.sidebar-section-label');
  if (sls[0]) sls[0].textContent = d.sidebar_main;
  if (sls[1]) sls[1].textContent = d.sidebar_data;
  setSidebarItem('snav-dashboard', d.sidebar_home);
  setSidebarItem('snav-spiska', d.sidebar_spiska);
  setSidebarItem('snav-customers', d.sidebar_customers);
  setSidebarItem('snav-products', d.sidebar_products);
  setSidebarItem('snav-history', d.sidebar_history);
  setSidebarItem('snav-stats', d.sidebar_stats);
  setSidebarItem('snav-settings', d.sidebar_settings);

  // === STAT CARDS ===
  setStatCard('stat-open', d.stat_open, d.stat_open_sub);
  setStatCard('stat-closed', d.stat_closed, d.stat_closed_sub);
  setStatCard('stat-customers', d.stat_customers, d.stat_customers_sub);
  setStatCard('stat-products', d.stat_products, d.stat_products_sub);
  var recentLbl = document.querySelector('#page-dashboard .section-label');
  if (recentLbl) recentLbl.textContent = d.dash_recent;

  // === SPISKA FILTER TABS ===
  var ftabs = document.querySelectorAll('#page-spiska .filter-tab');
  if (ftabs[0]) ftabs[0].textContent = d.spiska_all;
  if (ftabs[1]) ftabs[1].textContent = d.spiska_open;
  if (ftabs[2]) ftabs[2].textContent = d.spiska_closed;

  // === NEW SPISKA SHEET ===
  applySheet('new-spiska-sheet', '.sheet-title', d.new_spiska_title);
  applySheetLabel('new-spiska-sheet', 0, d.new_spiska_customer_label);
  applySheetLabel('new-spiska-sheet', 1, d.new_spiska_note_label);
  var nsSel = document.getElementById('new-spiska-customer');
  if (nsSel && nsSel.options[0]) nsSel.options[0].text = d.new_spiska_customer_ph;
  var nsNote = document.getElementById('new-spiska-note');
  if (nsNote) nsNote.placeholder = d.new_spiska_note_ph;
  applySheetBtnText('new-spiska-sheet', '.btn-primary', d.new_spiska_btn);

  // === ADD ITEM SHEET ===
  applySheet('add-item-sheet', '.sheet-title', d.add_item_title);
  applySheetLabel('add-item-sheet', 0, d.add_item_search_label);
  applySheetLabel('add-item-sheet', 1, d.add_item_qty_label);
  var aiSrch = document.getElementById('item-product-search');
  if (aiSrch) aiSrch.placeholder = d.add_item_search_ph;
  applySheetBtnText('add-item-sheet', '.btn-primary', d.add_item_btn);

  // === CUSTOMER SHEET ===
  applySheetLabel('customer-sheet', 0, d.customer_name_label);
  applySheetLabel('customer-sheet', 1, d.customer_phone_label);
  applySheetLabel('customer-sheet', 2, d.customer_note_label);
  var cnInput = document.getElementById('customer-name-input');
  if (cnInput) cnInput.placeholder = d.customer_name_ph;
  var cpInput = document.getElementById('customer-phone-input');
  if (cpInput) cpInput.placeholder = d.customer_phone_ph;
  var cntInput = document.getElementById('customer-note-input');
  if (cntInput) cntInput.placeholder = d.customer_note_ph;
  applySheetBtnText('customer-sheet', '.btn-primary', d.customer_save_btn);

  // === PRODUCT SHEET ===
  applySheetLabel('product-sheet', 0, d.product_name_label);
  applySheetLabel('product-sheet', 1, d.product_code_label);
  var pnInput = document.getElementById('product-name-input');
  if (pnInput) pnInput.placeholder = d.product_name_ph;
  var pcInput = document.getElementById('product-code-input');
  if (pcInput) pcInput.placeholder = d.product_code_ph;
  applySheetBtnText('product-sheet', '.btn-primary', d.product_save_btn);
  sid('product-price-section-label', d.product_price_section);
  sid('product-cost-label',      d.product_cost_label);
  sid('product-cost-admin-only', d.product_admin_only);
  sid('product-cost-hint',       d.product_cost_hint);
  sid('product-sell-label',      d.product_sell_label);
  sid('product-margin-label',    '📈 ' + d.product_margin_label);
  sid('product-margin-pct-label',d.product_margin_pct);

  // === PAYMENT SHEET ===
  var ptitle = document.getElementById('payment-sheet-title');
  if (ptitle) ptitle.textContent = d.payment_title;
  applySheetLabel('payment-sheet', 0, d.payment_amount_label);
  applySheetLabel('payment-sheet', 1, d.payment_note_label);
  var pnote = document.getElementById('payment-note');
  if (pnote) pnote.placeholder = d.payment_note_ph;
  applySheetBtnText('payment-sheet', '.btn-success', d.payment_btn);

  // === DEBT MANAGE SHEET ===
  var dmT = document.getElementById('debt-manage-title');
  if (dmT) dmT.textContent = d.debt_title;
  var dAdd = document.getElementById('debt-tab-add');
  if (dAdd) dAdd.textContent = d.debt_add_tab;
  var dRed = document.getElementById('debt-tab-reduce');
  if (dRed) dRed.textContent = d.debt_reduce_tab;
  var dZer = document.getElementById('debt-tab-zero');
  if (dZer) dZer.textContent = d.debt_zero_tab;
  var dnote = document.getElementById('debt-note-input');
  if (dnote) dnote.placeholder = d.debt_note_ph;

  // === SPISKA DEBT SHEET ===
  applySheet('spiska-debt-sheet', '.sheet-title', d.spiska_debt_sheet_title);
  applySheetLabel('spiska-debt-sheet', 0, d.spiska_debt_amount_label);
  applySheetLabel('spiska-debt-sheet', 1, d.spiska_debt_note_label);
  var sdNote = document.getElementById('spiska-debt-note');
  if (sdNote) sdNote.placeholder = d.spiska_debt_note_ph;

  // === ADMIN SHEET ===
  applySheetLabel('admin-sheet', 0, d.admin_fullname_label);
  applySheetLabel('admin-sheet', 1, d.admin_username_label);
  applySheetLabel('admin-sheet', 2, d.admin_tg_label);
  applySheetLabel('admin-sheet', 3, d.admin_pass_label);
  var afn = document.getElementById('admin-fullname-input'); if (afn) afn.placeholder = d.admin_fullname_ph;
  var aun = document.getElementById('admin-username-input'); if (aun) aun.placeholder = d.admin_username_ph;
  var apw = document.getElementById('admin-password-input'); if (apw) apw.placeholder = d.admin_pass_ph;
  var ash = document.querySelector('#admin-sheet .form-hint'); if (ash) ash.textContent = d.admin_tg_hint;
  applySheetBtnText('admin-sheet', '.btn-primary', d.admin_save_btn);
  var altTitle = document.querySelector('#admin-list-sheet .sheet-title');
  if (altTitle) altTitle.textContent = d.admin_list_title;

  // === SEARCH PLACEHOLDERS ===
  var cSearch = document.getElementById('customer-search');
  if (cSearch) cSearch.placeholder = d.customers_search_ph;
  var pSearch = document.getElementById('product-search');
  if (pSearch) pSearch.placeholder = d.products_search_ph;



  // === PAGE TITLE ===
  var ap = document.querySelector('.page.active');
  if (ap) {
    var pid = ap.id.replace('page-', '');
    var tm = {
      dashboard: d.page_dashboard, spiska: d.page_spiska,
      customers: d.page_customers, products: d.page_products,
      history: d.page_history, settings: d.page_settings,
      stats: d.page_stats, 'spiska-detail': d.page_spiska_detail,
      'customer-detail': d.page_customer_detail, 'product-detail': d.page_product_detail
    };
    var ptEl = document.getElementById('page-title');
    if (ptEl && tm[pid]) ptEl.textContent = tm[pid];
  }

  // === DASHBOARD static matnlar ===
  sid('pg-dash-title',   d.dash_title);
  var dnb = document.getElementById('pg-dash-newbtn');
  if (dnb) { var dnbNodes = dnb.childNodes; for (var i=dnbNodes.length-1;i>=0;i--) { if(dnbNodes[i].nodeType===3&&dnbNodes[i].textContent.trim()){dnbNodes[i].textContent=' '+d.dash_new_spiska;break;}}}
  sid('sl-open',         d.stat_open);
  sid('st-open',         d.stat_open_sub);
  sid('sl-closed',       d.stat_closed);
  sid('st-closed',       d.stat_closed_sub);
  sid('sl-customers',    d.stat_customers);
  sid('st-customers',    d.stat_customers_sub);
  sid('sl-products',     d.stat_products);
  sid('st-products',     d.stat_products_sub);
  sid('pg-dash-recent',  d.dash_recent);

  // === SPISKA PAGE static matnlar ===
  sid('pg-spiska-title',  d.spiska_title);
  sid('ft-spiska-all',    d.spiska_all);
  sid('ft-spiska-open',   d.spiska_open);
  sid('ft-spiska-closed', d.spiska_closed);

  // === STATS PAGE static matnlar ===
  sid('pg-stats-title',      d.stats_title);
  sid('ft-stats-today',      d.ft_stats_today);
  sid('ft-stats-week',       d.ft_stats_week);
  sid('ft-stats-month',      d.ft_stats_month);
  sid('ft-stats-all',        d.spiska_all);
  sid('ft-stats-custom',     d.ft_stats_custom);
  sid('sl-stats-rev',        d.stats_revenue);
  sid('sl-stats-ord',        d.page_spiska);
  sid('sl-stats-cust',       d.stat_customers);
  sid('st-stats-cust',       d.stat_customers_sub);
  sid('sl-stats-debt',       d.dash_debt_title);
  sid('st-stats-debt',       d.stats_unpaid);
  sid('pg-stats-chart-title', d.stats_monthly + ' (' + d.som + ')');
  sid('pg-stats-top-title',  d.sl_sc_top5);
  // Sub-tab labels
  var stabOv = document.getElementById('stab-overview');
  if (stabOv) { var tn = stabOv.childNodes; for(var i=tn.length-1;i>=0;i--){if(tn[i].nodeType===3&&tn[i].textContent.trim()){tn[i].textContent=' '+d.stab_overview;break;}} }
  var stabCu = document.getElementById('stab-customers');
  if (stabCu) { var tn2 = stabCu.childNodes; for(var i2=tn2.length-1;i2>=0;i2--){if(tn2[i2].nodeType===3&&tn2[i2].textContent.trim()){tn2[i2].textContent=' '+d.stab_customers;break;}} }
  var stabPr = document.getElementById('stab-products');
  if (stabPr) { var tn3 = stabPr.childNodes; for(var i3=tn3.length-1;i3>=0;i3--){if(tn3[i3].nodeType===3&&tn3[i3].textContent.trim()){tn3[i3].textContent=' '+d.stab_products;break;}} }
  var stabSp = document.getElementById('stab-spiska');
  if (stabSp) { var tn4 = stabSp.childNodes; for(var i4=tn4.length-1;i4>=0;i4--){if(tn4[i4].nodeType===3&&tn4[i4].textContent.trim()){tn4[i4].textContent=' '+d.stab_spiska;break;}} }
  var stabEx = document.getElementById('stab-expenses');
  if (stabEx) { var tn5 = stabEx.childNodes; for(var i5=tn5.length-1;i5>=0;i5--){if(tn5[i5].nodeType===3&&tn5[i5].textContent.trim()){tn5[i5].textContent=' '+d.stab_expenses;break;}} }
  var stabOd = document.getElementById('stab-ourdebts');
  if (stabOd) { var tn6 = stabOd.childNodes; for(var i6=tn6.length-1;i6>=0;i6--){if(tn6[i6].nodeType===3&&tn6[i6].textContent.trim()){tn6[i6].textContent=' '+d.stab_ourdebts;break;}} }
  // Chart toggle buttons
  sid('chart-toggle-sum',  d.som_btn);
  sid('chart-toggle-dona', d.dona_btn);
  sid('prod-toggle-dona',  d.dona_btn);
  sid('prod-toggle-sum',   d.summa_btn);
  // Overview stats
  sid('sl-ov-revenue',   d.sl_ov_revenue);
  sid('sl-ov-orders',    d.sl_ov_orders);
  sid('sl-ov-customers', d.sl_ov_customers);
  sid('sl-ov-debt',      d.sl_ov_debt);
  sid('sl-ov-profit',    d.sl_ov_profit);
  sid('sl-ov-monthly',   d.sl_ov_monthly);
  sid('sl-ov-pr-rev',    d.sl_ov_pr_rev);
  sid('sl-ov-pr-cost',   d.sl_ov_pr_cost);
  sid('sl-ov-pr-exp',    d.sl_ov_pr_exp);
  sid('sl-ov-pr-pct',    d.sl_ov_pr_pct);
  sid('st-ov-som',       d.som);
  sid('ov-orders-t',     d.ov_orders_t);
  sid('st-ov-ordered',   d.ov_ordered);
  sid('st-ov-unpaid',    d.ov_unpaid);
  // Customers stats
  sid('sl-sc-total',   d.sl_sc_total);
  sid('sl-sc-active',  d.sl_sc_active);
  sid('sl-sc-debtors', d.sl_sc_debtors);
  sid('sl-sc-new',     d.sl_sc_new);
  sid('sl-sc-top5',    d.sl_sc_top5);
  sid('sl-sc-monthly', d.sl_sc_monthly);
  // Products stats
  sid('sl-sp-total',    d.sl_sp_total);
  sid('sl-sp-sold-qty', d.sl_sp_sold_qty);
  sid('sl-sp-sold-sum', d.sl_sp_sold_sum);
  sid('sl-sp-active',   d.sl_sp_active);
  sid('sl-sp-top5',     d.sl_sp_top5);
  sid('sl-sp-least',    d.sl_sp_least);
  // Spiska stats
  sid('sl-ss-total',  d.sl_ss_total);
  sid('sl-ss-open',   d.sl_ss_open);
  sid('sl-ss-closed', d.sl_ss_closed);
  sid('sl-ss-top5',   d.sl_ss_top5);
  sid('sl-ss-pie',    d.sl_ss_pie);
  sid('sl-ss-bar',    d.sl_ss_bar);
  // Expenses stats
  sid('sl-se-total',   d.sl_se_total);
  sid('sl-se-count',   d.sl_se_count);
  sid('sl-se-usd',     d.sl_se_usd);
  sid('sl-se-cat',     d.sl_se_cat);
  sid('sl-se-monthly', d.sl_se_monthly);
  sid('sl-se-top',     d.sl_se_top);
  // Our debts stats
  sid('sl-od-total',      d.sl_od_total);
  sid('sl-od-paid',       d.sl_od_paid);
  sid('sl-od-remain',     d.sl_od_remain);
  sid('sl-od-progress',   d.sl_od_progress);
  sid('sl-od-paid-label', d.sl_od_paid_label);
  sid('sl-od-top5',       d.sl_od_top5);
  sid('sl-od-pie',        d.sl_od_pie);

  // === CUSTOMERS PAGE static matnlar ===
  sid('pg-cust-title',  d.customers_title);
  sid('ft-cust-all',    d.spiska_all);
  sid('ft-cust-debt', '⚠️ ' + d.ft_cust_debt);
  sid('ft-cust-credit', '🔵 ' + d.ft_cust_credit);
  sid('ft-cust-clean',  '✓ ' + d.ft_cust_clean);
  var csEl = document.getElementById('customer-search'); if(csEl) csEl.placeholder = d.customers_search_ph;

  // === PRODUCTS PAGE static matnlar ===
  sid('pg-prod-title',  d.products_title);
  var psEl = document.getElementById('product-search'); if(psEl) psEl.placeholder = d.products_search_ph;

  // === HISTORY PAGE static matnlar ===
  sid('pg-hist-title',  d.history_title);

  // === SETTINGS — barcha statik matnlar ===
  function sid(id, text) { var e = document.getElementById(id); if (e) e.textContent = text; }

  sid('s-title',              d.settings_title);
  sid('s-sec-shortcuts',      d.sidebar_stats.toUpperCase() + ' & ' + d.sidebar_history.toUpperCase());
  sid('s-stats-label',        d.stats_title);
  sid('s-stats-sub',          d.stats_revenue + ', ' + d.stats_monthly);
  sid('s-history-label',      d.history_title);
  sid('s-history-sub',        d.spiska_closed_banner);
  sid('s-sec-admins',         d.settings_admin_section);
  sid('s-addadmin-label',     d.settings_add_admin);
  sid('s-addadmin-sub',       d.admin_tg_hint);
  sid('s-addadmin-btn',       d.settings_add_admin.split(' ').pop());
  sid('s-listadmin-label',    d.settings_list_admins);
  sid('s-listadmin-sub',      d.settings_listadmin_sub);
  sid('s-listadmin-btn',      d.settings_listadmin_btn);
  sid('s-sec-profile',        d.settings_profile);
  sid('s-sec-theme',          d.settings_theme_section);
  sid('s-theme-sub',          d.settings_theme_section);
  sid('s-sec-lang',           d.settings_lang_section);

  // === EXPENSES PAGE ===
  sid('s-sec-expenses',      d.exp_title);
  sid('s-exp-nav-label',     d.exp_title);
  sid('s-exp-nav-sub',       d.exp_stats_sub);
  sid('exp-back-label',      d.spiska_back);
  sid('ft-exp-month',        d.ft_stats_month);
  sid('ft-exp-week',         d.ft_stats_week);
  sid('ft-exp-all',          d.spiska_all);
  sid('ft-exp-custom',       d.ft_stats_custom);
  sid('exp-stat-sum-label',  d.exp_total_sum);
  sid('exp-stat-usd-label',  d.exp_total_usd);
  sid('exp-stat-count-label',d.exp_count_label);
  sid('exp-stat-count-sub',  d.exp_count_sub);
  sid('exp-stat-avg-label',  d.exp_avg_label);
  sid('exp-chart-title',     d.exp_chart_title);
  sid('exp-cat-title',       d.exp_cat_breakdown_title);
  sid('exp-list-label',      d.exp_list_label);
  sid('exp-sort-newest',     d.exp_sort_newest);
  sid('exp-sort-oldest',     d.exp_sort_oldest);
  sid('exp-sort-highest',    d.exp_sort_highest);
  sid('exp-sort-lowest',     d.exp_sort_lowest);
  sid('expense-sheet-title', d.exp_add_btn);
  sid('exp-cat-label-form',  d.exp_cat_label);
  sid('exp-note-label-form', d.exp_note_label);
  sid('exp-currency-label-form', d.exp_currency_label);
  sid('exp-amount-label-form',   d.exp_amount_label);
  sid('exp-rate-label-form', d.exp_rate_label);
  sid('exp-save-btn',        d.exp_save_btn);
  var expCatInput = document.getElementById('expense-category-input');
  if (expCatInput) expCatInput.placeholder = d.exp_cat_label.replace(' *','') + '...';
  var expNote = document.getElementById('expense-note');
  if (expNote) expNote.placeholder = d.exp_note_ph;
  var expRate = document.getElementById('expense-rate');
  if (expRate) expRate.placeholder = d.exp_rate_ph;
  var expSearch = document.getElementById('exp-search');
  if (expSearch) expSearch.placeholder = d.exp_search_ph || (d.exp_cat_label.replace(' *','') + ' / ' + d.exp_note_label.split('(')[0].trim() + '...');

  // === OUR-DEBTS ===
  sid('s-sec-our-debts',       d.debt_title);
  sid('s-debt-nav-label',      d.debt_title);
  sid('s-debt-nav-sub',        d.debt_nav_sub);
  sid('od-back-label',         d.spiska_back);
  sid('ft-od-all',             d.debt_all);
  sid('ft-od-open',            d.debt_open);
  sid('ft-od-closed',          d.debt_closed_status);
  sid('od-stat-sum-label',     d.debt_stat_sum);
  sid('od-stat-usd-label',     d.debt_stat_usd);
  sid('od-stat-open-label',    d.debt_stat_open);
  sid('od-stat-closed-label',  d.debt_stat_closed);
  sid('od-sheet-title',        d.debt_add_btn);
  sid('od-creditor-label-form',d.debt_creditor_label);
  sid('od-phone-label-form',   d.debt_phone_label);
  sid('od-note-label-form',    d.debt_note_label);
  sid('od-currency-label-form',d.debt_currency_label);
  sid('od-amount-label-form',  d.debt_amount_label);
  sid('od-rate-label-form',    d.debt_rate_label);
  sid('od-save-btn',           d.debt_save_btn);
  sid('od-pay-sheet-title',    d.debt_pay_title);
  sid('od-pay-currency-label-form', d.debt_currency_label);
  sid('od-pay-amount-label-form',   d.debt_pay_amount_label);
  sid('od-pay-rate-label-form',     d.debt_rate_label);
  sid('od-pay-note-label-form',     d.debt_pay_note_label);
  sid('od-pay-save-btn',            d.debt_pay_save_btn);
  var odCreditor = document.getElementById('od-creditor');
  if (odCreditor) odCreditor.placeholder = d.debt_creditor_ph;
  var odNote = document.getElementById('od-note');
  if (odNote) odNote.placeholder = d.debt_note_ph;
  var odRate = document.getElementById('od-rate');
  if (odRate) odRate.placeholder = d.debt_rate_ph;
  var odPayNote = document.getElementById('od-pay-note');
  if (odPayNote) odPayNote.placeholder = d.debt_pay_note_ph;
  var odPayRate = document.getElementById('od-pay-rate');
  if (odPayRate) odPayRate.placeholder = d.debt_rate_ph;

  // ===== OMBOR (Warehouse) =====
  sid('wh-back-label', d.wh_back);
  var whInBtn = document.getElementById('wh-in-tooltip-btn'); if (whInBtn) whInBtn.title = d.wh_in_tooltip;
  var whOutBtn = document.getElementById('wh-out-tooltip-btn'); if (whOutBtn) whOutBtn.title = d.wh_out_tooltip;
  sid('wh-stat-total-label', d.wh_stat_total_label);
  sid('wh-stat-total-sub',   d.wh_stat_total_sub);
  sid('wh-stat-stock-label', d.wh_stat_stock_label);
  sid('wh-stat-stock-sub',   d.wh_stat_stock_sub);
  sid('wh-stat-low-label',   d.wh_stat_low_label);
  sid('wh-stat-low-sub',     d.wh_stat_low_sub);
  sid('wh-stat-zero-label',  d.wh_stat_zero_label);
  sid('wh-stat-zero-sub',    d.wh_stat_zero_sub);
  var whSearch = document.getElementById('wh-search'); if (whSearch) whSearch.placeholder = d.wh_search_ph;
  sid('wh-ft-all',     d.wh_filter_all);
  sid('wh-ft-low',     d.wh_filter_low);
  sid('wh-ft-zero',    d.wh_filter_zero);
  sid('wh-ft-instock', d.wh_filter_instock);
  sid('wh-recent-label', d.wh_recent_moves);
  sid('wh-in-sheet-title',  d.wh_in_sheet_title);
  sid('wh-out-sheet-title', d.wh_out_sheet_title);
  sid('wh-in-product-label',  d.wh_product_label);
  sid('wh-out-product-label', d.wh_product_label);
  var whInSearch = document.getElementById('wh-in-search');   if (whInSearch)  whInSearch.placeholder  = d.wh_search_name_code_ph;
  var whOutSearch = document.getElementById('wh-out-search'); if (whOutSearch) whOutSearch.placeholder = d.wh_search_name_code_ph;
  sid('wh-in-qty-label',  d.wh_qty_label);
  sid('wh-out-qty-label', d.wh_qty_label);
  sid('wh-in-note-label',  d.wh_note_label);
  sid('wh-out-note-label', d.wh_note_label);
  var whInNote = document.getElementById('wh-in-note');   if (whInNote)  whInNote.placeholder  = d.wh_in_note_ph;
  var whOutNote = document.getElementById('wh-out-note'); if (whOutNote) whOutNote.placeholder = d.wh_out_note_ph;
  sid('wh-in-save-label',  d.wh_in_save_btn);
  sid('wh-out-save-label', d.wh_out_save_btn);
  // Ombor sahifasi hozir ochiq bo'lsa, ro'yxat/tarixni yangi tilda qayta chizamiz
  if (typeof whAllProducts !== 'undefined' && whAllProducts.length && document.getElementById('page-warehouse') && document.getElementById('page-warehouse').classList.contains('active')) {
    if (typeof applyWhFilter === 'function') applyWhFilter();
  }

  // theme label — dark/light
  var tl = document.getElementById('theme-label');
  if (tl) tl.textContent = (getTheme() === 'dark') ? d.settings_theme_dark : d.settings_theme_label;

  // "Yuklanmoqda..." kabi boshlang'ich (hali ma'lumot kelmagan) holatlarni
  // umumiy tarzda tarjima qilamiz — har biriga alohida id qo'yish shart emas.
  // Ikkala tildagi variantni ham tekshiramiz, shunda til bir necha marta
  // almashtirilganda ham to'g'ri ishlaydi.
  var loadingVariants = ["Yuklanmoqda...", 'Загрузка...'];
  document.querySelectorAll('div, span').forEach(function(elx) {
    if (elx.children.length === 0 && loadingVariants.indexOf(elx.textContent) >= 0) {
      elx.textContent = d.loading;
    }
  });
}

function setNavLabel(id, text) {
  var el = document.getElementById(id);
  if (!el) return;
  var lbl = el.querySelector('.nav-label');
  if (lbl) lbl.textContent = text;
}

function setSidebarItem(id, text) {
  var el = document.getElementById(id);
  if (!el) return;
  var nodes = el.childNodes;
  for (var i = nodes.length - 1; i >= 0; i--) {
    if (nodes[i].nodeType === 3 && nodes[i].textContent.trim()) {
      nodes[i].textContent = '\n        ' + text + '\n      ';
      return;
    }
  }
}

function setStatCard(valueId, label, trend) {
  var valEl = document.getElementById(valueId);
  if (!valEl) return;
  var card = valEl.closest('.stat-card');
  if (!card) return;
  var lbl = card.querySelector('.stat-label');
  var trd = card.querySelector('.stat-trend');
  if (lbl) lbl.textContent = label;
  if (trd) trd.textContent = trend;
}

function applySheet(sheetId, titleSel, text) {
  var sh = document.getElementById(sheetId);
  if (!sh) return;
  var el = sh.querySelector(titleSel);
  if (el) el.textContent = text;
}

function applySheetLabel(sheetId, index, text) {
  var sh = document.getElementById(sheetId);
  if (!sh) return;
  var labels = sh.querySelectorAll('.form-label');
  if (labels[index]) labels[index].textContent = text;
}

function applySheetBtnText(sheetId, btnSel, text) {
  var sh = document.getElementById(sheetId);
  if (!sh) return;
  var btn = sh.querySelector(btnSel);
  if (!btn) return;
  var nodes = btn.childNodes;
  for (var i = nodes.length - 1; i >= 0; i--) {
    if (nodes[i].nodeType === 3 && nodes[i].textContent.trim()) {
      nodes[i].textContent = ' ' + text;
      return;
    }
  }
  btn.appendChild(document.createTextNode(' ' + text));
}

