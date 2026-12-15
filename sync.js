/* Offline-first progress sync. Gameplay never waits for this module. */
(() => {
  const cfg = window.KITTEN_SYNC_CONFIG || {};
  const valid = cfg.apiKey && !cfg.apiKey.startsWith('PASTE_') && cfg.databaseURL && !cfg.databaseURL.includes('YOUR-PROJECT');
  const queueKey = 'kitten-ai-quest-pending-sync-v1';
  let token = null, refreshAt = 0, pushTimer = null, busy = false;
  const room = encodeURIComponent(cfg.roomId || '');
  const endpoint = `${String(cfg.databaseURL || '').replace(/\/$/, '')}/quests/${room}.json`;
  async function auth() {
    if (!valid) throw new Error('Cloud sync is not configured yet.');
    if (token && Date.now() < refreshAt) return token;
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(cfg.apiKey)}`, {
      method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({returnSecureToken:true})
    });
    if (!res.ok) throw new Error('Cloud sign-in failed.');
    const data = await res.json(); token = data.idToken; refreshAt = Date.now() + 50 * 60 * 1000; return token;
  }
  async function request(method, body) {
    const idToken = await auth();
    const res = await fetch(`${endpoint}?auth=${encodeURIComponent(idToken)}`, {
      method, headers: {'Content-Type':'application/json'}, ...(body === undefined ? {} : {body: JSON.stringify(body)})
    });
    if (!res.ok) throw new Error(`Cloud sync error (${res.status}).`);
    return res.status === 204 ? null : res.json();
  }
  function queue(snapshot) {
    try { localStorage.setItem(queueKey, JSON.stringify({snapshot, savedAt: Date.now()})); } catch (_) {}
  }
  function schedule(snapshot) {
    queue(snapshot);
    if (!valid || !navigator.onLine) return;
    clearTimeout(pushTimer); pushTimer = setTimeout(() => pushPending(), 1200);
  }
  async function pushPending() {
    if (busy || !valid || !navigator.onLine) return;
    let pending; try { pending = JSON.parse(localStorage.getItem(queueKey) || 'null'); } catch (_) { pending = null; }
    if (!pending?.snapshot) return;
    busy = true;
    try {
      await request('PUT', {snapshot: pending.snapshot, updatedAt: Date.now()});
      const latest = JSON.parse(localStorage.getItem(queueKey) || 'null');
      if (latest?.savedAt === pending.savedAt) localStorage.removeItem(queueKey);
      window.dispatchEvent(new CustomEvent('kitten-sync-status', {detail:{state:'synced'}}));
    } catch (error) {
      window.dispatchEvent(new CustomEvent('kitten-sync-status', {detail:{state:'pending', message:error.message}}));
    } finally { busy = false; }
  }
  async function readRemote() {
    if (!valid || !navigator.onLine) return null;
    try { return await request('GET'); } catch (error) {
      window.dispatchEvent(new CustomEvent('kitten-sync-status', {detail:{state:'pending', message:error.message}})); return null;
    }
  }
  window.addEventListener('online', () => { pushPending(); });
  window.KITTEN_SYNC = {
    configured: !!valid,
    schedule,
    async getProgress() {
      const data = await readRemote();
      if (data?.snapshot) return {snapshot:data.snapshot, updatedAt:data.updatedAt || null, source:'cloud'};
      return null;
    },
    async syncNow() { await pushPending(); return this.getProgress(); }
  };
})();
