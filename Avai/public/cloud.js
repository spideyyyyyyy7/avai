/* Personal Google Drive (appDataFolder) sync via Google Identity Services.
 * All learner data stays inside the user's OWN Google account — zero data is
 * stored in the app developer's Firebase project or any central database.
 * Local practice works completely without configuring a Client ID.
 */
window.AVAI_CLOUD = (function () {
  'use strict';

  const SCOPE = 'https://www.googleapis.com/auth/drive.appdata openid';
  const FILE_NAME = 'avai-progress-v1.json';
  const GIS_SRC = 'https://accounts.google.com/gsi/client';
  const DRIVE_API = 'https://www.googleapis.com/drive/v3/files';
  const DRIVE_UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
  const USERINFO_API = 'https://www.googleapis.com/oauth2/v3/userinfo';

  let tokenClient = null;
  let accessToken = null;
  let tokenExpiresAt = 0;
  let currentUser = null;
  let fileId = null;
  let status = 'not-configured';
  let callbacks = {};
  let booted = false;
  let gisLoading = null;
  let pendingAuth = null;

  const clientId = () => String(window.AVAI_GOOGLE_CLIENT_ID || '').trim();
  const validClientId = id => /^[0-9]+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(id);
  const emit = () => callbacks.status?.({ status, user: currentUser, admin: false });
  const hasValidToken = () => Boolean(accessToken && Date.now() < tokenExpiresAt - 30000);

  function loadGIS() {
    if (window.google?.accounts?.oauth2) return Promise.resolve();
    if (gisLoading) return gisLoading;
    gisLoading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = GIS_SRC;
      s.async = true;
      s.defer = true;
      s.onload = () => resolve();
      s.onerror = () => {
        gisLoading = null;
        reject(new Error('Could not load Google Sign-In script. Check internet or ad blocker.'));
      };
      document.head.appendChild(s);
    });
    return gisLoading;
  }

  function handleTokenResponse(resp) {
    const waiter = pendingAuth;
    pendingAuth = null;
    if (resp?.error) {
      const msg = resp.error === 'popup_closed_by_user'
        ? 'Google sign-in popup was closed.'
        : resp.error === 'access_denied'
          ? 'Google Drive access was denied.'
          : String(resp.error_description || resp.error);
      if (waiter) waiter.reject(new Error(msg));
      else {
        status = currentUser ? 'token-expired' : 'signed-out';
        emit();
        callbacks.error?.(msg);
      }
      return;
    }
    if (!resp?.access_token) {
      const err = new Error('No access token returned by Google.');
      if (waiter) waiter.reject(err);
      return;
    }
    accessToken = resp.access_token;
    tokenExpiresAt = Date.now() + (Number(resp.expires_in) || 3500) * 1000;
    if (waiter) waiter.resolve(accessToken);
  }

  async function ensureTokenClient() {
    const id = clientId();
    if (!validClientId(id)) throw new Error('Google OAuth Client ID is not configured yet.');
    if (location.protocol === 'file:') throw new Error('Google sign-in requires HTTPS hosting (e.g. Firebase Hosting), not a local file.');
    await loadGIS();
    if (!tokenClient) {
      tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: id,
        scope: SCOPE,
        callback: handleTokenResponse,
        error_callback: err => {
          const waiter = pendingAuth;
          pendingAuth = null;
          const msg = err?.type === 'popup_closed'
            ? 'Google sign-in popup was closed.'
            : err?.type === 'popup_failed_to_open'
              ? 'Popup blocked by browser. Allow popups and try again.'
              : String(err?.message || 'Google sign-in failed.');
          if (waiter) waiter.reject(new Error(msg));
        }
      });
    }
    return tokenClient;
  }

  function requestAccessToken(prompt = 'select_account') {
    return ensureTokenClient().then(tc => new Promise((resolve, reject) => {
      pendingAuth = { resolve, reject };
      tc.requestAccessToken({ prompt });
    }));
  }

  async function fetchJSON(url, opts = {}) {
    const res = await fetch(url, opts);
    if (res.status === 401) {
      accessToken = null;
      tokenExpiresAt = 0;
      status = currentUser ? 'token-expired' : 'signed-out';
      emit();
      const err = new Error('Google session expired. Click Sync now or Sign in again to reconnect.');
      err.code = 401;
      throw err;
    }
    if (!res.ok) {
      let detail = '';
      try { detail = await res.text(); } catch {}
      throw new Error('Google Drive request failed (' + res.status + ')' + (detail ? ': ' + detail.slice(0, 180) : ''));
    }
    return res.status === 204 ? null : res.json();
  }

  async function authHeaders(extra = {}) {
    if (!hasValidToken()) {
      status = currentUser ? 'token-expired' : 'signed-out';
      emit();
      const err = new Error('Google session expired. Reconnect to sync with Google Drive.');
      err.code = 401;
      throw err;
    }
    return { Authorization: 'Bearer ' + accessToken, ...extra };
  }

  async function fetchUserInfo() {
    const headers = await authHeaders();
    const info = await fetchJSON(USERINFO_API, { headers, cache: 'no-store' });
    if (!info || typeof info.sub !== 'string' || !info.sub) {
      throw new Error('Could not read Google account identity.');
    }
    return {
      uid: 'gd-' + info.sub,
      name: 'Learner'
    };
  }

  async function listProgressFiles() {
    const headers = await authHeaders();
    const q = encodeURIComponent("name='" + FILE_NAME + "' and trashed=false");
    const data = await fetchJSON(
      DRIVE_API + '?spaces=appDataFolder&q=' + q + '&fields=files(id,name,modifiedTime)&orderBy=modifiedTime&pageSize=20',
      { headers, cache: 'no-store' }
    );
    return Array.isArray(data?.files) ? data.files : [];
  }

  async function readProgressFile(id) {
    const headers = await authHeaders();
    const res = await fetch(DRIVE_API + '/' + encodeURIComponent(id) + '?alt=media', { headers, cache: 'no-store' });
    if (res.status === 401) {
      accessToken = null;
      tokenExpiresAt = 0;
      status = currentUser ? 'token-expired' : 'signed-out';
      emit();
      const err = new Error('Google session expired. Click Reconnect to sync with Google Drive.');
      err.code = 401;
      throw err;
    }
    if (!res.ok) throw new Error('Could not read Google Drive backup (' + res.status + ').');
    const text = await res.text();
    if (!text.trim()) return null;
    try { return JSON.parse(text); } catch { return null; }
  }

  async function createProgressFile(jsonText) {
    const boundary = 'avai-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36));
    const metadata = JSON.stringify({
      name: FILE_NAME,
      parents: ['appDataFolder'],
      mimeType: 'application/json'
    });
    const body =
      '--' + boundary + '\r\n' +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      metadata + '\r\n' +
      '--' + boundary + '\r\n' +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      jsonText + '\r\n' +
      '--' + boundary + '--';
    const headers = await authHeaders({
      'Content-Type': 'multipart/related; boundary=' + boundary
    });
    const created = await fetchJSON(DRIVE_UPLOAD + '?uploadType=multipart&fields=id,modifiedTime', {
      method: 'POST',
      headers,
      body
    });
    if (created?.id) fileId = created.id;
    return created;
  }

  async function updateProgressFile(id, jsonText) {
    const headers = await authHeaders({ 'Content-Type': 'application/json; charset=UTF-8' });
    return fetchJSON(DRIVE_UPLOAD + '/' + encodeURIComponent(id) + '?uploadType=media&fields=id,modifiedTime', {
      method: 'PATCH',
      headers,
      body: jsonText
    });
  }

  async function deleteDriveFile(id) {
    const headers = await authHeaders();
    return fetchJSON(DRIVE_API + '/' + encodeURIComponent(id), {
      method: 'DELETE',
      headers
    });
  }

  async function init(cb) {
    if (booted) return;
    booted = true;
    callbacks = cb || {};
    const id = clientId();
    if (!validClientId(id) || location.protocol === 'file:') {
      status = 'not-configured';
      emit();
      return;
    }
    status = 'loading';
    emit();
    try {
      await ensureTokenClient();
      status = 'signed-out';
      emit();
    } catch (e) {
      status = 'error';
      emit();
      callbacks.error?.(e.message);
    }
  }

  async function login() {
    const id = clientId();
    if (!validClientId(id)) throw new Error('Google OAuth Client ID is not configured yet.');
    status = 'connecting';
    emit();
    try {
      await requestAccessToken(currentUser ? '' : 'select_account');
      const user = await fetchUserInfo();
      const switched = currentUser?.uid !== user.uid;
      currentUser = user;
      if (switched) fileId = null;
      status = 'connected';
      emit();
      callbacks.user?.(user);
      if (callbacks.sync) await callbacks.sync({ pullFirst: true });
    } catch (e) {
      status = currentUser ? 'token-expired' : 'signed-out';
      emit();
      throw e;
    }
  }

  async function reconnect() {
    if (!currentUser) return login();
    status = 'connecting';
    emit();
    try {
      await requestAccessToken('');
      status = 'connected';
      emit();
      if (callbacks.sync) await callbacks.sync({ pullFirst: true });
    } catch {
      await requestAccessToken('select_account');
      const user = await fetchUserInfo();
      if (currentUser?.uid !== user.uid) {
        currentUser = user;
        fileId = null;
        callbacks.user?.(user);
      }
      status = 'connected';
      emit();
      if (callbacks.sync) await callbacks.sync({ pullFirst: true });
    }
  }

  async function logout() {
    const oldToken = accessToken;
    accessToken = null;
    tokenExpiresAt = 0;
    currentUser = null;
    fileId = null;
    status = validClientId(clientId()) && location.protocol !== 'file:' ? 'signed-out' : 'not-configured';
    if (oldToken && window.google?.accounts?.oauth2?.revoke) {
      try { window.google.accounts.oauth2.revoke(oldToken, () => {}); } catch {}
    }
    emit();
    callbacks.user?.(null);
  }

  async function pull() {
    if (!currentUser) throw new Error('Sign in with Google to sync.');
    const files = await listProgressFiles();
    if (!files.length) {
      fileId = null;
      return { snapshots: [], duplicateIds: [] };
    }
    fileId = files[0].id;
    const duplicateIds = files.slice(1).map(f => f.id);
    const snapshots = [];
    for (const f of files) {
      const parsed = await readProgressFile(f.id);
      if (parsed && typeof parsed === 'object') snapshots.push(parsed);
    }
    return { snapshots, duplicateIds };
  }

  async function push(snapshot, duplicateIds = []) {
    if (!currentUser) throw new Error('Sign in with Google to sync.');
    const jsonText = JSON.stringify(snapshot);
    if (jsonText.length > 8000000) throw new Error('Progress backup exceeds 8 MB limit.');
    if (!fileId) {
      const existing = await listProgressFiles();
      if (existing.length) fileId = existing[0].id;
    }
    if (fileId) await updateProgressFile(fileId, jsonText);
    else await createProgressFile(jsonText);
    // Clean up duplicate files only after the merged snapshot is safely saved.
    for (const dupId of duplicateIds) {
      if (dupId && dupId !== fileId) {
        try { await deleteDriveFile(dupId); } catch {}
      }
    }
    return true;
  }

  async function deleteData() {
    if (!currentUser) throw new Error('Sign in with Google first.');
    const files = await listProgressFiles();
    for (const f of files) await deleteDriveFile(f.id);
    fileId = null;
    return files.length;
  }

  return {
    init,
    login,
    reconnect,
    logout,
    pull,
    push,
    deleteData,
    get status() { return status; },
    get fileName() { return FILE_NAME; }
  };
})();
