(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const tg = window.Telegram?.WebApp;
  const i18n = window.SecretSantaI18n;
  const t = (key, values = {}) => i18n?.t(key, values) || key;
  const state = {
    config: { dev_mode: false },
    activeCode: null,
    event: null,
    invite: null,
    pollTimer: null,
    toastTimer: null,
    countdownTimer: null,
    devUserId: '10001',
    devUserName: 'Tester One',
  };

  function showView(viewId) {
    ['homeView', 'joinView', 'eventView'].forEach((id) => $(id).classList.toggle('hidden', id !== viewId));
    $('profileButton').classList.toggle('hidden', viewId !== 'eventView' || !state.event);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toast(message, isError = false) {
    const node = $('toast');
    node.textContent = message;
    node.style.background = isError ? '#ffe8e8' : '#e8f6ed';
    node.style.color = isError ? '#6b2028' : '#173e31';
    node.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => node.classList.remove('show'), 2800);
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[char]);
  }

  function authHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (tg?.initData) {
      headers['X-Telegram-Init-Data'] = tg.initData;
    } else if (state.config.dev_mode) {
      headers['X-Dev-User-ID'] = state.devUserId;
      headers['X-Dev-User-Name'] = state.devUserName;
    }
    return headers;
  }

  function localizeApiError(message, status) {
    const errors = {
      "Bu guruh a'zosi emassiz. Avval taklif orqali qo'shiling.": 'apiMemberOnly',
      "Bu guruh a'zosi emassiz.": 'apiMemberOnly',
      "Siz bu guruh a'zosi emassiz.": 'apiNotMember',
      "Raqam tanlash boshlangan. Maxfiy taqsimot buzilmasligi uchun hozir guruhdan chiqib bo'lmaydi.": 'apiLeaveLocked',
      'Secret Santa guruhi topilmadi.': 'apiNotFound',
      "Raqam tanlash boshlangan. Endi yangi ishtirokchi qo'shib bo'lmaydi.": 'apiSelectionStarted',
      'Bu Secret Santa allaqachon yakunlangan.': 'apiCompleted',
      'Raqam tanlash hali ochilmagan yoki allaqachon yakunlangan.': 'apiNotOpen',
      "Siz raqamni tanlab bo'lgansiz.": 'apiAlreadyPicked',
      "Bu raqamni boshqa ishtirokchi tanlab bo'lgan.": 'apiNumberTaken',
      'Bu raqam mavjud emas.': 'apiInvalidNumber',
    };
    return errors[message] ? t(errors[message]) : t('genericError', { status });
  }

  async function api(path, options = {}) {
    const response = await fetch(path, {
      ...options,
      headers: { ...authHeaders(), ...(options.headers || {}) },
    });
    let data = {};
    try { data = await response.json(); } catch (_) { /* empty response */ }
    if (!response.ok) {
      const detail = typeof data.detail === 'string' ? localizeApiError(data.detail, response.status) : t('genericError', { status: response.status });
      throw new Error(detail);
    }
    return data;
  }

  function localDateInput(date) {
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
  }

  function parseAge(value) {
    if (value === '' || value == null) return null;
    const number = Number(value);
    return Number.isInteger(number) ? number : null;
  }

  function setDefaultSchedule() {
    const soon = new Date(Date.now() + 5 * 60 * 1000);
    $('opensAt').value = localDateInput(soon);
  }

  function initSnow() {
    const layer = $('snowLayer');
    const symbols = ['❄', '·', '✧'];
    for (let i = 0; i < 23; i += 1) {
      const flake = document.createElement('span');
      flake.className = 'snowflake';
      flake.textContent = symbols[i % symbols.length];
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.setProperty('--size', `${7 + Math.random() * 11}px`);
      flake.style.setProperty('--opacity', `${0.18 + Math.random() * 0.4}`);
      flake.style.setProperty('--duration', `${12 + Math.random() * 20}s`);
      flake.style.setProperty('--delay', `${-Math.random() * 26}s`);
      flake.style.setProperty('--drift', `${-45 + Math.random() * 90}px`);
      layer.appendChild(flake);
    }
  }

  function currentLocale() {
    return i18n?.getLanguage() === 'ru' ? 'ru-RU' : i18n?.getLanguage() === 'en' ? 'en-GB' : 'uz-UZ';
  }

  function formatNumber(value) {
    return Number(value).toLocaleString(currentLocale());
  }

  function formatDate(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat(currentLocale(), { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
  }

  function stopTimers() {
    if (state.pollTimer) clearInterval(state.pollTimer);
    if (state.countdownTimer) clearInterval(state.countdownTimer);
    state.pollTimer = null;
    state.countdownTimer = null;
  }

  function startPolling() {
    if (state.pollTimer) clearInterval(state.pollTimer);
    state.pollTimer = setInterval(() => {
      if (state.activeCode) loadEvent(state.activeCode, true).catch(() => {});
    }, 12000);
  }

  function startCountdown(iso) {
    if (state.countdownTimer) clearInterval(state.countdownTimer);
    const update = () => {
      const remaining = Math.max(0, new Date(iso).getTime() - Date.now());
      const days = Math.floor(remaining / 86400000);
      const hours = Math.floor((remaining % 86400000) / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      $('countDays').textContent = String(days).padStart(2, '0');
      $('countHours').textContent = String(hours).padStart(2, '0');
      $('countMinutes').textContent = String(minutes).padStart(2, '0');
      $('countSeconds').textContent = String(seconds).padStart(2, '0');
    };
    update();
    state.countdownTimer = setInterval(update, 1000);
  }

  function renderParticipants(event) {
    $('participantCount').textContent = event.participant_count;
    $('participantList').innerHTML = event.participants.map((person, index) => {
      const initial = escapeHtml((person.first_name || '?').trim().slice(0, 1).toUpperCase());
      const status = person.has_picked
        ? `<span class="participant-state ready">${t('selected')}</span>`
        : `<span class="participant-state">${t('waiting')}</span>`;
      const username = person.username ? ` @${escapeHtml(person.username)}` : '';
      const leaderMark = person.is_leader ? ` · ${t('leaderLabel')}` : '';
      return `<div class="participant"><span class="participant-avatar">${initial}</span><span class="participant-name">${escapeHtml(person.first_name)}${username}${leaderMark}</span>${status}</div>`;
    }).join('');
  }

  function renderEvent(event) {
    state.event = event;
    $('profileButton').classList.remove('hidden');
    $('eventCodeLabel').textContent = event.code;
    $('eventCodeBox').textContent = event.code;
    $('eventTitleLabel').textContent = event.title;
    $('eventBudget').textContent = `${formatNumber(event.budget)} ${event.currency}`;
    $('eventDate').textContent = formatDate(event.opens_at);
    $('eventSubline').textContent = event.phase === 'completed'
      ? t('phaseCompleteDesc')
      : t('eventSubline');
    $('phasePill').className = `status-pill ${event.phase === 'completed' ? 'done' : event.phase === 'picking' ? 'open' : ''}`;
    $('phasePill').innerHTML = `<i></i>${event.phase === 'completed' ? t('completed') : event.phase === 'picking' ? t('pickingOpen') : t('pending')}`;
    renderParticipants(event);

    $('countdownBox').classList.toggle('hidden', event.phase !== 'upcoming');
    $('numberPicker').classList.toggle('hidden', !(event.phase === 'picking' && event.my_number == null));
    $('myPickBox').classList.toggle('hidden', !(event.phase !== 'completed' && event.my_number != null));
    $('resultPanel').classList.toggle('hidden', !(event.phase === 'completed' && event.recipient));
    $('aiPanel').classList.toggle('hidden', !(event.phase === 'completed' && event.recipient));

    if (event.phase === 'upcoming') {
      $('phaseTitle').textContent = t('phaseUpcomingTitle');
      $('phaseDescription').textContent = t('phaseUpcomingDesc', { date: formatDate(event.opens_at) });
      startCountdown(event.opens_at);
    } else if (event.phase === 'picking') {
      if (event.participant_count < 2) {
        $('phaseTitle').textContent = t('phaseNeedPerson');
        $('phaseDescription').textContent = t('phaseNeedPersonDesc');
      } else if (event.my_number == null) {
        $('phaseTitle').textContent = t('phasePickTitle');
        $('phaseDescription').textContent = t('phasePickDesc');
      } else {
        $('phaseTitle').textContent = t('phasePickedTitle');
        $('phaseDescription').textContent = t('phasePickedDesc');
      }
      if (state.countdownTimer) clearInterval(state.countdownTimer);
      $('numberGrid').innerHTML = event.remaining_numbers.map((number) => `<button class="number-card" type="button" data-number="${number}" aria-label="${escapeHtml(t('pickNumberAria', { number }))}">${number}</button>`).join('');
      $('numberGrid').querySelectorAll('button').forEach((button) => {
        button.addEventListener('click', () => chooseNumber(Number(button.dataset.number), button));
      });
    } else {
      $('phaseTitle').textContent = t('phaseCompleteTitle');
      $('phaseDescription').textContent = t('phaseCompleteDesc');
      if (state.countdownTimer) clearInterval(state.countdownTimer);
      $('recipientName').textContent = event.recipient?.first_name || 'Secret Santa';
      $('recipientUsername').textContent = event.recipient?.username ? `@${event.recipient.username}` : t('yourRecipient');
      $('recipientAvatar').textContent = '🎁';
    }

    if (event.my_number != null && event.phase !== 'completed') {
      $('myPickBox').innerHTML = `<div class="pick-number">${event.my_number}</div><div><b>${escapeHtml(t('myNumber', { number: event.my_number }))}</b><span>${escapeHtml(t('myNumberHint'))}</span></div>`;
    }

    const selectionStarted = event.participants.some((p) => p.has_picked);
    $('scheduleEdit').classList.toggle('hidden', !(event.is_leader && !selectionStarted && event.phase !== 'completed'));
    if (event.is_leader && !selectionStarted && event.phase !== 'completed') {
      $('rescheduleAt').value = localDateInput(new Date(event.opens_at));
    }
  }

  async function loadEvent(code, silent = false) {
    const event = await api(`/api/events/${encodeURIComponent(code)}`);
    state.activeCode = code;
    $('homeView').classList.add('hidden');
    $('joinView').classList.add('hidden');
    showView('eventView');
    renderEvent(event);
    if (!silent) startPolling();
    return event;
  }

  async function previewInvite(code) {
    const invite = await api(`/api/invites/${encodeURIComponent(code)}`);
    state.invite = invite;
    $('inviteTitle').textContent = invite.title;
    const phaseText = invite.phase === 'upcoming' ? t('pending') : invite.phase === 'picking' ? t('pickingOpen') : t('completed');
    const countLabel = i18n?.getLanguage() === 'en' ? `${invite.participant_count} participants` : i18n?.getLanguage() === 'ru' ? `${invite.participant_count} участников` : `${invite.participant_count} ishtirokchi`;
    $('inviteMeta').textContent = `${countLabel} · ${t('giftBudget')}: ${formatNumber(invite.budget)} ${invite.currency} · ${phaseText}`;
    showView('joinView');
    return invite;
  }

  async function chooseNumber(number, button) {
    if (!state.activeCode) return;
    button.disabled = true;
    try {
      const result = await api(`/api/events/${state.activeCode}/pick`, {
        method: 'POST', body: JSON.stringify({ number }),
      });
      toast(result.draw_completed ? t('drawReady') : t('numberSaved'));
      await loadEvent(state.activeCode, true);
    } catch (error) {
      toast(error.message, true);
      button.disabled = false;
      await loadEvent(state.activeCode, true).catch(() => {});
    }
  }

  async function beginJoin(code) {
    try {
      const invite = await previewInvite(code);
      if (!invite.joinable) {
        try {
          await loadEvent(code);
        } catch (_) {
          toast(t('joinClosed'), true);
        }
      }
    } catch (error) {
      toast(error.message, true);
      showView('homeView');
    }
  }

  async function onCreate(event) {
    event.preventDefault();
    const title = $('eventTitle').value.trim();
    const opensAtValue = $('opensAt').value;
    if (!opensAtValue) return toast(t('chooseSchedule'), true);
    const opensAt = new Date(opensAtValue);
    if (Number.isNaN(opensAt.getTime())) return toast(t('invalidDate'), true);
    const payload = {
      title,
      budget: Number($('budget').value),
      currency: $('currency').value,
      opens_at: opensAt.toISOString(),
      age: parseAge($('leaderAge').value),
      interests: $('leaderInterests').value.trim(),
    };
    const button = $('createForm').querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = t('creating');
    try {
      const created = await api('/api/events', { method: 'POST', body: JSON.stringify(payload) });
      toast(t('groupCreated'));
      await loadEvent(created.code);
    } catch (error) {
      toast(error.message, true);
    } finally {
      button.disabled = false;
      button.innerHTML = `<span>🎄</span> <span>${escapeHtml(t('createGroupButton'))}</span> <span class="button-arrow">↗</span>`;
    }
  }

  async function onJoin(event) {
    event.preventDefault();
    const code = state.invite?.code;
    if (!code) return;
    const button = $('joinForm').querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await api(`/api/invites/${code}/join`, {
        method: 'POST',
        body: JSON.stringify({ age: parseAge($('joinAge').value), interests: $('joinInterests').value.trim() }),
      });
      toast(t('joinedSuccess'));
      await loadEvent(code);
    } catch (error) {
      toast(error.message, true);
    } finally {
      button.disabled = false;
    }
  }

  async function saveSchedule() {
    const dateValue = $('rescheduleAt').value;
    if (!dateValue) return toast(t('chooseNewTime'), true);
    try {
      const opensAt = new Date(dateValue);
      await api(`/api/events/${state.activeCode}/schedule`, {
        method: 'PATCH', body: JSON.stringify({ opens_at: opensAt.toISOString() }),
      });
      toast(t('scheduleUpdated'));
      await loadEvent(state.activeCode, true);
    } catch (error) {
      toast(error.message, true);
    }
  }

  async function copyInvite() {
    const url = state.event?.invite_url || `${location.origin}/?join=${state.activeCode}`;
    try {
      await navigator.clipboard.writeText(url);
      toast(t('inviteCopied'));
    } catch (_) {
      const input = document.createElement('textarea');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
      toast(t('inviteCopied'));
    }
  }

  async function shareInvite() {
    const url = state.event?.invite_url || `${location.origin}/?join=${state.activeCode}`;
    const title = state.event?.title || 'Secret Santa';
    if (navigator.share) {
      try { await navigator.share({ title: t('shareInviteTitle'), text: t('shareInviteText', { title }), url }); }
      catch (_) { /* user cancelled share sheet */ }
    } else {
      await copyInvite();
    }
  }

  async function getGiftIdeas() {
    const button = $('getIdeas');
    const box = $('giftIdeas');
    button.disabled = true;
    button.textContent = t('giftLoadingButton');
    box.classList.remove('hidden');
    box.textContent = t('giftLoading');
    try {
      const result = await api(`/api/events/${state.activeCode}/gift-ideas`, {
        method: 'POST', body: JSON.stringify({ extra_notes: $('giftNotes').value.trim() }),
      });
      box.textContent = result.ideas;
      if (!result.ai_enabled) toast(t('geminiFallback'));
    } catch (error) {
      box.textContent = error.message;
      toast(error.message, true);
    } finally {
      button.disabled = false;
      button.textContent = t('getMoreIdeas');
    }
  }

  function openProfile() {
    if (!state.event?.me) return;
    const me = state.event.me;
    $('profileName').textContent = me.first_name || t('telegramUserFallback');
    $('profileUsername').textContent = me.username ? `@${me.username}` : t('noUsername');
    $('profileGroup').textContent = state.event.title;
    $('leaveConfirm').classList.add('hidden');
    $('leaveGroupButton').classList.remove('hidden');
    $('profileModal').classList.remove('hidden');
    $('profileModal').setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeProfile() {
    $('profileModal').classList.add('hidden');
    $('profileModal').setAttribute('aria-hidden', 'true');
    $('leaveConfirm').classList.add('hidden');
    $('leaveGroupButton').classList.remove('hidden');
    document.body.classList.remove('modal-open');
  }

  async function leaveGroupConfirmed() {
    if (!state.activeCode) return;
    const button = $('confirmLeave');
    button.disabled = true;
    try {
      const result = await api(`/api/events/${encodeURIComponent(state.activeCode)}/leave`, { method: 'POST' });
      stopTimers();
      state.activeCode = null;
      state.event = null;
      state.invite = null;
      closeProfile();
      showView('homeView');
      if (result.event_deleted) toast(t('eventRemovedToast'));
      else if (result.leadership_transferred) toast(t('leaderTransferToast'));
      else toast(t('leftGroupToast'));
    } catch (error) {
      toast(error.message, true);
    } finally {
      button.disabled = false;
    }
  }

  function setupDevMode() {
    if (!state.config.dev_mode || tg?.initData) return;
    $('devPanel').classList.remove('hidden');
    $('devUserId').value = state.devUserId;
    $('devUserName').value = state.devUserName;
    $('devSwitch').addEventListener('click', async () => {
      state.devUserId = $('devUserId').value.trim();
      state.devUserName = $('devUserName').value.trim() || 'Local tester';
      if (state.activeCode) {
        try { await loadEvent(state.activeCode, true); }
        catch (_) { toast(t('notJoinedTest'), true); }
      }
      toast(t('testUserChanged', { name: state.devUserName }));
    });
  }

  async function init() {
    initSnow();
    setDefaultSchedule();
    if (tg) {
      tg.ready();
      tg.expand();
      try { tg.setHeaderColor('#101b2b'); tg.setBackgroundColor('#0b1422'); } catch (_) {}
    }

    try {
      state.config = await api('/api/config');
    } catch (_) {
      state.config = { dev_mode: false };
    }
    setupDevMode();

    $('createForm').addEventListener('submit', onCreate);
    $('joinForm').addEventListener('submit', onJoin);
    $('joinCodeForm').addEventListener('submit', (event) => {
      event.preventDefault();
      const code = $('joinCode').value.trim().toUpperCase();
      if (!code) return toast(t('enterInvite'), true);
      beginJoin(code);
    });
    $('joinBack').addEventListener('click', () => showView('homeView'));
    $('eventBack').addEventListener('click', () => { stopTimers(); state.activeCode = null; state.event = null; showView('homeView'); });
    $('saveSchedule').addEventListener('click', saveSchedule);
    $('copyInvite').addEventListener('click', copyInvite);
    $('shareInvite').addEventListener('click', shareInvite);
    $('getIdeas').addEventListener('click', getGiftIdeas);
    $('languageSelect').addEventListener('change', (event) => {
      i18n?.setLanguage(event.target.value);
      if (state.event) renderEvent(state.event);
    });
    window.addEventListener('secret-santa-language-change', () => {
      if (state.event) renderEvent(state.event);
    });
    $('profileButton').addEventListener('click', openProfile);
    $('profileClose').addEventListener('click', closeProfile);
    $('profileModal').addEventListener('click', (event) => {
      if (event.target === $('profileModal')) closeProfile();
    });
    $('leaveGroupButton').addEventListener('click', () => {
      $('leaveGroupButton').classList.add('hidden');
      $('leaveConfirm').classList.remove('hidden');
    });
    $('cancelLeave').addEventListener('click', () => {
      $('leaveConfirm').classList.add('hidden');
      $('leaveGroupButton').classList.remove('hidden');
    });
    $('confirmLeave').addEventListener('click', leaveGroupConfirmed);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !$('profileModal').classList.contains('hidden')) closeProfile();
    });

    const params = new URLSearchParams(location.search);
    const joinCode = params.get('join');
    if (joinCode) {
      $('joinCode').value = joinCode.toUpperCase();
      await beginJoin(joinCode);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
