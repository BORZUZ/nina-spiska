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
    sidebar_main: 'ASOSIY', sidebar_data: "MA'LUMOTLAR",
    sidebar_home: 'Bosh sahifa', sidebar_spiska: 'Spiskalar',
    sidebar_customers: 'Mijozlar', sidebar_products: 'Mahsulotlar',
    sidebar_history: 'Tarix', sidebar_stats: 'Statistika', sidebar_settings: 'Sozlamalar',
    spiska_back: 'Orqaga', spiska_customer: 'Mijoz', spiska_phone: 'Telefon',
    spiska_deleting: "O'chirilmoqda...", spiska_deleted: "Spiska muvaffaqiyatli o'chirildi!",
    spiska_delete_err: "O'chirishda xato: ",
    spiska_closed_toast: 'Spiska yakunlandi!', spiska_created_toast: 'Spiska yaratildi',
    customer_empty_title: "Mijoz yo'q", customer_empty_sub: "Mijoz qo'shing",
    customer_credit_sub: "Ortiqcha to'lov qilingan", ft_cust_credit: 'Biz qarzmiz',
    customer_sheet_title: 'Yangi Mijoz', customer_sheet_edit: 'Mijozni Tahrirlash',
    customer_name_label: 'ISM *', customer_name_ph: "To'liq ism",
    customer_phone_label: 'TELEFON', customer_phone_ph: '+998 XX XXX XX XX',
    customer_note_label: 'IZOH', customer_note_ph: "Qo'shimcha ma'lumot",
    customer_save_btn: 'Saqlash', customer_name_err: 'Ism kiriting',
    customer_saved: 'Mijoz saqlandi', customer_deleted: "Mijoz o'chirildi",
    payment_title: "To'lov qabul qilish",
    payment_amount_label: "TO'LOV SUMMASI (SO'M)",
    payment_note_label: 'IZOH (IXTIYORIY)', payment_note_ph: 'Naqd, karta...',
    payment_btn: "To'lovni saqlash", payment_amount_err: "To'lov summasini kiriting",
    payment_saved: "To'lov saqlandi",
    debt_manage_title: 'Qarz boshqaruvi', customer_debt_title: 'Mijozning qarzi', customer_pay_btn: "To'lov olish", customer_delete_btn: "Mijozni o'chirish",
    debt_add_tab: "+ Qarz qo'shish",
    debt_reduce_tab: '− Kamaytirish', debt_zero_tab: '✓ Nolga',
    debt_note_label: 'IZOH (IXTIYORIY)', debt_note_ph: 'Sabab...',
    debt_save_btn: 'Saqlash', debt_add_btn: "Qarz qo'shish",
    debt_saved: 'Qarz yangilandi',
    spiska_debt_sheet_title: "Spiskaga Qarz Qo'shish",
    spiska_debt_amount_label: "QARZ SUMMASI (SO'M)",
    spiska_debt_note_label: 'IZOH (IXTIYORIY)',
    spiska_debt_note_ph: "Masalan: o'tgan oyning qarzi",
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
    cat_other: 'Boshqa', cat_none: 'Kategoriyasiz', customer_credit_full: 'Biz mijozga qarzdormiz', debt_zero_btn: 'Nolga tushirish',
    cat_empty: "Kategoriya yo'q — qo'shish uchun «Qo'shish» tugmasini bosing",
    cat_new_title: 'Yangi Kategoriya', cat_edit_title: 'Kategoriyani Tahrirlash',
    cat_name_err: 'Kategoriya nomini kiriting', cat_saved: 'Kategoriya saqlandi',
    cat_deleted: "Kategoriya o'chirildi", cat_products_count: 'mahsulot',
    cat_delete_title: "Kategoriyani o'chirish", cat_delete_msg: "Kategoriya o'chiriladi. Mahsulotlar «Boshqa» guruhga o'tadi. Davom etasizmi?",
    btn_edit: 'Tahrirlash', btn_delete: "O'chirish",
    settings_add_admin: "Admin qo'shish", settings_list_admins: "Adminlar ro'yxati",
    admin_sheet_title: "Yangi Admin Qo'shish", admin_sheet_edit: 'Adminni Tahrirlash',
    admin_fullname_label: "TO'LIQ ISM *", admin_fullname_ph: 'Ism Familiya',
    admin_username_label: 'USERNAME', admin_username_ph: 'username (@ siz)',
    admin_tg_label: 'TELEGRAM ID *', admin_tg_hint: "/myid buyrug'i orqali oling",
    admin_pass_label: 'PAROL *', admin_pass_ph: 'Kamida 6 belgi',
    admin_save_btn: 'Saqlash', admin_list_title: "Adminlar Ro'yxati",
    toast_error_retry: "Qayta urinib ko'ring", loading: 'Yuklanmoqda...', saving: 'Saqlanmoqda...',
    som: "so'm", pieces: 'dona',
    // PDF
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
    preview_product: 'Mahsulot', preview_qty: 'Dona',
    preview_price: 'Narx', preview_total: 'Jami',
    preview_total_units: 'JAMI DONA', preview_units_label: 'dona mahsulot',
    preview_products_label: 'MAHSULOTLAR',
    preview_prev_debt: 'Oldingi qarz',
    preview_prev_credit: 'Kredit qo\'llanildi',
    preview_grand: "JAMI TO'LASH",
    preview_note_label: 'IZOH',
    preview_back: 'Orqaga',
    copy_success: 'Matn nusxalandi! 📋 Telegramga joylashtiring',

    tg_category: 'Kategoriya',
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
    receipt_img_downloaded: '🖼 Rasm yuklab olindi',
    receipt_text_copied: '📋 Matn nusxalandi',
    debt_no_history: "To'lovlar yo'q",
    debt_empty: "Qarzlar yo'q", debt_empty_sub: "Yangi qarz qo'shing",
    debt_deleted: "Qarz o'chirildi",
    debt_saved: "Qarz saqlandi",
    debt_pay_saved: "To'lov saqlandi",
    debt_closed_toast: "Qarz to'liq yopildi! ✅",
    debt_tg_new: "YANGI QARZ QO'SHILDI",
    debt_tg_pay: "QARZGA TO'LOV QILINDI",
    debt_tg_return: "MAHSULOT QAYTARILDI",
    debt_tg_creditor: "Qarz beruvchi",
    debt_tg_closed: "Qarz to'liq yopildi",
    debt_return_btn: "Qaytarish",
    debt_return_title: "Mahsulot qaytarish",
    debt_return_save_btn: "Qaytarishni saqlash",
    debt_return_saved: "Qaytarish saqlandi",
    debt_return_note_ph: "Masalan: mahsulot qaytdi...",
    ft_stats_month: 'Oy', ft_stats_week: 'Hafta',
    product_code_duplicate_err: '⚠️ "{0}" kodi allaqachon "{1}" mahsulotida mavjud!',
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
    access_req_sent: 'So\'rov yuborildi!',
    access_req_failed: "Yuborilmadi, qayta urinib ko'ring",
    spiska_debt_hint_debt: "💡 Bu mijozning <strong>oldingi qarzi</strong> — bu spiskaga qo'shiladi va jami summa avtomatik hisoblanadi",
    spiska_debt_hint_credit: "🔵 Bu mijozning <strong>mavjud krediti</strong> (biz unga qarzmiz) — shu summani ushbu buyurtmadan ayirib ko'rsatishingiz mumkin, jami to'lov shuncha kamayadi",
    spiska_debt_amount_label_debt: "QARZ SUMMASI (SO'M)",
    spiska_debt_amount_label_credit: "AYRILADIGAN KREDIT SUMMASI (SO'M)",
    spiska_credit_apply_btn: 'Shu kreditni qo\'llash',
    spiska_credit_applied_toast: 'Kredit qo\'llanildi',
    spiska_credit_exceeds_err: "Kredit summasi mahsulotlar summasidan ({0} so'm) katta bo'lishi mumkin emas!",
    spiska_credit_real_exceeds_err: "Mijozning haqiqiy krediti bor-yo'g'i {0} so'm — undan ortiq kredit qo'llab bo'lmaydi!",
    // Sub-tabs
    // Stats filter
    // Chart toggle buttons
    // Overview section
    // Customers section
    // Products section
    // Spiska section
    // Expenses section
    // Our debts section
    // Loading
    // TOUR
    tour_skip: "O'tkazib yuborish",
    tour_next: "Keyingisi →",
    tour_finish: "Boshlash",
    tour_step: "{0} / {1}",
    tour_steps_mobile: [
      { title: "Mijozlar qarzi",    desc: "Hamma mijozning umumiy qarzi. Shu yerdan to'lov olasiz va kimda qancha qarz borligini ko'rasiz." },
      { title: "Yangi spiska",      desc: "Dumaloq tugma hamma sahifada turadi: mijozni tanlab, darrov spiska ochasiz." },
      { title: "Spiskalar",         desc: "Ochiq va yopilgan spiskalar, oylar bo'yicha. Tarix ham shu yerda." },
      { title: "Mijozlar",          desc: "Eng katta qarz tepada. Mijozni bossangiz spiskalari va to'lovlari chiqadi." },
      { title: "Mahsulotlar",       desc: "Narxlar, kodlar, qancha va kimga sotilgani." },
      { title: "Sozlamalar",        desc: "Statistika, til, turkumlar va adminlar shu yerda." },
    ],
    tour_steps_desktop: [
      { title: "Chap menyu",        desc: "Hamma bo'limga shu yerdan o'tasiz." },
      { title: "Mijozlar qarzi",    desc: "Umumiy qarz. Shu yerdan to'lov olasiz va kimda qancha qarz borligini ko'rasiz." },
      { title: "Spiskalar",         desc: "Ochiq va yopilgan spiskalar, oylar bo'yicha." },
      { title: "Statistika",        desc: "Savdo, foyda, eng yaxshi mijozlar va mahsulotlar." },
      { title: "Sozlamalar",        desc: "Til, turkumlar va adminlar shu yerda." },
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
    sidebar_main: 'ГЛАВНОЕ', sidebar_data: 'ДАННЫЕ',
    sidebar_home: 'Главная', sidebar_spiska: 'Списки',
    sidebar_customers: 'Клиенты', sidebar_products: 'Товары',
    sidebar_history: 'История', sidebar_stats: 'Статистика', sidebar_settings: 'Настройки',
    spiska_back: 'Назад', spiska_customer: 'Клиент', spiska_phone: 'Телефон',
    spiska_deleting: 'Удаление...', spiska_deleted: 'Список успешно удалён!',
    spiska_delete_err: 'Ошибка удаления: ',
    spiska_closed_toast: 'Список завершён!', spiska_created_toast: 'Список создан',
    customer_empty_title: 'Нет клиентов', customer_empty_sub: 'Добавьте клиента',
    customer_credit_sub: 'Излишне оплачено', ft_cust_credit: 'Мы должны',
    customer_sheet_title: 'Новый клиент', customer_sheet_edit: 'Редактировать клиента',
    customer_name_label: 'ИМЯ *', customer_name_ph: 'Полное имя',
    customer_phone_label: 'ТЕЛЕФОН', customer_phone_ph: '+998 XX XXX XX XX',
    customer_note_label: 'ПРИМЕЧАНИЕ', customer_note_ph: 'Доп. информация',
    customer_save_btn: 'Сохранить', customer_name_err: 'Введите имя',
    customer_saved: 'Клиент сохранён', customer_deleted: 'Клиент удалён',
    payment_title: 'Принять оплату', payment_amount_label: 'СУММА ОПЛАТЫ (СУМ)',
    payment_note_label: 'ПРИМЕЧАНИЕ (НЕОБЯЗАТЕЛЬНО)', payment_note_ph: 'Наличные, карта...',
    payment_btn: 'Сохранить платёж', payment_amount_err: 'Введите сумму оплаты',
    payment_saved: 'Платёж сохранён',
    debt_manage_title: 'Управление долгом', customer_debt_title: 'Долг клиента', customer_pay_btn: 'Принять оплату', customer_delete_btn: 'Удалить клиента',
    debt_add_tab: '+ Добавить долг',
    debt_reduce_tab: '− Уменьшить', debt_zero_tab: '✓ Обнулить',
    debt_note_label: 'ПРИМЕЧАНИЕ (НЕОБЯЗАТЕЛЬНО)', debt_note_ph: 'Причина...',
    debt_save_btn: 'Сохранить', debt_add_btn: 'Добавить долг',
    debt_saved: 'Долг обновлён',
    spiska_debt_sheet_title: 'Добавить долг в список',
    spiska_debt_amount_label: 'СУММА ДОЛГА (СУМ)',
    spiska_debt_note_label: 'ПРИМЕЧАНИЕ (НЕОБЯЗАТЕЛЬНО)', spiska_debt_note_ph: 'Например: долг прошлого месяца',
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
    cat_other: 'Другое', cat_none: 'Без категории', customer_credit_full: 'Мы должны клиенту', debt_zero_btn: 'Обнулить',
    cat_empty: 'Нет категорий — нажмите «Добавить»',
    cat_new_title: 'Новая категория', cat_edit_title: 'Редактировать категорию',
    cat_name_err: 'Введите название категории', cat_saved: 'Категория сохранена',
    cat_deleted: 'Категория удалена', cat_products_count: 'товаров',
    cat_delete_title: 'Удалить категорию', cat_delete_msg: 'Категория будет удалена. Товары переместятся в «Другое». Продолжить?',
    btn_edit: 'Редактировать', btn_delete: 'Удалить',
    settings_add_admin: 'Добавить администратора', settings_list_admins: 'Список администраторов',
    admin_sheet_title: 'Добавить администратора', admin_sheet_edit: 'Редактировать администратора',
    admin_fullname_label: 'ПОЛНОЕ ИМЯ *', admin_fullname_ph: 'Имя Фамилия',
    admin_username_label: 'USERNAME', admin_username_ph: 'username (без @)',
    admin_tg_label: 'TELEGRAM ID *', admin_tg_hint: 'Получите через команду /myid',
    admin_pass_label: 'ПАРОЛЬ *', admin_pass_ph: 'Минимум 6 символов',
    admin_save_btn: 'Сохранить', admin_list_title: 'Список администраторов',
    toast_error_retry: 'Попробуйте снова', loading: 'Загрузка...', saving: 'Сохранение...',
    som: 'сум', pieces: 'шт.',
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
    preview_product: 'Товар', preview_qty: 'Кол-во',
    preview_price: 'Цена', preview_total: 'Итого',
    preview_total_units: 'ВСЕГО ЕДИНИЦ', preview_units_label: 'ед. товара',
    preview_products_label: 'ТОВАРЫ',
    preview_prev_debt: 'Предыдущий долг',
    preview_prev_credit: 'Кредит применён',
    preview_grand: 'ИТОГО К ОПЛАТЕ',
    preview_note_label: 'ПРИМЕЧАНИЕ',
    preview_back: 'Назад',
    copy_success: 'Текст скопирован! 📋 Вставьте в Telegram',

    tg_category: 'Категория',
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
    receipt_img_downloaded: '🖼 Изображение загружено',
    receipt_text_copied: '📋 Текст скопирован',
    debt_no_history: 'Нет платежей',
    debt_empty: 'Нет долгов', debt_empty_sub: 'Добавьте новый долг',
    debt_deleted: 'Долг удалён',
    debt_saved: 'Долг сохранён',
    debt_pay_saved: 'Платёж сохранён',
    debt_closed_toast: 'Долг полностью погашен! ✅',
    debt_tg_new: 'НОВЫЙ ДОЛГ ДОБАВЛЕН',
    debt_tg_pay: 'ПЛАТЁЖ ПО ДОЛГУ',
    debt_tg_return: 'ТОВАР ВОЗВРАЩЁН',
    debt_tg_creditor: 'Кредитор',
    debt_tg_closed: 'Долг полностью погашен',
    debt_return_btn: 'Возврат',
    debt_return_title: 'Возврат товара',
    debt_return_save_btn: 'Сохранить возврат',
    debt_return_saved: 'Возврат сохранён',
    debt_return_note_ph: 'Напр: товар возвращён...',
    ft_stats_month: 'Месяц', ft_stats_week: 'Неделя',
    product_code_duplicate_err: '⚠️ Код "{0}" уже используется товаром "{1}"!',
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
    access_req_sent: 'Запрос отправлен!',
    access_req_failed: 'Не отправлено, попробуйте снова',
    spiska_debt_hint_debt: '💡 Это <strong>предыдущий долг</strong> клиента — добавляется в список, итог рассчитывается автоматически',
    spiska_debt_hint_credit: '🔵 Это <strong>текущий кредит</strong> клиента (мы должны ему) — можно вычесть эту сумму из данного заказа, итоговая оплата уменьшится на неё',
    spiska_debt_amount_label_debt: 'СУММА ДОЛГА (СУМ)',
    spiska_debt_amount_label_credit: 'СУММА ВЫЧИТАЕМОГО КРЕДИТА (СУМ)',
    spiska_credit_apply_btn: 'Применить этот кредит',
    spiska_credit_applied_toast: 'Кредит применён',
    spiska_credit_exceeds_err: 'Сумма кредита не может превышать сумму товаров ({0} сум)!',
    spiska_credit_real_exceeds_err: 'У клиента реальный кредит всего {0} сум — нельзя применить больше!',
    // Sub-tabs
    // Stats filter
    // Chart toggle buttons
    // Overview section
    // Customers section
    // Products section
    // Spiska section
    // Expenses section
    // Our debts section
    // Loading
    tour_skip: 'Пропустить',
    tour_next: 'Далее →',
    tour_finish: 'Начать',
    tour_step: '{0} / {1}',
    tour_steps_mobile: [
      { title: 'Долг клиентов',     desc: 'Общий долг всех клиентов. Здесь можно принять оплату и посмотреть, кто сколько должен.' },
      { title: 'Новый список',      desc: 'Круглая кнопка есть на каждой странице: выберите клиента и сразу откройте список.' },
      { title: 'Списки',            desc: 'Открытые и закрытые списки по месяцам. История тоже здесь.' },
      { title: 'Клиенты',           desc: 'Самый большой долг сверху. Нажмите на клиента, чтобы увидеть списки и оплаты.' },
      { title: 'Товары',            desc: 'Цены, коды, сколько и кому продано.' },
      { title: 'Настройки',         desc: 'Статистика, язык, категории и админы.' },
    ],
    tour_steps_desktop: [
      { title: 'Меню слева',        desc: 'Отсюда можно перейти в любой раздел.' },
      { title: 'Долг клиентов',     desc: 'Общий долг. Здесь можно принять оплату и посмотреть, кто сколько должен.' },
      { title: 'Списки',            desc: 'Открытые и закрытые списки по месяцам.' },
      { title: 'Статистика',        desc: 'Продажи, прибыль, лучшие клиенты и товары.' },
      { title: 'Настройки',         desc: 'Язык, категории и админы.' },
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
  Korinish.til();
}

// Oynalardagi o'zgarmas yozuvlar: index.html da o'zbekcha turadi, ruschasi shu yerdan olinadi
var OYNA_RU = {
  'Bekor': 'Отмена', 'Saqlash': 'Сохранить', 'Tasdiqlash': 'Подтвердить', 'IZOH (IXTIYORIY)': 'ЗАМЕТКА (НЕОБЯЗАТЕЛЬНО)',
  'Spiskaga Qarz Qo\'shish': 'Добавить долг в список', '💡 Bu mijozning': '💡 Это', 'oldingi qarzi': 'прежний долг', "— bu spiskaga qo'shiladi va jami summa avtomatik hisoblanadi": 'клиента: он добавится к списку, а итог посчитается сам',
  "QARZ SUMMASI (SO'M)": 'СУММА ДОЛГА (СУМ)', 'Qarzni olib tashlash': 'Убрать долг', "QO'SHILAYOTGAN SUMMA (SO'M)": 'ДОБАВЛЯЕМАЯ СУММА (СУМ)',
  'EGA PAROLI (TASDIQLASH UCHUN) *': 'ПАРОЛЬ ВЛАДЕЛЬЦА (ДЛЯ ПОДТВЕРЖДЕНИЯ) *', 'EGA PAROLI *': 'ПАРОЛЬ ВЛАДЕЛЬЦА *', 'Yordamchi': 'Помощник', 'YANGI TOKEN (BotFather bergan)': 'НОВЫЙ ТОКЕН (от BotFather)', 'Saqlash va ulash': 'Сохранить и подключить',
  "To'lov cheki": 'Чек об оплате', "To'lov qabul qilindi": 'Оплата принята', 'Qoldiq qarz': 'Остаток долга', 'Mijoz': 'Клиент', 'Telefon': 'Телефон', 'Sana': 'Дата', 'Izoh': 'Заметка', 'Rasm nusxa': 'Картинкой', 'Matn nusxa': 'Текстом',
  "Xavfsizlik uchun: admin qo'shish/tahrirlash faqat ega paroli bilan tasdiqlanadi": 'Для безопасности: добавление и изменение админа подтверждается паролем владельца', 'Ushbu kategoriyaga tegishli mahsulotlarni belgilang': 'Отметьте товары этой категории',
  'Telegram bot tokeni': 'Ключ Telegram-бота', 'Kategoriyalar': 'Категории', "Qo'shish": 'Добавить', 'EMOJI': 'ЭМОДЗИ', 'Bitta emoji tanlang': 'Выберите один эмодзи', 'NOMI *': 'НАЗВАНИЕ *', 'TARTIB RAQAMI': 'ПОРЯДКОВЫЙ НОМЕР', 'MAHSULOTLARNI BIRIKTIRISH': 'ПРИВЯЗАТЬ ТОВАРЫ'
};
var oynaMatni = null;
function oynalarTili() {
  if (!oynaMatni) {
    oynaMatni = [];
    for (var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n; (n = w.nextNode());) { var k = n.data.trim(); if (OYNA_RU[k] && n.parentElement.closest('.sheet')) oynaMatni.push([n, k]); }
  }
  // Kod o'zgartirgan yozuvga tegilmaydi
  oynaMatni.forEach(function(x) { var hz = x[0].data.trim(); if (hz === x[1] || hz === OYNA_RU[x[1]]) x[0].data = x[0].data.replace(hz, getLang() === 'ru' ? OYNA_RU[x[1]] : x[1]); });
}

function applyLang() {
  var d = LANGS[getLang()] || LANGS['uz_latin'];

  Korinish.menyu();
  oynalarTili();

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
  setSidebarItem('snav-expenses', L('Xarajatlar', 'Расходы'));
  setSidebarItem('snav-settings', d.sidebar_settings);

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
  applySheetLabel('product-sheet', 0, L('Turkumi', 'Категория'));
  applySheetLabel('product-sheet', 1, d.product_name_label);
  applySheetLabel('product-sheet', 2, d.product_code_label);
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
  if (dmT) dmT.textContent = d.debt_manage_title;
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

  function sid(id, text) { var e = document.getElementById(id); if (e) e.textContent = text; }

  // === EXPENSES PAGE ===

  // === OUR-DEBTS ===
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

