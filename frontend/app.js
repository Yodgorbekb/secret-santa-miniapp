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
    myEvents: [],
    invite: null,
    pollTimer: null,
    toastTimer: null,
    devUserId: '10001',
    devUserName: 'Tester One',
  };

  function showView(viewId) {
    if (viewId === 'homeView' && state.activeCode && state.event) viewId = 'eventView';
    ['restoreView', 'homeView', 'joinView', 'eventView'].forEach((id) => $(id).classList.toggle('hidden', id !== viewId));
    if (tg?.BackButton) {
      if (viewId === 'eventView') tg.BackButton.show();
      else tg.BackButton.hide();
    }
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
      'Raqam tanlashni boshlash uchun kamida 2 ishtirokchi kerak.': 'apiNeedTwoToStart',
      'Raqam tanlashni faqat leader boshlashi mumkin.': 'apiLeaderOnlyStart',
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

  function parseAge(value) {
    if (value === '' || value == null) return null;
    const number = Number(value);
    return Number.isInteger(number) ? number : null;
  }

  const ACTIVE_EVENT_KEY = 'secretSantaActiveEventCode';

  function rememberActiveCode(code) {
    try {
      if (code) localStorage.setItem(ACTIVE_EVENT_KEY, code);
      else localStorage.removeItem(ACTIVE_EVENT_KEY);
    } catch (_) { /* Storage may be unavailable in restricted webviews. */ }
  }

  function rememberedActiveCode() {
    try { return localStorage.getItem(ACTIVE_EVENT_KEY); }
    catch (_) { return null; }
  }

  function updateEventUrl(code) {
    try {
      const url = new URL(location.href);
      url.search = '';
      url.searchParams.set('event', code);
      history.replaceState({}, '', `${url.pathname}${url.search}`);
    } catch (_) { /* URL state is a convenience; the server remains the source of truth. */ }
  }

  function updateHomeUrl() {
    try {
      const url = new URL(location.href);
      url.search = '';
      history.replaceState({}, '', url.pathname);
    } catch (_) { /* The server remains the source of truth. */ }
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

  function stopTimers() {
    if (state.pollTimer) clearInterval(state.pollTimer);
    state.pollTimer = null;
  }

  function startPolling() {
    if (state.pollTimer) clearInterval(state.pollTimer);
    state.pollTimer = setInterval(() => {
      if (state.activeCode) loadEvent(state.activeCode, true).catch(() => {});
    }, 12000);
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
    $('eventSubline').textContent = event.phase === 'completed'
      ? t('phaseCompleteDesc')
      : t('eventSubline');
    $('phasePill').className = `status-pill ${event.phase === 'completed' ? 'done' : event.phase === 'picking' ? 'open' : ''}`;
    $('phasePill').innerHTML = `<i></i>${event.phase === 'completed' ? t('completed') : event.phase === 'picking' ? t('pickingOpen') : t('pending')}`;
    renderParticipants(event);

    $('startControls').classList.toggle('hidden', event.phase !== 'upcoming');
    $('startDrawButton').classList.toggle('hidden', !event.is_leader || event.phase !== 'upcoming');
    $('startDrawButton').disabled = event.participant_count < 2 || !event.is_leader;
    $('numberPicker').classList.toggle('hidden', !(event.phase === 'picking' && event.my_number == null));
    $('myPickBox').classList.toggle('hidden', !(event.phase === 'picking' && event.my_number != null));
    $('resultPanel').classList.toggle('hidden', !(event.phase === 'completed' && event.recipient));
    $('aiPanel').classList.toggle('hidden', !(event.phase === 'completed' && event.recipient));

    if (event.phase === 'upcoming') {
      $('phaseTitle').textContent = t('phaseUpcomingTitle');
      $('phaseDescription').textContent = t('phaseUpcomingDesc');
      if (event.is_leader) {
        $('startHint').textContent = event.participant_count >= 2
          ? t('leaderStartHint')
          : t('needMoreBeforeStart');
      } else {
        $('startHint').textContent = t('waitingLeaderStart');
      }
      $('startDrawButton').textContent = t('startNumberSelection');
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
      $('numberGrid').innerHTML = event.remaining_numbers.map((number) => `<button class="number-card" type="button" data-number="${number}" aria-label="${escapeHtml(t('pickNumberAria', { number }))}">${number}</button>`).join('');
      $('numberGrid').querySelectorAll('button').forEach((button) => {
        button.addEventListener('click', () => chooseNumber(Number(button.dataset.number), button));
      });
    } else {
      $('phaseTitle').textContent = t('phaseCompleteTitle');
      $('phaseDescription').textContent = t('phaseCompleteDesc');
      $('recipientName').textContent = event.recipient?.first_name || 'Secret Santa';
      $('recipientUsername').textContent = event.recipient?.username ? `@${event.recipient.username}` : t('yourRecipient');
      $('recipientAvatar').textContent = '🎁';
    }

    if (event.my_number != null && event.phase === 'picking') {
      $('myPickBox').innerHTML = `<div class="pick-number">${event.my_number}</div><div><b>${escapeHtml(t('myNumber', { number: event.my_number }))}</b><span>${escapeHtml(t('myNumberHint'))}</span></div>`;
    }
  }

  function renderMyGroups(events) {
    state.myEvents = events;
    const panel = $('myGroupsPanel');
    const list = $('myGroupsList');
    list.innerHTML = '';
    panel.classList.toggle('hidden', events.length === 0);
    if (!events.length) return;

    list.innerHTML = events.map((event) => {
      const role = event.is_leader ? t('leaderLabel') : t('participantRole');
      const phase = event.phase === 'completed' ? t('completed') : event.phase === 'picking' ? t('pickingOpen') : t('pending');
      return `<button class="my-group-card" type="button" data-code="${escapeHtml(event.code)}">
        <span class="my-group-icon">🎄</span>
        <span class="my-group-copy"><strong>${escapeHtml(event.title)}</strong><small>${escapeHtml(role)} · ${event.participant_count} · ${escapeHtml(phase)}</small></span>
        <span class="my-group-arrow">↗</span>
      </button>`;
    }).join('');
    list.querySelectorAll('.my-group-card').forEach((button) => {
      button.addEventListener('click', () => loadEvent(button.dataset.code));
    });
  }

  async function refreshMyGroups(autoOpen = false) {
    try {
      const result = await api('/api/my/events');
      const events = Array.isArray(result.events) ? result.events : [];
      renderMyGroups(events);

      if (autoOpen && events.length > 0) {
        const preferredCode = rememberedActiveCode();
        const preferred = events.find((item) => item.code === preferredCode) || events[0];
        await loadEvent(preferred.code);
        return;
      }

      // Verify a remembered event before treating an empty list as a new user.
      if (autoOpen && events.length === 0) {
        const rememberedCode = rememberedActiveCode();
        if (rememberedCode) {
          try {
            await loadEvent(rememberedCode);
            return;
          } catch (_) {
            rememberActiveCode(null);
          }
        }
      }

      showView('homeView');
      updateHomeUrl();
    } catch (error) {
      // Auth/network/database errors must not look like a deleted membership.
      $('restoreMessage').textContent = error.message || t('restoreDescription');
      showView('restoreView');
      toast(t('restoreFailed'), true);
    }
  }

  async function returnHome() {
    // Navigation never leaves a group. Only the confirmed Profile action calls leave.
    if (state.activeCode) {
      try { await loadEvent(state.activeCode, true); }
      catch (error) {
        $('restoreMessage').textContent = error.message || t('restoreDescription');
        showView('restoreView');
        await refreshMyGroups(true);
      }
      return;
    }
    await refreshMyGroups(true);
  }

  async function startDraw() {
    if (!state.activeCode || !state.event?.is_leader) return;
    const button = $('startDrawButton');
    button.disabled = true;
    button.textContent = t('startingSelection');
    try {
      await api(`/api/events/${encodeURIComponent(state.activeCode)}/start`, { method: 'POST' });
      toast(t('selectionStartedToast'));
      await loadEvent(state.activeCode, true);
    } catch (error) {
      toast(error.message, true);
      await loadEvent(state.activeCode, true).catch(() => {});
    } finally {
      if (state.event?.phase === 'upcoming') {
        button.disabled = state.event.participant_count < 2;
        button.textContent = t('startNumberSelection');
      }
    }
  }

  async function loadEvent(code, silent = false) {
    const event = await api(`/api/events/${encodeURIComponent(code)}`);
    state.activeCode = code;
    rememberActiveCode(code);
    updateEventUrl(code);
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
    const normalizedCode = String(code || '').trim().toUpperCase();
    if (!normalizedCode) return;

    // The bot's invite link keeps its ?join=CODE query forever. A member who opens
    // that same link again must go straight into the existing group, not the join form.
    try {
      await loadEvent(normalizedCode);
      return;
    } catch (_) {
      // Not a member yet (or event is unavailable): show the invite flow below.
    }

    try {
      const invite = await previewInvite(normalizedCode);
      if (!invite.joinable) {
        toast(t('joinClosed'), true);
        showView('homeView');
      }
    } catch (error) {
      toast(error.message, true);
      await refreshMyGroups(true);
    }
  }

  async function onCreate(event) {
    event.preventDefault();
    const title = $('eventTitle').value.trim();
    const payload = {
      title,
      budget: Number($('budget').value),
      currency: $('currency').value,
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
      rememberActiveCode(null);
      updateHomeUrl();
      closeProfile();
      await refreshMyGroups(true);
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
    if (tg) {
      tg.ready();
      tg.expand();
      try { tg.setHeaderColor('#090d20'); tg.setBackgroundColor('#080b1b'); } catch (_) {}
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
    $('joinBack').addEventListener('click', returnHome);
    $('eventBack').addEventListener('click', returnHome);
    $('brandLink').addEventListener('click', (event) => {
      event.preventDefault();
      returnHome();
    });
    $('retryRestore').addEventListener('click', () => refreshMyGroups(true));
    if (tg?.BackButton) tg.BackButton.onClick(() => returnHome());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        if (state.activeCode) loadEvent(state.activeCode, true).catch(() => refreshMyGroups(true));
        else refreshMyGroups(true);
      }
    });
    $('startDrawButton').addEventListener('click', startDraw);
    $('copyInvite').addEventListener('click', copyInvite);
    $('shareInvite').addEventListener('click', shareInvite);
    $('getIdeas').addEventListener('click', getGiftIdeas);
    $('languageSelect').addEventListener('change', (event) => {
      i18n?.setLanguage(event.target.value);
      if (state.event) renderEvent(state.event);
    });
    window.addEventListener('secret-santa-language-change', () => {
      if (state.event) renderEvent(state.event);
      else renderMyGroups(state.myEvents);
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
    const eventCode = params.get('event');
    const joinCode = params.get('join');
    if (eventCode) {
      try { await loadEvent(eventCode); }
      catch (_) { await refreshMyGroups(true); }
    } else if (joinCode) {
      $('joinCode').value = joinCode.toUpperCase();
      await beginJoin(joinCode);
    } else {
      await refreshMyGroups(true);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
