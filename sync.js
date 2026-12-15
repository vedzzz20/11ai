/*
 * Offline-first Firebase Realtime Database bridge.
 * It deliberately uses the existing sync-config.js contract:
 *   window.KITTEN_SYNC_CONFIG = { apiKey, databaseURL, roomId }
 * The game itself never waits for Firebase to play or save locally.
 */
(() => {
  'use strict';

  const cfg = window.KITTEN_SYNC_CONFIG || {};
  const valid = Boolean(
    typeof cfg.apiKey === 'string' && cfg.apiKey.length > 10 && !cfg.apiKey.includes('PASTE_') &&
    typeof cfg.databaseURL === 'string' && /^https:\/\//i.test(cfg.databaseURL) && !cfg.databaseURL.includes('YOUR-PROJECT') &&
    typeof cfg.roomId === 'string' && cfg.roomId.trim().length > 0
  );
  const QUEUE_KEY = 'kitten-ai-quest-pending-v2';
  const dbRoot = String(cfg.databaseURL || '').replace(/\/$/, '');
  const path = `${dbRoot}/quests/${encodeURIComponent(String(cfg.roomId || ''))}.json`;
  let idToken = null;
  let tokenExpiresAt = 0;
  let pushTimer = null;
  let busy = false;
  let pollTimer = null;
  let lastResetAtSeen = 0;

  function emit(name, detail = {}) {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  }

  function getQueue() {
    try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || 'null'); }
    catch (_) { return null; }
  }

  function setQueue(value) {
    try {
      if (value) localStorage.setItem(QUEUE_KEY, JSON.stringify(value));
      else localStorage.removeItem(QUEUE_KEY);
    } catch (_) {
      emit('kitten-sync-status', { state: 'pending', message: 'The browser could not store the sync queue. Local game storage may be full.' });
    }
  }

  async function getToken() {
    if (!valid) throw new Error('Firebase is not configured. Keep your sync-config.js beside index.html.');
    if (idToken && Date.now() < tokenExpiresAt - 60000) return idToken;
    const endpoint = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(cfg.apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ returnSecureToken: true })
    });
    if (!response.ok) {
      let detail = '';
      try { detail = (await response.json())?.error?.message || ''; } catch (_) {}
      throw new Error(detail || `Firebase anonymous sign-in failed (${response.status}).`);
    }
    const data = await response.json();
    idToken = data.idToken;
    tokenExpiresAt = Date.now() + (Number(data.expiresIn) || 3600) * 1000;
    return idToken;
  }

  async function request(method, body) {
    const token = await getToken();
    const response = await fetch(`${path}?auth=${encodeURIComponent(token)}`, {
      method,
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
    if (!response.ok) {
      let detail = '';
      try { detail = (await response.json())?.error || ''; } catch (_) {}
      throw new Error(detail || `Firebase Realtime Database request failed (${response.status}).`);
    }
    if (response.status === 204) return null;
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  function notifyReset(resetAt, source) {
    const timestamp = Number(resetAt) || 0;
    if (!timestamp || timestamp <= lastResetAtSeen) return;
    lastResetAtSeen = timestamp;
    emit('kitten-cloud-reset', { resetAt: timestamp, source: source || 'cloud' });
  }

  async function readRemote() {
    if (!valid || !navigator.onLine) return null;
    const data = await request('GET');
    if (Number(data?.resetAt) > 0) notifyReset(data.resetAt, 'cloud');
    return data;
  }

  async function pushPending() {
    if (busy || !valid || !navigator.onLine) return false;
    const pending = getQueue();
    if (!pending?.snapshot) return false;
    busy = true;
    let uploaded = false;
    emit('kitten-sync-status', { state: 'syncing', message: 'Sending saved progress…' });
    try {
      // Always read the shared marker before pushing. This prevents an old
      // offline queue from resurrecting progress after an administrator reset.
      const remote = await readRemote();
      const resetAt = Number(remote?.resetAt) || 0;
      const pendingActionAt = Number(pending.lastActionAt || pending.snapshot.lastActionAt || pending.savedAt) || 0;
      if (resetAt && pendingActionAt <= resetAt) {
        setQueue(null);
        notifyReset(resetAt, 'cloud');
        emit('kitten-sync-status', { state: 'synced', message: 'An administrator reset was received. Old offline progress was cleared.' });
        return true;
      }

      const payload = {
        snapshot: pending.snapshot,
        updatedAt: Date.now(),
        resetAt: resetAt || null
      };
      await request('PUT', payload);
      uploaded = true;
      const latest = getQueue();
      if (latest && latest.savedAt === pending.savedAt) setQueue(null);
      emit('kitten-sync-status', { state: 'synced', message: 'Progress synced successfully.' });
      return true;
    } catch (error) {
      emit('kitten-sync-status', { state: 'pending', message: error?.message || 'Sync will retry when the connection is available.' });
      return false;
    } finally {
      busy = false;
      // If another action queued a newer snapshot while this upload was in
      // flight, send that newer snapshot next instead of leaving it stranded.
      const latest = getQueue();
      if (uploaded && latest?.snapshot && latest.savedAt !== pending.savedAt && navigator.onLine) {
        clearTimeout(pushTimer);
        pushTimer = window.setTimeout(() => { pushPending(); }, 700);
      }
    }
  }

  function schedule(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return;
    const savedAt = Date.now();
    setQueue({
      snapshot,
      savedAt,
      lastActionAt: Number(snapshot.lastActionAt) || savedAt
    });
    emit('kitten-sync-status', { state: 'pending', message: navigator.onLine ? 'Progress saved. Waiting to sync…' : 'Offline — progress is saved on this device.' });
    if (!valid || !navigator.onLine) return;
    clearTimeout(pushTimer);
    pushTimer = window.setTimeout(() => { pushPending(); }, 900);
  }

  async function getProgress() {
    if (!valid) throw new Error('Cloud sync is not configured. Check sync-config.js.');
    if (!navigator.onLine) throw new Error('You are offline. The admin panel needs internet to read shared progress.');
    const data = await readRemote();
    if (!data) return null;
    return {
      snapshot: data.snapshot || null,
      updatedAt: Number(data.updatedAt) || null,
      resetAt: Number(data.resetAt) || null,
      source: 'cloud'
    };
  }

  async function resetProgress() {
    if (!valid) throw new Error('Cloud sync is not configured. Keep your existing sync-config.js beside index.html.');
    if (!navigator.onLine) throw new Error('Connect to the internet before resetting the shared progress.');
    const resetAt = Date.now();
    // Clear any pending snapshot on the admin device before writing the marker.
    setQueue(null);
    await request('PUT', { snapshot: null, updatedAt: resetAt, resetAt });
    notifyReset(resetAt, 'admin');
    emit('kitten-sync-status', { state: 'synced', message: 'Shared progress was reset.' });
    return { resetAt };
  }

  async function reconcile() {
    if (!valid || !navigator.onLine) return;
    try {
      const remote = await readRemote();
      const pending = getQueue();
      if (remote?.resetAt && pending?.snapshot) {
        const actionAt = Number(pending.lastActionAt || pending.snapshot.lastActionAt || pending.savedAt) || 0;
        if (Number(remote.resetAt) >= actionAt) setQueue(null);
      }
      await pushPending();
    } catch (error) {
      emit('kitten-sync-status', { state: 'pending', message: error?.message || 'Sync will retry later.' });
    }
  }

  function startPolling() {
    if (pollTimer || !valid) return;
    pollTimer = window.setInterval(async () => {
      if (!navigator.onLine || document.visibilityState === 'hidden') return;
      try { await readRemote(); } catch (_) { /* quiet background poll */ }
    }, 20000);
  }

  window.addEventListener('online', () => {
    emit('kitten-sync-status', { state: 'syncing', message: 'Connection restored. Checking saved progress…' });
    reconcile();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') reconcile();
  });

  window.KITTEN_SYNC = {
    configured: valid,
    schedule,
    getProgress,
    resetProgress,
    async syncNow() { await reconcile(); return getProgress(); },
    async init() { startPolling(); await reconcile(); }
  };

})();
