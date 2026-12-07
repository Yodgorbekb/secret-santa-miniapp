(() => {
  'use strict';

  const dictionaries = {
    uz: {
      season: 'Yangi yil mavsumi', heroEyebrow: '✦ SIRLI SOVG‘A ALMASHUVI',
      heroTitle: 'Yangi yilning<br><span class="gradient-text">kichik mo‘jizasi.</span>',
      heroDescription: 'Do‘stlaringiz bilan Secret Santa tashkil qiling. Raqam tanlang, sirni saqlang va kimnidir xursand qiling. 🎁',
      privateDraw: '🔒 Maxfiy taqsimot', geminiIdeas: '✨ Gemini sovg‘a g‘oyalari',
      createGroup: 'Yangi guruh yaratish', createGroupHint: 'Leader bo‘ling va do‘stlaringizni taklif qiling.',
      groupName: 'Guruh nomi', groupNamePlaceholder: 'Masalan: AKHU Christmas 2026', giftBudget: 'Sovg‘a budjeti', currency: 'Valyuta',
      drawOpenAt: 'Raqam tanlashni boshlash', scheduleHint: 'Raqamlar faqat leader Boshlash tugmasini bosgandan keyin ochiladi.',
      yourAge: 'Yoshingiz', agePlaceholder: 'Masalan, 20', optional: '(ixtiyoriy)', yourInterests: 'Qiziqishlaringiz', interestsPlaceholder: 'Kitob, texnologiya...',
      createGroupButton: 'Guruh yaratish', joinByInvite: 'Taklif orqali qo‘shilish', joinByInviteHint: 'Do‘stingiz yuborgan guruh kodini kiriting.',
      inviteCode: 'Taklif kodi', inviteCodePlaceholder: 'MASALAN: X7K9P2A', findGroup: 'Guruhni topish', howItWorks: 'Qanday ishlaydi?',
      myGroupsTitle: 'Mening guruhlarim', myGroupsHint: 'Mini App’ni qayta ochganingizda faol guruhlaringiz shu yerda ko‘rinadi.',
      participantRole: 'Ishtirokchi',
      stepJoin: 'Guruhga qo‘shiling', stepPick: 'Maxfiy raqam tanlang', stepGift: 'Sovg‘a tayyorlang 🎁',
      languagePicker: 'Tilni tanlang', localTestMode: 'Local test mode', localTestHint: 'Telegram’siz tekshirish uchun. Faqat DEV_AUTH_ENABLED=true bo‘lganda.',
      testUserId: 'Test foydalanuvchi ID', testUserName: 'Test foydalanuvchi nomi', switchTestUser: 'Test userni almashtirish',
      homeBack: '← Bosh sahifa', backToGroup: '← Guruhga qaytish', restoreEyebrow: 'GURUHGA ULANISH', restoreTitle: 'Guruhingizni qayta yuklayapmiz', restoreDescription: 'Guruh a’zoligingiz serverdan tekshirilmoqda. Bu guruhdan chiqdingiz degani emas.', retryRestore: 'Qayta urinish', restoreFailed: 'Guruh ma’lumotlarini yuklab bo‘lmadi.', youAreInvited: 'SIZNI TAKLIF QILISHDI', participate: 'Ishtirok etish',
      participateHint: 'Sovg‘a tavsiyalari uchun quyidagilarni kiriting.', interestsQuestion: 'Nimalarga qiziqasiz?',
      privacyHint: 'Bu ma’lumotlar faqat sovg‘a tavsiyasini moslashtirish uchun ishlatiladi.', joinGroupButton: '🎄 Guruhga qo‘shilish',
      eventSubline: 'Bir-biringizga quvonch ulashing.', days: 'KUN', hours: 'SOAT', minutes: 'DAQIQA', seconds: 'SONIYA',
      pickYourNumber: 'O‘z raqamingizni tanlang', numberPickedOnce: 'Har bir raqam faqat bir marta tanlanadi',
      yourSecretAssignment: 'SIZNING MAXFIY TOPSHIRIG‘INGIZ', youGiveGift: 'Siz sovg‘a berasiz...', yourRecipient: 'Sizga tushgan inson',
      keepSecret: '🤫 Bu sirni saqlang. Boshqa ishtirokchilarning natijalari maxfiy.',
      geminiAssistant: 'Gemini sovg‘a yordamchisi', giftIdeasHint: 'Budjet va qiziqishlarga mos g‘oyalar.',
      extraWishes: 'Qo‘shimcha istaklar', giftNotesPlaceholder: 'Masalan: foydali, ixcham sovg‘a bo‘lsin',
      getGiftIdeas: '✧ Sovg‘a g‘oyalarini olish', ideasDisclaimer: 'Tavsiyalar yordamchi sifatida beriladi. Yakuniy tanlovni o‘zingiz qiling.',
      inviteFriends: 'Do‘stlarni taklif qiling', twoPeopleNeeded: 'Kamida 2 kishi kerak.', groupCode: 'GURUH KODI',
      copyInvite: '🔗 Taklif havolasini nusxalash', shareInvite: 'Havolani ulashish ↗', participants: 'Ishtirokchilar',
      peopleInGroup: 'ta odam guruhda', participantPrivacy: 'Ismlar ko‘rinadi, lekin kim kimga sovg‘a berishi faqat o‘sha odamga ochiladi.',
      footerMagic: '🎄 Yangi yil mo‘jizasi uchun yaratildi.', profileTitle: 'Profil', currentGroup: 'Joriy guruh',
      leaveGroup: 'Guruhdan chiqish', leaveConfirmQuestion: 'Ishonchingiz komilmi? Guruhdan chiqishni tasdiqlaysizmi?',
      stayInGroup: 'Yo‘q, qolaman', yesLeave: 'Ha, chiqaman', leaveNote: 'Chiqishdan oldin tasdiqlash so‘raladi.', save: 'Saqlash', leaderScheduleEdit: 'Leader: raqam tanlashni boshqarish', joinClosed: 'Bu guruhga qo‘shilish yopilgan yoki raqamlar tanlab bo‘lingan.', chooseNewTime: 'Leader tanlovni qo‘lda boshlashi kerak.', numberSaved: 'Raqam saqlandi. Boshqalar ham tanlashini kuting.', drawReady: 'Barcha ishtirokchilar tanladi! Natijangizni ochishingiz mumkin.', profileButtonAria: 'Profil', close: 'Yopish', shareInviteTitle: 'Secret Santa taklifi', shareInviteText: '{title} guruhiga qo‘shiling 🎄', telegramUserFallback: 'Telegram foydalanuvchisi',
      noUsername: 'Username yo‘q', pending: 'Kutilmoqda', pickingOpen: 'Tanlov ochiq', completed: 'Yakunlandi',
      selected: '✓ Tanladi', waiting: 'Kutyapti', leaderLabel: 'Leader',
      phaseNeedPerson: 'Yana bir ishtirokchi kerak', phaseNeedPersonDesc: 'Raqam tanlash uchun kamida 2 kishi guruhga qo‘shilishi kerak.',
      phasePickTitle: 'Sizning raqamingiz qaysi?', phasePickDesc: 'Bo‘sh raqamlardan bittasini tanlang. Tanlovingiz maxfiy saqlanadi.',
      phasePickedTitle: 'Tanlovingiz saqlandi', phasePickedDesc: 'Boshqa ishtirokchilar ham raqam tanlashini kuting.',
      phaseCompleteTitle: 'Maxfiy taqsimot tayyor!', phaseCompleteDesc: 'Quyidagi ism sizning shaxsiy sahifangizda ko‘rinadi. Uni sir saqlang.',
      myNumber: 'Siz {number}-raqamni tanladingiz', myNumberHint: 'Hamma tanlov qilgach, sovg‘a oluvchingiz maxfiy tarzda aniqlanadi.',
      giftLoadingButton: '✧ G‘oyalar tayyorlanmoqda...', giftLoading: 'Sizning sovg‘a oluvchingiz uchun mos g‘oyalar tayyorlanmoqda...',
      getMoreIdeas: '✧ Yana sovg‘a g‘oyalarini olish', creating: 'Yaratilmoqda...', groupCreated: 'Secret Santa guruhi yaratildi!',
      joinedSuccess: 'Guruhga muvaffaqiyatli qo‘shildingiz!', scheduleUpdated: 'Tanlov sozlamalari yangilandi.',
      inviteCopied: 'Taklif havolasi nusxalandi.', chooseSchedule: 'Raqam tanlash vaqt belgilanmaydi; leader uni qo‘lda boshlaydi.', invalidDate: 'Sana noto‘g‘ri.',
      enterInvite: 'Taklif kodini kiriting.', leftGroupToast: 'Siz guruhdan chiqdingiz.',
      leaderTransferToast: 'Guruhdan chiqdingiz. Leaderlik boshqa ishtirokchiga o‘tkazildi.',
      eventRemovedToast: 'Siz guruhdan chiqdingiz. Guruhda boshqa ishtirokchi qolmagani uchun guruh yopildi.',
      geminiFallback: 'Gemini hozircha javob bermadi. Zaxira sovg‘a tavsiyalari ko‘rsatildi.',
      testUserChanged: 'Test foydalanuvchi: {name}', notJoinedTest: 'Bu test foydalanuvchisi hali guruhga qo‘shilmagan.',
      copyFailed: 'Havolani nusxalash amalga oshmadi.', apiMemberOnly: 'Bu guruh a’zosi emassiz. Avval taklif orqali qo‘shiling.',
      apiLeaveLocked: 'Raqam tanlash boshlangan. Maxfiy taqsimot buzilmasligi uchun hozir guruhdan chiqib bo‘lmaydi.',
      apiNotMember: 'Siz bu guruh a’zosi emassiz.', apiNotFound: 'Secret Santa guruhi topilmadi.',
      apiSelectionStarted: 'Raqam tanlash boshlangan. Endi yangi ishtirokchi qo‘shib bo‘lmaydi.',
      apiCompleted: 'Bu Secret Santa allaqachon yakunlangan.', apiNotOpen: 'Raqam tanlash hali ochilmagan yoki allaqachon yakunlangan.',
      apiAlreadyPicked: 'Siz raqamni tanlab bo‘lgansiz.', apiNumberTaken: 'Bu raqamni boshqa ishtirokchi tanlab bo‘lgan.',
      apiInvalidNumber: 'Bu raqam mavjud emas.', genericError: 'Server xatosi ({status})', pickNumberAria: '{number}-raqam',
      phaseUpcomingTitle: 'Leader boshlashini kuting', phaseUpcomingDesc: 'Raqamlar faqat leader “Boshlash” tugmasini bosgandan keyin ochiladi.',
      leaderStartHint: 'Ishtirokchilar tayyor. Tanlovni istalgan payt boshlashingiz mumkin.',
      needMoreBeforeStart: 'Boshlash uchun kamida 2 ishtirokchi kerak. Taklif havolasini ulashing.',
      waitingLeaderStart: 'Raqam tanlovi hali ochilmagan. Guruh leaderi boshlashini kuting.',
      startNumberSelection: '🎲 Raqam tanlashni boshlash', startingSelection: 'Boshlanmoqda...',
      selectionStartedToast: 'Raqam tanlash ochildi!', apiNeedTwoToStart: 'Boshlash uchun kamida 2 ishtirokchi kerak.',
      apiLeaderOnlyStart: 'Raqam tanlashni faqat leader boshlashi mumkin.',
    },
    en: {
      season: 'Holiday season', heroEyebrow: '✦ SECRET GIFT EXCHANGE',
      heroTitle: 'A little<br><span class="gradient-text">New Year magic.</span>',
      heroDescription: 'Organize Secret Santa with your friends. Pick a number, keep it secret, and make someone happy. 🎁',
      privateDraw: '🔒 Private draw', geminiIdeas: '✨ Gemini gift ideas', createGroup: 'Create a new group',
      createGroupHint: 'Be the leader and invite your friends.', groupName: 'Group name', groupNamePlaceholder: 'Example: AKHU Christmas 2026',
      giftBudget: 'Gift budget', currency: 'Currency', drawOpenAt: 'Start number selection',
      scheduleHint: 'Numbers unlock only when the leader presses Start.',
      yourAge: 'Your age', agePlaceholder: 'For example, 20', optional: '(optional)', yourInterests: 'Your interests', interestsPlaceholder: 'Books, technology...',
      createGroupButton: 'Create group', joinByInvite: 'Join with an invite', joinByInviteHint: 'Enter the group code sent by your friend.',
      inviteCode: 'Invite code', inviteCodePlaceholder: 'FOR EXAMPLE: X7K9P2A', findGroup: 'Find group', howItWorks: 'How it works',
      myGroupsTitle: 'My groups', myGroupsHint: 'Your active groups will appear here when you reopen the Mini App.',
      participantRole: 'Participant',
      stepJoin: 'Join the group', stepPick: 'Pick a secret number', stepGift: 'Prepare a gift 🎁', languagePicker: 'Choose language', localTestMode: 'Local test mode',
      localTestHint: 'For testing without Telegram. Only when DEV_AUTH_ENABLED=true.', testUserId: 'Test user ID',
      testUserName: 'Test user name', switchTestUser: 'Switch test user', homeBack: '← Home', backToGroup: '← Back to group', restoreEyebrow: 'GROUP CONNECTION', restoreTitle: 'Restoring your group', restoreDescription: 'We could not load your membership from the server. This does not mean you left the group.', retryRestore: 'Try again', restoreFailed: 'Could not load group information.', youAreInvited: 'YOU ARE INVITED',
      participate: 'Join the exchange', participateHint: 'Add these details to personalize gift suggestions.',
      interestsQuestion: 'What are your interests?', privacyHint: 'This information is only used to personalize gift suggestions.',
      joinGroupButton: '🎄 Join group', eventSubline: 'Share a little joy with each other.', days: 'DAYS', hours: 'HOURS', minutes: 'MINUTES', seconds: 'SECONDS',
      pickYourNumber: 'Choose your number', numberPickedOnce: 'Each number can only be picked once',
      yourSecretAssignment: 'YOUR SECRET ASSIGNMENT', youGiveGift: 'You are giving a gift to...', yourRecipient: 'Your recipient',
      keepSecret: '🤫 Keep this secret. Other participants’ results are private.', geminiAssistant: 'Gemini gift assistant',
      giftIdeasHint: 'Ideas based on budget and interests.', extraWishes: 'Additional wishes', giftNotesPlaceholder: 'Example: something useful and compact',
      getGiftIdeas: '✧ Get gift ideas', ideasDisclaimer: 'Suggestions are a helpful guide. Make the final choice yourself.',
      inviteFriends: 'Invite friends', twoPeopleNeeded: 'At least 2 people are required.', groupCode: 'GROUP CODE',
      copyInvite: '🔗 Copy invite link', shareInvite: 'Share link ↗', participants: 'Participants', peopleInGroup: 'people in the group',
      participantPrivacy: 'Names are visible, but each person can only see who they need to gift.',
      footerMagic: '🎄 Made for a little more holiday magic.', profileTitle: 'Profile', currentGroup: 'Current group',
      leaveGroup: 'Leave group', leaveConfirmQuestion: 'Are you sure you want to leave this group?', stayInGroup: 'No, stay',
      yesLeave: 'Yes, leave', leaveNote: 'You will be asked to confirm before leaving.', save: 'Save', leaderScheduleEdit: 'Leader: manage number selection', joinClosed: 'Joining this group is closed or number selection has already started.', chooseNewTime: 'The leader must start selection manually.', numberSaved: 'Your number is saved. Wait for the others to choose.', drawReady: 'Everyone has picked! You can now view your result.', profileButtonAria: 'Profile', close: 'Close', shareInviteTitle: 'Secret Santa invitation', shareInviteText: 'Join the {title} group 🎄', telegramUserFallback: 'Telegram user', noUsername: 'No username',
      pending: 'Waiting', pickingOpen: 'Picking open', completed: 'Completed', selected: '✓ Picked', waiting: 'Waiting', leaderLabel: 'Leader',
      phaseNeedPerson: 'One more participant needed', phaseNeedPersonDesc: 'At least 2 people must join before number selection.',
      phasePickTitle: 'Which number is yours?', phasePickDesc: 'Choose one of the available numbers. Your choice stays private.',
      phasePickedTitle: 'Your choice is saved', phasePickedDesc: 'Wait for the other participants to choose their numbers.',
      phaseCompleteTitle: 'The secret draw is ready!', phaseCompleteDesc: 'Your recipient is shown below on your private page. Keep it secret.',
      myNumber: 'You picked number {number}', myNumberHint: 'Your recipient will be assigned privately when everyone has picked.',
      giftLoadingButton: '✧ Preparing ideas...', giftLoading: 'Preparing gift ideas for your recipient...', getMoreIdeas: '✧ Get more gift ideas',
      creating: 'Creating...', groupCreated: 'Secret Santa group created!', joinedSuccess: 'You joined the group successfully!', scheduleUpdated: 'Selection settings updated.',
      inviteCopied: 'Invite link copied.', chooseSchedule: 'No time is scheduled; the leader starts it manually.', invalidDate: 'Invalid date.', enterInvite: 'Enter an invite code.',
      leftGroupToast: 'You left the group.', leaderTransferToast: 'You left the group. Leadership was transferred to another participant.',
      eventRemovedToast: 'You left the group. It was closed because no participants remain.',
      geminiFallback: 'Gemini is unavailable right now. Built-in gift suggestions are shown instead.', testUserChanged: 'Test user: {name}',
      notJoinedTest: 'This test user has not joined the group yet.', copyFailed: 'Could not copy the invite link.',
      apiMemberOnly: 'You are not a member of this group. Join using an invite first.',
      apiLeaveLocked: 'Number selection has started. You cannot leave now without disrupting the secret draw.',
      apiNotMember: 'You are not a member of this group.', apiNotFound: 'Secret Santa group not found.',
      apiSelectionStarted: 'Number selection has started. New participants can no longer join.',
      apiCompleted: 'This Secret Santa event has already ended.', apiNotOpen: 'Number selection is not open yet or has already ended.',
      apiAlreadyPicked: 'You have already picked a number.', apiNumberTaken: 'Another participant has already picked this number.',
      apiInvalidNumber: 'This number is not available.', genericError: 'Server error ({status})', pickNumberAria: 'Number {number}',
      phaseUpcomingTitle: 'Waiting for the leader to start', phaseUpcomingDesc: 'Numbers unlock only after the leader presses Start.',
      leaderStartHint: 'Participants are ready. You can start the number selection whenever you are ready.',
      needMoreBeforeStart: 'At least 2 participants are required. Share the invite link with your friends.',
      waitingLeaderStart: 'Number selection is not open yet. Wait for the group leader to start it.',
      startNumberSelection: '🎲 Start number selection', startingSelection: 'Starting...',
      selectionStartedToast: 'Number selection is now open!', apiNeedTwoToStart: 'At least 2 participants are required to start.',
      apiLeaderOnlyStart: 'Only the leader can start number selection.',
    },
    ru: {
      season: 'Новогодний сезон', heroEyebrow: '✦ ТАЙНЫЙ ОБМЕН ПОДАРКАМИ',
      heroTitle: 'Немного<br><span class="gradient-text">новогоднего волшебства.</span>',
      heroDescription: 'Организуйте Тайного Санту с друзьями. Выберите номер, сохраните тайну и порадуйте кого-нибудь. 🎁',
      privateDraw: '🔒 Тайное распределение', geminiIdeas: '✨ Идеи подарков Gemini', createGroup: 'Создать новую группу',
      createGroupHint: 'Станьте лидером и пригласите друзей.', groupName: 'Название группы', groupNamePlaceholder: 'Например: AKHU Christmas 2026',
      giftBudget: 'Бюджет подарка', currency: 'Валюта', drawOpenAt: 'Начать выбор номеров',
      scheduleHint: 'Номера откроются, только когда лидер нажмёт «Начать».',
      yourAge: 'Ваш возраст', agePlaceholder: 'Например, 20', optional: '(необязательно)', yourInterests: 'Ваши интересы', interestsPlaceholder: 'Книги, технологии...',
      createGroupButton: 'Создать группу', joinByInvite: 'Вступить по приглашению', joinByInviteHint: 'Введите код группы, который отправил друг.',
      inviteCode: 'Код приглашения', inviteCodePlaceholder: 'НАПРИМЕР: X7K9P2A', findGroup: 'Найти группу', howItWorks: 'Как это работает',
      myGroupsTitle: 'Мои группы', myGroupsHint: 'Ваши активные группы будут здесь при повторном открытии Mini App.',
      participantRole: 'Участник',
      stepJoin: 'Вступите в группу', stepPick: 'Выберите тайный номер', stepGift: 'Подготовьте подарок 🎁',
      languagePicker: 'Выбрать язык', localTestMode: 'Локальный режим тестирования', localTestHint: 'Для проверки без Telegram. Только при DEV_AUTH_ENABLED=true.',
      testUserId: 'ID тестового пользователя', testUserName: 'Имя тестового пользователя', switchTestUser: 'Сменить тестового пользователя',
      homeBack: '← На главную', backToGroup: '← Вернуться в группу', restoreEyebrow: 'ПОДКЛЮЧЕНИЕ К ГРУППЕ', restoreTitle: 'Восстанавливаем вашу группу', restoreDescription: 'Не удалось загрузить членство с сервера. Это не означает, что вы вышли из группы.', retryRestore: 'Повторить', restoreFailed: 'Не удалось загрузить данные группы.', youAreInvited: 'ВАС ПРИГЛАСИЛИ', participate: 'Участвовать',
      participateHint: 'Укажите данные для персональных идей подарков.', interestsQuestion: 'Чем вы интересуетесь?',
      privacyHint: 'Эти данные используются только для подбора идей подарков.', joinGroupButton: '🎄 Вступить в группу',
      eventSubline: 'Делитесь радостью друг с другом.', days: 'ДНИ', hours: 'ЧАСЫ', minutes: 'МИНУТЫ', seconds: 'СЕКУНДЫ',
      pickYourNumber: 'Выберите свой номер', numberPickedOnce: 'Каждый номер можно выбрать только один раз',
      yourSecretAssignment: 'ВАШЕ ТАЙНОЕ ЗАДАНИЕ', youGiveGift: 'Вы дарите подарок...', yourRecipient: 'Ваш получатель подарка',
      keepSecret: '🤫 Сохраните это в тайне. Результаты других участников скрыты.',
      geminiAssistant: 'Помощник по подаркам Gemini', giftIdeasHint: 'Идеи с учётом бюджета и интересов.',
      extraWishes: 'Дополнительные пожелания', giftNotesPlaceholder: 'Например: полезный и компактный подарок',
      getGiftIdeas: '✧ Получить идеи подарков', ideasDisclaimer: 'Это рекомендации. Окончательный выбор остаётся за вами.',
      inviteFriends: 'Пригласить друзей', twoPeopleNeeded: 'Нужно минимум 2 человека.', groupCode: 'КОД ГРУППЫ',
      copyInvite: '🔗 Скопировать ссылку', shareInvite: 'Поделиться ссылкой ↗', participants: 'Участники', peopleInGroup: 'человек в группе',
      participantPrivacy: 'Имена видны всем, но каждый видит только своего получателя подарка.',
      footerMagic: '🎄 Создано для новогоднего волшебства.', profileTitle: 'Профиль', currentGroup: 'Текущая группа',
      leaveGroup: 'Покинуть группу', leaveConfirmQuestion: 'Вы уверены, что хотите покинуть эту группу?',
      stayInGroup: 'Нет, остаться', yesLeave: 'Да, выйти', leaveNote: 'Перед выходом потребуется подтверждение.', save: 'Сохранить', leaderScheduleEdit: 'Лидер: управление выбором номеров', joinClosed: 'Вступление в группу закрыто или выбор номеров уже начался.', chooseNewTime: 'Лидер должен вручную начать выбор.', numberSaved: 'Ваш номер сохранён. Дождитесь, пока остальные выберут.', drawReady: 'Все участники выбрали! Теперь можно посмотреть результат.', profileButtonAria: 'Профиль', close: 'Закрыть', shareInviteTitle: 'Приглашение Secret Santa', shareInviteText: 'Присоединяйтесь к группе {title} 🎄', telegramUserFallback: 'Пользователь Telegram', noUsername: 'Нет username',
      pending: 'Ожидание', pickingOpen: 'Выбор открыт', completed: 'Завершено', selected: '✓ Выбрал(а)', waiting: 'Ожидает', leaderLabel: 'Лидер',
      phaseNeedPerson: 'Нужен ещё один участник', phaseNeedPersonDesc: 'Для выбора номеров в группе должно быть минимум 2 человека.',
      phasePickTitle: 'Какой номер ваш?', phasePickDesc: 'Выберите один из свободных номеров. Ваш выбор останется тайным.',
      phasePickedTitle: 'Ваш выбор сохранён', phasePickedDesc: 'Дождитесь, пока остальные участники выберут номера.',
      phaseCompleteTitle: 'Тайное распределение готово!', phaseCompleteDesc: 'Имя получателя видно только на вашей личной странице. Сохраните тайну.',
      myNumber: 'Вы выбрали номер {number}', myNumberHint: 'Получатель подарка будет назначен тайно, когда все выберут номера.',
      giftLoadingButton: '✧ Подбираем идеи...', giftLoading: 'Подбираем идеи подарков для вашего получателя...', getMoreIdeas: '✧ Получить ещё идеи',
      creating: 'Создаём...', groupCreated: 'Группа Secret Santa создана!', joinedSuccess: 'Вы успешно вступили в группу!', scheduleUpdated: 'Настройки выбора обновлены.',
      inviteCopied: 'Ссылка скопирована.', chooseSchedule: 'Время не задаётся; лидер запускает выбор вручную.', invalidDate: 'Неверная дата.', enterInvite: 'Введите код приглашения.',
      leftGroupToast: 'Вы покинули группу.', leaderTransferToast: 'Вы вышли из группы. Лидерство передано другому участнику.',
      eventRemovedToast: 'Вы вышли из группы. Группа закрыта, так как участников больше нет.',
      geminiFallback: 'Gemini сейчас недоступен. Показаны встроенные идеи подарков.', testUserChanged: 'Тестовый пользователь: {name}',
      notJoinedTest: 'Этот тестовый пользователь ещё не вступил в группу.', copyFailed: 'Не удалось скопировать ссылку.',
      apiMemberOnly: 'Вы не состоите в этой группе. Сначала вступите по приглашению.',
      apiLeaveLocked: 'Выбор номеров уже начался. Сейчас выйти нельзя, чтобы не нарушить тайное распределение.',
      apiNotMember: 'Вы не состоите в этой группе.', apiNotFound: 'Группа Secret Santa не найдена.',
      apiSelectionStarted: 'Выбор номеров уже начался. Новые участники больше не могут вступить.',
      apiCompleted: 'Этот Secret Santa уже завершён.', apiNotOpen: 'Выбор номеров ещё не открыт или уже завершён.',
      apiAlreadyPicked: 'Вы уже выбрали номер.', apiNumberTaken: 'Этот номер уже выбрал другой участник.',
      apiInvalidNumber: 'Такого номера нет.', genericError: 'Ошибка сервера ({status})', pickNumberAria: 'Номер {number}',
      phaseUpcomingTitle: 'Ожидайте запуска от лидера', phaseUpcomingDesc: 'Номера откроются только после нажатия лидером кнопки «Начать».',
      leaderStartHint: 'Участники готовы. Вы можете начать выбор номеров в любое время.',
      needMoreBeforeStart: 'Для начала нужно минимум 2 участника. Отправьте друзьям ссылку-приглашение.',
      waitingLeaderStart: 'Выбор номеров ещё не открыт. Дождитесь запуска от лидера группы.',
      startNumberSelection: '🎲 Начать выбор номеров', startingSelection: 'Запуск...',
      selectionStartedToast: 'Выбор номеров открыт!', apiNeedTwoToStart: 'Для начала нужно минимум 2 участника.',
      apiLeaderOnlyStart: 'Начать выбор номеров может только лидер.',
    },
  };

  let currentLanguage = localStorage.getItem('secretSantaLanguage') || 'uz';
  if (!dictionaries[currentLanguage]) currentLanguage = 'uz';

  function t(key, values = {}) {
    let value = dictionaries[currentLanguage][key] ?? dictionaries.uz[key] ?? key;
    Object.entries(values).forEach(([keyName, replacement]) => {
      value = value.replaceAll(`{${keyName}}`, String(replacement));
    });
    return value;
  }

  function apply() {
    const dict = dictionaries[currentLanguage];
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.dataset.i18n;
      if (dict[key] !== undefined) element.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach((element) => {
      const key = element.dataset.i18nHtml;
      if (dict[key] !== undefined) element.innerHTML = dict[key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
      const key = element.dataset.i18nPlaceholder;
      if (dict[key] !== undefined) element.placeholder = dict[key];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
      const key = element.dataset.i18nAria;
      if (dict[key] !== undefined) element.setAttribute('aria-label', dict[key]);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((element) => {
      const key = element.dataset.i18nTitle;
      if (dict[key] !== undefined) element.setAttribute('title', dict[key]);
    });
    document.documentElement.lang = currentLanguage;
    const picker = document.getElementById('languageSelect');
    if (picker) picker.value = currentLanguage;
  }

  function setLanguage(language) {
    currentLanguage = dictionaries[language] ? language : 'uz';
    localStorage.setItem('secretSantaLanguage', currentLanguage);
    apply();
    window.dispatchEvent(new CustomEvent('secret-santa-language-change', { detail: { language: currentLanguage } }));
  }

  window.SecretSantaI18n = { t, apply, setLanguage, getLanguage: () => currentLanguage };
  document.addEventListener('DOMContentLoaded', apply);
})();
