# AVAI · GitHub + Firebase Hosting + Personal Google Drive Setup

AVAI runs completely locally without any cloud setup.
With **Personal Google Drive (`appDataFolder`)**, **no learner data is stored in your Firebase project (`avai-ai`) or Firestore database**. Every learner's previous test scores and seen question IDs/results are stored privately inside **their own Google Drive** (`avai-progress-v1.json` in the hidden `appDataFolder`).

## Project details
- **GitHub repo**: https://github.com/spideyyyyyyy7/avai
- **Firebase project name**: `Avai`
- **Firebase project ID**: `avai-ai`
- **Firebase project number**: `600144846091`
- **Live Hosting URL**: https://avai.web.app

---

## Step 1: Deploy to Firebase Hosting (`avai.web.app`)

`.firebaserc` (`default`: `avai-ai`) and `firebase.json` (`site`: `avai`, `public`: `public`) are already configured. You do **NOT** need to create a Firestore database or enable Firebase Auth.

- **Option A (Firebase CLI on Windows PowerShell)**:
  ```powershell
  firebase.cmd login
  firebase.cmd deploy --only hosting
  ```
- **Option B (GitHub Actions auto-deploy)**:
  1. Push this folder to https://github.com/spideyyyyyyy7/avai (`.gitignore` protects secrets/logs).
  2. In GitHub: `Settings > Actions > General > Workflow permissions` → select **Read and write permissions**.
  3. In GitHub: `Settings > Secrets and variables > Actions`:
     - **Variable**: `FIREBASE_PROJECT_ID` = `avai-ai`
     - **Secret**: `FIREBASE_SERVICE_ACCOUNT` = JSON key for a Hosting deploy service account (never commit this file!)
  4. `.github/workflows/daily-current-affairs.yml` refreshes `public/current-affairs.json` daily at 06:00 IST and deploys `public/` to `https://avai.web.app`.

---

## Step 2: Enable Personal Google Drive Sync (`appDataFolder`)

1. Enable **Google Drive API** on project `avai-ai`:
   https://console.cloud.google.com/apis/library/drive.googleapis.com?project=avai-ai
2. Configure **OAuth consent screen / Google Auth Platform**:
   https://console.cloud.google.com/apis/credentials/consent?project=avai-ai
   - User type / Audience: **External**
   - App name: `AVAI`, User support email & Developer contact email: your Gmail.
   - Under **Scopes / Data Access**, add **ONLY**:
     - `openid` *(anonymous Google account ID `sub` only — NO name, email, or profile photo)*
     - `https://www.googleapis.com/auth/drive.appdata` *(hidden app folder only — cannot read any other Drive files)*
   - While in **Testing** mode, add test Gmail addresses under **Test users**. When ready for everyone, click **Publish app** (`drive.appdata` is a non-sensitive scope).
3. Create **Web OAuth 2.0 Client ID**:
   https://console.cloud.google.com/apis/credentials?project=avai-ai
   - Application type: **Web application**
   - Name: `AVAI Web`
   - **Authorized JavaScript origins** (add all that apply):
     - `https://avai.web.app`
     - `https://avai.firebaseapp.com`
     - `https://avai-ai.web.app`
     - `https://avai-ai.firebaseapp.com`
     - (Optional local dev: `http://localhost:5000`)
   - Copy the generated **Client ID** (`600144846091-xxxxxxxx.apps.googleusercontent.com`). Do **NOT** copy or commit any client secret.
4. Paste the public Client ID into `public/firebase-config.js`:
   ```js
   window.AVAI_GOOGLE_CLIENT_ID = '600144846091-xxxxxxxx.apps.googleusercontent.com';
   ```
5. Push to GitHub and redeploy:
   ```powershell
   firebase.cmd deploy --only hosting
   ```

---

## How learner data works

- **Zero central database**: AVAI does not write any user data to Firestore, Firebase Storage, or any backend server.
- **Minimum scopes**: Only `openid` (anonymous ID `sub`) and `drive.appdata` (hidden `avai-progress-v1.json`). No name, email, profile photo, or access to any other Drive files.
- **What syncs**: **Only** previous history scores and which questions appeared (question ID, topic, difficulty, and `correct`/`wrong`/`skip` status) — plus completed full-paper score records (up to 200). Format: `avai-drive-v2`.
- **What stays local**: Name, preferences, syllabus tracker, timetable check-offs, running timers, Mains writing drafts, and imported original PYQ banks (`avai-original-pyq-v1`).
- **User control**: Users can click **Sync now**, **Sign out**, **Delete my Drive backup**, or revoke access anytime in Google Account > Security > Third-party apps.
- **Offline fallback**: Guest users who don't sign in can use **History > Export backup / Import backup** anytime.
- **Note**: The legacy `firestore.rules` and `scripts/set-admin.mjs` files are no longer used for user storage and are not deployed by `firebase.json`.
