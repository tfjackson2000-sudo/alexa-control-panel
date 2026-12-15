(() => {
  'use strict';

  const STORAGE_KEYS = {
    ROUTINES: 'alexa_panel_routines_v1',
    SETTINGS: 'alexa_panel_settings_v1',
    LOG: 'alexa_panel_log_v1',
    THEME: 'alexa_panel_theme_v1',
    LAYOUT: 'alexa_panel_layout_v1',
    UPDATED_AT: 'alexa_panel_updated_at_v1',
  };

  const GIST_FILENAME = 'alexa-control-panel-sync.json';

  const ICONS = [
    '☀️', '🌙', '🏠', '🚪', '🎬', '🍽️', '💻', '💡',
    '🔌', '🕯️', '🎉', '❄️', '🔥', '🔒', '🎵', '☕',
    '🛏️', '📺', '🛡️', '🌿', '📢', '⏰', '🧹', '🐾'
  ];

  const DEFAULT_ROUTINES = [
    {
      id: 'good-morning',
      name: 'Good Morning',
      description: 'Warm lights on 70%, weather forecast & daily news briefing.',
      category: 'Daily',
      icon: '☀️',
      favorite: true,
      provider: 'webhook',
      method: 'GET',
      webhookUrl: '',
      vmDevice: '',
      payload: '',
      confirm: false,
      lastRun: null,
    },
    {
      id: 'good-night',
      name: 'Good Night',
      description: 'Turn off all lights, lock smart doors & play sleep sounds.',
      category: 'Daily',
      icon: '🌙',
      favorite: true,
      provider: 'webhook',
      method: 'GET',
      webhookUrl: '',
      vmDevice: '',
      payload: '',
      confirm: false,
      lastRun: null,
    },
    {
      id: 'leaving-home',
      name: 'Leaving Home',
      description: 'All lights off, arm Alexa Guard & set thermostat to Eco.',
      category: 'Security',
      icon: '🚪',
      favorite: true,
      provider: 'webhook',
      method: 'GET',
      webhookUrl: '',
      vmDevice: '',
      payload: '',
      confirm: true,
      lastRun: null,
    },
    {
      id: 'welcome-home',
      name: 'Welcome Home',
      description: 'Entryway & living room lights on, disarm away alerts.',
      category: 'Security',
      icon: '🏠',
      favorite: false,
      provider: 'webhook',
      method: 'GET',
      webhookUrl: '',
      vmDevice: '',
      payload: '',
      confirm: false,
      lastRun: null,
    },
    {
      id: 'movie-time',
      name: 'Movie Time',
      description: 'Dim living room lights to 15%, turn on TV & Do Not Disturb.',
      category: 'Entertainment',
      icon: '🎬',
      favorite: true,
      provider: 'webhook',
      method: 'GET',
      webhookUrl: '',
      vmDevice: '',
      payload: '',
      confirm: false,
      lastRun: null,
    },
    {
      id: 'dinner-time',
      name: 'Dinner Time',
      description: 'Dining lights warm 60% & announce dinner across Echo devices.',
      category: 'Daily',
      icon: '🍽️',
      favorite: false,
      provider: 'webhook',
      method: 'GET',
      webhookUrl: '',
      vmDevice: '',
      payload: '',
      confirm: false,
      lastRun: null,
    },
    {
      id: 'focus-mode',
      name: 'Focus / Work Mode',
      description: 'Cool bright desk lighting, Do Not Disturb & focus music.',
      category: 'Daily',
      icon: '💻',
      favorite: false,
      provider: 'webhook',
      method: 'GET',
      webhookUrl: '',
      vmDevice: '',
      payload: '',
      confirm: false,
      lastRun: null,
    },
    {
      id: 'all-lights-off',
      name: 'All Lights Off',
      description: 'Immediately switch off every smart light in the house.',
      category: 'Lighting',
      icon: '🔌',
      favorite: true,
      provider: 'webhook',
      method: 'GET',
      webhookUrl: '',
      vmDevice: '',
      payload: '',
      confirm: false,
      lastRun: null,
    },
    {
      id: 'all-lights-on',
      name: 'All Lights On',
      description: 'Turn on all main room lights to 100% brightness.',
      category: 'Lighting',
      icon: '💡',
      favorite: false,
      provider: 'webhook',
      method: 'GET',
      webhookUrl: '',
      vmDevice: '',
      payload: '',
      confirm: false,
      lastRun: null,
    },
    {
      id: 'relax-evening',
      name: 'Wind Down',
      description: 'Soft amber accent lights & calm ambient background music.',
      category: 'Lighting',
      icon: '🕯️',
      favorite: false,
      provider: 'webhook',
      method: 'GET',
      webhookUrl: '',
      vmDevice: '',
      payload: '',
      confirm: false,
      lastRun: null,
    },
    {
      id: 'party-mode',
      name: 'Party Mode',
      description: 'Colorful living room scene & upbeat playlist at 60% volume.',
      category: 'Entertainment',
      icon: '🎉',
      favorite: false,
      provider: 'webhook',
      method: 'GET',
      webhookUrl: '',
      vmDevice: '',
      payload: '',
      confirm: false,
      lastRun: null,
    },
    {
      id: 'cool-down',
      name: 'Eco Climate / Cool Down',
      description: 'Set thermostat to comfort target & turn on smart fans.',
      category: 'Climate',
      icon: '❄️',
      favorite: false,
      provider: 'webhook',
      method: 'GET',
      webhookUrl: '',
      vmDevice: '',
      payload: '',
      confirm: false,
      lastRun: null,
    },
  ];

  const DEFAULT_SETTINGS = {
    vmToken: '',
    noCorsFallback: true,
    confirmSecurity: false,
    sortMode: 'lastUsed', // 'lastUsed' | 'custom'
    gistToken: '',
    gistId: '',
  };

  // State
  let routines = loadJSON(STORAGE_KEYS.ROUTINES, DEFAULT_ROUTINES);
  let settings = { ...DEFAULT_SETTINGS, ...loadJSON(STORAGE_KEYS.SETTINGS, {}) };
  let activityLog = loadJSON(STORAGE_KEYS.LOG, []);
  let localUpdatedAt = Number(localStorage.getItem(STORAGE_KEYS.UPDATED_AT) || '0');
  let activeCategory = 'all';
  let searchQuery = '';
  let selectedIcon = '☀️';
  let isReorderMode = false;
  let dragState = null;
  let syncPushTimer = null;
  let isSyncing = false;

  // DOM Elements
  const el = {
    greetingText: document.getElementById('greetingText'),
    clockDisplay: document.getElementById('clockDisplay'),
    linkedCount: document.getElementById('linkedCount'),
    demoCount: document.getElementById('demoCount'),
    searchInput: document.getElementById('searchInput'),
    categoryPills: document.getElementById('categoryPills'),
    routinesGrid: document.getElementById('routinesGrid'),
    emptyState: document.getElementById('emptyState'),
    btnClearFilter: document.getElementById('btnClearFilter'),
    btnAddRoutine: document.getElementById('btnAddRoutine'),
    btnSettings: document.getElementById('btnSettings'),
    btnHelp: document.getElementById('btnHelp'),
    btnActivity: document.getElementById('btnActivity'),
    activityBadge: document.getElementById('activityBadge'),
    btnTheme: document.getElementById('btnTheme'),
    themeIconSun: document.getElementById('themeIconSun'),
    themeIconMoon: document.getElementById('themeIconMoon'),
    btnLayout: document.getElementById('btnLayout'),
    layoutIconCompact: document.getElementById('layoutIconCompact'),
    layoutIconDetailed: document.getElementById('layoutIconDetailed'),
    btnReorder: document.getElementById('btnReorder'),
    reorderBanner: document.getElementById('reorderBanner'),
    btnSortLastUsed: document.getElementById('btnSortLastUsed'),
    btnDoneReorder: document.getElementById('btnDoneReorder'),
    // Routine modal
    routineModal: document.getElementById('routineModal'),
    routineModalTitle: document.getElementById('routineModalTitle'),
    routineForm: document.getElementById('routineForm'),
    routineId: document.getElementById('routineId'),
    routineName: document.getElementById('routineName'),
    routineCategory: document.getElementById('routineCategory'),
    routineDesc: document.getElementById('routineDesc'),
    iconPicker: document.getElementById('iconPicker'),
    routineProvider: document.getElementById('routineProvider'),
    routineMethod: document.getElementById('routineMethod'),
    methodGroup: document.getElementById('methodGroup'),
    webhookUrlGroup: document.getElementById('webhookUrlGroup'),
    webhookLabel: document.getElementById('webhookLabel'),
    webhookHelp: document.getElementById('webhookHelp'),
    routineWebhook: document.getElementById('routineWebhook'),
    btnPasteWebhook: document.getElementById('btnPasteWebhook'),
    vshModalLink: document.getElementById('vshModalLink'),
    voiceMonkeyGroup: document.getElementById('voiceMonkeyGroup'),
    routineVmDevice: document.getElementById('routineVmDevice'),
    payloadGroup: document.getElementById('payloadGroup'),
    routinePayload: document.getElementById('routinePayload'),
    routineConfirm: document.getElementById('routineConfirm'),
    btnDeleteRoutine: document.getElementById('btnDeleteRoutine'),
    // Settings modal
    settingsModal: document.getElementById('settingsModal'),
    settingVmToken: document.getElementById('settingVmToken'),
    settingNoCors: document.getElementById('settingNoCors'),
    settingConfirmSecurity: document.getElementById('settingConfirmSecurity'),
    settingGistToken: document.getElementById('settingGistToken'),
    settingGistId: document.getElementById('settingGistId'),
    btnSyncNow: document.getElementById('btnSyncNow'),
    btnSyncPush: document.getElementById('btnSyncPush'),
    btnSyncPull: document.getElementById('btnSyncPull'),
    syncStatusPill: document.getElementById('syncStatusPill'),
    btnSaveSettings: document.getElementById('btnSaveSettings'),
    btnExport: document.getElementById('btnExport'),
    inputImport: document.getElementById('inputImport'),
    btnResetDefaults: document.getElementById('btnResetDefaults'),
    // Help & Activity
    helpModal: document.getElementById('helpModal'),
    activityDrawer: document.getElementById('activityDrawer'),
    activityList: document.getElementById('activityList'),
    btnClearLog: document.getElementById('btnClearLog'),
    toastContainer: document.getElementById('toastContainer'),
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(fallback);
      return JSON.parse(raw);
    } catch {
      return structuredClone(fallback);
    }
  }

  function saveState(options = {}) {
    const { touch = true, push = true } = options;
    if (touch) {
      localUpdatedAt = Date.now();
      localStorage.setItem(STORAGE_KEYS.UPDATED_AT, String(localUpdatedAt));
    }
    localStorage.setItem(STORAGE_KEYS.ROUTINES, JSON.stringify(routines));
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    localStorage.setItem(STORAGE_KEYS.LOG, JSON.stringify(activityLog.slice(0, 40)));
    if (push && settings.gistToken) {
      scheduleGistPush();
    }
  }

  // Private GitHub Gist Auto-Sync
  function setSyncPill(state, label) {
    if (!el.syncStatusPill) return;
    if (!settings.gistToken) {
      el.syncStatusPill.hidden = true;
      return;
    }
    el.syncStatusPill.hidden = false;
    el.syncStatusPill.className = `sync-pill ${state}`;
    el.syncStatusPill.textContent = label;
  }

  function gistHeaders(token) {
    return {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  function buildSyncPayload() {
    return {
      updatedAt: localUpdatedAt || Date.now(),
      routines,
      sortMode: settings.sortMode || 'lastUsed',
      layout: localStorage.getItem(STORAGE_KEYS.LAYOUT) || 'compact',
      vmToken: settings.vmToken || '',
      noCorsFallback: settings.noCorsFallback !== false,
      confirmSecurity: Boolean(settings.confirmSecurity),
    };
  }

  function applyRemotePayload(data) {
    if (!data || !Array.isArray(data.routines)) return false;
    routines = data.routines;
    if (data.sortMode) settings.sortMode = data.sortMode;
    if (typeof data.vmToken === 'string') settings.vmToken = data.vmToken;
    if (typeof data.noCorsFallback === 'boolean') settings.noCorsFallback = data.noCorsFallback;
    if (typeof data.confirmSecurity === 'boolean') settings.confirmSecurity = data.confirmSecurity;
    if (data.layout) applyLayout(data.layout);
    localUpdatedAt = Number(data.updatedAt || Date.now());
    localStorage.setItem(STORAGE_KEYS.UPDATED_AT, String(localUpdatedAt));
    saveState({ touch: false, push: false });
    renderRoutines();
    return true;
  }

  async function findExistingSyncGist(token) {
    const res = await fetch('https://api.github.com/gists?per_page=30', {
      headers: gistHeaders(token),
    });
    if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
    const list = await res.json();
    const match = list.find((g) => g.files && g.files[GIST_FILENAME]);
    return match ? match.id : null;
  }

  async function fetchSyncGist(token, gistId) {
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
      headers: gistHeaders(token),
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
    const gist = await res.json();
    const file = gist.files?.[GIST_FILENAME];
    if (!file || !file.content) return null;
    return JSON.parse(file.content);
  }

  async function pushToGist(silent = false) {
    const token = (settings.gistToken || '').trim();
    if (!token || isSyncing) return;
    isSyncing = true;
    setSyncPill('syncing', '☁ Syncing...');
    try {
      let gistId = (settings.gistId || '').trim();
      if (!gistId) {
        gistId = await findExistingSyncGist(token);
      }
      const payload = buildSyncPayload();
      const body = JSON.stringify({
        description: 'Alexa Control Panel Sync (Private)',
        public: false,
        files: {
          [GIST_FILENAME]: {
            content: JSON.stringify(payload, null, 2),
          },
        },
      });
      const url = gistId
        ? `https://api.github.com/gists/${encodeURIComponent(gistId)}`
        : 'https://api.github.com/gists';
      const method = gistId ? 'PATCH' : 'POST';
      const res = await fetch(url, { method, headers: gistHeaders(token), body });
      if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
      const saved = await res.json();
      if (saved.id && saved.id !== settings.gistId) {
        settings.gistId = saved.id;
        if (el.settingGistId) el.settingGistId.value = saved.id;
        saveState({ touch: false, push: false });
      }
      setSyncPill('synced', '☁ Synced');
      if (!silent) showToast('Synced routines to your private GitHub Gist.', 'success');
    } catch (err) {
      setSyncPill('error', '☁ Sync Err');
      if (!silent) showToast(`Sync push failed: ${err.message}`, 'error');
    } finally {
      isSyncing = false;
    }
  }

  async function syncWithGist({ mode = 'auto', silent = false } = {}) {
    const token = (settings.gistToken || '').trim();
    if (!token) {
      setSyncPill('', '');
      return;
    }
    if (isSyncing) return;
    isSyncing = true;
    setSyncPill('syncing', '☁ Syncing...');
    try {
      let gistId = (settings.gistId || '').trim();
      if (!gistId) {
        gistId = await findExistingSyncGist(token);
        if (gistId) {
          settings.gistId = gistId;
          if (el.settingGistId) el.settingGistId.value = gistId;
          saveState({ touch: false, push: false });
        }
      }

      if (!gistId) {
        isSyncing = false;
        if (mode === 'pull') {
          setSyncPill('error', '☁ No Cloud');
          if (!silent) showToast('No cloud backup Gist found yet. Push from your main device first.', 'warning');
          return;
        }
        await pushToGist(silent);
        return;
      }

      const remote = await fetchSyncGist(token, gistId);
      const remoteTime = Number(remote?.updatedAt || 0);

      if (mode === 'pull' || (mode === 'auto' && remote && remoteTime > localUpdatedAt)) {
        applyRemotePayload(remote);
        setSyncPill('synced', '☁ Synced');
        if (!silent) showToast(`Pulled ${routines.length} routines from cloud.`, 'success');
      } else if (mode === 'push' || (mode === 'auto' && localUpdatedAt > remoteTime)) {
        isSyncing = false;
        await pushToGist(silent);
        return;
      } else {
        setSyncPill('synced', '☁ Synced');
        if (!silent) showToast('Already up to date.', 'info');
      }
    } catch (err) {
      setSyncPill('error', '☁ Sync Err');
      if (!silent) showToast(`Cloud sync failed: ${err.message}`, 'error');
    } finally {
      isSyncing = false;
    }
  }

  function scheduleGistPush() {
    clearTimeout(syncPushTimer);
    syncPushTimer = setTimeout(() => {
      pushToGist(true);
    }, 700);
  }

  // Theme
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
    applyTheme(saved);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    el.themeIconSun.hidden = theme === 'light';
    el.themeIconMoon.hidden = theme === 'dark';
  }

  // Layout (compact button grid vs detailed cards)
  function initLayout() {
    const saved = localStorage.getItem(STORAGE_KEYS.LAYOUT) || 'compact';
    applyLayout(saved);
  }

  function applyLayout(mode) {
    const isCompact = mode !== 'detailed';
    el.routinesGrid.classList.toggle('compact', isCompact);
    localStorage.setItem(STORAGE_KEYS.LAYOUT, isCompact ? 'compact' : 'detailed');
    el.layoutIconCompact.hidden = !isCompact;
    el.layoutIconDetailed.hidden = isCompact;
    el.btnLayout.title = isCompact ? 'Switch to Detailed Cards' : 'Switch to Compact Buttons';
  }

  // Clock & Greeting
  function updateClock() {
    const now = new Date();
    const hour = now.getHours();
    let greeting = 'Good Evening';
    if (hour < 12) greeting = 'Good Morning';
    else if (hour < 18) greeting = 'Good Afternoon';
    el.greetingText.textContent = `${greeting} — Tap a routine to run`;
    el.clockDisplay.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Determine effective trigger URL for a routine
  function resolveTriggerUrl(routine) {
    if (routine.provider === 'voicemonkey') {
      const device = (routine.vmDevice || '').trim();
      const token = (settings.vmToken || '').trim();
      if (!device || !token) return null;
      return `https://api-v2.voicemonkey.io/trigger?token=${encodeURIComponent(token)}&device=${encodeURIComponent(device)}`;
    }
    const url = (routine.webhookUrl || '').trim();
    return url || null;
  }

  function isRoutineLinked(routine) {
    return Boolean(resolveTriggerUrl(routine));
  }

  function formatRelativeTime(iso) {
    if (!iso) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return new Date(iso).toLocaleDateString();
  }

  function getOrderedRoutines(list) {
    if (settings.sortMode === 'custom') {
      return [...list];
    }
    return [...list].sort((a, b) => {
      const timeA = a.lastRun ? new Date(a.lastRun).getTime() : 0;
      const timeB = b.lastRun ? new Date(b.lastRun).getTime() : 0;
      if (timeB !== timeA) return timeB - timeA;
      return Number(b.favorite) - Number(a.favorite);
    });
  }

  function setReorderMode(enabled) {
    isReorderMode = enabled;
    el.routinesGrid.classList.toggle('reordering', enabled);
    el.btnReorder.classList.toggle('active-mode', enabled);
    el.reorderBanner.hidden = !enabled;
    if (enabled && settings.sortMode !== 'custom') {
      // Snapshot current visual order so dragging starts smoothly from what's on screen
      routines = getOrderedRoutines(routines);
    }
  }

  function startPointerDrag(e, card, routineId) {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest('[data-action]')) return;

    const rect = card.getBoundingClientRect();
    const ghost = card.cloneNode(true);
    ghost.className = `${card.className} drag-ghost`;
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    document.body.appendChild(ghost);

    card.classList.add('dragging-source');

    dragState = {
      id: routineId,
      card,
      ghost,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      moved: false,
    };

    try { card.setPointerCapture(e.pointerId); } catch {}
    e.preventDefault();
  }

  function onPointerMove(e) {
    if (!dragState) return;
    e.preventDefault();

    const { ghost, offsetX, offsetY, id } = dragState;
    ghost.style.left = `${e.clientX - offsetX}px`;
    ghost.style.top = `${e.clientY - offsetY}px`;
    dragState.moved = true;

    const target = document.elementFromPoint(e.clientX, e.clientY);
    const overCard = target?.closest?.('.routine-card');
    if (!overCard || overCard.dataset.id === id) return;

    const fromIdx = routines.findIndex((r) => r.id === id);
    const toIdx = routines.findIndex((r) => r.id === overCard.dataset.id);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;

    const [movedItem] = routines.splice(fromIdx, 1);
    routines.splice(toIdx, 0, movedItem);
    settings.sortMode = 'custom';

    // Reorder DOM nodes directly without losing pointer capture
    if (fromIdx < toIdx) {
      overCard.after(dragState.card);
    } else {
      overCard.before(dragState.card);
    }
  }

  function endPointerDrag() {
    if (!dragState) return;
    const { card, ghost, moved } = dragState;
    card.classList.remove('dragging-source');
    ghost.remove();
    dragState = null;

    if (moved) {
      settings.sortMode = 'custom';
      saveState();
      showToast('Button order saved.', 'info');
    }
  }

  // Render Grid
  function renderRoutines() {
    const linked = routines.filter(isRoutineLinked).length;
    el.linkedCount.textContent = String(linked);
    el.demoCount.textContent = String(routines.length - linked);

    const q = searchQuery.trim().toLowerCase();
    const filtered = routines.filter((r) => {
      if (activeCategory === 'favorites' && !r.favorite) return false;
      if (activeCategory !== 'all' && activeCategory !== 'favorites' && r.category !== activeCategory) return false;
      if (q) {
        const hay = `${r.name} ${r.description} ${r.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = getOrderedRoutines(filtered);

    el.routinesGrid.innerHTML = '';
    el.emptyState.hidden = sorted.length > 0;

    for (const r of sorted) {
      const linkedNow = isRoutineLinked(r);
      const card = document.createElement('article');
      card.className = `routine-card cat-${r.category}`;
      card.dataset.id = r.id;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `Run ${r.name} routine`);

      card.innerHTML = `
        <div class="card-top">
          <div class="card-icon" aria-hidden="true">${escapeHtml(r.icon || '⚡')}</div>
          <div class="card-tools">
            <button type="button" class="card-tool-btn ${r.favorite ? 'fav-active' : ''}" data-action="favorite" title="${r.favorite ? 'Remove favorite' : 'Add to favorites'}" aria-label="Toggle favorite">
              <svg viewBox="0 0 24 24" fill="${r.favorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </button>
            <button type="button" class="card-tool-btn" data-action="edit" title="Edit routine & webhook" aria-label="Edit routine">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            </button>
          </div>
        </div>
        <div>
          <h3 class="card-title">${escapeHtml(r.name)}</h3>
          <p class="card-desc">${escapeHtml(r.description || 'Trigger this Alexa routine.')}</p>
        </div>
        <div class="card-footer">
          <span class="cat-tag">${escapeHtml(r.category)}</span>
          <span class="link-status ${linkedNow ? 'is-live' : ''}">
            ${linkedNow ? '● Live' : '○ Demo'}
            ${r.lastRun ? `<span class="last-run">· ${formatRelativeTime(r.lastRun)}</span>` : ''}
          </span>
        </div>
      `;

      card.addEventListener('pointerdown', (evt) => {
        if (isReorderMode) {
          startPointerDrag(evt, card, r.id);
        }
      });

      card.addEventListener('click', (evt) => {
        const toolBtn = evt.target.closest('[data-action]');
        if (toolBtn) {
          evt.stopPropagation();
          const action = toolBtn.dataset.action;
          if (action === 'favorite') toggleFavorite(r.id);
          if (action === 'edit') openRoutineModal(r.id);
          return;
        }
        if (isReorderMode) return;
        triggerRoutine(r.id, card);
      });

      card.addEventListener('keydown', (evt) => {
        if (evt.key === 'Enter' || evt.key === ' ') {
          evt.preventDefault();
          triggerRoutine(r.id, card);
        }
      });

      el.routinesGrid.appendChild(card);
    }
  }

  function toggleFavorite(id) {
    const item = routines.find((r) => r.id === id);
    if (!item) return;
    item.favorite = !item.favorite;
    saveState();
    renderRoutines();
  }

  // Trigger Routine
  async function triggerRoutine(id, cardEl) {
    const routine = routines.find((r) => r.id === id);
    if (!routine) return;

    const needsConfirm = routine.confirm || (settings.confirmSecurity && routine.category === 'Security');
    if (needsConfirm && !window.confirm(`Run "${routine.name}"?`)) {
      return;
    }

    const url = resolveTriggerUrl(routine);
    cardEl?.classList.add('running');

    if (!url) {
      // Demo mode simulation
      await new Promise((res) => setTimeout(res, 260));
      routine.lastRun = new Date().toISOString();
      addLog(routine.name, 'demo', 'Simulated in Demo Mode (link a webhook to trigger Alexa)');
      saveState();
      cardEl?.classList.remove('running');
      flashCard(cardEl, 'success-flash');
      showToast(`Demo: "${routine.name}" triggered. Click ✎ to link a webhook.`, 'warning');
      renderRoutines();
      return;
    }

    const method = routine.provider === 'voicemonkey' ? 'GET' : (routine.method || 'GET');
    const fetchOpts = { method };

    if (method === 'POST' && routine.payload && routine.payload.trim()) {
      fetchOpts.headers = { 'Content-Type': 'application/json' };
      fetchOpts.body = routine.payload.trim();
    }

    try {
      const response = await fetch(url, fetchOpts);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      routine.lastRun = new Date().toISOString();
      addLog(routine.name, 'live', `Triggered via ${method} (HTTP ${response.status})`);
      saveState();
      cardEl?.classList.remove('running');
      flashCard(cardEl, 'success-flash');
      showToast(`"${routine.name}" sent to Alexa!`, 'success');
      renderRoutines();
    } catch (err) {
      // Many Alexa webhook services (Voice Monkey, URL Routine Trigger, IFTTT) omit CORS headers.
      // Retry with mode: 'no-cors' when enabled so the request still fires from GitHub Pages.
      if (settings.noCorsFallback && err instanceof TypeError) {
        try {
          const noCorsOpts = { method, mode: 'no-cors' };
          if (method === 'POST' && routine.payload && routine.payload.trim()) {
            noCorsOpts.body = routine.payload.trim();
          }
          await fetch(url, noCorsOpts);
          routine.lastRun = new Date().toISOString();
          addLog(routine.name, 'live', `Sent via ${method} (no-cors mode)`);
          saveState();
          cardEl?.classList.remove('running');
          flashCard(cardEl, 'success-flash');
          showToast(`"${routine.name}" sent to Alexa!`, 'success');
          renderRoutines();
          return;
        } catch (fallbackErr) {
          logTriggerError(routine, cardEl, fallbackErr);
          return;
        }
      }
      logTriggerError(routine, cardEl, err);
    }
  }

  function logTriggerError(routine, cardEl, err) {
    cardEl?.classList.remove('running');
    flashCard(cardEl, 'error-flash');
    const msg = err?.message || 'Network error';
    addLog(routine.name, 'error', `Failed: ${msg}`);
    saveState();
    showToast(`Failed to run "${routine.name}": ${msg}`, 'error');
  }

  function flashCard(cardEl, cls) {
    if (!cardEl) return;
    cardEl.classList.add(cls);
    setTimeout(() => cardEl.classList.remove(cls), 900);
  }

  // Activity Log
  function addLog(name, status, detail) {
    activityLog.unshift({
      name,
      status,
      detail,
      timestamp: new Date().toISOString(),
    });
    if (activityLog.length > 40) activityLog.length = 40;
    el.activityBadge.hidden = false;
    renderActivityLog();
  }

  function renderActivityLog() {
    if (activityLog.length === 0) {
      el.activityList.innerHTML = '<p class="help-text">No routines triggered yet.</p>';
      return;
    }
    el.activityList.innerHTML = activityLog.map((item) => `
      <div class="log-item">
        <div class="log-item-top">
          <span>${escapeHtml(item.name)}</span>
          <span class="log-badge ${item.status}">${item.status}</span>
        </div>
        <div class="log-meta">
          <span>${escapeHtml(item.detail)}</span>
          <span>${new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
        </div>
      </div>
    `).join('');
  }

  // Routine Add / Edit Modal
  function renderIconPicker() {
    el.iconPicker.innerHTML = ICONS.map((ic) => `
      <button type="button" class="icon-option ${ic === selectedIcon ? 'selected' : ''}" data-icon="${ic}">${ic}</button>
    `).join('');
  }

  function updateProviderFields() {
    const provider = el.routineProvider.value;
    const isVM = provider === 'voicemonkey';
    el.voiceMonkeyGroup.hidden = !isVM;
    el.webhookUrlGroup.hidden = isVM;
    el.methodGroup.hidden = isVM;

    if (provider === 'vsh') {
      el.webhookLabel.textContent = 'Virtual Smart Home Trigger URL';
      el.routineWebhook.placeholder = 'https://www.virtualsmarthome.xyz/url_routine_trigger/activate.php?trigger=...';
      el.webhookHelp.textContent = 'Paste the activation URL generated by URL Routine Trigger.';
      if (el.vshModalLink) el.vshModalLink.hidden = false;
    } else if (provider === 'homeassistant') {
      el.webhookLabel.textContent = 'Home Assistant Webhook URL';
      el.routineWebhook.placeholder = 'https://your-ha-instance/api/webhook/your_webhook_id';
      el.routineMethod.value = 'POST';
      el.webhookHelp.textContent = 'Home Assistant webhooks typically use POST.';
      if (el.vshModalLink) el.vshModalLink.hidden = true;
    } else if (provider === 'ifttt') {
      el.webhookLabel.textContent = 'IFTTT Maker Webhook URL';
      el.routineWebhook.placeholder = 'https://maker.ifttt.com/trigger/event_name/with/key/your_key';
      el.webhookHelp.textContent = 'Paste your IFTTT Webhooks URL.';
      if (el.vshModalLink) el.vshModalLink.hidden = true;
    } else {
      el.webhookLabel.textContent = 'Webhook URL';
      el.routineWebhook.placeholder = 'https://...';
      el.webhookHelp.textContent = 'Leave blank to run in Demo Mode until you link Alexa.';
      if (el.vshModalLink) el.vshModalLink.hidden = true;
    }

    el.payloadGroup.hidden = isVM || el.routineMethod.value !== 'POST';
  }

  function openRoutineModal(id = null) {
    const existing = id ? routines.find((r) => r.id === id) : null;
    el.routineModalTitle.textContent = existing ? 'Edit Routine' : 'Add New Routine';
    el.routineId.value = existing ? existing.id : '';
    el.routineName.value = existing ? existing.name : '';
    el.routineCategory.value = existing ? existing.category : 'Daily';
    el.routineDesc.value = existing ? existing.description : '';
    selectedIcon = existing ? (existing.icon || '⚡') : '☀️';
    el.routineProvider.value = existing ? (existing.provider || 'webhook') : 'vsh';
    el.routineMethod.value = existing ? (existing.method || 'GET') : 'GET';
    el.routineWebhook.value = existing ? (existing.webhookUrl || '') : '';
    el.routineVmDevice.value = existing ? (existing.vmDevice || '') : '';
    el.routinePayload.value = existing ? (existing.payload || '') : '';
    el.routineConfirm.checked = Boolean(existing?.confirm);
    el.btnDeleteRoutine.hidden = !existing;

    renderIconPicker();
    updateProviderFields();
    openModal(el.routineModal);
    el.routineName.focus();
  }

  function saveRoutineFromForm(evt) {
    evt.preventDefault();
    const id = el.routineId.value;
    const payload = el.routinePayload.value.trim();

    if (el.routineMethod.value === 'POST' && payload) {
      try {
        JSON.parse(payload);
      } catch {
        showToast('JSON Payload is not valid JSON.', 'error');
        return;
      }
    }

    const data = {
      name: el.routineName.value.trim(),
      category: el.routineCategory.value,
      description: el.routineDesc.value.trim(),
      icon: selectedIcon,
      provider: el.routineProvider.value,
      method: el.routineMethod.value,
      webhookUrl: el.routineWebhook.value.trim(),
      vmDevice: el.routineVmDevice.value.trim(),
      payload,
      confirm: el.routineConfirm.checked,
    };

    if (!data.name) return;

    if (id) {
      const idx = routines.findIndex((r) => r.id === id);
      if (idx !== -1) {
        routines[idx] = { ...routines[idx], ...data };
      }
      showToast(`Updated "${data.name}"`, 'info');
    } else {
      routines.push({
        id: `custom-${Date.now()}`,
        favorite: false,
        lastRun: null,
        ...data,
      });
      showToast(`Added "${data.name}"`, 'success');
    }

    saveState();
    renderRoutines();
    closeModal(el.routineModal);
  }

  function deleteCurrentRoutine() {
    const id = el.routineId.value;
    const target = routines.find((r) => r.id === id);
    if (!target) return;
    if (!window.confirm(`Delete "${target.name}"?`)) return;
    routines = routines.filter((r) => r.id !== id);
    saveState();
    renderRoutines();
    closeModal(el.routineModal);
    showToast(`Deleted "${target.name}"`, 'info');
  }

  // Settings & Backup
  function openSettingsModal() {
    el.settingVmToken.value = settings.vmToken || '';
    el.settingNoCors.checked = settings.noCorsFallback !== false;
    el.settingConfirmSecurity.checked = Boolean(settings.confirmSecurity);
    if (el.settingGistToken) el.settingGistToken.value = settings.gistToken || '';
    if (el.settingGistId) el.settingGistId.value = settings.gistId || '';
    openModal(el.settingsModal);
  }

  function saveSettings() {
    const prevToken = settings.gistToken || '';
    settings.vmToken = el.settingVmToken.value.trim();
    settings.noCorsFallback = el.settingNoCors.checked;
    settings.confirmSecurity = el.settingConfirmSecurity.checked;
    if (el.settingGistToken) settings.gistToken = el.settingGistToken.value.trim();
    if (el.settingGistId) settings.gistId = el.settingGistId.value.trim();
    const tokenChanged = settings.gistToken && settings.gistToken !== prevToken;
    saveState({ touch: !tokenChanged, push: false });
    renderRoutines();
    closeModal(el.settingsModal);
    if (settings.gistToken) {
      syncWithGist({ mode: 'auto', silent: false });
    } else {
      setSyncPill('', '');
      showToast('Settings saved locally.', 'success');
    }
  }

  function exportConfig() {
    const data = {
      exportedAt: new Date().toISOString(),
      routines,
      settings,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alexa-control-panel-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup exported as JSON.', 'info');
  }

  function importConfig(evt) {
    const file = evt.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.routines)) throw new Error('Invalid backup format');
        routines = parsed.routines;
        if (parsed.settings && typeof parsed.settings === 'object') {
          settings = { ...DEFAULT_SETTINGS, ...parsed.settings };
        }
        saveState();
        renderRoutines();
        closeModal(el.settingsModal);
        showToast(`Imported ${routines.length} routines.`, 'success');
      } catch (err) {
        showToast(`Import failed: ${err.message}`, 'error');
      } finally {
        el.inputImport.value = '';
      }
    };
    reader.readAsText(file);
  }

  function resetDefaults() {
    if (!window.confirm('Reset all routines and settings back to defaults?')) return;
    routines = structuredClone(DEFAULT_ROUTINES);
    settings = structuredClone(DEFAULT_SETTINGS);
    activityLog = [];
    saveState();
    renderRoutines();
    renderActivityLog();
    closeModal(el.settingsModal);
    showToast('Reset to default routines.', 'info');
  }

  // Modal Helpers
  function openModal(modalEl) {
    modalEl.hidden = false;
  }

  function closeModal(modalEl) {
    modalEl.hidden = true;
  }

  // Toast
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.2s';
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  // Event Listeners
  function bindEvents() {
    el.searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderRoutines();
    });

    el.categoryPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.pill');
      if (!btn) return;
      activeCategory = btn.dataset.category;
      for (const pill of el.categoryPills.querySelectorAll('.pill')) {
        const isActive = pill === btn;
        pill.classList.toggle('active', isActive);
        pill.setAttribute('aria-selected', String(isActive));
      }
      renderRoutines();
    });

    el.btnClearFilter.addEventListener('click', () => {
      searchQuery = '';
      el.searchInput.value = '';
      activeCategory = 'all';
      for (const pill of el.categoryPills.querySelectorAll('.pill')) {
        const isAll = pill.dataset.category === 'all';
        pill.classList.toggle('active', isAll);
        pill.setAttribute('aria-selected', String(isAll));
      }
      renderRoutines();
    });

    el.btnAddRoutine.addEventListener('click', () => openRoutineModal(null));
    el.btnSettings.addEventListener('click', openSettingsModal);
    el.btnHelp.addEventListener('click', () => openModal(el.helpModal));
    el.btnActivity.addEventListener('click', () => {
      el.activityBadge.hidden = true;
      renderActivityLog();
      openModal(el.activityDrawer);
    });

    el.btnTheme.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    el.btnLayout.addEventListener('click', () => {
      const isCompact = el.routinesGrid.classList.contains('compact');
      applyLayout(isCompact ? 'detailed' : 'compact');
    });

    el.btnReorder.addEventListener('click', () => {
      setReorderMode(!isReorderMode);
    });

    el.btnDoneReorder.addEventListener('click', () => {
      setReorderMode(false);
    });

    el.btnSortLastUsed.addEventListener('click', () => {
      settings.sortMode = 'lastUsed';
      saveState();
      setReorderMode(false);
      renderRoutines();
      showToast('Auto-sorting by last used.', 'info');
    });

    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('touchmove', (e) => {
      if (dragState) e.preventDefault();
    }, { passive: false });
    window.addEventListener('pointerup', endPointerDrag);
    window.addEventListener('pointercancel', endPointerDrag);

    el.iconPicker.addEventListener('click', (e) => {
      const btn = e.target.closest('.icon-option');
      if (!btn) return;
      selectedIcon = btn.dataset.icon;
      renderIconPicker();
    });

    el.routineProvider.addEventListener('change', updateProviderFields);
    el.routineMethod.addEventListener('change', updateProviderFields);
    if (el.btnPasteWebhook) {
      el.btnPasteWebhook.addEventListener('click', async () => {
        try {
          const text = (await navigator.clipboard.readText()).trim();
          if (text) {
            el.routineWebhook.value = text;
            showToast('URL pasted from clipboard.', 'info');
          } else {
            showToast('Clipboard is empty.', 'warning');
          }
        } catch {
          el.routineWebhook.focus();
          showToast('Tap and hold the URL box to paste.', 'info');
        }
      });
    }
    el.routineForm.addEventListener('submit', saveRoutineFromForm);
    el.btnDeleteRoutine.addEventListener('click', deleteCurrentRoutine);

    el.btnSaveSettings.addEventListener('click', saveSettings);
    if (el.btnSyncNow) {
      el.btnSyncNow.addEventListener('click', () => {
        settings.gistToken = el.settingGistToken.value.trim();
        settings.gistId = el.settingGistId.value.trim();
        saveState({ touch: false, push: false });
        syncWithGist({ mode: 'auto', silent: false });
      });
    }
    if (el.btnSyncPush) {
      el.btnSyncPush.addEventListener('click', () => {
        settings.gistToken = el.settingGistToken.value.trim();
        settings.gistId = el.settingGistId.value.trim();
        saveState({ touch: true, push: false });
        pushToGist(false);
      });
    }
    if (el.btnSyncPull) {
      el.btnSyncPull.addEventListener('click', () => {
        settings.gistToken = el.settingGistToken.value.trim();
        settings.gistId = el.settingGistId.value.trim();
        saveState({ touch: false, push: false });
        syncWithGist({ mode: 'pull', silent: false });
      });
    }
    if (el.syncStatusPill) {
      el.syncStatusPill.addEventListener('click', () => {
        syncWithGist({ mode: 'auto', silent: false });
      });
    }
    el.btnExport.addEventListener('click', exportConfig);
    el.inputImport.addEventListener('change', importConfig);
    el.btnResetDefaults.addEventListener('click', resetDefaults);

    el.btnClearLog.addEventListener('click', () => {
      activityLog = [];
      saveState();
      renderActivityLog();
    });

    // Close modals on backdrop click or close button
    document.querySelectorAll('.close-modal').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.close;
        const modalEl = document.getElementById(targetId);
        if (modalEl) closeModal(modalEl);
      });
    });

    [el.routineModal, el.settingsModal, el.helpModal, el.activityDrawer].forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        [el.routineModal, el.settingsModal, el.helpModal, el.activityDrawer].forEach(closeModal);
      }
    });
  }

  // Initialize
  initTheme();
  initLayout();
  updateClock();
  setInterval(updateClock, 15000);
  bindEvents();
  renderRoutines();
  renderActivityLog();
  if (settings.gistToken) {
    syncWithGist({ mode: 'auto', silent: true });
  } else {
    setSyncPill('', '');
  }
})();
